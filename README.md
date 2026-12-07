# Pip and the Lighthouse Lamp

[![Make.Fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/hongvi8876/point-click-game-dec6/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/hongvi8876/point-click-game-dec6/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete original point-and-click game, built for the Make.Fun bounty
**best-point-and-click-game-20261206-2000** ($100 total, 50 paid places, free
entry; entries open Mon 2026-12-07 03:00 +07 and close Tue 2026-12-08 03:00 +07).
It plays offline in a desktop browser from its own files — no network request,
no build step.

## The game

Old Maren, the lighthouse keeper, is away for the night, and the great lamp
has gone dark. You are **Pip**, her apprentice, keeper for one night. Rain
hammers the round window, ships are out there looking for the light, and the
lamp room holds everything you need — if you remember what Maren wrote down.

One painted scene, one evening, one job: relight the lamp.

- **A painted scene with a character** — the lamp room at dusk, drawn entirely
  in canvas: the stormy sea beyond the round window, the keeper's desk, the
  brass lamp, and Pip in his yellow coat and red scarf, readable by silhouette.
- **Three hotspots that look usable** — the Great Lamp, the Logbook, and the
  Round Window. Each glints; hovering one draws a dashed ring and a cursor
  label that says what will answer back ("Unlock the housing", "Read the
  logbook", "Look outside").
- **A dialogue line** — Pip talks through the evening in the dialogue bar, and
  what he says changes as the room remembers: the logbook gains a new note
  after each step, and the window shows a breaking storm once the lamp is lit.
- **An inventory strip with two objects** — the Brass Key and the Matches,
  carried from the start. Click one to hold it (or press 1 / 2), then click
  the lamp to use it.
- **Walking that answers at once** — click a hotspot and Pip walks over to it
  before using it; click another while he walks and he turns around.
- **Sounds, synthesised** — a click, an unlock clunk, a match strike and a win
  chime, all made with WebAudio. No sound files.

## How to play

1. Click the **Great Lamp**. It is locked — Pip tells you the brass key should fit.
2. Click the **Brass Key** in your pocket (or press `1`), then click the lamp.
   Pip walks over, the key turns, and the housing swings open.
3. Click the **Matches** (or press `2`), then click the lamp. The wick
   catches, the beam swings out to sea, and the light is back.
4. Along the way, click the **Logbook** to read Maren's notes — it remembers
   what you did — click the **Round Window** to watch the storm, and click
   **Pip** himself to hear what he is thinking.
5. When the lamp is lit, the win banner shows your time and moves. Press `R`
   to play again.

Controls: mouse to click everything; `1` / `2` hold the key / matches;
`Esc` puts an object away or closes the logbook; `R` restarts.

## Deliverables

- `main.ts` — the hand-in program (Node 22, standard library only): copies
  `game/` and `screenshots/` to `/output` and writes `dossier.json` with
  `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the kit's copy, unchanged.
- `game/` — the playable game as static files: `index.html` plus
  `src/config.js` (stage, palette, hotspots, items), `src/random.js` (seeded
  weather), `src/world.js` (puzzle state and rules), `src/render.js` (the
  painting), `src/input.js` (mouse and keyboard), `src/audio.js`
  (synthesised sounds), `src/shots.js` (screenshot scenes), `src/main.js`
  (canvas, loop, wiring).
- `screenshots/` — 4 real renders of the game's own code, taken in desktop
  Chrome: `1-start.jpg` (the evening begins), `2-play.jpg` (housing open,
  matches in hand), `3-clue.jpg` (the logbook), `4-end.jpg` (the light is back).
- `serve.ts` — a tiny static server for local play (`node serve.ts`, then
  open http://localhost:8080).
- `shots.json` — the `?shot=` scenes behind the screenshots.
- `LICENSE` — MIT.

## Play it locally

```
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. The screenshots were
taken the same way, with `?shot=start|play|clue|end` staging each scene.

## Verify the hand-in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Then check the kit: `node <kit>/cli/makefun.mjs check best-point-and-click-game-20261206-2000`
(or the equivalent kit command) from the repository root.

## Originality

Every name, character, line of dialogue and pixel of art is original to this
entry. Pip, Maren, the lighthouse and its lamp room were invented for this
game; no existing commercial game, character, artwork or music is copied.
