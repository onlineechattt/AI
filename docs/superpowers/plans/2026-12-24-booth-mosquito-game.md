# Booth mosquito game: implementation plan

> Executed natively in one session with superpowers:executing-plans conventions.

**Goal:** A touch-screen booth game, "ช่วยเบบี๋ไล่ยุง", that draws passers-by to the lil bulle booth.
**Architecture:** Static site in `booth-game/`. Pure logic (`engine.js`, `flow.js`, `stats.js`) is separate from `main.js`, which draws with DOM/SVG. A service worker makes it work offline.
**Tech stack:** Plain HTML/CSS/ES modules, `node --test`, Playwright for the browser check.
**Spec:** `docs/superpowers/specs/2026-12-24-booth-mosquito-game-design.md`

## Global constraints
- Touch nothing outside `booth-game/` and `docs/`. No deploy.
- Round 20 s, countdown 3 s, result returns to attract after 20 s idle, staff hold 3 s.
- Stars: 1 always, 2 at 10, 3 at 18. No efficacy claims. No personal data. Sound off by default.

## Review focus
1. A child still tapping when time runs out must not restart the game: replay button locked for the first 1.2 s.
2. Broken or blocked localStorage must not stop the game.
3. Rotating the tablet mid-round keeps mosquitoes on course (positions are relative to the baby).
4. Several fingers at once each count, and one tap never removes two mosquitoes.
5. Staff page left open returns to the attract screen (60 s).

## Tasks
- [x] 1. `engine.js`: `geometry(w,h)`, `createGame(random)`, `tick(game,dt)`, `tap(game,x,y,geo)`, `bugPosition(bug,geo)`, `stars(score)`; tests in `tests/engine.test.mjs`
- [x] 2. `flow.js`: `createFlow()` with `tick(dt)`, `tap()`, `replay()`, `openStaff()`, `home()`; tests in `tests/flow.test.mjs`
- [x] 3. `stats.js`: `createStore(storage, now)` with `bump`, `days`, `clear`, `sound`; tests in `tests/stats.test.mjs`
- [x] 4. Screens, artwork, sound, offline support, `README_TH.md`; checked by `tests/browser.mjs`
