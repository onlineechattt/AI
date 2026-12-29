#!/usr/bin/env python3
"""Voice-First Gemini 2.5 Flash TTS + Exact Scene & Caption Sync Aligner.

Supports:
- Single-speaker continuous-pass narration (locked voice + style prompt, default temp, 1.0x speed).
- Multi-speaker dialogue episodes (each character locked to one voice + style prompt, sample-exact turn cuts).
- Special audio-illusion mode (generates clean secret phrase + real 4-band noise-vocoded DSP clip embedded seamlessly).
- Dual-level forced alignment via Gemini Flash audio proofing + acoustic silence-valley snapping.
"""
import base64
import json
import math
import os
import pathlib
import re
import subprocess
import sys
import time
import urllib.request as u
import wave
import numpy as np

SR = 24000


def get_api_key() -> str:
    if os.environ.get("GEMINI_API_KEY"):
        return os.environ["GEMINI_API_KEY"].strip()
    for p in pathlib.Path.home().glob(
        "Library/Application Support/OpenBot/agent-api-keys/.vault/*/GEMINI_API_KEY"
    ):
        txt = p.read_text(encoding="utf-8").strip()
        if txt:
            return txt
    raise RuntimeError("GEMINI_API_KEY not found in environment or local vault")


def call_gemini(api_key: str, model: str, parts: list, config: dict):
    req = u.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        json.dumps({"contents": [{"parts": parts}], "generationConfig": config}).encode(),
        {"x-goog-api-key": api_key, "Content-Type": "application/json"},
    )
    with u.urlopen(req, timeout=240) as res:
        r = json.load(res)["candidates"][0]
        return r["content"]["parts"]


def tts_wav(api_key: str, voice_name: str, style_prompt: str, text: str, out_wav: pathlib.Path):
    for attempt in range(4):
        try:
            parts = call_gemini(
                api_key,
                "gemini-2.5-flash-preview-tts",
                [{"text": f"{style_prompt}\n\n{text}"}],
                {
                    "responseModalities": ["AUDIO"],
                    "speechConfig": {
                        "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_name}}
                    },
                },
            )
            pcm = base64.b64decode(parts[0]["inlineData"]["data"])
            with wave.open(str(out_wav), "wb") as w:
                w.setparams((1, 2, SR, 0, "NONE", ""))
                w.writeframes(pcm)
            return
        except Exception as e:
            print(f"TTS retry {attempt + 1} ({voice_name}): {str(e)[:180]}", flush=True)
            time.sleep(4 * (attempt + 1))
    raise RuntimeError(f"TTS failed for {voice_name}")


def read_wav_f32(path: pathlib.Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        sr = w.getframerate()
        nch = w.getnchannels()
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if nch > 1:
            raw = raw.reshape(-1, nch).mean(axis=1)
    if sr != SR:
        # Resample via ffmpeg if needed
        tmp = path.with_suffix(".24k.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(path), "-ar", str(SR), "-ac", "1", str(tmp)], check=True)
        raw = read_wav_f32(tmp)
        tmp.unlink(missing_ok=True)
    return raw


def write_wav_f32(path: pathlib.Path, data: np.ndarray):
    arr = np.clip(data, -0.98, 0.98)
    with wave.open(str(path), "wb") as w:
        w.setparams((1, 2, SR, 0, "NONE", ""))
        w.writeframes((arr * 32767.0).astype("<i2").tobytes())


def trim_edges(samples: np.ndarray, pad_ms: int = 45, thresh: float = 0.008) -> np.ndarray:
    idx = np.where(np.abs(samples) > thresh)[0]
    if len(idx) == 0:
        return samples
    pad = int(SR * pad_ms / 1000)
    a = max(0, int(idx[0]) - pad)
    b = min(len(samples), int(idx[-1]) + pad)
    return samples[a:b]


def make_noise_vocoded_speech(clean: np.ndarray, n_bands: int = 4) -> np.ndarray:
    """Real 4-band noise-vocoded speech DSP (Davis et al. 2005 Journal of Neuroscience)."""
    from scipy.signal import butter, sosfiltfilt, hilbert

    rng = np.random.default_rng(2026)
    edges = np.geomspace(200.0, 5200.0, n_bands + 1)
    out = np.zeros_like(clean, dtype=np.float64)
    nyq = SR * 0.5
    for i in range(n_bands):
        lo = max(0.01, edges[i] / nyq)
        hi = min(0.95, edges[i + 1] / nyq)
        sos = butter(4, [lo, hi], btype="band", output="sos")
        band_sig = sosfiltfilt(sos, clean.astype(np.float64))
        env = np.abs(hilbert(band_sig))
        lp_sos = butter(4, 28.0 / nyq, btype="low", output="sos")
        env = np.maximum(0.0, sosfiltfilt(lp_sos, env))
        noise = rng.standard_normal(len(clean))
        band_noise = sosfiltfilt(sos, noise)
        out += band_noise * env
    peak = np.max(np.abs(out)) + 1e-6
    clean_rms = np.sqrt(np.mean(clean ** 2)) + 1e-6
    out_rms = np.sqrt(np.mean(out ** 2)) + 1e-6
    out = out * (clean_rms / out_rms) * 0.92
    out = np.clip(out, -0.92, 0.92)
    return out.astype(np.float32)


def find_silence_valleys(wav_path: pathlib.Path, min_gap_s: float = 0.14) -> list[float]:
    raw = read_wav_f32(wav_path)
    win = int(SR * 0.025)
    hop = int(SR * 0.01)
    rms = [float(np.sqrt(np.mean(raw[i : i + win] ** 2))) for i in range(0, max(1, len(raw) - win), hop)]
    thresh = max(0.008, float(np.percentile(rms, 18)) * 1.45)
    valleys = []
    start = None
    for idx, val in enumerate(rms):
        if val < thresh:
            if start is None:
                start = idx
        else:
            if start is not None:
                dur = (idx - start) * 0.01
                if dur >= min_gap_s:
                    mid = (start + idx) * 0.5 * 0.01
                    valleys.append(round(mid, 3))
                start = None
    return valleys


def snap_to_valley(t: float, valleys: list[float], max_shift: float = 0.28) -> float:
    best = t
    best_d = max_shift
    for v in valleys:
        d = abs(v - t)
        if d < best_d:
            best_d = d
            best = v
    return round(best, 3)


def check_neutral_thai(text: str, allow_gendered: bool = False):
    if allow_gendered:
        return
    if re.search(r"ครับ|ค่ะ|คะ(?:[ ?\n]|$)", text):
        raise ValueError(f"Gendered Thai particle found in neutral script: {text[:120]}")


def proof_and_align(api_key: str, voice_wav: pathlib.Path, scenes: list[dict], lang: str) -> dict:
    """Listen to real voice WAV with Gemini Flash and return exact errors + scene starts."""
    mp3 = subprocess.check_output(
        ["ffmpeg", "-loglevel", "error", "-i", str(voice_wav), "-ar", "24000", "-ac", "1", "-f", "mp3", "-"]
    )
    n_acts = len(scenes)
    acts_text = "\n\n".join(f"[{i+1}] {s['spoken']}" for i, s in enumerate(scenes))
    if lang == "th":
        prompt = (
            f"ฟังเสียงภาษาไทยนี้จริง ตรวจทุกคำเทียบบททั้ง {n_acts} ช่วงด้านล่าง "
            "รายงานเฉพาะข้อผิดพลาดจริงที่เปลี่ยนความหมาย อ่านเพี้ยน ตัวเลขผิด คำตก เสียงขาด หรือเสียงซ้ำ "
            "ถ้าไม่มีข้อผิดพลาดให้ใส่ OK พร้อมระบุวินาทีเริ่มของแต่ละช่วงแบบวินาทีสะสมให้แม่นยำ "
            f"(รวม {n_acts} ค่า ค่าแรกเป็น 0) และประเมินจังหวะ (comfortable / too_slow / too_fast) "
            'ตอบเป็น JSON เท่านั้น: {"starts":[0,...],"errors":"OK","pacing":"comfortable","numbers":"ตัวเลขที่ได้ยินจริง"}\n\n'
            + acts_text
        )
    else:
        prompt = (
            f"Listen to this English audio and audit every word against the {n_acts} segments below. "
            "Report only real meaning-changing errors, mispronunciations, wrong numbers, cutoffs, or repeats. "
            f"If clean, set errors to OK. Return exact cumulative start timestamps in seconds for all {n_acts} segments (first is 0) "
            "and pacing (comfortable / too_slow / too_fast). "
            'JSON only: {"starts":[0,...],"errors":"OK","pacing":"comfortable","numbers":"heard figures"}\n\n'
            + acts_text
        )
    for attempt in range(3):
        try:
            parts = call_gemini(
                api_key,
                "gemini-flash-latest",
                [
                    {"text": prompt},
                    {"inlineData": {"mimeType": "audio/mpeg", "data": base64.b64encode(mp3).decode()}},
                ],
                {"responseMimeType": "application/json"},
            )
            return json.loads(parts[-1]["text"])
        except Exception as e:
            print(f"PROOF retry {attempt + 1}: {str(e)[:180]}", flush=True)
            time.sleep(4)
    raise RuntimeError("Audio proofing failed")


def synthesize_episode(ep_dir: pathlib.Path, ep: dict) -> dict:
    """Synthesize voice (single, multi-speaker, silent, or audio-illusion) and return exact cuts."""
    ep_dir.mkdir(parents=True, exist_ok=True)
    mode = ep.get("voiceMode", "single")
    lang = ep.get("lang", "th").lower()
    scenes = ep["scenes"]
    voice_wav = ep_dir / "voice.wav"
    proof_path = ep_dir / "proof.json"

    if mode == "none":
        # Visual + music/SFX driven skill (e.g., 16-bit pixel timelapse or harmony visualizer)
        cuts = [0.0]
        acc = 0.0
        for s in scenes:
            acc += float(s.get("duration", 4.5))
            cuts.append(round(acc, 3))
        proof = {"starts": cuts[:-1], "errors": "OK (music/SFX driven)", "pacing": "comfortable", "numbers": "visual"}
        proof_path.write_text(json.dumps(proof, ensure_ascii=False, indent=2), encoding="utf-8")
        return {"cuts": cuts, "duration": cuts[-1], "proof": proof}

    api_key = get_api_key()

    if mode == "single":
        acts = [s["spoken"] for s in scenes]
        full_script = "\n\n".join(acts)
        if lang == "th":
            check_neutral_thai(full_script, ep.get("allowGendered", False))
        (ep_dir / "script.txt").write_text(full_script, encoding="utf-8")
        if not voice_wav.exists():
            tts_wav(api_key, ep["voice"], ep["stylePrompt"], full_script, voice_wav)
        dur = len(read_wav_f32(voice_wav)) / SR
        if not proof_path.exists():
            proof = proof_and_align(api_key, voice_wav, scenes, lang)
            proof_path.write_text(json.dumps(proof, ensure_ascii=False, indent=2), encoding="utf-8")
        else:
            proof = json.loads(proof_path.read_text(encoding="utf-8"))

        valleys = find_silence_valleys(voice_wav)
        raw_starts = proof.get("starts") or []
        if isinstance(raw_starts, list) and len(raw_starts) == len(scenes):
            ts = [0.0] + [snap_to_valley(float(x), valleys) for x in raw_starts[1:]]
            # Sanity-enforce strict monotonic order
            if not (all(ts[k] < ts[k + 1] - 0.8 for k in range(len(ts) - 1)) and ts[-1] < dur - 0.8):
                lens = [len(a) for a in acts]
                tot = sum(lens)
                acc = 0
                ts = [0.0]
                for L in lens[:-1]:
                    acc += L
                    ts.append(snap_to_valley(dur * acc / tot, valleys))
        else:
            lens = [len(a) for a in acts]
            tot = sum(lens)
            acc = 0
            ts = [0.0]
            for L in lens[:-1]:
                acc += L
                ts.append(snap_to_valley(dur * acc / tot, valleys))
        cuts = ts + [round(dur + 0.35, 3)]
        return {"cuts": cuts, "duration": cuts[-1], "proof": proof}

    if mode in ("multi", "audio_illusion"):
        # Per-scene locked voice synthesis -> 100% millisecond-exact scene & dialogue alignment!
        speakers = ep.get("speakers", {})
        chunks = []
        cuts = [0.0]
        cursor = 0.0
        vocoded_sample = None

        if mode == "audio_illusion":
            secret_phrase = ep["secretPhrase"]
            if lang == "th":
                check_neutral_thai(secret_phrase)
            secret_wav = ep_dir / "secret_clean.wav"
            if not secret_wav.exists():
                tts_wav(api_key, ep["voice"], ep["stylePrompt"], secret_phrase, secret_wav)
            clean_secret = trim_edges(read_wav_f32(secret_wav), pad_ms=60)
            vocoded_sample = make_noise_vocoded_speech(clean_secret, n_bands=4)
            write_wav_f32(ep_dir / "secret_vocoded.wav", vocoded_sample)

        for i, s in enumerate(scenes):
            kind = s.get("audioKind", "speech")
            gap_s = float(s.get("postGap", 0.28))
            if kind == "vocoded":
                # Play the EXACT same vocoded WAV clip (+ optional intro speech before it)
                seg = np.zeros(0, dtype=np.float32)
                if s.get("spoken"):
                    if lang == "th":
                        check_neutral_thai(s["spoken"])
                    sw = ep_dir / f"seg_{i:02d}.wav"
                    if not sw.exists():
                        tts_wav(api_key, ep["voice"], ep["stylePrompt"], s["spoken"], sw)
                    seg = np.concatenate([trim_edges(read_wav_f32(sw)), np.zeros(int(SR * 0.32), dtype=np.float32)])
                seg = np.concatenate([seg, vocoded_sample, np.zeros(int(SR * float(s.get("countdownGap", 0.65))), dtype=np.float32)])
            elif kind == "secret_reveal":
                sw = ep_dir / f"seg_{i:02d}.wav"
                if not sw.exists():
                    tts_wav(api_key, ep["voice"], ep["stylePrompt"], s["spoken"], sw)
                intro = trim_edges(read_wav_f32(sw))
                clean_secret = trim_edges(read_wav_f32(ep_dir / "secret_clean.wav"), pad_ms=60)
                seg = np.concatenate([intro, np.zeros(int(SR * 0.28), dtype=np.float32), clean_secret, np.zeros(int(SR * gap_s), dtype=np.float32)])
            else:
                spk_key = s.get("speaker", "narrator")
                spk = speakers.get(spk_key, {"voice": ep.get("voice", "Charon"), "stylePrompt": ep.get("stylePrompt", "")})
                txt = s["spoken"]
                if lang == "th":
                    check_neutral_thai(txt, ep.get("allowGendered", False))
                sw = ep_dir / f"seg_{i:02d}.wav"
                if not sw.exists():
                    tts_wav(api_key, spk["voice"], spk["stylePrompt"], txt, sw)
                raw = trim_edges(read_wav_f32(sw), pad_ms=45)
                seg = np.concatenate([raw, np.zeros(int(SR * gap_s), dtype=np.float32)])

            chunks.append(seg)
            cursor += len(seg) / SR
            cuts.append(round(cursor, 3))

        full = np.concatenate(chunks)
        write_wav_f32(voice_wav, full)
        dur = len(full) / SR
        if not proof_path.exists():
            # Audit the stitched voice track for real pronunciation & pacing accuracy
            spoken_scenes = [s for s in scenes if s.get("spoken")]
            proof = proof_and_align(api_key, voice_wav, spoken_scenes, lang)
            proof["exact_turn_cuts"] = cuts
            proof_path.write_text(json.dumps(proof, ensure_ascii=False, indent=2), encoding="utf-8")
        else:
            proof = json.loads(proof_path.read_text(encoding="utf-8"))
        return {"cuts": cuts, "duration": round(dur, 3), "proof": proof}

    raise ValueError(f"Unknown voiceMode: {mode}")


if __name__ == "__main__":
    ep_json = pathlib.Path(sys.argv[1])
    out_dir = pathlib.Path(sys.argv[2])
    ep = json.loads(ep_json.read_text(encoding="utf-8"))
    res = synthesize_episode(out_dir, ep)
    print(f"SYNTH OK {ep['id']}: dur={res['duration']:.2f}s cuts={[round(x,2) for x in res['cuts']]} err={res['proof'].get('errors')}", flush=True)
