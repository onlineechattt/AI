import concurrent.futures as cf
import json
import os
import pathlib
import subprocess
import sys
import zipfile
import cv2
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent
FINAL = ROOT / "final"
FINAL.mkdir(exist_ok=True)
VERIFY = pathlib.Path(__file__).resolve().parent / "verify_flicker.py"


def load_episodes():
    return {e["id"]: e for e in json.loads((ROOT / "episodes.json").read_text(encoding="utf-8"))}


def render_one(ep_id: int, eps):
    ep = eps[ep_id]
    d = ROOT / f"{ep_id:02d}"
    slug = ep["slug"]
    out_mp4 = FINAL / f"{slug}.mp4"

    # 1. Build plan.json + gentle warm ambient BGM (no jarring SFX)
    subprocess.run([sys.executable, str(ROOT / "audio.py"), str(ep_id)], cwd=ROOT, check=True)
    plan = json.loads((d / "plan.json").read_text(encoding="utf-8"))
    fps = plan.get("fps", 30)
    cuts_frames = [str(round(t * fps)) for t in plan["cuts"][1:-1]]

    # 2. Preview thumbnail
    env = os.environ.copy()
    env["WATERMARK"] = os.getenv("WATERMARK", "")
    subprocess.run(["node", str(ROOT / "render.cjs"), str(ep_id), "preview"], cwd=ROOT, env=env, check=True)

    # 3. Pipe raw RGBA directly to ffmpeg (zero intermediate PNG frames on disk!)
    ff_cmd = [
        "ffmpeg", "-loglevel", "error", "-y",
        "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "720x1280", "-r", str(fps), "-i", "-",
        "-i", str(d / "voice.wav"),
        "-i", str(d / "bg.wav"),
        "-filter_complex",
        "[1:a]loudnorm=I=-15:TP=-2:LRA=9,aresample=48000[v];"
        "[2:a]volume=-20dB,aresample=48000[m];"
        "[v][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95:level=false[a]",
        "-map", "0:v", "-map", "[a]",
        "-c:v", "libx264", "-threads", "4", "-pix_fmt", "yuv420p", "-preset", "veryfast", "-crf", "20",
        "-c:a", "aac", "-ac", "2", "-ar", "48000", "-b:a", "144k",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    p_node = subprocess.Popen(["node", str(ROOT / "render.cjs"), str(ep_id)], cwd=ROOT, env=env, stdout=subprocess.PIPE)
    p_ff = subprocess.Popen(ff_cmd, cwd=ROOT, stdin=p_node.stdout)
    p_node.stdout.close()
    rc_ff = p_ff.wait()
    rc_node = p_node.wait()
    if rc_node != 0 or rc_ff != 0:
        raise RuntimeError(f"Render failed for {ep_id:02d}: node={rc_node} ff={rc_ff}")

    # 4. Zero-flicker check (allow 14-frame dissolve transition window)
    v_out = subprocess.check_output(
        [sys.executable, str(VERIFY), str(out_mp4), "--cuts", ",".join(cuts_frames)],
        text=True,
    )
    frames_line = [ln for ln in v_out.splitlines() if ln.startswith("Total frames:")]
    total_frames = int(frames_line[0].split(":")[1].strip()) if frames_line else 0

    # Clean temp bg.wav to keep disk lean
    (d / "bg.wav").unlink(missing_ok=True)

    size_mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"OK {slug}.mp4 | {plan['duration']:.1f}s | {total_frames}f | {size_mb:.2f}MB | 0 flicker", flush=True)
    return {
        "id": ep_id,
        "slug": slug,
        "category": ep["category"],
        "title": f"{ep['hookLine1']} {ep['hookLine2']}",
        "duration": round(plan["duration"], 2),
        "frames": total_frames,
        "size_mb": round(size_mb, 2),
        "sourceNote": ep["sourceNote"],
    }


def package_all(eps):
    results = []
    for ep_id in range(1, 21):
        ep = eps[ep_id]
        slug = ep["slug"]
        mp4 = FINAL / f"{slug}.mp4"
        assert mp4.exists(), f"Missing {mp4}"
        frames = int(
            subprocess.check_output(
                [
                    "ffprobe", "-v", "error", "-select_streams", "v:0",
                    "-count_packets", "-show_entries", "stream=nb_read_packets",
                    "-of", "csv=p=0", str(mp4),
                ],
                text=True,
            ).strip()
        )
        dur = float(
            subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp4)],
                text=True,
            ).strip()
        )
        results.append({
            "id": ep_id,
            "slug": slug,
            "category": ep["category"],
            "title": f"{ep['hookLine1']} {ep['hookLine2']}",
            "duration": round(dur, 2),
            "frames": frames,
            "size_mb": round(mp4.stat().st_size / (1024 * 1024), 2),
            "sourceNote": ep["sourceNote"],
        })

    (ROOT / "summary.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")

    # 5x4 contact sheet (all 20 covers!)
    cols, rows = 5, 4
    tw, th = 270, 480
    sheet = np.full((rows * th + 20, cols * tw + 20, 3), 245, dtype=np.uint8)
    for i in range(1, 21):
        img = cv2.imread(str(ROOT / f"{i:02d}" / "thumb.png"))
        assert img is not None, f"Missing thumb {i:02d}"
        r = (i - 1) // cols
        c = (i - 1) % cols
        resized = cv2.resize(img, (tw - 8, th - 8), interpolation=cv2.INTER_AREA)
        y0 = 10 + r * th + 4
        x0 = 10 + c * tw + 4
        sheet[y0 : y0 + th - 8, x0 : x0 + tw - 8] = resized
    cv2.imwrite(str(ROOT / "qa_sheet.jpg"), sheet, [int(cv2.IMWRITE_JPEG_QUALITY), 88])

    # Captions-TH.txt (zero banned hashtags, zero raw filenames)
    cap_lines = []
    for i in range(1, 21):
        ep = eps[i]
        cap_lines.append(f"ตอนที่ {i:02d}: {ep['hookLine1']} {ep['hookLine2']}")
        cap_lines.append(
            f"{ep['twistPill']} • ควรทำ: {ep['doTitle']} | ควรเลี่ยง: {ep['dontTitle']} "
            f"เซฟเก็บไว้ทำตามหรือส่งให้คนในบ้านดูได้เลย ({ep['sourceNote']}) #สุขภาพดี #ดูแลตัวเอง #ความรู้สุขภาพ #ป้องกันโรค"
        )
        cap_lines.append("")
    (ROOT / "Captions-TH.txt").write_text("\n".join(cap_lines).strip() + "\n", encoding="utf-8")

    # Warm-Health-20.zip
    zpath = ROOT / "Warm-Health-20.zip"
    with zipfile.ZipFile(zpath, "w", compression=zipfile.ZIP_STORED) as zf:
        for r in results:
            mp4 = FINAL / f"{r['slug']}.mp4"
            zf.write(mp4, arcname=f"videos/{mp4.name}")
        for extra in ["Captions-TH.txt", "Sources-TH.md", "Reference-and-QA.md", "qa_sheet.jpg"]:
            p = ROOT / extra
            if p.exists():
                zf.write(p, arcname=extra)

    tot_frames = sum(r["frames"] for r in results)
    tot_dur = sum(r["duration"] for r in results)
    print(f"PACKAGED 20 videos | {tot_frames} frames | {tot_dur:.1f}s total | zip={zpath.stat().st_size/1024/1024:.2f}MB", flush=True)


def main():
    eps = load_episodes()
    if len(sys.argv) == 2 and sys.argv[1] == "pack":
        package_all(eps)
        return
    targets = [int(x) for x in sys.argv[1:]] if len(sys.argv) > 1 else list(range(1, 21))
    with cf.ThreadPoolExecutor(max_workers=3) as ex:
        futs = [ex.submit(render_one, i, eps) for i in targets]
        for fut in cf.as_completed(futs):
            fut.result()
    if len(targets) == 20:
        package_all(eps)


if __name__ == "__main__":
    main()
