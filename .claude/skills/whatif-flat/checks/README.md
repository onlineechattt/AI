# Optional page checks

The checker scripts run on your computer with the Lemo-Opuscar renderer. Set `LEMO_OPUSCAR_HOME` if you keep it outside your home directory. Use an absolute project path.

```sh
node checks/shotcheck.mjs "/absolute/path/to/project" --size 1080x1920
```

The zombie demonstration supports the shot check. Other checks inspect instrumented projects. Select the ones whose inputs your page provides. Each script describes its data structures in its opening comments.

| Script | Input | Checks |
| --- | --- | --- |
| shotcheck | SHOTLIST(), SHOTGAPS(), DUR | gaps and overlaps |
| subcheck | SUBS | Thai word boundaries and highlight conflicts |
| layoutcheck | TEXTBOX(), PANELS(), TEXTSTYLES() | bounds and overlaps |
| contrastcheck | TEXTSTYLES() | contrast and halos |
| headcheck | HEADS(), TEXTBOX() | text crossing a face |
| footcheck | FEET_AT(t) | footing, vertical drift and repeated seeks |
| layercheck | LAYERS_AT(t) | actors and obstacles in depth order |
| motioncheck | POSES_AT(t), TRACKS_AT(t) | abrupt moves |
| facecheck | rig.js and cast.js exporting CAST | character face colors |

A missing hook leaves that check unverified. Inspect actual frames and audio as well. Never run project code from an untrusted archive without reviewing it.
