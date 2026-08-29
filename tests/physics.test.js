import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moveX, moveY, overlap } from '../src/physics.js';
import { loadWorld1_1 } from '../src/level.js';
import { T, TILE } from '../src/config.js';

const lv = loadWorld1_1();
const IDLE = () => ({ left: false, right: false, jump: false, jumpPressed: false, run: false });

test('overlap detects intersections both ways', () => {
  const a = { x: 0, y: 0, w: 10, h: 10 };
  assert.ok(overlap(a, { x: 5, y: 5, w: 10, h: 10 }));
  assert.ok(!overlap(a, { x: 10, y: 0, w: 10, h: 10 }), 'touching edges do not overlap');
});

test('moveX clamps against a wall and zeroes vx', () => {
  // wall: pipe body starting at tile 28; entity right next to it, moving right
  const e = { x: 28 * TILE - 6, y: 12 * TILE, w: 12, h: 15, vx: 2, vy: 0 };
  const hit = moveX(e, lv);
  assert.ok(hit);
  assert.equal(e.vx, 0);
  assert.equal(e.x + e.w, 28 * TILE, 'flush against the pipe edge');
});

test('moveX lets an entity pass over a 1-tile gap it fits through', () => {
  const e = { x: 20 * TILE, y: 12 * TILE, w: 12, h: 15, vx: 1, vy: 0 };
  const hit = moveX(e, lv);
  assert.ok(!hit);
  assert.equal(e.x, 20 * TILE + 1);
});

test('moveY lands on the ground and reports grounded', () => {
  const e = { x: 2 * TILE, y: 12 * TILE, w: 12, h: 15, vx: 0, vy: 3 };
  const res = moveY(e, lv);
  assert.ok(res.ground && e.grounded);
  assert.equal(e.vy, 0);
  assert.equal(e.y + e.h, 13 * TILE, 'feet flush with the ground top');
});

test('moveY reports ceiling tiles when rising, including HIDDEN blocks', () => {
  // under the hidden 1-UP block at (64,9)
  const e = { x: 64 * TILE + 2, y: 10 * TILE, w: 12, h: 15, vx: 0, vy: -3 };
  const res = moveY(e, lv);
  assert.equal(res.ceil.length, 1);
  assert.equal(res.ceil[0].tile, T.HIDDEN);
  assert.equal(e.vy, 0);
  // but the same block is NOT solid while walking horizontally
  assert.ok(!lv.isSolid(64, 9));
});

test('moveY ignores ceiling when falling', () => {
  const e = { x: 64 * TILE + 2, y: 10 * TILE, w: 12, h: 15, vx: 0, vy: 2 };
  const res = moveY(e, lv);
  assert.equal(res.ceil.length, 0);
  assert.ok(!res.ground);
});
