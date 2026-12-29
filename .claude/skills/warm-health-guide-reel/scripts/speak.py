from api import *
from pathlib import Path as P
import re

EPISODES = json.loads(P("episodes.json").read_text(encoding="utf-8"))
BY_ID = {e["id"]: e for e in EPISODES}

VOICE_NAME = os.getenv("TTS_VOICE", "Sulafat")
STYLE_PROMPT = (
    "อ่านบทภาษาไทยนี้ตรงตามตัวอักษรทุกคำ ห้ามเติมคำลงท้าย ครับ ค่ะ คะ หรือคำอื่นเพิ่มเอง "
    "ใช้น้ำเสียงอบอุ่น เป็นกันเอง ฟังสบายเหมือนเพื่อนที่ใส่ใจสุขภาพเล่าเรื่องสำคัญใกล้ตัวให้ฟัง "
    "จังหวะพูดลื่นไหลกระชับพอดี ไม่ช้าเนิบและไม่เร่งเกินไป ชัดถ้อยชัดคำทุกพยางค์ "
    "เว้นหายใจสั้น ๆ อย่างเป็นธรรมชาติระหว่างหกย่อหน้า ใช้น้ำเสียงเดียวสม่ำเสมอตลอดทั้งคลิป"
)


def one(i: int):
    ep = BY_ID[i]
    d = P(f"{i:02d}")
    d.mkdir(exist_ok=True)
    acts = ep["acts"]
    assert len(acts) == 6, f"ep {i} must have 6 acts"
    script = "\n\n".join(acts)
    assert not re.search(r"ครับ|ค่ะ|คะ(?:[ ?]|$)", script), f"gendered ending in ep {i}"
    (d / "script.txt").write_text(script, encoding="utf-8")
    voice = d / "voice.wav"
    proof_p = d / "proof.json"

    for n in range(3):
        try:
            if not voice.exists():
                result = call(
                    "gemini-2.5-flash-preview-tts",
                    [{"text": STYLE_PROMPT + "\n\n" + script}],
                    {
                        "responseModalities": ["AUDIO"],
                        "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE_NAME}}},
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
            print(f"{i:02d} dur={dur:.2f}s", flush=True)
            if not proof_p.exists():
                b = subprocess.check_output(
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
                result = call(
                    "gemini-flash-latest",
                    [
                        {"text": prompt},
                        {"inlineData": {"mimeType": "audio/mpeg", "data": base64.b64encode(b).decode()}},
                    ],
                    {"responseMimeType": "application/json"},
                )
                proof = json.loads(result[-1]["text"])
                proof_p.write_text(json.dumps(proof, ensure_ascii=False), encoding="utf-8")
                print(f"PROOF {i:02d}: {proof}", flush=True)
            return
        except Exception as e:
            print(f"ERR {i:02d} try {n+1}: {str(e)[:150]}", flush=True)
            time.sleep(5 * (1 + n))
    raise RuntimeError(f"Failed ep {i:02d}")


if __name__ == "__main__":
    targets = [int(x) for x in sys.argv[1:]] if len(sys.argv) > 1 else list(range(1, 21))
    with cf.ThreadPoolExecutor(4) as ex:
        list(ex.map(one, targets))
