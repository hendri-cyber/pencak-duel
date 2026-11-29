// The four screenshot scenes behind ?shot=cover|clash|special|ko. Each one
// plays the real rules forward from a fresh world for a fixed number of steps,
// steered by the autopilot or a short script, so the frame is what a real
// match looks like and the same seed always gives the same frame. A scene
// freezes on the exact step its moment lands (a kick connecting, a block, a
// special, the K.O. banner) and returns the screen to draw over it.

import { STEP } from './config.js';
import { createPilot, pilotAction } from './ai.js';
import { createWorld, resetMatch, stepWorld, EVENT_HIT, EVENT_BLOCK, EVENT_KO } from './world.js';
import { SCREEN_PLAY } from './render.js';

/** Run the autopilot fight until `stopAt(world, events)` is true, or the cap passes. */
function runUntil(world, stopAt, maxSeconds) {
  const p1 = createPilot(world.rng);
  const p2 = createPilot(world.rng);
  const steps = Math.floor(maxSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const a1 = pilotAction(p1, world.p1, world.p2, STEP);
    const a2 = pilotAction(p2, world.p2, world.p1, STEP);
    const events = stepWorld(world, a1, a2);
    if (stopAt(world, events)) return true;
    if (world.phase === 'matchEnd') return false;
  }
  return false;
}

/** Cover: a kick lands mid-fight, frozen in hit-stop with sparks flying. */
function stageCover(world) {
  resetMatch(world);
  const landed = runUntil(world, (w, events) => {
    if (!(events & EVENT_HIT)) return false;
    const hit = w.p1.attack === 'kick' || w.p2.attack === 'kick';
    return hit && w.hitStop > 0 && w.sparks.length > 0;
  }, 12);
  if (!landed) {
    // Fallback: put them at kick range and force the kick by hand.
    resetMatch(world);
    world.phase = 'fight';
    world.banner = '';
    world.subBanner = '';
    world.p1.x = 560;
    world.p2.x = 700;
    world.p1.facing = 1;
    world.p2.facing = -1;
    const idle = { move: 0, jump: false, block: false, attack: null };
    stepWorld(world, { ...idle, attack: 'kick' }, idle);
    for (let i = 0; i < 40 && world.hitStop <= 0; i += 1) {
      stepWorld(world, idle, idle);
    }
  }
  return { screen: SCREEN_PLAY };
}

/** Clash: P1's kick meets P2's guard — the block pose and the blue spark. */
function stageClash(world) {
  resetMatch(world);
  world.phase = 'fight';
  world.banner = '';
  world.subBanner = '';
  world.p1.x = 560;
  world.p2.x = 690;
  world.p1.facing = 1;
  world.p2.facing = -1;
  const idle = { move: 0, jump: false, block: false, attack: null };
  const block = { move: 0, jump: false, block: true, attack: null };
  const kick = { move: 0, jump: false, block: false, attack: 'kick' };
  stepWorld(world, kick, block);
  for (let i = 0; i < 60; i += 1) {
    const events = stepWorld(world, idle, block);
    if ((events & EVENT_BLOCK) && world.hitStop > 0) break;
  }
  return { screen: SCREEN_PLAY };
}

/** Special: Rangga's Sapuan sweep lands at long range on a full meter. */
function stageSpecial(world) {
  resetMatch(world);
  world.phase = 'fight';
  world.banner = '';
  world.subBanner = '';
  world.p1.x = 500;
  world.p2.x = 690;
  world.p1.facing = 1;
  world.p2.facing = -1;
  world.p1.meter = 100;
  const idle = { move: 0, jump: false, block: false, attack: null };
  const special = { move: 0, jump: false, block: false, attack: 'special' };
  stepWorld(world, special, idle);
  for (let i = 0; i < 90; i += 1) {
    const events = stepWorld(world, idle, idle);
    if ((events & EVENT_HIT) && world.hitStop > 0) break;
  }
  return { screen: SCREEN_PLAY };
}

/** KO: Bima is one kick from defeat; the frame holds the K.O. banner, the
 *  fallen fighter and an empty health bar. */
function stageKo(world) {
  resetMatch(world);
  world.phase = 'fight';
  world.banner = '';
  world.subBanner = '';
  world.p2.health = 8;
  world.p1.x = 560;
  world.p2.x = 700;
  world.p1.facing = 1;
  world.p2.facing = -1;
  const idle = { move: 0, jump: false, block: false, attack: null };
  const kick = { move: 0, jump: false, block: false, attack: 'kick' };
  stepWorld(world, kick, idle);
  for (let i = 0; i < 200; i += 1) {
    stepWorld(world, idle, idle);
    if (world.phase === 'roundEnd') break;
  }
  return { screen: SCREEN_PLAY };
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Unknown names stage the cover.
 */
export function stageShot(name, world) {
  if (name === 'clash') return stageClash(world);
  if (name === 'special') return stageSpecial(world);
  if (name === 'ko') return stageKo(world);
  return stageCover(world);
}
