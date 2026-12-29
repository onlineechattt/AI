# Source

- Upstream: https://github.com/itchampclub/AIhubSkill (.agents/skills/interactive-science-challenge-reel), commit c81cb70, MIT (third-party assets: see AIhubSkill-NOTICES.md)
- Copied unchanged with the upstream installer; it adds AIhubSkill-LICENSE.txt and AIhubSkill-NOTICES.md.
- Scan on 29 Dec 2026: no hooks, no eval/shell=True, no destructive commands, no hidden text. Voiceover scripts send the narration text to Google Gemini.
- Note: scripts/speak.py falls back to a Gemini key stored by the OpenBot app on macOS when GEMINI_API_KEY is not set. Set GEMINI_API_KEY to avoid this.
