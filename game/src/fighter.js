// One fighter: its body, its current move, and what a hit does to it.
// A fighter is plain data; the world owns the clock and calls stepFighter once
// per fixed step with that fighter's action for the step.
//
// Action for a step: { move: -1 | 0 | 1, jump: bool, block: bool,
//   attack: 'jab' | 'kick' | 'special' | null } — attack is an edge, true only
// on the step the button went down. A buffered attack is kept on the fighter
// itself (buffered) and fires the moment recovery ends.

import {
  BLOCK_CHIP, BLOCKSTUN, BODY_GAP, FIELD, GRAVITY, HITSTOP, HITSTUN,
  JUMP_SPEED, KNOCKBACK, METER_MAX, METER_ON_HIT, METER_ON_TAKEN,
  WALL_LEFT, WALL_RIGHT,
} from './config.js';

export function createFighter(def, x, facing) {
  return {
    def,
    x,
    y: FIELD.groundY, // feet height above the ground line, 0 = standing on it
    vx: 0,
    vy: 0,
    facing, // 1 faces right, -1 faces left
    health: def.health,
    maxHealth: def.health,
    meter: 0,
    wins: 0,
    state: 'idle', // idle | walk | jump | attack | block | hit | ko
    attack: null, // 'jab' | 'kick' | 'special'
    attackPhase: null, // 'startup' | 'active' | 'recover'
    attackT: 0, // seconds left in the current attack phase
    attackHasHit: false,
    buffered: null, // attack queued during recovery
    hitT: 0, // hitstun left
    blockT: 0, // blockstun left
    walkCycle: 0, // 0..1, drives the walk pose
    airborne: false,
    ko: false,
  };
}

export function resetFighter(f, x, facing) {
  const fresh = createFighter(f.def, x, facing);
  fresh.wins = f.wins;
  fresh.meter = 0;
  Object.assign(f, fresh);
}

/** Start an attack if the fighter is free; otherwise remember it for recovery's end. */
export function tryAttack(f, kind) {
  const move = f.def[kind];
  if (!move) return false;
  if (kind === 'special' && f.meter < METER_MAX) return false;
  if (f.state === 'attack' || f.state === 'hit' || f.state === 'ko') {
    if (f.state === 'attack') f.buffered = kind;
    return false;
  }
  if (f.airborne) return false;
  if (kind === 'special') f.meter = 0;
  f.attack = kind;
  f.attackPhase = 'startup';
  f.attackT = move.startup;
  f.attackHasHit = false;
  f.state = 'attack';
  return true;
}

/** The attack's reach box, in world x, while its active phase runs. */
function attackBox(f) {
  const move = f.def[f.attack];
  const front = f.x + f.facing * (f.def.width / 2);
  const far = front + f.facing * move.reach;
  return { near: Math.min(front, far), far: Math.max(front, far) };
}

/** True when the foe stands inside the attack box and near the same height. */
function inReach(f, foe) {
  const box = attackBox(f);
  const foeNear = foe.x - foe.def.width / 2;
  const foeFar = foe.x + foe.def.width / 2;
  const overlapX = foeFar > box.near && foeNear < box.far;
  const overlapY = Math.abs(foe.y - f.y) < 110;
  return overlapX && overlapY;
}

function applyHit(attacker, foe, move, kind, blocked, world) {
  const damage = blocked ? BLOCK_CHIP : move.damage;
  foe.health = Math.max(0, foe.health - damage);
  if (blocked) {
    foe.blockT = BLOCKSTUN;
    foe.state = 'block';
  } else {
    foe.hitT = HITSTUN[kind];
    foe.state = 'hit';
    foe.vx = attacker.facing * KNOCKBACK[kind];
  }
  attacker.meter = Math.min(METER_MAX, attacker.meter + METER_ON_HIT[kind]);
  if (!blocked) foe.meter = Math.min(METER_MAX, foe.meter + METER_ON_TAKEN);
  world.hitStop = Math.max(world.hitStop, HITSTOP[kind]);
  world.shake = kind === 'special' ? 9 : 5;
  world.sparks.push({
    x: foe.x - attacker.facing * (foe.def.width / 2),
    y: FIELD.groundY - foe.def.height * 0.62,
    kind: blocked ? 'block' : kind,
    t: 0,
    life: blocked ? 0.22 : 0.3,
    seed: world.rng.next(),
  });
  if (foe.health <= 0) {
    foe.ko = true;
    foe.state = 'ko';
    foe.hitT = 0;
    world.hitStop = Math.max(world.hitStop, HITSTOP.ko);
    world.shake = 12;
  }
  return blocked ? 'block' : 'hit';
}

export function stepFighter(f, dt, act, foe, world) {
  if (f.ko) return null;

  // Hitstun and blockstun freeze the fighter; the clock still runs down.
  if (f.hitT > 0) {
    f.hitT -= dt;
    f.x += f.vx * dt;
    f.vx *= 0.86;
    if (f.hitT <= 0) f.state = 'idle';
    return null;
  }
  if (f.blockT > 0) {
    f.blockT -= dt;
    if (f.blockT <= 0 && f.state === 'block') f.state = 'idle';
    return null;
  }

  // An attack runs its phases on its own clock; nothing else moves it.
  if (f.state === 'attack') {
    const move = f.def[f.attack];
    f.attackT -= dt;
    if (f.attackPhase === 'startup' && f.attackT <= 0) {
      f.attackPhase = 'active';
      f.attackT = move.active;
    } else if (f.attackPhase === 'active') {
      if (f.attack === 'special') f.vx = f.facing * move.lunge;
      else f.vx = 0;
      if (!f.attackHasHit && inReach(f, foe)) {
        f.attackHasHit = true;
        const blocked = foe.state === 'block' && foe.facing === -f.facing;
        return applyHit(f, foe, move, f.attack, blocked, world);
      }
      if (f.attackT <= 0) {
        f.attackPhase = 'recover';
        f.attackT = move.recover;
        f.vx = 0;
      }
    } else if (f.attackPhase === 'recover' && f.attackT <= 0) {
      f.attack = null;
      f.attackPhase = null;
      f.state = 'idle';
      if (f.buffered) {
        const next = f.buffered;
        f.buffered = null;
        tryAttack(f, next);
      }
    }
    f.x += f.vx * dt;
    f.x = clampFighter(f, foe);
    return null;
  }

  // Blocking is a held stance: it reads at a glance and cuts damage to a chip.
  if (act.block && !f.airborne) {
    f.state = 'block';
    f.vx = 0;
    return null;
  }

  if (act.attack) tryAttack(f, act.attack);
  if (f.state === 'attack') return null;

  if (act.jump && !f.airborne) {
    f.vy = -JUMP_SPEED;
    f.airborne = true;
    f.state = 'jump';
  }

  const speed = f.def.speed;
  f.vx = act.move * speed;
  f.x += f.vx * dt;
  if (f.vx !== 0 && !f.airborne) {
    f.state = 'walk';
    f.walkCycle = (f.walkCycle + dt * 6) % 1;
  } else if (!f.airborne) {
    f.state = 'idle';
  }

  if (f.airborne) {
    f.vy += GRAVITY * dt;
    f.y += f.vy * dt;
    if (f.y >= FIELD.groundY) {
      f.y = FIELD.groundY;
      f.vy = 0;
      f.airborne = false;
      f.state = 'idle';
    }
  }

  f.x = clampFighter(f, foe);
  return null;
}

/** Walls on the outside, the other fighter's body on the inside. */
function clampFighter(f, foe) {
  let x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, f.x));
  if (!foe.ko) {
    const gap = x - foe.x;
    if (Math.abs(gap) < BODY_GAP) {
      x = foe.x + (gap >= 0 ? BODY_GAP : -BODY_GAP);
      x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, x));
    }
  }
  return x;
}
