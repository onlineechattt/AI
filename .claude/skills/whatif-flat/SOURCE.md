# Source

- Upstream: https://github.com/APROChanel/whatif-flat (plugin/skills/whatif-flat), commit f18fd41 (23 Dec 2026), MIT
- Copied unchanged from the upstream folder. The upstream README, plugin manifests and marketplace files are not copied.
- Scan on 23 Dec 2026: no hooks, no postinstall, no allowed-tools. Network URLs appear only in documentation. The only subprocess call is `node --check` in scripts/whatif.py.
- Known gap: `checks/headcheck.mjs --help` fails with ERR_MODULE_NOT_FOUND. The repo ships no package.json, so the doctor and checks may need packages that are not listed. Not fixed here.
- Depends on Lemo-Opuscar for some production steps (the skill is described as an APROChanel workflow for Lemo-Opuscar). Blender is optional.
- Work in a fresh project folder outside this skill folder, as SKILL.md asks.
