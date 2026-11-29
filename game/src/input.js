// Keyboard and mouse, read once per frame and handed to the world as plain
// actions. Attacks are edges: a button press fires once, on the frame it lands,
// and the fighter's buffer (fighter.js) carries it through recovery.

import { KEYS } from './config.js';

export const MENU_CONFIRM = 1;
export const MENU_PAUSE = 2;
export const MENU_RESTART = 4;
export const MENU_MUTE = 8;

/** One player's action for a single step. */
export function emptyAction() {
  return { move: 0, jump: false, block: false, attack: null };
}

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let click = null;

  function codeOf(event) {
    return event.code;
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
  });
  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    click = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  });

  function playerAction(map) {
    const act = emptyAction();
    const left = held.has(map.left);
    const right = held.has(map.right);
    act.move = (right ? 1 : 0) - (left ? 1 : 0);
    act.jump = pressed.has(map.jump);
    act.block = held.has(map.block);
    if (pressed.has(map.jab)) act.attack = 'jab';
    else if (pressed.has(map.kick)) act.attack = 'kick';
    else if (pressed.has(map.special) || (map.specialAlt && pressed.has(map.specialAlt))) act.attack = 'special';
    return act;
  }

  return {
    /** Per-player actions for this frame; consumes the frame's presses. */
    takePlayers() {
      const a1 = playerAction(KEYS.p1);
      const a2 = playerAction(KEYS.p2);
      pressed.clear();
      return [a1, a2];
    },
    /** Menu keys pressed since the last call (confirm / pause / restart / mute). */
    takeMenu() {
      let flags = 0;
      for (const code of KEYS.confirm) if (pressed.has(code)) flags |= MENU_CONFIRM;
      if (pressed.has(KEYS.pause)) flags |= MENU_PAUSE;
      if (pressed.has(KEYS.restart)) flags |= MENU_RESTART;
      if (pressed.has(KEYS.mute)) flags |= MENU_MUTE;
      pressed.clear();
      return flags;
    },
    /** The latest mouse click in canvas pixels, or null; consumes it. */
    takeClick() {
      const c = click;
      click = null;
      return c;
    },
    /** True while a code is held down (used by the self-test). */
    isHeld(code) {
      return held.has(code);
    },
  };
}
