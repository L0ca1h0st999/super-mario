// World 1-1 layout data (faithful to the original level structure).
// All coordinates are tile units; GROUND/PIPES/BLOCKS/STAIRS use inclusive spans.
// Block kinds: 'b' brick, '?' question-coin, 'P' question-powerup, '1' hidden 1-up.

export const LEVEL_W = 212;
export const LEVEL_H = 15;

// Ground spans [from, to] (2 tiles tall: rows 13-14). Gaps between spans are pits.
export const GROUND = [
  [0, 68], [71, 85], [89, 152], [155, 211],
];

// Pipes: [x, height] — 2 tiles wide, standing on the ground (top row at y=13-height).
export const PIPES = [
  [28, 2], [38, 3], [46, 4], [57, 4], [163, 2],
];

// Blocks: [x, y, kind]
export const BLOCKS = [
  [16, 9, '?'],
  [20, 9, 'b'], [21, 9, '?'], [22, 9, 'b'], [23, 9, '?'], [24, 9, 'b'],
  [22, 5, '?'],
  [64, 9, '1'],
  [77, 9, 'b'], [78, 9, 'P'], [79, 9, 'b'],
  [80, 5, 'b'], [81, 5, 'b'], [82, 5, 'b'], [83, 5, 'b'],
  [84, 5, 'b'], [85, 5, 'b'], [86, 5, 'b'], [87, 5, 'b'],
  [91, 5, 'b'], [92, 5, 'b'], [93, 5, 'b'], [94, 5, 'P'],
  [100, 9, '?'], [101, 9, '?'],
  [106, 9, '?'], [109, 9, '?'], [109, 5, 'P'],
  [118, 9, 'b'], [121, 9, 'b'],
  [128, 5, 'b'], [129, 5, 'b'], [130, 5, 'b'], [131, 5, 'b'],
  [164, 9, 'b'], [165, 9, 'b'],
  [168, 9, '?'], [169, 9, '?'], [170, 9, '?'],
];

// Staircases: [xStart, height, dir] — dir 1 ascends to the right, -1 descends.
export const STAIRS = [
  [134, 4, 1], [140, 4, -1],
  [148, 4, 1], [155, 4, -1],   // second staircase straddles the 2-tile gap at 153-154
  [181, 8, 1],
];

// Extra columns appended flat at full height (the double-wide stair tops).
export const STAIR_TOPS = [[152, 4], [189, 8]];

export const FLAG_X = 198;      // flag pole column (base block at row 12)
export const CASTLE_X = 201;    // castle drawn from this column
export const PLAYER_START = { x: 2.5, y: 12 };  // tile units

// Enemies: [x (tiles, may be fractional), type]
export const ENEMIES = [
  [22, 'goomba'],
  [40, 'goomba'],
  [51, 'goomba'], [52.5, 'goomba'],
  [80, 'goomba'], [82, 'goomba'],
  [97, 'goomba'], [98.5, 'goomba'],
  [106, 'koopa'],
  [107, 'goomba'],
  [114, 'goomba'], [115.5, 'goomba'],
  [124, 'goomba'], [125.5, 'goomba'],
  [128, 'goomba'], [129.5, 'goomba'],
  [170, 'goomba'], [171.5, 'goomba'],
];

// Background decoration is generated deterministically by level.js
// (hills/bushes/clouds repeating every 48 tiles like the original).
export const DECOR_PERIOD = 48;
