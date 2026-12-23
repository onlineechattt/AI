# Working with the kit

All paths here start at the folder containing SKILL.md. Use Python 3.11+ (`python3` on many Macs). For Windows shell commands use Git Bash. Use a new directory outside the installed skill for each short.

## Setup without a film

```sh
python scripts/whatif.py doctor
python scripts/whatif.py check demo
```

The first command inspects the included files and optional tools. The second parses the demo source with Node. Neither starts a film. If you want the silent interactive preview, run `python -m http.server 8080 --bind 127.0.0.1 --directory demo` and open [the preview](http://127.0.0.1:8080/preview.html). The menu switches between the short, the village plate, pose changes and an expression sheet. Stop the server with Ctrl+C.

## Author a project

Use `python scripts/whatif.py init "/absolute/path/to/new-project"`. The destination must be new. The helper copies a blank page, rig v3 as rig.js, the detailed engine, sets, UI helpers, Kanit, build tools and a starter score. It never copies over an existing film. Claude authors the new film.js and cast.js in that folder.

- **Entry point**. The canvas id is `c`. Import `loadFonts, resetTexts, subtitle, namePin` from `./engine.js` and `person, act` from `./rig.js`. Use ES modules. The local server must expose `/core/lib.js`. That math helper is bundled in each project.
- **Cast**. Export `CAST` from cast.js. Each actor may set `age, build, shirt, pants, hair, hairStyle, skin, face`. Read the pose names in rig.js. Prototype with a stable seed and one clear pose at each story beat.
- **Time**. Define `window.DUR` in seconds and `window.EV` as sound cues. Assign `window.render = t => { … }`. Clear transforms, reset text bounds and draw from absolute time every call. Finish with `await loadFonts()`, draw time zero and set `window.READY = true`. For playback in a normal browser add a requestAnimationFrame loop only under an explicit query flag such as `?play=1`. Deterministic export needs the renderer to control time.
- **Labels**. Give `person` a fresh `head` object in the options. After drawing, call `namePin(ctx,t,start,end,label,head.x,head.y-head.r)` in the same space. Apply the camera transform to the coordinates if drawing after restoring the camera. Keep the English translation shorter than its Thai line.
- **Sound**. The initial mix.py accepts cues like `{type:'pop',t:1.2,gain:0.3}`, plus tick, thump and whoosh. The neutral instrumental bed works with timelines up to 180 seconds. Adapt it for the story. Narration is a separate track. The zombie demo has its own 20-second score and an older subtitle API.
- **Review**. Expose `window.SHOTLIST = () => shots` and `window.SHOTGAPS = () => checkShots(shots,window.DUR)` with `checkShots` imported from shots.js. Each shot is `[name,start,end]`. See [page checks](checks/README.md). Run `python scripts/whatif.py check "/absolute/path/to/new-project"`. This checks source files only.

## Example calls inside render(t)

```js
const head = {}
const keys = [[0,'idle'],[0.6,'think'],[2.2,'gasp'],[3.7,'point']]
person(ctx, 535, 1210, 1.6, {
  ...CAST.host, t, head, seed: 9, P: act(t, keys, {seed: 9}),
  emo: t < 2.2 ? 'worry' : 'shock'
})
namePin(ctx, t, 0, 5, 'LEVEL 2', head.x, head.y - head.r)
subtitle(ctx, t, 0.2, 3.6, 'ถ้าเวลาหยุดเดิน', ['เวลา'], 'What if time stopped?')
```

See [acting.js](demo/detail/acting.js) for a complete timing example and [village.js](demo/detail/village.js) for placement using Blender marks. Their imports use rig_cast3.js directly. The initialization helper gives this file the name rig.js.

## Optional MP4 toolchain

Use Git, a shell, Node 20+, FFmpeg 7+ including ffprobe, and Python 3.11+ or uv. Lemo-Opuscar runs the headless browser and audio pipeline. Use an existing install if present. For a new local install only, run the following in Git Bash on Windows or a POSIX shell.

```sh
git clone --depth 1 https://github.com/lemomo-ai/lemo-opuscar.git "$HOME/lemo-opuscar"
cd "$HOME/lemo-opuscar"
sh plugin/skills/lemo-opuscar/scripts/setup.sh deps
```

Set `LEMO_OPUSCAR_HOME` for a custom library location. A Claude web session cannot assume access to the user's local tools. Use available tools in the session or export the complete source ZIP for local use.

From the project directory run `sh build.sh`. New projects output `build/film.mp4`. The demonstration uses `sh demo/build.sh` from the skill directory and outputs `build/whatif-zombie.mp4` by default. Set `OUT` to an absolute writable folder to keep output outside an installed skill. Lower `WORKERS` to 1 on a small machine. Inspect duration and both streams with ffprobe. See [the renderer setup guide](https://github.com/lemomo-ai/lemo-opuscar/blob/main/TECHNIQUE.md).

## Optional Blender plates

The village preview already includes its background and projected marks. To author another set, work on copies of [sample_village.py](demo/detail/blender/sample_village.py) and kit.py. Use a fresh output prefix and Blender in background mode. The camera saves screen positions and the projected height of a 1.75 m person for staging. A regenerated camera needs new marks.
