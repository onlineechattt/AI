# Source

`kit/` and `skills/breakdown/` are copied from https://github.com/artemnovitckii/claude-animation-skills at commit e225238 (MIT, Artem Novitckii). Only the breakdown skill was taken; the skill finds this kit at `<skill>/../../kit`.

## Setup in a cloud session

`setup.sh` fetches GSAP from cdnjs, which this environment blocks, and downloads its own Chromium. Use this instead (GSAP 3.12.5 from npm is the same file):

    cd .claude/kit && npm install --no-audit --no-fund
    mkdir -p vendor && T=$(mktemp -d) && (cd $T && npm pack -s gsap@3.12.5 && tar xzf gsap-3.12.5.tgz) && cp $T/package/dist/gsap.min.js vendor/

Then build with the preinstalled browsers:

    PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 .claude/skills/breakdown/build.py <spec.json> --snap 3.8

Thai labels render with a fallback font (the kit's fonts are Latin only).
