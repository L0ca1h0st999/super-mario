// AABB collision helpers and tile-grid movement resolution. Pure logic, no DOM.
import { TILE, T, isSolidTile } from './config.js';

export function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Horizontal move with wall clamping. Zeroes vx on hit, returns true if hit.
export function moveX(e, level) {
  e.x += e.vx;
  const top = Math.floor(e.y / TILE);
  const bottom = Math.floor((e.y + e.h - 0.01) / TILE);
  let hit = false;
  if (e.vx > 0) {
    const col = Math.floor((e.x + e.w - 0.01) / TILE);
    for (let ty = top; ty <= bottom; ty++) {
      if (level.isSolid(col, ty)) { e.x = col * TILE - e.w; hit = true; break; }
    }
  } else if (e.vx < 0) {
    const col = Math.floor(e.x / TILE);
    for (let ty = top; ty <= bottom; ty++) {
      if (level.isSolid(col, ty)) { e.x = (col + 1) * TILE; hit = true; break; }
    }
  }
  if (hit) e.vx = 0;
  return hit;
}

// Vertical move. Returns { ground, ceil } where ceil lists tiles hit from below
// (including HIDDEN blocks, which are solid only while rising into them).
export function moveY(e, level) {
  e.y += e.vy;
  e.grounded = false;
  const left = Math.floor(e.x / TILE);
  const right = Math.floor((e.x + e.w - 0.01) / TILE);
  if (e.vy > 0) {
    const row = Math.floor((e.y + e.h) / TILE); // touching counts as grounded
    for (let tx = left; tx <= right; tx++) {
      if (level.isSolid(tx, row)) {
        e.y = row * TILE - e.h;
        e.vy = 0;
        e.grounded = true;
        break;
      }
    }
    return { ground: e.grounded, ceil: [] };
  }
  if (e.vy < 0) {
    const row = Math.floor(e.y / TILE);
    const ceil = [];
    for (let tx = left; tx <= right; tx++) {
      const t = level.get(tx, row);
      if (isSolidTile(t) || t === T.HIDDEN) ceil.push({ tx, ty: row, tile: t });
    }
    if (ceil.length) {
      e.y = (row + 1) * TILE;
      e.vy = 0;
      return { ground: false, ceil };
    }
  }
  return { ground: false, ceil: [] };
}

// Clamp an entity inside the horizontal level bounds.
export function clampToLevel(e, levelWpx) {
  if (e.x < 0) { e.x = 0; e.vx = Math.max(0, e.vx); }
  if (e.x > levelWpx - e.w) { e.x = levelWpx - e.w; e.vx = Math.min(0, e.vx); }
}
