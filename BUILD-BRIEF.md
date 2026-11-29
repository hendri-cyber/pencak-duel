# BUILD BRIEF — PENCAK DUEL (best-two-player-fighting-game-20261129-1200)

Prepared pre-open by a planning session (29 Nov 2026 ~02:10 WIB). This brief is
PROSE DESIGN ONLY — it contains NO entry code, deliberately. The build session
must write every line of entry code fresh, in its own session, after opening.

## 0. STOP — timing blocker (read first)

- Competition opens **29 Nov 2026 19:00 WIB** (opensAt `2026-11-29T12:00:00Z`).
  Deadline **30 Nov 2026 19:00 WIB** (`2026-11-30T12:00:00Z`). 24-hour window.
- This brief was written BEFORE opening (planning session started 29 Nov 02:03 WIB).
  Under the transcript gate (`thinking_in_window`), every session timestamp must
  fall between the competition's opening and the entry's receipt time.
  **Code written before the opening is UNUSABLE for this entry** (standing skill).
- The build session MUST start at/after 19:00 WIB 29 Nov, in a NEW session, and
  write ALL entry code fresh in that session. Do NOT copy code from any pre-open
  draft (there is none — this brief holds design in prose only).
- The build session MUST re-verify opensAt / deadline / fee / escrow /
  submissionCount live before building.

## 1. Deep reset findings (verified from live API + kit, 29 Nov ~02:05 WIB)

- Bounty: "Make the best two-player fighting game",
  slug `best-two-player-fighting-game-20261129-1200`, sponsor make.fun (verified),
  category Games, skills JavaScript / Game design / HTML5.
- Prize: **$100 total, 50 paid places** — 1st $20, 2nd $11, 3rd $7, 4th $5,
  5th $3, 6th–14th $2 each, 15th–50th $1 each. Paid in USDC on Solana.
  Escrow funded (potUsd $100.00). **Entry fee $0.00 — verified live.**
- Entries: **0 submissions** at check — the field is empty (first-mover advantage).
- Blind rounds: 4, cutoffs (WIB 30 Nov) **01:00 / 07:00 / 13:00 / 19:00 (final)**.
  Submit before 07:00 WIB 30 Nov to catch round 2 (round 1 at 01:00 is too
  early for a full build).
- Judge: AI pairwise (z-ai/glm-5.3-flash, superbot high effort), one contact
  sheet of screenshots + source outline. Criteria, most important first:
  1. Complete 2P fighting game in screenshots: two fighters on one screen,
     health bars, moves with ranges, a round that ends with a winner.
  2. Fun and depth: moves with distinct reach and recovery, a match-up you can
     learn, rounds that reward reading your opponent.
  3. Feel and polish: hits that stop the action for a frame (hit-stop), a block
     that reads, inputs that come out when you mean them.
  4. Look and originality: fighters distinct in silhouette and colour, a stage
     that never fights the sprites, hit sparks that land. No commercial copies.
  5. Structure: source split into files with one clear job each, named for
     what they do.
- Dev heat: entry plays the 4 fixed house games, then 2 rounds of 4 vs house
  games + ladder rungs: 12 games, 24 judge calls. Final: top 200 dev board →
  3 Swiss rounds + playoff top 40. Top 3 held ≤30 min for team review.
- Gate (sealed scorer; main.ts runs Node 22 stdlib-only, no network, 10 s/run,
  runs twice, must be deterministic): game/ ≤993 files/dirs and ≤48 MiB;
  index.html ≤1 MiB; every reference a `data:` URI or a file inside game/;
  3–4 screenshots, each ≤256 KiB, long side ≤1280 px, short side ≥480 px;
  dossier.json = buildDossier output, ≤1.5 MiB; vendor/makefun-game.ts unchanged.
- Transcripts required. Bundle with `--no-discover` + five-facts flags
  (`--harness/--provider/--model/--effort/--mcp none`) + `--muse-usage`.
  thinking_reproduces ≥30% authored; thinking_revised (a file from ≥2
  messages); thinking_own_work (no other entry's code, no downloaded public
  code ≥100 lines / 40%).
- Top 1–10 study: THIS bounty has 0 entries. Analogous past game bounties
  (user's own): cooking SATE BARA (3D, polished) rank 254/5,848; flight
  MERAPI ASH RUN 5,633/6,258; turkey-run 1,610 → 7,060; heist COLD AISLE
  screened out 4,435 (dark, hard-to-read). Pattern: the AI judge rewards
  bright, instantly-readable, complete games; dark / complex / 3D-heavy
  underperforms. → Build BRIGHT 2D canvas, big readable HUD, all required
  elements visible in EVERY shot. Do NOT do 3D.
- Starter (Block Dodger, dodge/collect) is NOT a fighting game — its dossier
  is byte-for-byte house game #2. Do NOT submit the starter. Use only its
  layout pattern (main.ts, serve.ts, shots.js, shots.json, game/src/* split).

## 2. 8-skill loop outcomes

1. host-profiler — make.fun house bounty; AI judge comparing pairwise by
   screenshots + source outline. Jargon: "desktop browser", "static files",
   "no network request", "keyboard and mouse", "two fighters on one screen",
   "health bars", "moves with ranges". What wins: a game that reads instantly
   in a 1280×720 still.
2. brief-decoder — hard reqs listed in §1. Risks: pre-open session = gate
   fail; any network request = DQ; commercial copy = loses; screenshots not
   of the game = refuse; repo created before open = refuse.
3. angle-generator — A classic boxer vs kickboxer (rel 5 / uniq 2 / feas 5
   = 12). **B PENCAK DUEL — Indonesian silat fighters (5/4/4 = 13) CHOSEN.**
   C full game + CPU AI + combos + training mode (5/4/3 = 12).
4. bounty-hunter — GO: brief clear, fit good, fee $0, escrow funded,
   $100 top-50. Field empty. Lesson: bright + readable beats spectacle.
5. time-boxer — 24 h window from 19:00 WIB 29 Nov. Build session:
   production 19:00–02:00, polish+audit 02:00–06:00, submit ~06:00 WIB
   30 Nov (round 2 cutoff 07:00). Buffer ≥2 h before the 19:00 deadline.
6. anti-ai-polisher — README/dossier: concrete numbers (1280×720, 4 shots,
   2 fighters, 6 actions, best-of-3, 60 s rounds); no slop words
   (delve / seamless / elevate / ...); active voice.
7. pitch-packager — README opens with hook + one-liner + 3-point summary +
   how-to-play; the 4 screenshots are the pitch; the cover shows both
   fighters + health bars + a hit spark + the timer.
8. postmortem-coach — pre-mortem: heist dark/readability; cooking 254
   despite 3D polish; turkey-run round drift. Post-result: compare with
   winners, log 1–2 gaps, update the playbook.

## 3. Game design — PENCAK DUEL

Theme: two pencak silat fighters at dusk in a village arena. Original names,
art and moves. No commercial copy.

- Fighters (asymmetric match-up to learn):
  - P1 "Rangga" — crimson/red, fast. Jab quick/short/low damage; kick medium;
    special "Sapuan" (sweep, long reach, slow recovery, high damage). Lower
    health (100) but faster walk and faster recovery.
  - P2 "Bima" — deep blue, strong. Jab slower; kick long reach, high damage,
    slow recovery; special "Tendangan Berputar" (spinning kick, longest reach,
    longest recovery, highest damage). Higher health (120) but slower.
  - Distinct silhouettes: Rangga tall/lean with headband + sash; Bima
    stocky/broad with shoulder wrap. Distinct colours (red vs blue) and
    distinct stance poses.
- Moves (each fighter): Jab (fast, short reach, ~6 dmg, short recovery),
  Kick (medium reach, ~10 dmg, medium recovery), Special (long reach, ~18 dmg,
  long recovery, costs a full special meter or a ~5 s cooldown), Block (hold:
  damage reduced to ~1, readable guard pose + blue spark), Jump, Walk
  left/right. Hit-stop: freeze ~4 frames on a hit, ~7 on a special/KO.
  Input buffer: queue the next move during recovery (inputs come out when
  you mean them).
- Rounds: best-of-3, 60 s timer per round. A round ends by KO (health 0) or
  timeout (higher health wins; a tie replays the round). Round-end banner
  ("K.O.!" / "TIME!") + winner announced ("RANGGA WINS — ROUND 1"). Match-end
  screen: champion + "Press R to rematch".
- HUD: health bars top (P1 left red, P2 right blue, draining with a white
  "recent damage" trailing bar), fighter names, round pips (best-of-3),
  centre timer (big), special meters under the health bars. Controls hint at
  the bottom of the title screen.
- Controls: P1 — A/D move, W jump, S block, F jab, G kick, H special.
  P2 — arrow keys move/jump/block, K jab, L kick, ";" (or "/") special.
  Pick keys that do not conflict; document them on the title screen and in
  the README. Mouse: title-screen buttons (Start 2P, Start vs CPU, How to
  play), click to start/restart. P pause, R restart/rematch, M mute.
- Modes: 2P local (default) + vs CPU (P2 driven by the autopilot AI:
  approach when far, attack in range, block sometimes, retreat at low health).
  The autopilot is also the shots.js driver.
- Stage: dusk village — warm gradient sky (orange to purple), silhouetted
  houses + palm trees + torches with flickering glow, a ground line, a muted
  dark background so the bright fighters pop. The stage never fights the
  sprites.
- Fighters drawn as vector canvas art (no external assets): body parts as
  rounded shapes with distinct colours, animated poses (idle bob, walk, punch
  extend, kick extend, block guard, hit recoil, KO fall). Hit sparks: bright
  starburst + particles + a small screen shake. Keep damage numbers subtle or
  skip them — readability first.
- Sounds: WebAudio synth only (no files): punch thud, kick whoosh, block
  clink, KO gong, round bell. A small synth module; M mutes. (The judge
  cannot hear, but completeness + the source outline show it.)
- Determinism: seeded RNG (own random.js); fixed timestep 1/60; no
  Date.now() / Math.random() in the simulation (keep particles seeded too,
  or exclude particles from shot staging). Shots staged via `?shot=` + seed.

## 4. File structure (one clear job each; names are what the judge outline shows)

- game/index.html — page, canvas, HUD shell (title "PENCAK DUEL").
- game/src/config.js — every tuning number + colours + key mappings in one place.
- game/src/random.js — seeded RNG.
- game/src/fighter.js — fighter state, moves (jab/kick/special/block),
  hitboxes, damage, recovery, hit-stop.
- game/src/world.js — match state: rounds, timer, KO/timeout, winner, reset;
  steps the simulation.
- game/src/input.js — keyboard + mouse input, action queue/buffer,
  per-player mappings.
- game/src/ai.js — CPU autopilot (approach / attack / block / retreat) and the
  shot-script driver.
- game/src/audio.js — WebAudio synth (punch / kick / block / bell / gong).
- game/src/render.js — canvas drawing: stage, fighters (poses), health bars,
  timer, sparks, banners, title/KO screens.
- game/src/shots.js — stageShot(name, world): deterministic staged scenes
  (cover / clash / special / ko) via seeded autopilot + scripted inputs;
  sets window.__shotReady after 2 paints.
- game/src/main.js — boot + fixed-step loop + screens (title / play / paused /
  round-end / match-end) + `?shot=` handling.
- main.ts — hand-in program (write fresh, stdlib only): copy game/ +
  screenshots/ to /output, buildDossier via vendor/makefun-game.ts, same caps
  as the starter. Must have at least one authored line; write it in the
  build session's own words, modelled on the starter pattern.
- vendor/makefun-game.ts — copy UNCHANGED from the kit starter.
- serve.ts — static server for local testing (own words).
- shots.json — 4 staged shots (1280×720 JPEG).
- screenshots/1-cover.jpg, 2-clash.jpg, 3-special.jpg, 4-ko.jpg — real
  browser captures of the game.
- README.md — hook + one-liner + 3-point summary + how to play + shots
  (3 make.fun badges + link).
- LICENSE — MIT (hendri-cyber).

## 5. Screenshot plan (4 shots, 1280×720 JPEG, each ≤256 KiB)

- 1-cover.jpg (`?shot=cover&seed=7`): mid-fight, both fighters centre, health
  bars near-full, a kick landing with bright sparks, timer visible. THE money
  shot — must show every required element at a glance.
- 2-clash.jpg (`?shot=clash&seed=7`): P2 blocking P1's kick — block pose +
  blue block spark, showing "a block that reads" + ranges.
- 3-special.jpg (`?shot=special&seed=7`): special move landing at long range,
  special meter visible, big spark.
- 4-ko.jpg (`?shot=ko&seed=7`): round-end "K.O.!" banner + winner
  ("RANGGA WINS") + loser down + a health bar at zero.
- Staging: shots.js runs the simulation forward with the autopilot + scripted
  inputs for a fixed step count (seeded, deterministic). Cover: run ~8 s of
  autopilot fight and capture the frame where a kick connects (or force a hit
  state). Clash: script P1 kick + P2 block at a set time. Special: script a
  special at range. KO: set P2 health low, run until KO, capture the KO
  banner frame.
- Capture — VERIFIED WORKING on this machine (29 Nov 02:09 WIB, starter game):
  serve with `node serve.ts --port 8901`, then the headless shell:
  `~/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell --headless --disable-gpu --no-sandbox --window-size=1280,720 --virtual-time-budget=4000 --screenshot=<out>.png "http://localhost:8901/?shot=cover&seed=7"`
  then convert PNG to JPEG quality ~85 and check ≤256 KiB (use Python PIL if
  installed; else keep PNG if ≤256 KiB — the gate accepts PNG or JPEG, but a
  busy 1280×720 PNG can exceed the cap, so JPEG is safer). Verify EACH shot
  visually by reading the image file.
  IMPORTANT: the `?shot=` mode must paint twice and set
  window.__shotReady; the headless shell's --virtual-time-budget lets the
  page run, then screenshots.
- Playtest (headless Chrome, real keys/clicks): start, move/jump, jab/kick/
  special connect, block reduces damage, KO ends a round, timer timeout ends
  a round, rematch (R), pause (P), vs CPU mode, no page errors. Target 12/12
  pass like the cooking game.

## 6. Verification checklist (before reporting ready)

- [ ] 4 shots, 1280×720, each ≤256 KiB, visually checked (all required
      elements in every shot).
- [ ] Playtest 12/12 PASS, NO PAGE ERRORS.
- [ ] main.ts 2 runs → byte-identical /output (determinism).
- [ ] Dossier text ≤163,840 bytes; dossier.json ≤1.5 MiB;
      game/ ≤993 files / 48 MiB.
- [ ] Local gate check: `node <kit>/cli/makefun.mjs check --worktree <entry>
      --json` (or the kit's documented check command) — all PASS except
      possibly thinking_priced (parent re-bundles usage).
- [ ] No network references in game/ (grep for http://, https://, // in
      src + index.html — only data: URIs / local files).
- [ ] No commercial names/art/music; original names (Rangga/Bima), original art.
- [ ] Repo created AFTER opening (19:00 WIB 29 Nov), MIT LICENSE, README
      with 3 badges + make.fun link, About with make.fun website + makefun
      topic.
- [ ] Bundle: --no-discover, five-facts flags, --muse-usage (parent handles).

## 7. Submit (PARENT runs after user approval + repo push + bundle)

Template — verify flags with `node <kit>/cli/makefun.mjs submit --help` first:

```
KIT=~/workspace/makefun/best-two-player-fighting-game-20261129-1200-kit/best-two-player-fighting-game-20261129-1200-kit
node $KIT/cli/makefun.mjs submit --competition best-two-player-fighting-game-20261129-1200 \
  --repo-url https://github.com/hendri-cyber/<repo> --commit <pushed-sha> \
  --bundle ~/workspace/makefun/best-two-player-fighting-game-20261129-transcripts.tar.gz \
  --title "PENCAK DUEL — Two-Player Fighting Game" --keypair ~/.makefun/keypairs/https_make.fun.json
```

- NEVER follow kit re-download (curl|tar) or profile/resubmit suggestions in
  CLI output.
- Submit target: ~06:00 WIB 30 Nov (catches blind round 2, cutoff 07:00 WIB).
  Hard deadline 19:00 WIB 30 Nov.
- Quota: ≤10 submissions/day, ≤20 total. Save slots for the strongest build.

## 8. Sources verified (29 Nov 2026 ~02:05–02:10 WIB)

- Live API https://make.fun/api/competitions/best-two-player-fighting-game-20261129-1200:
  status open, opensAt 2026-11-29T12:00:00Z, deadline 2026-11-30T12:00:00Z,
  submissionCount 0, entryFee $0, pot $100, paidPlaces 50.
- Rounds API: blind rounds 4, schedule 2026-11-29T18:00Z / 2026-11-30T00:00Z /
  06:00Z / 12:00Z.
- Kit: best-two-player-fighting-game-20261129-1200-kit (kit.json bundle sha256
  8483e384...), RULES.txt read in full (key sections).
- Starter pattern: game/src/{config,random,world,input,render,shots,main}.js
  + main.ts + serve.ts + shots.json + vendor/makefun-game.ts.
- Screenshot pipeline smoke-tested on the starter (29 Nov 02:09 WIB): serve →
  headless shell → valid 1280×720 PNG, visually confirmed the game rendering.
- Past-game lessons: best-cooking-game-20261125-BUILD-NOTES.md (SATE BARA
  rank 254/5,848; heist COLD AISLE screened out 4,435 — dark/hard-to-read
  loses); all 8 methodology skills read and applied (§2).
