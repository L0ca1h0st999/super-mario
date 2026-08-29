// Global constants: dimensions, physics tuning (per-frame @60fps, NES-style feel),
// tile ids and the overworld palette.

export const TILE = 16;
export const VIEW_W = 256;
export const VIEW_H = 240;
export const FPS = 60;

// --- Physics (px/frame) ---
export const PHYS = {
  walkAccel: 0.07,
  runAccel: 0.105,
  friction: 0.07,
  skid: 0.22,
  maxWalk: 1.4,
  maxRun: 2.5,
  airAccel: 0.07,
  jumpHoldGravity: 0.16,   // gravity while A is held and still rising
  fallGravity: 0.5,
  maxFall: 4.5,
  jumpBase: -4.4,          // plus speed bonus below
  jumpSpeedBonus: 0.25,
  stompBounce: -3.5,
  stompBounceHeld: -6.0,
  enemySpeed: 0.35,
  mushroomSpeed: 0.6,
  shellSpeed: 3.0,
};

// --- Timing (frames) ---
export const TIME_FRAMES_PER_UNIT = 24;   // 400 units ≈ 160s, like the original
export const START_TIME = 400;
export const START_LIVES = 3;

// --- Tile ids ---
export const T = {
  EMPTY: 0,
  GROUND: 1,
  BRICK: 2,
  QCOIN: 3,       // question block, contains a coin
  QPOWER: 4,      // question block, contains a mushroom
  USED: 5,        // bumped empty block
  BLOCK: 6,       // solid stair/castle block
  PIPE_TL: 7, PIPE_TR: 8, PIPE_L: 9, PIPE_R: 10,
  POLE: 11,       // flag pole
  POLE_TOP: 12,   // pole ball
  HIDDEN: 13,     // invisible 1-up block (solid only from below)
  FLAG_BASE: 14,  // solid block at pole bottom
  CASTLE: 15,     // decorative castle (non-solid), drawn separately
};

const SOLIDS = new Set([T.GROUND, T.BRICK, T.QCOIN, T.QPOWER, T.USED, T.BLOCK,
  T.PIPE_TL, T.PIPE_TR, T.PIPE_L, T.PIPE_R, T.FLAG_BASE]);
export function isSolidTile(t) { return SOLIDS.has(t); }

// Blocks the player can bump from below
export function isBumpableTile(t) {
  return t === T.BRICK || t === T.QCOIN || t === T.QPOWER || t === T.HIDDEN;
}

// --- Palette (NES-inspired) ---
export const PAL = {
  sky: '#5c94fc',
  brick: '#c84c0c', brickLight: '#f8b878', brickDark: '#000000',
  ground: '#c84c0c', groundLight: '#f8b878',
  qblock: '#fac000', qshadow: '#e45c10',
  pipe: '#00a800', pipeLight: '#80d010', pipeDark: '#004000',
  hillGreen: '#00a800', bushGreen: '#80d010',
  cloud: '#fcfcfc',
  marioRed: '#d82800', marioSkin: '#fca044', marioBrown: '#7c4a0c',
  goombaBrown: '#9c5027', goombaCream: '#fcd8a8', goombaDark: '#402000',
  koopaGreen: '#00a800', koopaLight: '#58d858', koopaYellow: '#f8b800',
  coin: '#fac000', coinLight: '#ffe792', coinDark: '#c05800',
  white: '#fcfcfc', black: '#000000',
  flagGreen: '#00a800',
  castleBrick: '#c84c0c',
};
