# Floodlit Final

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/bowxxx/soccer-game-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/bowxxx/soccer-game-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Bounty: [Make the best soccer game](https://make.fun/bounty/best-soccer-game-20261207-1600)

A complete 7-a-side soccer final in the browser: Garuda in blue against
Volcano in red, under floodlights, in a packed bowl with advertising boards,
a live scoreboard and a 90-minute clock (two real minutes). The match ends,
a winner lifts the Floodlit Cup, and R starts the rematch.

## The match

- Two full teams with goalkeepers, defenders, midfielders and forwards, each
  named and numbered, holding a formation that slides with the ball.
- Opponents press the carrier, cover runs, and counter-attack; goalkeepers
  track the ball, rush close threats, parry hard shots and distribute quickly.
- Real restarts: kick-offs after goals, throw-ins, corners and goal kicks,
  with banners and live commentary for every big moment.
- Posts bounce, tackles win the ball back, and the HUD tracks the score,
  the clock, shots and possession for both sides.

## How to play

- **WASD / arrow keys** move the ringed Garuda player, **Shift** sprints.
- **Space** passes to the best-placed teammate in the direction you face;
  **click a teammate** to pass straight to them.
- **K** shoots, **J** tackles or switches to the nearest teammate.
- **R** restarts the final. Sound is procedural WebAudio (crowd, whistle,
  kicks, post, goal roar) and starts after your first input.

Everything is drawn with canvas code — no image files, no libraries, no
network requests. Serve `game/` with any static server and open `index.html`.

## Layout

- `game/index.html` + `game/style.css` — the page frame.
- `game/src/config.js` — pitch geometry, teams, formations, names.
- `game/src/world.js` — match simulation: AI, ball, goals, restarts, clock.
- `game/src/render.js` — stadium, striped pitch, players, HUD, banners.
- `game/src/input.js` — keyboard and mouse control.
- `game/src/audio.js` — procedural crowd, whistle and goal sound.
- `game/src/shots.js` — deterministic screenshot scenes.
- `game/src/main.js` — boot and frame loop.
- `main.ts` — copies `game/` and `screenshots/` out and writes `dossier.json`.

## License

MIT — see `LICENSE`.
