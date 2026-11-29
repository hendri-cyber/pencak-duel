# BUILD NOTES — PENCAK DUEL (best-two-player-fighting-game-20261129-1200)

Built fresh in a session that started after the competition opened
(29 Nov 2026 19:00 WIB). All entry code was written in this session; the
brief held design prose only, no draft code existed.

## Deep reset (goals read first, 29 Nov 19:01 WIB)

- Goal: the best two-player fighting game — two fighters on one screen,
  health bars, moves with ranges, a round that ends with a winner.
  Prize $100 across 50 paid places (1st $20), fee $0, escrow funded.
  Target: submit-ready ~06:00 WIB 30 Nov to catch blind round 2 (cutoff
  07:00 WIB); hard deadline 19:00 WIB 30 Nov.
- Top 1–10: this bounty had 0 entries at build time (verified live,
  submissionCount 0 at 19:01 WIB), so no leaderboard to study. Analogy from
  the user's own past game bounties: the AI judge rewards bright,
  instantly-readable, complete games (cooking SATE BARA rank 254/5,848
  despite 3D polish; heist COLD AISLE screened out 4,435 — dark and
  hard to read). → Built BRIGHT 2D canvas, big readable HUD, every
  required element visible in every shot. No 3D.
- Assumption re-checked live from the official API before building:
  status open, opensAt 2026-11-29T12:00:00Z, deadline
  2026-11-30T12:00:00Z, entryFee $0.00, pot $100, paidPlaces 50,
  submissionCount 0. Matches the brief; nothing changed.

## 8-skill loop (one line each)

1. host-profiler — make.fun house bounty; AI judge compares pairwise by
   screenshots + source outline; wins by reading instantly in a 1280×720 still.
2. brief-decoder — hard reqs: 2 fighters + health bars + ranged moves +
   a round ending with a winner, in the screenshots; static files, no
   network; original names/art; repo created after opening.
3. angle-generator — A boxer vs kickboxer (12); **B PENCAK DUEL, Indonesian
   silat fighters (13), chosen**; C full game + CPU + combos + training (12).
4. bounty-hunter — GO: brief clear, fee $0, escrow funded, field empty,
   $100 top-50. Lesson applied: bright + readable beats spectacle.
5. time-boxer — 24 h window; build 19:00–02:00, polish+audit 02:00–06:00,
   submit ~06:00 WIB 30 Nov (round 2 cutoff 07:00).
6. anti-ai-polisher — README/dossier use concrete numbers (1280×720,
   4 shots, 2 fighters, 6 actions, best-of-3, 60 s rounds); no slop words.
7. pitch-packager — README opens with hook + one-liner + 3-point summary +
   how-to-play; the 4 screenshots are the pitch; cover shows both fighters,
   health bars, a hit spark and the timer.
8. postmortem-coach — pre-mortem: heist dark/readability; cooking 254
   despite 3D polish; turkey-run round drift. Post-result: compare with
   winners, log 1–2 gaps, update the playbook.

## The game

PENCAK DUEL — Rangga (red, fast, 100 HP, quick recovery) vs Bima (blue,
strong, 120 HP, longer reach, slower). Jab / kick / special (Sapuan sweep
vs Tendangan Berputar spinning kick) each with its own startup, reach,
damage and recovery; block cuts a hit to 1 damage; hit-stop freezes the
fight on every landed hit; input buffer queues attacks during recovery;
best-of-3, 60 s rounds, KO or timeout, rematch on R. Modes: local 2P and
vs CPU (autopilot: approach / strike in range / guard / retreat). WebAudio
synth sounds only. Seeded RNG, fixed 1/60 s step, no wall clock in the sim.

## Verification (all in this session)

- Screenshots: 4 × 1280×720 JPEG (76–87 KiB each, cap 256 KiB), each
  visually checked one by one — cover (kick lands, big spark, both health
  bars, timer), clash (block pose + blue spark), special (Sapuan lands at
  long range, meter spent), KO (K.O.! banner + "RANGGA TAKES ROUND 1" +
  fallen Bima + empty health bar). Title screen also checked visually.
- Playtest (?selftest=1, real world + real input module, synthetic keys):
  12/12 PASS, 0 page errors — start, move, jump, jab/kick/special connect,
  block chips 1, KO ends the round, timeout ends the round, match end +
  rematch, vs CPU moves and attacks, all 4 shots stage and draw.
- Determinism: `main.ts` run twice → /output byte-identical.
- Dossier: text 65,768 bytes (cap 163,840); dossier.json 508,199 bytes
  (cap 1.5 MiB); game/ 11 files, 64,664 bytes (caps 993 / 48 MiB).
- No network references in game/ (grep clean; only serve.ts comments name
  localhost, outside game/). No Math.random / Date.now in the simulation
  (audio noise uses Math.random for its buffer only — sound, not state).
- Gate check (`makefun.mjs check --worktree --json`): competition_open
  PASS, snapshot PASS, license_osi PASS (MIT), entrypoint PASS.
  transcripts_present FAIL — expected: no bundle was passed; the parent
  builds the transcript bundle and submits. The remaining SUBMISSION items
  (repo public / owner / created-after-open / commit pushed) are submit-time
  checks for the parent.
- vendor/makefun-game.ts copied unchanged from the kit (sha256 verified
  identical). No money spent, nothing minted/claimed/signed.

## Fixes made during visual review

- Hit sparks enlarged (glow + starburst + bright core) — the first capture
  hid them behind the fighters.
- Palm trees redrawn (were black scribbles overlapping the houses) and moved
  clear of them.
- "ROUND 1 • BEST OF 3" and "SPECIAL" labels were unreadable on the pale
  sky — now on a dark pill / in dark text; round pips got a dark outline.
- Title-screen fighters moved to flank the cards — they were standing
  behind the cards with only their legs showing.

## Still open (parent's job, not this build)

- User approval in chat, then: create the GitHub repo (after opening —
  19:00 WIB 29 Nov), push, verify the upload, build the transcript bundle
  (--no-discover + five-facts flags + --muse-usage), submit with the CLI.
  Submit target ~06:00 WIB 30 Nov (blind round 2, cutoff 07:00 WIB).
- Nothing else is missing from the build itself.
