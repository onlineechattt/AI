import base64
import concurrent.futures as cf
import json
import os
import pathlib
import re
import subprocess
import sys
import time
import urllib.request as u
import wave

ROOT = pathlib.Path(__file__).resolve().parent
API_KEY = os.environ["GEMINI_API_KEY"]
EPISODES = json.loads((ROOT / "episodes.json").read_text(encoding="utf-8"))
BY_ID = {e["id"]: e for e in EPISODES}


def call_gemini(model: str, parts: list, config: dict):
    req = u.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        json.dumps({"contents": [{"parts": parts}], "generationConfig": config}).encode(),
        {"x-goog-api-key": API_KEY, "Content-Type": "application/json"},
    )
    with u.urlopen(req, timeout=240) as res:
        r = json.load(res)["candidates"][0]
        print("FINISH:", r.get("finishReason"), r.get("finishMessage"), flush=True)
        return r["content"]["parts"]


def run_one(ep_id: int):
    ep = BY_ID[ep_id]
    d = ROOT / f"{ep_id:02d}"
    d.mkdir(exist_ok=True)
    acts = ep["acts"]
    assert len(acts) == 6
    script = "\n\n".join(acts)
    assert not re.search(r"ครับ|ค่ะ|คะ(?:[ ?]|$)", script), f"gendered ending in ep {ep_id}"
    (d / "script.txt").write_text(script, encoding="utf-8")

    voice = d / "voice.wav"
    proof_p = d / "proof.json"

    for attempt in range(3):
        try:
            if not voice.exists():
                parts = call_gemini(
                    "gemini-2.5-flash-preview-tts",
                    [{"text": ep["stylePrompt"] + "\n\n" + script}],
                    {
                        "responseModalities": ["AUDIO"],
                        "speechConfig": {
                            "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": ep["voice"]}}
                        },
                    },
                )
                with wave.open(str(voice), "wb") as w:
                    w.setparams((1, 2, 24000, 0, "NONE", ""))
                    w.writeframes(base64.b64decode(parts[0]["inlineData"]["data"]))
            dur = float(
                subprocess.check_output(
                    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(voice)]
                )
            )
            print(f"VOICE {ep_id:02d} ({ep['voice']}) dur={dur:.2f}s", flush=True)

            if not proof_p.exists():
                mp3 = subprocess.check_output(
                    ["ffmpeg", "-loglevel", "error", "-i", str(voice), "-ar", "24000", "-ac", "1", "-f", "mp3", "-"]
                )
                prompt = (
                    "ฟังเสียงภาษาไทยนี้จริง ตรวจทุกคำเทียบบท หกย่อหน้า (6 ช่วง) "
                    "รายงานเฉพาะข้อผิดพลาดจริงที่เปลี่ยนความหมาย อ่านเพี้ยน เลขผิด คำตก เสียงซ้ำ เสียงขาด หรือมีคำลงท้ายระบุเพศ "
                    "ถ้าไม่มีข้อผิดพลาดให้ใส่ OK พร้อมระบุวินาทีเริ่มแต่ละย่อหน้าแบบวินาทีสะสมทั้ง 6 ค่า (ค่าแรกเป็น 0) "
                    "และประเมินจังหวะการพูด (comfortable / too_slow / too_fast) "
                    'ตอบเป็น JSON เท่านั้น: {"starts":[0,9.5,19.2,28.4,37.1,46.0],"errors":"OK","pacing":"comfortable","numbers":"ตัวเลขที่ได้ยินจริง"} '
                    "ห้ามคัดลอกเวลาในตัวอย่าง\n\n" + script
                )
                res_parts = call_gemini(
                    "gemini-flash-latest",
                    [
                        {"text": prompt},
                        {"inlineData": {"mimeType": "audio/mpeg", "data": base64.b64encode(mp3).decode()}},
                    ],
                    {"responseMimeType": "application/json"},
                )
                proof = json.loads(res_parts[-1]["text"])
                proof_p.write_text(json.dumps(proof, ensure_ascii=False, indent=2), encoding="utf-8")
                print(f"PROOF {ep_id:02d}:", json.dumps(proof, ensure_ascii=False), flush=True)
            return
        except Exception as e:
            print(f"ERR {ep_id:02d} try {attempt+1}: {str(e)[:200]}", flush=True)
            time.sleep(5 * (attempt + 1))
    raise RuntimeError(f"Failed ep {ep_id}")


if __name__ == "__main__":
    targets = [int(x) for x in sys.argv[1:]] if len(sys.argv) > 1 else [1, 2, 3]
    with cf.ThreadPoolExecutor(3) as ex:
        list(ex.map(run_one, targets))
