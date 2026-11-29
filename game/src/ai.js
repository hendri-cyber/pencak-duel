// The CPU autopilot: the same brain drives P2 in vs-CPU mode and both fighters
// while a screenshot scene is staged. It thinks in plain distance bands —
// walk in when far, strike when in reach, guard when the foe winds up, back
// off when hurt — and every choice comes from the world's seeded stream, so a
// staged scene replays exactly.

import { FIGHTERS } from './config.js';

const THINK_EVERY = 0.16; // seconds between decisions

export function createPilot(rng) {
  return { rng, timer: 0, plan: 'approach', planT: 0 };
}

function reachOf(fighter, kind) {
  return fighter.def[kind].reach + fighter.def.width / 2;
}

/** Pick a fresh plan from the distance and the two health bars. */
function choosePlan(pilot, me, foe) {
  const rng = pilot.rng;
  const gap = Math.abs(foe.x - me.x);
  const toward = foe.x > me.x ? 1 : -1;
  const hurt = me.health <= me.maxHealth * 0.3;
  const foeAttacking = foe.state === 'attack' && foe.attackPhase === 'startup';
  const roll = rng.next();

  if (foeAttacking && gap < 260 && roll < 0.55) return { plan: 'block', t: 0.35 };
  if (hurt && roll < 0.35) return { plan: 'retreat', t: 0.5 };
  if (gap > reachOf(me, 'special') + 30) return { plan: 'approach', t: 0.4 };
  if (gap <= reachOf(me, 'special') && me.meter >= 100 && roll < 0.5) {
    return { plan: 'special', t: 0.2 };
  }
  if (gap <= reachOf(me, 'kick')) {
    if (roll < 0.45) return { plan: 'kick', t: 0.2 };
    if (roll < 0.8) return { plan: 'jab', t: 0.2 };
    return { plan: 'block', t: 0.3 };
  }
  if (gap <= reachOf(me, 'jab')) return { plan: 'jab', t: 0.2 };
  return { plan: 'approach', t: 0.3, toward };
}

/** One step's action for `me`, following the current plan. */
export function pilotAction(pilot, me, foe, dt) {
  pilot.timer -= dt;
  pilot.planT -= dt;
  if (pilot.timer <= 0 || pilot.planT <= 0) {
    const picked = choosePlan(pilot, me, foe);
    pilot.plan = picked.plan;
    pilot.planT = picked.t;
    pilot.timer = THINK_EVERY;
  }
  const toward = foe.x > me.x ? 1 : -1;
  const act = { move: 0, jump: false, block: false, attack: null };
  switch (pilot.plan) {
    case 'approach':
      act.move = toward;
      break;
    case 'retreat':
      act.move = -toward;
      break;
    case 'block':
      act.block = true;
      break;
    case 'jab':
      act.attack = 'jab';
      pilot.planT = 0;
      break;
    case 'kick':
      act.attack = 'kick';
      pilot.planT = 0;
      break;
    case 'special':
      act.attack = 'special';
      pilot.planT = 0;
      break;
    default:
      act.move = toward;
  }
  return act;
}

/** A scripted action list for staged shots: [{ at: seconds, act }] runs the
 *  named action once when the scene clock passes `at`. */
export function scriptedAction(script, t) {
  const act = { move: 0, jump: false, block: false, attack: null };
  for (const step of script) {
    if (t >= step.at && !step.done) {
      step.done = true;
      Object.assign(act, step.act);
    }
  }
  return act;
}
