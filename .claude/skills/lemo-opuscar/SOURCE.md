# Source

- Upstream: https://github.com/lemomo-ai/lemo-opuscar (plugin/skills/lemo-opuscar), commit 439b98a, 26 Nov 2026
- Files copied unchanged: `SKILL.md`, `scripts/setup.sh`
- Licence: code MIT; docs and films CC-BY-NC-4.0 (see upstream LICENSE and REUSE.toml). The CC-BY-NC part is non-commercial: check it before using a film's own material in ads or for sale.
- This folder is only the launcher. On first use `setup.sh` clones the style library (default `~/lemo-opuscar`) from the upstream main branch and updates it on every run, so the library is NOT pinned to the commit above.
- Scanned 18 Dec 2026 before install: no hooks, no postinstall, no telemetry. `deps` installs npm packages (playwright-core, three) and Python packages (numpy, scipy, edge-tts, faster-whisper, kokoro-onnx, numba and others). Large asset packs come from GitHub releases with a sha256 check.
- Needs ffmpeg 7+ (the cloud session has 6.1, so rendering there is untested), Node 20+, Python 3.11+.
