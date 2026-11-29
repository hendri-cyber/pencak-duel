# pencak-duel

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/hendri-cyber/pencak-duel/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/hendri-cyber/pencak-duel/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

PENCAK DUEL — Two silat fighters. One village arena. Best of three rounds. Rangga (red, fast) faces Bima (blue, strong) at dusk in a village arena. A complete 2-player fighting game in a desktop browser: two fighters on one screen, health bars, jab/kick/special with distinct ranges, hit-stop, blocking, input buffering, best-of-3 rounds, local 2-player or vs CPU.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>

## How to play

| | Player 1 — Rangga | Player 2 — Bima |
|---|---|---|
| Move | A / D | Arrow Left / Right |
| Jump | W | Arrow Up |
| Block (hold) | S | Arrow Down |
| Jab — fast, short | F | K |
| Kick — longer, harder | G | L |
| Special — needs a full meter | H | ; (or /) |

P pauses, R restarts the match, M mutes. On the title screen, click **2 PLAYERS**, **VS CPU**, or **HOW TO PLAY** — or press Enter to start.

Rounds last 60 seconds; a round ends by KO or on the clock (higher health wins, a tie replays the round). First to 2 rounds takes the match.

Play it live:

```sh
node serve.ts
# open http://localhost:8080
```

## Screenshots

- `1-cover.jpg` — a kick lands mid-fight, sparks flying.
- `2-clash.jpg` — Bima blocks Rangga's kick.
- `3-special.jpg` — Rangga's Sapuan sweep lands at long range.
- `4-ko.jpg` — K.O.! Rangga takes the round, Bima down.

## Files

- `game/index.html` — page, canvas, HUD shell.
- `game/src/config.js` — every tuning number, colour and key mapping.
- `game/src/random.js` — seeded RNG; the same seed replays the same match.
- `game/src/fighter.js` — fighter state, moves, hitboxes, damage, hit-stop.
- `game/src/world.js` — match state: rounds, timer, KO/timeout, winner.
- `game/src/input.js` — keyboard and mouse, with an input buffer.
- `game/src/ai.js` — CPU autopilot and the shot-script driver.
- `game/src/audio.js` — WebAudio synth: thud, whoosh, clink, bell, gong.
- `game/src/render.js` — canvas drawing: stage, fighters, HUD, banners.
- `game/src/shots.js` — the four staged screenshot scenes.
- `game/src/main.js` — boot, fixed-step loop, screens, `?shot=` staging.
- `main.ts` — hand-in program (copies `game/` + `screenshots/`, writes the dossier).
- `vendor/makefun-game.ts` — the kit's library, unchanged.

Original game: original names, art, moves and sounds. Built for the
[make.fun](https://make.fun/) bounty
[Make the best two-player fighting game](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
