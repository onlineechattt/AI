# Source

Skill files copied from https://github.com/JuneYaooo/rea-video at commit 172c32d (Apache-2.0).

The skill needs the `rea-video` command-line tool, which is not stored in this repo. Install it once per session (needs Python 3.10+ and ffmpeg):

    python3 -m venv /tmp/rv-venv && /tmp/rv-venv/bin/pip install -q "rea-video[ocr] @ git+https://github.com/JuneYaooo/rea-video@172c32d"
    export PATH=/tmp/rv-venv/bin:$PATH

Notes for this environment:
- First run downloads sound-separation models (~216 MB) to ~/.cache/rea-video. The face model download is blocked here (403); the tool falls back without it.
- Local speech recognition (`[asr]` extra) covers Chinese, English, Japanese, Korean and Cantonese only, not Thai. For Thai speech, transcribe with the ElevenLabs connector instead.
- Without a VLM key the tool judges shots from pixel statistics only; Claude should review the frames itself (`rea-video review` / `apply-review`), as SKILL.md describes.
