// PENCAK DUEL — every tuning number, colour and key mapping in one place.
// The arena is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 618 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Seconds on the round clock, and rounds a fighter must win to take the match. */
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;

/** Vertical physics for jumps. */
export const GRAVITY = 2600;
export const JUMP_SPEED = 980;

/** How close to the arena walls a fighter's centre may walk. */
export const WALL_LEFT = 74;
export const WALL_RIGHT = 1206;

/** Closest two fighters may stand, centre to centre. */
export const BODY_GAP = 66;

/** Freeze frames, in seconds: the whole fight pauses briefly on a hit. */
export const HITSTOP = { jab: 0.07, kick: 0.07, special: 0.13, ko: 0.16 };
/** How long the struck fighter cannot act, in seconds. */
export const HITSTUN = { jab: 0.22, kick: 0.33, special: 0.48 };
export const BLOCKSTUN = 0.14;
/** Damage a blocked hit still lets through. */
export const BLOCK_CHIP = 1;
/** Knockback speed given to the struck fighter, in px/s. */
export const KNOCKBACK = { jab: 90, kick: 170, special: 300 };

/** Special meter: 0 to 100. A special costs the whole meter. */
export const METER_MAX = 100;
export const METER_ON_HIT = { jab: 10, kick: 14, special: 0 };
export const METER_ON_TAKEN = 6;

/** Phases of a round, in seconds. */
export const INTRO_TIME = 1.4;
export const ROUND_END_TIME = 2.1;

/** The two fighters. Rangga is fast and light; Bima is slow and heavy. */
export const FIGHTERS = {
  rangga: {
    id: 'rangga',
    name: 'Rangga',
    title: 'Si Kilat dari Desa',
    health: 100,
    speed: 345,
    height: 176,
    width: 62,
    gi: '#d21f3c',
    giDark: '#8f1226',
    sash: '#ffd23e',
    skin: '#e8b98a',
    hair: '#1c1410',
    band: '#ffd23e',
    jab: { name: 'Pukulan Kilat', reach: 102, damage: 6, startup: 0.09, active: 0.07, recover: 0.18 },
    kick: { name: 'Tendangan Lurus', reach: 148, damage: 10, startup: 0.16, active: 0.08, recover: 0.28 },
    special: { name: 'Sapuan', reach: 192, damage: 18, startup: 0.26, active: 0.10, recover: 0.48, lunge: 150 },
  },
  bima: {
    id: 'bima',
    name: 'Bima',
    title: 'Si Benteng Biru',
    health: 120,
    speed: 268,
    height: 168,
    width: 78,
    gi: '#1f4fd2',
    giDark: '#122a7a',
    sash: '#ff7a1a',
    skin: '#c98d5f',
    hair: '#14100c',
    band: '#ff7a1a',
    jab: { name: 'Pukulan Berat', reach: 106, damage: 7, startup: 0.12, active: 0.07, recover: 0.24 },
    kick: { name: 'Tendangan Panjang', reach: 162, damage: 12, startup: 0.20, active: 0.09, recover: 0.36 },
    special: { name: 'Tendangan Berputar', reach: 208, damage: 21, startup: 0.32, active: 0.11, recover: 0.58, lunge: 170 },
  },
};

/** Keyboard maps. P2's special is Semicolon, with Slash as a spare. */
export const KEYS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'KeyK', kick: 'KeyL', special: 'Semicolon', specialAlt: 'Slash' },
  pause: 'KeyP',
  restart: 'KeyR',
  mute: 'KeyM',
  confirm: ['Enter', 'Space'],
};

export const PALETTE = {
  skyTop: '#ffe6b0',
  skyMid: '#ffb37a',
  skyLow: '#c96f9e',
  sun: '#fff3c4',
  hillFar: '#8a5578',
  hillNear: '#5e3a5e',
  house: '#4a2c4e',
  houseRoof: '#33203a',
  palm: '#3d2c46',
  ground: '#c98f4e',
  groundDark: '#a06a34',
  groundLine: '#7d4f24',
  torchFlame: '#ffcf4d',
  torchGlow: 'rgba(255, 180, 60, 0.35)',
  panel: 'rgba(20, 12, 28, 0.72)',
  panelEdge: '#ffd23e',
  text: '#fff7e8',
  muted: '#e8c9a0',
  healthBack: '#2b1420',
  healthP1: '#ff3b4e',
  healthP2: '#3b82ff',
  healthGhost: '#ffffff',
  meter: '#ffd23e',
  timerBox: '#241428',
  spark: '#ffe45c',
  sparkBlue: '#7fd4ff',
  banner: '#ffd23e',
  bannerRed: '#ff3b4e',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
