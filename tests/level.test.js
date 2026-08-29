import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadWorld1_1 } from '../src/level.js';
import { T } from '../src/config.js';

test('level dimensions are 212x15 tiles', () => {
  const lv = loadWorld1_1();
  assert.equal(lv.w, 212);
  assert.equal(lv.h, 15);
});

test('ground exists with pits at the original gaps', () => {
  const lv = loadWorld1_1();
  assert.ok(lv.isSolid(0, 13) && lv.isSolid(0, 14), 'start ground');
  for (const gap of [69, 70, 86, 87, 88, 153, 154]) {
    assert.ok(!lv.isSolid(gap, 13), `column ${gap} should be a pit`);
  }
  assert.ok(lv.isSolid(211, 13), 'ground reaches the level end');
});

test('pipes are solid and 2 tiles wide', () => {
  const lv = loadWorld1_1();
  // first pipe at x=28, height 2: top lip at row 11
  assert.equal(lv.get(28, 11), T.PIPE_TL);
  assert.equal(lv.get(29, 11), T.PIPE_TR);
  assert.equal(lv.get(28, 12), T.PIPE_L);
  assert.ok(lv.isSolid(28, 11) && lv.isSolid(29, 12));
  assert.ok(!lv.isSolid(30, 11), 'column right of the pipe is open');
});

test('question, brick, power and hidden blocks are placed', () => {
  const lv = loadWorld1_1();
  assert.equal(lv.get(16, 9), T.QCOIN);
  assert.equal(lv.get(20, 9), T.BRICK);
  assert.equal(lv.get(78, 9), T.QPOWER);
  assert.equal(lv.get(64, 9), T.HIDDEN);
});

test('staircases rise and fall with the declared heights', () => {
  const lv = loadWorld1_1();
  // ascending stair starting at 134: column 134 has 1 block, 137 has 4
  assert.ok(!lv.isSolid(134, 11) && lv.isSolid(134, 12), 'col 134 height 1');
  assert.ok(lv.isSolid(137, 9) && lv.isSolid(137, 12), 'col 137 height 4');
  assert.ok(!lv.isSolid(133, 9), 'col before the stair is clear');
  // final 8-high stair at 181..188
  assert.ok(lv.isSolid(188, 5) && lv.isSolid(188, 12), 'col 188 height 8');
});

test('flag pole and castle positions', () => {
  const lv = loadWorld1_1();
  assert.equal(lv.get(198, 12), T.FLAG_BASE);
  assert.equal(lv.get(198, 5), T.POLE);
  assert.equal(lv.get(198, 1), T.POLE_TOP);
  assert.equal(lv.flagX, 198);
  assert.equal(lv.castleX, 201);
});

test('out-of-bounds queries: x walls are solid, y is open', () => {
  const lv = loadWorld1_1();
  assert.ok(lv.isSolid(-1, 5), 'left off-screen is solid');
  assert.ok(lv.isSolid(999, 5), 'right off-screen is solid');
  assert.ok(!lv.isSolid(5, -1) && !lv.isSolid(5, 99), 'vertical is open');
});

test('enemy spawns stand on the ground row', () => {
  const lv = loadWorld1_1();
  assert.ok(lv.spawns.length >= 15);
  for (const s of lv.spawns) {
    const bottom = s.y + (s.type === 'koopa' ? 24 : 16);
    assert.equal(bottom, 13 * 16, `${s.type} at ${s.x} should stand on row 13`);
  }
  assert.ok(lv.spawns.some(s => s.type === 'koopa'));
});
