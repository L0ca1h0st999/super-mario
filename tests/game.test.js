import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';
import { T, VIEW_W, TILE } from '../src/config.js';

const IDLE = { left: false, right: false, jump: false, jumpPressed: false, run: false };
const RIGHT = { ...IDLE, right: true };
const run = (g, input, frames) => { for (let i = 0; i < frames; i++) g.update(input); };

function gameAt(mut = () => {}) {
  const g = new Game();
  g.state = 'play';
  g.ents = []; // strip enemies for deterministic tests
  mut(g);
  return g;
}

test('ready state starts play after 120 frames and emits music:start', () => {
  const g = new Game();
  run(g, IDLE, 119);
  assert.equal(g.state, 'ready');
  run(g, IDLE, 1);
  assert.equal(g.state, 'play');
  assert.ok(g.events.some(e => e.type === 'music:start'));
});

test('mario walks right, accelerates and is clamped by max walk speed', () => {
  const g = gameAt();
  run(g, RIGHT, 150); // stop before the first pipe at tile 28
  assert.ok(g.mario.x > 150, `moved (x=${g.mario.x})`);
  assert.ok(Math.abs(g.mario.vx - 1.4) < 0.01, `walk speed capped (vx=${g.mario.vx})`);
});

test('running is faster than walking', () => {
  const gRun = gameAt();
  run(gRun, { ...RIGHT, run: true }, 150);
  const gWalk = gameAt();
  run(gWalk, RIGHT, 150);
  assert.ok(gRun.mario.x > gWalk.mario.x + 100);
});

test('held jump rises higher than a tap', () => {
  const tap = gameAt();
  tap.update({ ...IDLE, jumpPressed: true });
  for (let i = 0; i < 6; i++) tap.update(IDLE); // release quickly
  const held = gameAt();
  held.update({ ...IDLE, jumpPressed: true });
  for (let i = 0; i < 20; i++) held.update({ ...IDLE, jump: true });
  assert.ok(held.mario.y < tap.mario.y - 10, `held y=${held.mario.y} tap y=${tap.mario.y}`);
});

// Land on the ground, then jump from directly beneath tile (tx, 9).
function bumpFromBelow(g, tx) {
  g.mario.x = tx * TILE + 2;
  g.camX = Math.max(0, tx * TILE - 128);
  run(g, IDLE, 10); // settle onto the ground so the jump can start
  g.update({ ...IDLE, jumpPressed: true, jump: true });
  for (let i = 0; i < 30 && g.mario.vy < 0; i++) g.update({ ...IDLE, jump: true });
}

test('bumping a coin block yields a coin, score and a used block', () => {
  const g = gameAt();
  bumpFromBelow(g, 16);
  assert.equal(g.level.get(16, 9), T.USED);
  assert.equal(g.coins, 1);
  assert.ok(g.score >= 200);
  assert.ok(g.events.some(e => e.type === 'coin'));
});

test('bumping a power block spawns a mushroom that grows mario when caught', () => {
  const g = gameAt();
  bumpFromBelow(g, 78);
  const mush = g.ents.find(e => e.kind === 'mushroom');
  assert.ok(mush, 'mushroom spawned');
  // force-collect once it starts walking
  for (let i = 0; i < 200 && !g.mario.big; i++) {
    if (mush.state === 'walk') { g.mario.x = mush.x; g.mario.y = mush.y - 15; g.mario.vy = 0; }
    g.update(IDLE);
  }
  assert.ok(g.mario.big, 'mario grew');
  assert.equal(g.mario.h, 30);
});

test('small mario bounces a brick; big mario breaks it into shards', () => {
  const small = gameAt();
  bumpFromBelow(small, 20);
  assert.equal(small.level.get(20, 9), T.BRICK, 'brick survives small bump');

  const big = gameAt(g => { g.mario.big = true; g.mario.h = 30; g.mario.y -= 15; });
  bumpFromBelow(big, 20);
  assert.equal(big.level.get(20, 9), T.EMPTY, 'brick broken');
  assert.equal(big.ents.filter(e => e.kind === 'shard').length, 4);
});

test('hidden block yields a 1-UP', () => {
  const g = gameAt();
  bumpFromBelow(g, 64);
  assert.ok(g.ents.some(e => e.kind === 'oneup'));
  assert.equal(g.level.get(64, 9), T.USED);
});

test('stomping a goomba scores combo values and flattens it', () => {
  const g = gameAt(g => {
    g.ents.push({ kind: 'goomba', state: 'walk', x: 100, y: 13 * TILE - 15, w: 12, h: 15, vx: 0, vy: 0, dir: -1, baseVx: 0.35, active: true });
  });
  g.mario.x = 100; g.mario.y = 13 * TILE - 15 - 30; g.mario.vy = 2; g.mario.grounded = false;
  for (let i = 0; i < 10; i++) g.update(IDLE);
  const goomba = g.ents[0];
  assert.ok(goomba.state === 'flat' || goomba.dead, 'flattened');
  assert.equal(g.score, 100);
  assert.ok(g.mario.vy < 0 || g.mario.grounded === false, 'mario bounced');
});

test('side contact with a goomba kills small mario and costs a life', () => {
  const g = gameAt(g => {
    g.ents.push({ kind: 'goomba', state: 'walk', x: 100, y: 13 * TILE - 15, w: 12, h: 15, vx: 0, vy: 0, dir: -1, baseVx: 0.35, active: true });
  });
  g.mario.x = 92; g.mario.y = 13 * TILE - 15; // same height, not above
  g.update(IDLE);
  assert.equal(g.state, 'dying');
  run(g, IDLE, 210);
  assert.equal(g.lives, 2);
  assert.equal(g.state, 'ready', 'respawns into ready');
});

test('big mario shrinks instead of dying and has invulnerability frames', () => {
  const g = gameAt(g => {
    g.mario.big = true; g.mario.h = 30; g.mario.y -= 15;
    g.ents.push({ kind: 'goomba', state: 'walk', x: 100, y: 13 * TILE - 15, w: 12, h: 15, vx: 0, vy: 0, dir: -1, baseVx: 0.35, active: true });
  });
  g.mario.x = 92;
  g.update(IDLE);
  assert.ok(!g.mario.big && g.mario.h === 15, 'shrank');
  assert.equal(g.state, 'play');
  assert.ok(g.mario.invuln > 0);
});

test('100 coins grant an extra life', () => {
  const g = gameAt();
  g.coins = 99;
  g.bumpBlock(16, 9);
  assert.equal(g.coins, 0);
  assert.equal(g.lives, 4);
});

test('camera follows mario, never scrolls back and stops at the level end', () => {
  const g = gameAt();
  g.mario.x = 400; g.updateCamera();
  assert.ok(g.camX > 0);
  g.mario.x = 100; g.updateCamera();
  assert.ok(g.camX > 200, 'camera does not scroll back');
  g.mario.x = 100000; g.updateCamera();
  assert.equal(g.camX, g.level.w * TILE - VIEW_W);
});

test('mario cannot walk left past the camera edge', () => {
  const g = gameAt();
  run(g, RIGHT, 200);
  const camX = g.camX;
  run(g, { ...IDLE, left: true }, 300);
  assert.ok(g.mario.x >= camX - 0.01, `stuck at camera edge (x=${g.mario.x}, cam=${camX})`);
});

test('falling into a pit kills mario', () => {
  const g = gameAt();
  g.mario.x = 69 * TILE + 2; // over the first pit
  g.mario.y = 13 * TILE; g.mario.vy = 2; g.mario.grounded = false;
  run(g, IDLE, 200);
  assert.equal(g.state, 'dying');
});

test('reaching the flag triggers flag -> walk -> clear and adds score', () => {
  const g = gameAt();
  g.mario.x = g.level.flagX * TILE; g.mario.y = 13 * TILE - 15;
  g.update(RIGHT);
  assert.equal(g.state, 'flag');
  assert.ok(g.score >= 100);
  for (let i = 0; i < 2000 && g.state !== 'clear'; i++) g.update(RIGHT);
  assert.equal(g.state, 'clear');
  // remaining time converts to score at 50 pts/unit
  assert.ok(g.events.some(e => e.type === 'clear'));
});

test('timer counts down and reaching zero dies', () => {
  const g = gameAt();
  g.time = 1; g.timeAcc = 23;
  g.update(IDLE);
  assert.equal(g.time, 0);
  assert.equal(g.state, 'dying');
});

test('losing the last life shows game over', () => {
  const g = gameAt();
  g.lives = 1;
  g.die();
  run(g, IDLE, 210);
  assert.equal(g.state, 'gameover');
});

test('restoreLevel resets blocks and entities after death', () => {
  const g = gameAt();
  g.bumpBlock(16, 9);
  assert.equal(g.level.get(16, 9), T.USED);
  g.die();
  run(g, IDLE, 210); // respawn
  assert.equal(g.level.get(16, 9), T.QCOIN, 'block restored');
  assert.equal(g.ents.length, g.level.spawns.length, 'enemies respawn');
});
