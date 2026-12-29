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

DEFAULT_PROMPTS = {
    "th": (
        "อ่านบทภาษาไทยนี้ตรงตามตัวอักษรทุกคำ ห้ามเติมคำลงท้าย ครับ ค่ะ คะ หรือคำอื่นเพิ่มเอง "
        "ใช้น้ำเสียงสนุก สดใส เป็นกันเองเหมือนเพื่อนรอบรู้ชี้ภาพเปรียบเทียบเล่าเรื่องใกล้ตัวให้ฟัง "
        "จังหวะพูดกระชับฟังเพลิน ไม่ช้าเนิบและไม่เร่งเกินไป ชัดถ้อยชัดคำทุกพยางค์ "
        "เว้นจังหวะหายใจสั้น ๆ ระหว่างแต่ละย่อหน้า ใช้น้ำเสียงเดียวสม่ำเสมอตลอดทั้งคลิป"
    ),
    "en": (
        "Read this English script verbatim with a friendly, engaging, clear editorial explainer tone. "
        "Keep a natural conversational 1.0x pace, articulate every key term crisply, pause briefly "
        "between paragraphs, and keep one consistent voice and energy from start to finish."
    ),
}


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
    n_acts = len(acts)
    lang = ep.get("language", "th").lower()
    script = "\n\n".join(acts)
    if lang == "th":
        assert not re.search(r"ครับ|ค่ะ|คะ(?:[ ?]|$)", script), f"gendered ending in ep {ep_id}"
    (d / "script.txt").write_text(script, encoding="utf-8")
    voice = d / "voice.wav"
    proof_p = d / "proof.json"
    style_prompt = ep.get("style_prompt") or DEFAULT_PROMPTS.get(lang, DEFAULT_PROMPTS["en"])

    for attempt in range(3):
        try:
            if not voice.exists():
                result = call_gemini(
                    "gemini-2.5-flash-preview-tts",
                    [{"text": style_prompt + "\n\n" + script}],
                    {
                        "responseModalities": ["AUDIO"],
                        "speechConfig": {
                            "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": ep.get("voice", "Puck")}}
                        },
                    },
                )
                with wave.open(str(voice), "wb") as w:
                    w.setparams((1, 2, 24000, 0, "NONE", ""))
                    w.writeframes(base64.b64decode(result[0]["inlineData"]["data"]))
            dur = float(
                subprocess.check_output(
                    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(voice)]
                )
            )
            print(f"EP {ep_id:02d} dur={dur:.2f}s", flush=True)
            if not proof_p.exists():
                b = subprocess.check_output(
                    ["ffmpeg", "-loglevel", "error", "-i", str(voice), "-ar", "24000", "-ac", "1", "-f", "mp3", "-"]
                )
                prompt = (
                    f"Listen to this {lang.upper()} narration audio and check every word against the {n_acts}-paragraph script. "
                    "Report only real pronunciation errors, wrong numbers, dropped/repeated words, or unwanted gendered endings. "
                    f"If clean, put OK. Return cumulative start seconds for all {n_acts} paragraphs (first is 0) and pacing (comfortable / too_slow / too_fast). "
                    'Return JSON only: {"starts":[0,12.1,24.5,36.8,48.2],"errors":"OK","pacing":"comfortable","numbers":"heard numbers"}\n\n'
                    + script
                )
                result = call_gemini(
                    "gemini-flash-latest",
                    [
                        {"text": prompt},
                        {"inlineData": {"mimeType": "audio/mpeg", "data": base64.b64encode(b).decode()}},
                    ],
                    {"responseMimeType": "application/json"},
                )
                proof = json.loads(result[-1]["text"])
                proof_p.write_text(json.dumps(proof, ensure_ascii=False, indent=2), encoding="utf-8")
                print(f"PROOF {ep_id:02d}: {proof}", flush=True)
            return
        except Exception as e:
            print(f"ERR {ep_id:02d} try {attempt+1}: {str(e)[:180]}", flush=True)
            time.sleep(5 * (1 + attempt))
    raise RuntimeError(f"Failed ep {ep_id:02d}")


if __name__ == "__main__":
    targets = [int(x) for x in sys.argv[1:]] if len(sys.argv) > 1 else [e["id"] for e in EPISODES]
    with cf.ThreadPoolExecutor(2) as ex:
        list(ex.map(run_one, targets))
