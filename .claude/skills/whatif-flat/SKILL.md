---
name: whatif-flat
description: "Make or revise What-If Flat animated shorts in APROChanel's style. Use when someone requests a What If animation, a Thai hypothetical explainer, an episodic short with puppet actors, illustrated captions or floating status labels, or says ทำคลิป What if, การ์ตูนถ้า, or ทำแบบวัดระดับ. Supports Canvas 2D, optional Blender background plates and Lemo-Opuscar MP4 export. For a setup check, verify the package without making a film."
---

# What-If Flat

Use this directory as the kit root. All paths below are relative to it. Work in a fresh, writable project directory outside the installed skill. Keep the installed kit read-only.

## Decide what was requested

- **Install, verify, or explain**. Read [STYLE.md](STYLE.md) and check the bundle with `python scripts/whatif.py doctor` if code execution is available. Report the kit and optional tools separately. Never start a film for these requests.
- **Plan or script only**. Deliver just the requested material.
- **Create a film**. One topic is enough. Handle the writing, design, code, preview, checks, export and handoff yourself. Infer minor details. Ask only for a missing essential input, an action that needs permission, or a decision the requester explicitly reserved. Honor any requested approval step. Do not publish the film, spend credits or transmit unpublished material to a third party automatically.
- **Revise**. Preserve the user's original files. Work in a new version of the project and verify the altered time ranges.

## Direct the film

1. Read [STYLE.md](STYLE.md). Follow the user's language and requested length. With no other constraints use vertical 1080 × 1920, 30 fps, a short self-contained premise, a visible consequence and a payoff. Use Thai main captions with concise English below for Thai stories. For a new series episode carry forward only the characters, statuses and events available in the user's material.
2. Write the script, a timed shot list, the cast and a short continuity record. Put the central question on screen early. Make the answer visible through an action, a reaction and a change in the scene. Separate invented story rules from real facts. Verify factual claims with primary sources when possible. Use original characters, owned references, and appropriately licensed assets.
3. For a status-based episode, plan the name and status above each head, the change that triggers the next beat, the episode badge and the closing question. Use actual acting poses and camera staging. Keep the viewer able to tell who did what at phone size.

## Build from the installed files

1. Read [DEMO.md](DEMO.md) for the interfaces. Run `python scripts/whatif.py init "<absolute-new-project>"` with the script's absolute path when outside the kit. If Python cannot run, copy the listed modules into an editable project using the available file tools. Do not use the demonstration story as the user's result.
2. Write the project's `film.js`, `cast.js`, timed dialogue, backgrounds and sound cues for the brief. The init command provides an entry page, character rig, scene helpers, Thai/Latin fonts and timing checks. Make the cast look and move differently. Use `act(t, keys)` and `person(ctx, x, y, scale, options)`. Use the rig's measured head position for labels. Drive subtitles, dialogue timing, overlays and sound from the same seconds-based timeline. Expose the page interface in [DEMO.md](DEMO.md).
3. For the hybrid look, compose live 2D actors over Blender stills. Use the bundled village setup as a technical example. Render new plates only if the environment supports Blender. For a flat or portable result, use the supplied Canvas sets and draw new props in code. Keep lighting, contact shadows, occlusion and depth consistent.
4. Run `python scripts/whatif.py check "<project>"`. When possible, test the page in a browser and inspect frames at cuts and at the largest gestures. Use the applicable [checks](checks/README.md). Correct visible faults before delivering.
5. When a film is requested, export MP4 if the runtime supports it. Use the project's `build.sh` from Git Bash or a POSIX shell, with the Lemo-Opuscar renderer described in [DEMO.md](DEMO.md). Adapt or write a project-specific `mix.py`. Preserve supplied audio and align the cuts to it. A synthetic score is available without credentials. Never imply a voice was recorded if there is none.
6. For hosted Claude sessions, check the tools and file access actually available. If MP4 export is unavailable, finish the editable Canvas project, provide a ZIP with the exact local preview and export commands, and clearly state which step was not run. If code execution is disabled, provide source as text and disclose the limit. Do not claim to have installed or rendered anything you cannot verify.

## Handoff

Give the finished output first, then the editable files and a short list of checks actually run. Include duration, dimensions, audio coverage, any unverified items and credits. In a continuing series update the local continuity record. Keep new work separate from the skill and the Lemo-Opuscar checkout.
