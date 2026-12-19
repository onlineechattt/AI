# Source (all 11 founder-* skills)

- Upstream: https://github.com/Jakeschincariol/founder-skill, commit fd9385b (6 Oct 2026), MIT licence
- Copied unchanged: skills/founder-{board,brand,cfo,competitors,consumer,launch,marketing,offer,ops,plan,pricing}
- Left out: .claude-plugin manifests, tests/ (29 tests passed before copying), README
- Scanned 19 Dec 2026: no hooks, no allowed-tools, no network calls; the Python scripts use only the standard library and write to ./founder/
- Note: founder-consumer starts up to 100 buyer sub-agents (20 with --quick), which uses a lot of Claude usage
- Overlaps with skills already installed: founder-offer ~ offers, founder-marketing ~ marketing-ideas/social/ad-creative
