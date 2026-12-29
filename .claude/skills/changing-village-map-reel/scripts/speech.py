"""Only the voice command generates speech. Each invocation sends a full take."""

import os, sys, base64, json, wave, subprocess, urllib.request, urllib.error, re
from pathlib import Path


def pieces(d):
    return [s for r in d["scenes"] for s in r]


def narration(d):
    return "\n".join(" ".join(r) for r in d["scenes"])


def ask(model, parts, config):
    data = json.dumps(
        dict(contents=[dict(parts=parts)], generationConfig=config)
    ).encode()
    req = urllib.request.Request(
        "https://generativelanguage.googleapis.com/v1beta/models/"
        + model
        + ":generateContent",
        data,
        {
            "Content-Type": "application/json",
            "x-goog-api-key": os.environ["GEMINI_API_KEY"].strip(),
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=250) as r:
            return json.load(r)["candidates"][0]["content"]["parts"][-1]
    except urllib.error.HTTPError as e:
        raise RuntimeError("Gemini HTTP %s, no automatic retry" % e.code) from None


def duration(f):
    return float(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "csv=p=0",
                str(f),
            ]
        )
    )


def synth(d, out):
    prompt = narration(d)
    if "WRITE " in prompt:
        raise ValueError("Write the new script first")
    assert not any(t in prompt for t in ["ครับ", "ค่ะ", "คะ"])
    cfg = {
        "responseModalities": ["AUDIO"],
        "speechConfig": {
            "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": d["voice"]}}
        },
    }
    take = ask(
        "gemini-2.5-flash-preview-tts", [dict(text=d["style"] + "\n\n" + prompt)], cfg
    )["inlineData"]
    assert "24000" in take["mimeType"]
    pcm = base64.b64decode(take["data"])
    with wave.open(str(out), "wb") as w:
        w.setparams((1, 2, 24000, 0, "NONE", ""))
        w.writeframes(pcm)
    print(out, duration(out), flush=True)


def proof(d, f, target):
    phrases = pieces(d)
    msg = (
        'Listen critically to this recording at original speed. Verify EACH tone, vowel and final consonant, omissions, additions, odd pitch, pauses, unclear or clipped syllables. Report actual audible differences with exact times. Also check for bursts/tail or music masking speech. Answer JSON {"issue":"OK or explain in Thai","voice":"brief description","start":[onset in decimal seconds, e.g. 0.12,1.13,2.04,... for each segment], "end": decimal second last syllable ends}. Strictly '
        + str(len(phrases))
        + " start numbers, separators are not pauses. Script:\n"
        + " | ".join(phrases)
    )
    a = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(f),
            "-ac",
            "1",
            "-ar",
            "24000",
            "-b:a",
            "112k",
            "-f",
            "mp3",
            "-",
        ]
    )
    r = ask(
        "gemini-flash-latest",
        [
            dict(text=msg),
            dict(
                inlineData=dict(
                    mimeType="audio/mpeg", data=base64.b64encode(a).decode()
                )
            ),
        ],
        {"responseMimeType": "application/json"},
    )
    target.write_text(r["text"], encoding="utf-8")
    p = json.loads(r["text"])
    print(
        f, p["issue"], p["voice"], len(phrases), len(p["start"]), p["end"], flush=True
    )


if __name__ == "__main__":
    op, source, a, *rest = sys.argv[1:]
    d = json.loads(Path(source).read_text(encoding="utf-8"))
    out = Path(a if op == "voice" else rest[0])
    if out.exists():
        sys.exit("Choose a fresh output path")
    if op == "voice":
        synth(d, out)
    elif op == "proof":
        proof(d, Path(a), out)
    else:
        sys.exit("Use voice CASE TAKE or proof CASE TAKE REPORT")
