import json
import os
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent
FINAL = ROOT / "final"
FINAL.mkdir(exist_ok=True)
EPISODES = {e["id"]: e for e in json.loads((ROOT / "episodes.json").read_text(encoding="utf-8"))}


def build_one(ep_id: int):
    ep = EPISODES[ep_id]
    d = ROOT / f"{ep_id:02d}"
    env = dict(os.environ)
    env.setdefault("WATERMARK", os.environ.get("VIDEO_HANDLE", ""))

    subprocess.run([sys.executable, "audio.py", str(ep_id)], cwd=ROOT, check=True)
    subprocess.run(["node", "render.cjs", str(ep_id), "strip"], cwd=ROOT, env=env, check=True)

    out_mp4 = FINAL / f"{ep['slug']}.mp4"
    voice = d / "voice.wav"
    bg = d / "bg.wav"
    mix_wav = d / "mix.wav"

    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-i", str(voice), "-i", str(bg),
            "-filter_complex",
            "[0:a]loudnorm=I=-15:TP=-1.5:LRA=11[v];[1:a]volume=0.13[b];[v][b]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.89[m]",
            "-map", "[m]", "-ar", "48000", "-ac", "2", str(mix_wav),
        ],
        check=True,
    )

    p_node = subprocess.Popen(["node", "render.cjs", str(ep_id)], cwd=ROOT, env=env, stdout=subprocess.PIPE)
    p_ff = subprocess.Popen(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "rawvideo", "-pixel_format", "rgba", "-video_size", "720x1280", "-framerate", "30", "-i", "-",
            "-i", str(mix_wav),
            "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
            "-shortest", "-movflags", "+faststart", str(out_mp4),
        ],
        stdin=p_node.stdout,
    )
    p_node.stdout.close()
    rc_ff = p_ff.wait()
    rc_node = p_node.wait()
    if rc_ff != 0 or rc_node != 0:
        raise RuntimeError(f"Render failed for ep {ep_id}: node={rc_node}, ffmpeg={rc_ff}")
    print(f"BUILT {out_mp4.name}", flush=True)


if __name__ == "__main__":
    targets = [int(x) for x in sys.argv[1:]] if len(sys.argv) > 1 else [e["id"] for e in EPISODES.values()]
    for idx in targets:
        build_one(idx)
