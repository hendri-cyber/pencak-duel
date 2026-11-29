// The match: two fighters, a clock, rounds, and the banners between them.
// Phases: 'intro' (fighters square up) -> 'fight' -> 'roundEnd' (K.O. / TIME!)
// -> next round's 'intro', or 'matchEnd' once somebody has taken two rounds.
// The world steps in fixed 1/60 s slices and never reads the wall clock, so a
// seeded replay always lands on the same frame.

import { FIGHTERS, INTRO_TIME, ROUNDS_TO_WIN, ROUND_END_TIME, ROUND_TIME, STEP } from './config.js';
import { createFighter, resetFighter, stepFighter } from './fighter.js';

export const EVENT_HIT = 1;
export const EVENT_BLOCK = 2;
export const EVENT_KO = 4;
export const EVENT_ROUND_END = 8;
export const EVENT_MATCH_END = 16;

const START_X = { p1: 440, p2: 840 };

export function createWorld(rng) {
  const world = {
    rng,
    tick: 0,
    phase: 'intro',
    phaseT: INTRO_TIME,
    round: 1,
    timer: ROUND_TIME,
    timerShown: ROUND_TIME,
    hitStop: 0,
    shake: 0,
    sparks: [],
    winner: null, // fighter object that won the current round
    matchWinner: null,
    banner: '',
    subBanner: '',
    roundLog: [],
    p1: createFighter(FIGHTERS.rangga, START_X.p1, 1),
    p2: createFighter(FIGHTERS.bima, START_X.p2, -1),
  };
  world.p1.name = 'Rangga';
  world.p2.name = 'Bima';
  return world;
}

export function resetMatch(world) {
  world.p1.wins = 0;
  world.p2.wins = 0;
  world.round = 1;
  world.matchWinner = null;
  startRound(world);
}

function startRound(world) {
  resetFighter(world.p1, START_X.p1, 1);
  resetFighter(world.p2, START_X.p2, -1);
  world.p1.meter = 0;
  world.p2.meter = 0;
  world.timer = ROUND_TIME;
  world.timerShown = ROUND_TIME;
  world.phase = 'intro';
  world.phaseT = INTRO_TIME;
  world.hitStop = 0;
  world.shake = 0;
  world.sparks = [];
  world.winner = null;
  world.banner = `ROUND ${world.round}`;
  world.subBanner = 'FIGHT!';
}

function faceEachOther(world) {
  const { p1, p2 } = world;
  if (p1.state !== 'attack' && p1.state !== 'hit' && !p1.ko) p1.facing = p2.x >= p1.x ? 1 : -1;
  if (p2.state !== 'attack' && p2.state !== 'hit' && !p2.ko) p2.facing = p1.x >= p2.x ? 1 : -1;
}

function endRound(world, winner, how) {
  world.phase = 'roundEnd';
  world.phaseT = ROUND_END_TIME;
  world.winner = winner;
  if (winner) winner.wins += 1;
  world.banner = how === 'ko' ? 'K.O.!' : 'TIME!';
  world.subBanner = winner ? `${winner.def.name.toUpperCase()} TAKES ROUND ${world.round}` : `ROUND ${world.round} — DRAW`;
  world.roundLog.push({ round: world.round, winner: winner ? winner.def.id : 'draw', how });
  return winner && winner.health <= 0 ? EVENT_KO : EVENT_ROUND_END;
}

function finishRound(world) {
  if (world.p1.wins >= ROUNDS_TO_WIN || world.p2.wins >= ROUNDS_TO_WIN) {
    world.phase = 'matchEnd';
    world.matchWinner = world.p1.wins >= ROUNDS_TO_WIN ? world.p1 : world.p2;
    world.banner = `${world.matchWinner.def.name.toUpperCase()} WINS!`;
    world.subBanner = 'CHAMPION OF THE VILLAGE — PRESS R TO REMATCH';
    return EVENT_MATCH_END;
  }
  world.round += 1;
  startRound(world);
  return EVENT_ROUND_END;
}

/**
 * Advance the match one fixed step. `a1` / `a2` are the two fighters' actions
 * for this step (see fighter.js). Returns an event bitmask.
 */
export function stepWorld(world, a1, a2) {
  world.tick += 1;
  let events = 0;

  for (let i = world.sparks.length - 1; i >= 0; i -= 1) {
    world.sparks[i].t += STEP;
    if (world.sparks[i].t >= world.sparks[i].life) world.sparks.splice(i, 1);
  }
  if (world.shake > 0) world.shake = Math.max(0, world.shake - STEP * 34);

  if (world.phase === 'intro') {
    world.phaseT -= STEP;
    if (world.phaseT <= 0) {
      world.phase = 'fight';
      world.banner = '';
      world.subBanner = '';
    }
    return events;
  }

  if (world.phase === 'roundEnd') {
    world.phaseT -= STEP;
    if (world.phaseT <= 0) events |= finishRound(world);
    return events;
  }

  if (world.phase === 'matchEnd') return events;

  // Hit-stop freezes both fighters and the clock, never the sparks.
  if (world.hitStop > 0) {
    world.hitStop -= STEP;
    return events;
  }

  world.timer -= STEP;
  world.timerShown = Math.max(0, Math.ceil(world.timer));
  faceEachOther(world);

  const r1 = stepFighter(world.p1, STEP, a1, world.p2, world);
  const r2 = stepFighter(world.p2, STEP, a2, world.p1, world);
  if (r1 === 'hit' || r2 === 'hit') events |= EVENT_HIT;
  if (r1 === 'block' || r2 === 'block') events |= EVENT_BLOCK;

  const p1Dead = world.p1.health <= 0;
  const p2Dead = world.p2.health <= 0;
  if (p1Dead || p2Dead) {
    const winner = p1Dead && p2Dead ? null : p1Dead ? world.p2 : world.p1;
    events |= EVENT_KO | endRound(world, winner, 'ko');
    return events;
  }
  if (world.timer <= 0) {
    const winner = world.p1.health === world.p2.health
      ? null
      : world.p1.health > world.p2.health ? world.p1 : world.p2;
    events |= endRound(world, winner, 'time');
    return events;
  }
  return events;
}
