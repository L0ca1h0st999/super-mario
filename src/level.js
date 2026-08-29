// Level parsing: turns declarative layout data (see levels/world1-1.js) into a
// tile grid plus spawn lists and background decor. Pure logic, no DOM.
import { TILE, T, isSolidTile } from './config.js';
import { LEVEL_W, LEVEL_H, GROUND, PIPES, BLOCKS, STAIRS, STAIR_TOPS,
  FLAG_X, CASTLE_X, PLAYER_START, ENEMIES, DECOR_PERIOD } from './levels/world1-1.js';

export function buildLevel(data) {
  const w = data.LEVEL_W, h = data.LEVEL_H;
  const tiles = new Uint8Array(w * h);
  const idx = (x, y) => y * w + x;
  const get = (x, y) => (x < 0 || x >= w) ? T.BLOCK /* walls off-screen */ : (y < 0 || y >= h) ? T.EMPTY : tiles[idx(x, y)];
  const set = (x, y, t) => { if (x >= 0 && x < w && y >= 0 && y < h) tiles[idx(x, y)] = t; };
  const isSolid = (x, y) => isSolidTile(get(x, y));

  for (const [from, to] of data.GROUND) {
    for (let x = from; x <= to; x++) { set(x, 13, T.GROUND); set(x, 14, T.GROUND); }
  }
  for (const [x, height] of data.PIPES) {
    set(x, 13 - height, T.PIPE_TL); set(x + 1, 13 - height, T.PIPE_TR);
    for (let y = 13 - height + 1; y <= 12; y++) { set(x, y, T.PIPE_L); set(x + 1, y, T.PIPE_R); }
  }
  for (const [x, y, kind] of data.BLOCKS) {
    set(x, y, kind === 'b' ? T.BRICK : kind === 'P' ? T.QPOWER : kind === '1' ? T.HIDDEN : T.QCOIN);
  }
  for (const [xs, height, dir] of data.STAIRS) {
    for (let i = 0; i < height; i++) {
      const x = xs + i, colH = dir === 1 ? i + 1 : height - i;
      for (let y = 13 - colH; y <= 12; y++) set(x, y, T.BLOCK);
    }
  }
  for (const [x, colH] of data.STAIR_TOPS) {
    for (let y = 13 - colH; y <= 12; y++) set(x, y, T.BLOCK);
  }

  // Flag pole: solid base at row 12, pole above it.
  set(data.FLAG_X, 12, T.FLAG_BASE);
  for (let y = 2; y <= 11; y++) set(data.FLAG_X, y, T.POLE);
  set(data.FLAG_X, 1, T.POLE_TOP);

  // Enemies spawn standing on the ground row.
  const spawns = data.ENEMIES.map(([tx, type]) => ({ type, x: tx * TILE, y: 13 * TILE - entityHeight(type) }));

  return {
    w, h, tiles, get, set, isSolid, idx,
    flagX: data.FLAG_X, castleX: data.CASTLE_X,
    playerStart: { x: data.PLAYER_START.x * TILE, y: data.PLAYER_START.y * TILE },
    spawns,
    decor: buildDecor(data),
  };
}

function entityHeight(type) { return type === 'koopa' ? 24 : 16; }

// Classic repeating skyline: hills, bushes and clouds every 48 tiles.
function buildDecor(data) {
  const decor = [];
  for (let base = 0; base < data.LEVEL_W; base += data.DECOR_PERIOD) {
    decor.push({ type: 'hill', x: base, size: 2 });        // big hill (3 tiles wide)
    decor.push({ type: 'bush', x: base + 11, size: 2 });   // 3 bushes wide
    decor.push({ type: 'hill', x: base + 16, size: 1 });   // small hill
    decor.push({ type: 'cloud', x: base + 8, y: 2, size: 0 });
    decor.push({ type: 'cloud', x: base + 19, y: 1, size: 1 });
    decor.push({ type: 'bush', x: base + 23, size: 0 });
    decor.push({ type: 'cloud', x: base + 27, y: 2, size: 2 });
    decor.push({ type: 'bush', x: base + 41, size: 1 });
    decor.push({ type: 'cloud', x: base + 36, y: 1, size: 1 });
  }
  return decor;
}

// Convenience: build the built-in World 1-1 without importing data everywhere.
export function loadWorld1_1() {
  return buildLevel({ LEVEL_W, LEVEL_H, GROUND, PIPES, BLOCKS, STAIRS, STAIR_TOPS,
    FLAG_X, CASTLE_X, PLAYER_START, ENEMIES, DECOR_PERIOD });
}
