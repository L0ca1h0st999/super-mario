// Game simulation: Mario, enemies, items, block interaction, camera, scoring
// and the state machine. Pure logic (no DOM), driven by frame inputs so it can
// be unit-tested headlessly. Audio/UI reacts to `game.events`.
import { TILE, VIEW_W, PHYS, T, isBumpableTile, TIME_FRAMES_PER_UNIT, START_TIME, START_LIVES } from './config.js';
import { moveX, moveY, overlap, clampToLevel } from './physics.js';
import { loadWorld1_1 } from './level.js';

const STOMP_SCORES = [100, 200, 400, 500, 800, 1000, 2000, 4000, 5000, 8000];

export const MARIO_SMALL_H = 15, MARIO_BIG_H = 30, MARIO_W = 12;

export class Game {
  constructor(level = loadWorld1_1()) {
    this.level = level;
    this.originalTiles = level.tiles.slice();
    this.events = [];
    this.frame = 0;
    this.newGame();
  }

  emit(type, x = 0, y = 0) { this.events.push({ type, x, y }); }

  newGame() {
    this.score = 0; this.coins = 0; this.lives = START_LIVES;
    this.restoreLevel();
  }

  restoreLevel() {
    this.level.tiles.set(this.originalTiles);
    this.time = START_TIME;
    this.timeAcc = 0;
    this.camX = 0;
    this.state = 'ready';
    this.stateTimer = 0;
    this.combo = 0;
    this.flagY = 2 * TILE;
    this.mario = {
      x: this.level.playerStart.x, y: this.level.playerStart.y,
      vx: 0, vy: 0, w: MARIO_W, h: MARIO_SMALL_H,
      big: false, dir: 1, grounded: true, invuln: 0, animT: 0, skid: false,
    };
    this.ents = this.level.spawns.map(s => makeEnemy(s.type, s.x, s.y));
    this.bumps = new Map(); // "tx,ty" -> frames of bounce animation left
  }

  // ---- main entry: one simulation step -------------------------------------
  update(input) {
    this.frame++;
    const m = this.mario;
    if (m.invuln > 0) m.invuln--;
    for (const [k, v] of [...this.bumps]) {
      if (v <= 1) this.bumps.delete(k); else this.bumps.set(k, v - 1);
    }

    switch (this.state) {
      case 'ready':
        if (++this.stateTimer >= 120) { this.state = 'play'; this.emit('music:start'); }
        return;
      case 'play': this.updatePlay(input); return;
      case 'dying': this.updateDying(); return;
      case 'flag': this.updateFlag(); return;
      case 'walk': this.updateWalk(); return;
      case 'clear': this.updateClear(); return;
      case 'gameover': return;
    }
  }

  // ---- playing --------------------------------------------------------------
  updatePlay(input) {
    const m = this.mario;

    // clock
    if (++this.timeAcc >= TIME_FRAMES_PER_UNIT) {
      this.timeAcc = 0;
      if (--this.time <= 0) { this.time = 0; this.die(); return; }
    }

    // horizontal control
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const maxSpeed = input.run ? PHYS.maxRun : PHYS.maxWalk;
    m.skid = false;
    if (dir !== 0) {
      if (dir * m.vx < 0 && m.grounded) {          // skid while turning
        m.vx += dir * PHYS.skid;
        if (dir * m.vx > 0) m.vx = dir * 0.2;
        m.skid = true;
      } else {
        const accel = m.grounded ? (input.run ? PHYS.runAccel : PHYS.walkAccel) : PHYS.airAccel;
        m.vx += dir * accel;
        if (Math.abs(m.vx) > maxSpeed) m.vx = dir * maxSpeed;
      }
      m.dir = dir;
    } else if (m.grounded) {
      if (Math.abs(m.vx) <= PHYS.friction) m.vx = 0;
      else m.vx -= Math.sign(m.vx) * PHYS.friction;
    }
    // gently decay run speed back to walk speed when the run button is released
    if (m.grounded && !input.run && Math.abs(m.vx) > PHYS.maxWalk) {
      m.vx -= Math.sign(m.vx) * 0.05;
    }

    // jump
    if (input.jumpPressed && m.grounded) {
      m.vy = PHYS.jumpBase - Math.min(Math.abs(m.vx), PHYS.maxRun) * PHYS.jumpSpeedBonus;
      m.grounded = false;
      this.emit('jump');
    }
    // gravity (hold jump to float higher)
    m.vy += (m.vy < 0 && input.jump) ? PHYS.jumpHoldGravity : PHYS.fallGravity;
    if (m.vy > PHYS.maxFall) m.vy = PHYS.maxFall;

    moveX(m, this.level);
    clampToLevel(m, this.level.w * TILE);
    if (m.x < this.camX) { m.x = this.camX; if (m.vx < 0) m.vx = 0; } // no backtracking
    const res = moveY(m, this.level);
    if (res.ground) this.combo = 0;
    if (res.ceil.length) {
      // bump the tile closest to Mario's center
      const cx = m.x + m.w / 2;
      const best = res.ceil.reduce((a, b) =>
        Math.abs((b.tx + 0.5) * TILE - cx) < Math.abs((a.tx + 0.5) * TILE - cx) ? b : a);
      if (isBumpableTile(best.tile)) this.bumpBlock(best.tx, best.ty);
      else this.emit('bump');
    }

    // pit death
    if (m.y > this.level.h * TILE + 16) { this.die(true); return; }

    // flag pole: touching the pole column counts (the solid base block stops
    // a grounded mario exactly at the column edge)
    if (m.x + m.w >= this.level.flagX * TILE) { this.startFlag(); return; }

    this.updateEntities(input);
    this.updateCamera();
  }

  updateEntities(input) {
    const m = this.mario;
    const levelBottom = this.level.h * TILE;
    for (const e of this.ents) {
      if (e.dead) continue;
      // activate when near the camera
      if (!e.active) {
        if (e.x < this.camX + VIEW_W + 32) { e.active = true; e.vx = e.dir * e.baseVx; }
        else continue;
      }

      if (e.kind === 'pop') { // floating score text
        e.t--; e.y -= 0.5;
        if (e.t <= 0) e.dead = true;
        continue;
      }
      if (e.kind === 'coinpop') {
        e.vy += 0.3; e.y += e.vy; e.t--;
        if (e.t <= 0) { e.dead = true; this.popup('200', e.x, e.y); }
        continue;
      }
      if (e.kind === 'shard') {
        e.vy += 0.35; e.x += e.vx; e.y += e.vy;
        if (e.y > levelBottom + 32) e.dead = true;
        continue;
      }
      if (e.kind === 'mushroom' || e.kind === 'oneup') {
        if (e.state === 'emerge') {
          e.y -= 0.5;
          if (--e.t <= 0) { e.state = 'walk'; e.vx = PHYS.mushroomSpeed; }
          continue;
        }
        e.vy += PHYS.fallGravity;
        if (e.vy > PHYS.maxFall) e.vy = PHYS.maxFall;
        const pvx = e.vx;
        if (moveX(e, this.level)) e.vx = pvx !== 0 ? -pvx : PHYS.mushroomSpeed;
        moveY(e, this.level);
        if (e.y > levelBottom + 32) e.dead = true;
        if (overlap(m, e)) {
          e.dead = true;
          if (e.kind === 'oneup') { this.lives++; this.emit('1up'); this.popup('1UP', e.x, e.y); }
          else { this.addScore(1000, e.x, e.y); this.emit('powerup'); if (!m.big) this.grow(); }
        }
        continue;
      }

      // --- enemies ---
      if (e.kind === 'flip') { // knocked out by a shell, falls off screen
        e.vy += 0.35; e.x += e.vx; e.y += e.vy;
        if (e.y > levelBottom + 32) e.dead = true;
        continue;
      }
      if (e.kind === 'goomba' && e.state === 'flat') {
        if (--e.t <= 0) e.dead = true;
        continue;
      }

      if (e.kind === 'koopa' && e.state === 'shell' && e.vx === 0) {
        // idle shell: kickable
        if (overlap(m, e)) {
          const side = (m.x + m.w / 2) < (e.x + e.w / 2) ? 1 : -1;
          e.vx = PHYS.shellSpeed * side;
          e.cool = 12; // grace period so the kick doesn't instantly hurt
          this.emit('kick'); this.addScore(400, e.x, e.y);
        }
      } else {
        // walking enemies and moving shells
        e.vy += PHYS.fallGravity;
        if (e.vy > PHYS.maxFall) e.vy = PHYS.maxFall;
        const pvx = e.vx;
        if (moveX(e, this.level)) {
          if (e.kind === 'koopa' && e.state === 'shell') e.vx = -pvx; // shell bounces back
          else { e.dir *= -1; e.vx = e.dir * Math.abs(e.baseVx); }
        }
        moveY(e, this.level);
        if (e.y > levelBottom + 32) { e.dead = true; continue; }
        if (e.cool > 0) e.cool--;
      }

      // moving shell destroys other enemies
      if (e.kind === 'koopa' && e.state === 'shell' && e.vx !== 0) {
        for (const o of this.ents) {
          if (o === e || o.dead || !o.active) continue;
          const vulnerable = (o.kind === 'goomba' && o.state !== 'flat') ||
            (o.kind === 'koopa' && o.state !== 'shell') || o.kind === 'flip';
          if (vulnerable && overlap(e, o)) {
            o.kind = 'flip'; o.vy = -4; o.vx = Math.sign(e.vx) * 1.5;
            this.addScore(500, o.x, o.y); this.emit('kick');
          }
        }
      }

      // enemy vs mario
      if (overlap(m, e)) {
        const stomping = m.vy > 0 && (m.y + m.h) - e.y < 12;
        if (e.kind === 'goomba' && e.state !== 'flat') {
          if (stomping) this.stomp(e, input);
          else this.damage();
        } else if (e.kind === 'koopa') {
          if (e.state === 'shell') {
            if (e.vx !== 0) {
              if (stomping) { e.vx = 0; this.bounce(input); this.emit('stomp'); }
              else if (e.cool <= 0) this.damage();
            }
          } else if (stomping) {
            e.state = 'shell'; e.y += e.h - 14; e.h = 14; e.vx = 0; e.baseVx = 0;
            this.bounce(input); this.emit('stomp'); this.addScore(this.nextStompScore(), e.x, e.y);
          } else this.damage();
        }
      }
    }
    this.ents = this.ents.filter(e => !e.dead);

    // walking enemies bounce off each other
    const walkers = this.ents.filter(e => e.active && !e.dead &&
      ((e.kind === 'goomba' && e.state === 'walk') || (e.kind === 'koopa' && e.state === 'walk')));
    for (let i = 0; i < walkers.length; i++) for (let j = i + 1; j < walkers.length; j++) {
      const a = walkers[i], b = walkers[j];
      if (overlap(a, b)) {
        if (a.x < b.x) { a.dir = -1; b.dir = 1; } else { a.dir = 1; b.dir = -1; }
        a.vx = a.dir * Math.abs(a.baseVx); b.vx = b.dir * Math.abs(b.baseVx);
      }
    }
  }

  bounce(input) { this.mario.vy = input.jump ? PHYS.stompBounceHeld : PHYS.stompBounce; this.mario.grounded = false; }
  stomp(e, input) { e.state = 'flat'; e.t = 32; e.vx = 0; this.bounce(input); this.emit('stomp'); this.addScore(this.nextStompScore(), e.x, e.y); }
  nextStompScore() { return STOMP_SCORES[Math.min(this.combo++, STOMP_SCORES.length - 1)]; }

  // ---- blocks ----------------------------------------------------------------
  bumpBlock(tx, ty) {
    const t = this.level.get(tx, ty);
    const key = `${tx},${ty}`;
    const shake = () => this.bumps.set(key, 10);
    if (t === T.QCOIN) {
      this.level.set(tx, ty, T.USED);
      this.coins++; this.checkCoinLife();
      this.ents.push({ kind: 'coinpop', x: tx * TILE + 3, y: ty * TILE - 12, vy: -4, t: 30, w: 10, h: 12 });
      this.emit('coin'); this.addScore(200);
      shake();
    } else if (t === T.QPOWER) {
      this.level.set(tx, ty, T.USED);
      this.ents.push({ kind: 'mushroom', state: 'emerge', x: tx * TILE + 2, y: ty * TILE - 3, w: 12, h: 15, vx: 0, vy: 0, t: 24 });
      this.emit('sprout'); this.emit('bump');
      shake();
    } else if (t === T.HIDDEN) {
      this.level.set(tx, ty, T.USED);
      this.ents.push({ kind: 'oneup', state: 'emerge', x: tx * TILE + 2, y: ty * TILE - 3, w: 12, h: 15, vx: 0, vy: 0, t: 24 });
      this.emit('sprout'); this.emit('bump');
      shake();
    } else if (t === T.BRICK) {
      if (this.mario.big) {
        this.level.set(tx, ty, T.EMPTY);
        const cx = tx * TILE + 8, cy = ty * TILE + 8;
        for (const [vx, vy] of [[-1, -4], [1, -4], [-1, -2.5], [1, -2.5]])
          this.ents.push({ kind: 'shard', x: cx - 4, y: cy - 4, w: 8, h: 8, vx, vy });
        this.addScore(50); this.emit('break');
      } else {
        this.emit('bump');
        shake();
      }
    }
  }

  checkCoinLife() {
    if (this.coins >= 100) { this.coins -= 100; this.lives++; this.emit('1up'); }
  }

  // ---- mario state changes -----------------------------------------------------
  grow() {
    const m = this.mario;
    m.big = true; m.y -= MARIO_BIG_H - MARIO_SMALL_H; m.h = MARIO_BIG_H;
    this.emit('grow');
  }
  shrink() {
    const m = this.mario;
    m.big = false; m.y += MARIO_BIG_H - MARIO_SMALL_H; m.h = MARIO_SMALL_H; m.invuln = 120;
    this.emit('shrink');
  }
  damage() {
    if (this.state !== 'play' || this.mario.invuln > 0) return;
    if (this.mario.big) this.shrink(); else this.die();
  }
  die(instant = false) {
    if (this.state === 'dying') return;
    this.state = 'dying'; this.stateTimer = 0;
    this.mario.vy = instant ? 0 : -5;
    this.emit('die'); this.emit('music:stop');
  }
  updateDying() {
    const m = this.mario;
    if (++this.stateTimer > 24) { m.vy += 0.4; m.y += m.vy; }
    if (this.stateTimer > 200) {
      this.lives--;
      if (this.lives <= 0) { this.state = 'gameover'; this.emit('gameover'); }
      else this.restoreLevel();
    }
  }

  // ---- flag / clear --------------------------------------------------------------
  startFlag() {
    this.state = 'flag'; this.stateTimer = 0;
    const m = this.mario;
    m.x = this.level.flagX * TILE - m.w; m.vx = 0; m.vy = 0;
    const y = m.y;
    this.addScore(y < 64 ? 5000 : y < 96 ? 2000 : y < 128 ? 800 : y < 160 ? 400 : 100, m.x, m.y);
    this.emit('flag'); this.emit('music:stop');
  }
  updateFlag() {
    const m = this.mario;
    const baseTop = 12 * TILE;
    const marioDown = m.y + m.h >= baseTop;
    if (!marioDown) m.y = Math.min(m.y + 2.5, baseTop - m.h);
    if (this.flagY < 11 * TILE) this.flagY = Math.min(this.flagY + 2.5, 11 * TILE);
    else if (marioDown) {
      if (++this.stateTimer > 30) {
        this.state = 'walk';
        m.x = this.level.flagX * TILE + 6; // hop off to the right side
      }
    }
  }
  updateWalk() {
    const m = this.mario;
    m.vx = 1.2; m.vy += PHYS.fallGravity;
    moveX(m, this.level); moveY(m, this.level);
    m.dir = 1;
    if (m.x >= (this.level.castleX + 2) * TILE) {
      this.state = 'clear'; this.clearTimer = 0; this.emit('clear');
    }
  }
  updateClear() {
    // remaining time converts to score (50 pts per unit)
    if (this.time > 0) {
      const units = Math.min(this.time, 3);
      this.time -= units; this.score += 50 * units;
    }
  }

  // ---- misc -----------------------------------------------------------------------
  addScore(n, x, y) {
    this.score += n;
    if (x !== undefined) this.popup(String(n), x, y);
  }
  popup(text, x, y) { this.ents.push({ kind: 'pop', text, x, y, t: 45, w: 0, h: 0 }); }
  updateCamera() {
    const target = this.mario.x - VIEW_W * 0.4;
    const maxCam = this.level.w * TILE - VIEW_W;
    if (target > this.camX) this.camX = Math.min(target, maxCam);
    if (this.camX < 0) this.camX = 0;
  }
}

function makeEnemy(type, x, y) {
  if (type === 'koopa') return { kind: 'koopa', state: 'walk', x, y, w: 12, h: 24, vx: 0, vy: 0, dir: -1, baseVx: PHYS.enemySpeed, active: false, cool: 0 };
  return { kind: 'goomba', state: 'walk', x, y, w: 12, h: 15, vx: 0, vy: 0, dir: -1, baseVx: PHYS.enemySpeed, active: false };
}
