// Canvas renderer. Reads the pure game state and draws everything at the
// internal 256x240 resolution (CSS scales it up with crisp pixels).
import { TILE, VIEW_W, VIEW_H, T, PAL } from './config.js';
import { drawText, textWidth } from './font.js';
import { buildSprites } from './sprites.js';

const pad = (n, len) => String(Math.max(0, n)).padStart(len, '0');

export class Renderer {
  constructor(ctx) {
    this.ctx = ctx;
    this.s = buildSprites();
  }

  draw(game, ui) {
    const { ctx, s } = this;
    ctx.imageSmoothingEnabled = false;
    if (ui === 'title') { this.drawTitle(); return; }
    if (ui === 'ready' || ui === 'gameover') { this.drawBlack(game, ui); return; }

    // sky
    ctx.fillStyle = PAL.sky;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    const cam = Math.floor(game.camX);
    ctx.save();
    ctx.translate(-cam, 0);

    this.drawDecor(game);
    this.drawCastle(game);
    this.drawFlag(game);

    // items emerging from blocks are drawn behind the tiles
    this.drawEntities(game, cam, true);
    this.drawTiles(game, cam);
    this.drawEntities(game, cam, false);
    this.drawMario(game);
    this.drawPopups(game);

    ctx.restore();

    this.drawHUD(game);
    if (ui === 'paused') this.overlayText('PAUSE');
    if (ui === 'clear') this.drawClear(game);
  }

  // ---- world ----------------------------------------------------------------
  drawDecor(game) {
    const { ctx } = this;
    for (const d of game.level.decor) {
      if (d.type === 'cloud') this.drawCloud(d.x * TILE + 8, d.y * TILE, d.size);
      else if (d.type === 'hill') this.drawHill(d.x * TILE + 8, 13 * TILE, d.size);
      else if (d.type === 'bush') this.drawBush(d.x * TILE + 8, 13 * TILE, d.size);
    }
  }

  drawCloud(cx, cy, size) {
    const { ctx } = this;
    const r = 8;
    const n = size + 2; // 2..4 puffs
    ctx.fillStyle = PAL.white;
    for (let i = 0; i < n; i++) {
      const px = cx - (n - 1) * r / 2 + i * r;
      ctx.beginPath();
      ctx.arc(px, cy + (i % 2 ? 2 : 0), r - 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillRect(cx - (n - 1) * r / 2 - r + 2, cy + 2, n * r, 6);
  }

  drawHill(cx, groundY, size) {
    const { ctx } = this;
    const h = size === 2 ? 35 : 19;
    const w = size === 2 ? 40 : 24;
    ctx.fillStyle = PAL.hillGreen;
    ctx.beginPath();
    ctx.moveTo(cx, groundY - h);
    ctx.lineTo(cx + w / 2, groundY);
    ctx.lineTo(cx - w / 2, groundY);
    ctx.closePath();
    ctx.fill();
    // dark spots like the original
    ctx.fillStyle = PAL.pipeDark;
    ctx.fillRect(cx - 2, groundY - h + 6, 2, 2);
    ctx.fillRect(cx + 4, groundY - h + 12, 2, 2);
    ctx.fillRect(cx - 8, groundY - h + 12, 2, 2);
  }

  drawBush(cx, groundY, size) {
    const { ctx } = this;
    const r = 7;
    const n = size + 2;
    ctx.fillStyle = PAL.bushGreen;
    for (let i = 0; i < n; i++) {
      const px = cx - (n - 1) * r / 2 + i * r;
      ctx.beginPath();
      ctx.arc(px, groundY - r + (i % 2 ? 2 : 0), r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawCastle(game) {
    const { ctx, s } = this;
    const x = game.level.castleX * TILE, y = 8 * TILE;
    // 5x5 tiles of brick with a battlement top, door and windows
    for (let ty = 0; ty < 5; ty++) for (let tx = 0; tx < 5; tx++) {
      if (ty === 0 && (tx === 1 || tx === 3)) continue; // battlement notches
      ctx.drawImage(s.brick, x + tx * TILE, y + ty * TILE);
    }
    ctx.fillStyle = PAL.black;
    ctx.fillRect(x + 1.5 * TILE, y + 3 * TILE, TILE, 2 * TILE);      // door arch
    ctx.beginPath(); ctx.arc(x + 2 * TILE, y + 3 * TILE + 1, 8, Math.PI, 0); ctx.fill();
    ctx.fillRect(x + 0.5 * TILE, y + 1.5 * TILE, 5, 5);              // windows
    ctx.fillRect(x + 3.5 * TILE, y + 1.5 * TILE, 5, 5);
  }

  drawFlag(game) {
    const { ctx, s } = this;
    // pole itself is drawn from POLE/POLE_TOP tiles; here just the cloth
    const px = game.level.flagX * TILE;
    ctx.drawImage(s.flag, px - 8, Math.floor(game.flagY));
  }

  drawTiles(game, cam) {
    const { ctx, s } = this;
    const lv = game.level;
    const x0 = Math.max(0, Math.floor(cam / TILE)), x1 = Math.min(lv.w - 1, Math.floor((cam + VIEW_W) / TILE) + 1);
    for (let tx = x0; tx <= x1; tx++) {
      for (let ty = 0; ty < lv.h; ty++) {
        const t = lv.get(tx, ty);
        if (t === T.EMPTY) continue;
        const key = `${tx},${ty}`;
        const bump = game.bumps.get(key);
        const oy = bump ? -(bump > 5 ? 4 : 2) : 0;
        const px = tx * TILE, py = ty * TILE + oy;
        switch (t) {
          case T.GROUND: ctx.drawImage(s.ground, px, py); break;
          case T.BRICK: ctx.drawImage(s.brick, px, py); break;
          case T.QCOIN: case T.QPOWER: ctx.drawImage(s.qblock, px, py); break;
          case T.USED: ctx.drawImage(s.used, px, py); break;
          case T.BLOCK: case T.FLAG_BASE: ctx.drawImage(s.block, px, py); break;
          case T.PIPE_TL: ctx.drawImage(s.pipeTL, px, py); break;
          case T.PIPE_TR: ctx.drawImage(s.pipeTR, px, py); break;
          case T.PIPE_L: ctx.drawImage(s.pipeL, px, py); break;
          case T.PIPE_R: ctx.drawImage(s.pipeR, px, py); break;
          case T.POLE: ctx.fillStyle = PAL.pipeLight; ctx.fillRect(px + 7, py, 2, TILE); break;
          case T.POLE_TOP:
            ctx.fillStyle = PAL.flagGreen;
            ctx.beginPath(); ctx.arc(px + 8, py + 6, 4, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = PAL.pipeLight; ctx.fillRect(px + 7, py + 8, 2, TILE - 8);
            break;
          // HIDDEN, CASTLE: invisible
        }
      }
    }
  }

  drawEntities(game, cam, behind) {
    const { ctx, s } = this;
    const frame = game.frame;
    for (const e of game.ents) {
      if (e.dead) continue;
      if (e.x < cam - 32 || e.x > cam + VIEW_W + 32) continue;
      const emerging = e.state === 'emerge';
      if (emerging !== behind) continue;

      switch (e.kind) {
        case 'goomba': {
          if (e.state === 'flat') { ctx.drawImage(s.goombaFlat, e.x - 2, e.y - 1); break; }
          const img = s.goomba[Math.floor(frame / 8) % 2];
          ctx.drawImage(img, e.x - 2, e.y - 1);
          break;
        }
        case 'koopa': {
          if (e.state === 'shell') {
            ctx.drawImage(s.shell, e.x - 2, e.y - 1);
          } else {
            const img = s.koopa[Math.floor(frame / 8) % 2];
            this.drawFlipped(img, e.x - 2, e.y, e.dir > 0); // art faces left
          }
          break;
        }
        case 'mushroom': ctx.drawImage(s.mushroom, e.x - 2, e.y - 1); break;
        case 'oneup': ctx.drawImage(s.oneup, e.x - 2, e.y - 1); break;
        case 'coinpop': {
          const img = s.coin[Math.floor(frame / 4) % 4];
          ctx.drawImage(img, e.x - 3, e.y);
          break;
        }
        case 'shard': {
          const rot = frame * 0.3 % (Math.PI * 2);
          ctx.save();
          ctx.translate(e.x + 4, e.y + 4); ctx.rotate(rot);
          ctx.drawImage(s.shard, -4, -4);
          ctx.restore();
          break;
        }
      }
    }
  }

  drawFlipped(img, x, y, flip) {
    const { ctx } = this;
    if (!flip) { ctx.drawImage(img, x, y); return; }
    ctx.save();
    ctx.translate(x + img.width, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }

  drawMario(game) {
    const { ctx, s } = this;
    const m = game.mario;
    if (m.invuln > 0 && (game.frame >> 2) % 2 === 0) return; // hurt flash
    const set = m.big ? s.marioBig : s.marioSmall;
    let img;
    if (game.state === 'dying') img = s.marioSmall.jump;
    else if (m.skid) img = set.skid;
    else if (!m.grounded) img = set.jump;
    else if (Math.abs(m.vx) > 0.15) img = set.walk[Math.floor(game.frame / 5) % 3];
    else img = set.idle;

    const flip = m.dir < 0;
    const dx = m.big ? m.x - 2 : m.x;
    const dy = m.big ? m.y - 2 : m.y - 1;
    if (game.state === 'dying') { ctx.drawImage(img, dx, dy); return; }
    this.drawFlipped(img, dx, dy, flip);
  }

  drawPopups(game) {
    const { ctx } = this;
    for (const e of game.ents) {
      if (e.kind === 'pop' && !e.dead) drawText(ctx, e.text, e.x, e.y, PAL.white);
    }
  }

  // ---- HUD / screens ----------------------------------------------------------
  drawHUD(game) {
    const { ctx, s } = this;
    drawText(ctx, 'MARIO', 24, 8, PAL.white);
    drawText(ctx, pad(game.score, 6), 24, 16, PAL.white);
    ctx.drawImage(s.coin[0], 88, 14, 8, 10);
    drawText(ctx, '×' + pad(game.coins, 2), 96, 16, PAL.white);
    drawText(ctx, 'WORLD', 144, 8, PAL.white);
    drawText(ctx, '1-1', 152, 16, PAL.white);
    drawText(ctx, 'TIME', 208, 8, PAL.white);
    drawText(ctx, pad(game.time, 3), 212, 16, PAL.white);
    if (this.muted) drawText(ctx, 'MUTE', 210, 28, '#f88');
  }

  drawBlack(game, ui) {
    const { ctx } = this;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (ui === 'ready') {
      drawText(ctx, 'WORLD 1-1', 88, 100, PAL.white);
      const mario = this.s.marioSmall.idle;
      ctx.drawImage(mario, 96, 120);
      drawText(ctx, '×  ' + game.lives, 116, 124, PAL.white);
    } else {
      drawText(ctx, 'GAME OVER', 88, 112, PAL.white);
    }
  }

  overlayText(text) {
    const { ctx } = this;
    const w = textWidth(text, 1);
    drawText(ctx, text, (VIEW_W - w) / 2, 112, PAL.white);
  }

  drawClear(game) {
    const { ctx } = this;
    const lines = ['COURSE CLEAR!', 'THANK YOU MARIO!', 'SCORE ' + pad(game.score, 6)];
    lines.forEach((t, i) => {
      const w = textWidth(t, 1);
      drawText(ctx, t, (VIEW_W - w) / 2, 96 + i * 14, PAL.white);
    });
    if (game.clearTimer > 240) {
      const t = 'PRESS ENTER';
      drawText(ctx, t, (VIEW_W - textWidth(t, 1)) / 2, 150, PAL.coin);
    }
  }

  drawTitle() {
    const { ctx, s } = this;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // little ground strip
    for (let x = 0; x < VIEW_W; x += TILE) ctx.drawImage(s.ground, x, 13 * TILE);
    ctx.drawImage(s.marioSmall.idle, 32, 13 * TILE - 16);

    // logo box
    ctx.fillStyle = '#b53120';
    ctx.fillRect(28, 40, 200, 64);
    ctx.fillStyle = PAL.brickDark;
    ctx.fillRect(28, 40, 200, 2); ctx.fillRect(28, 102, 200, 2);
    const title1 = 'SUPER';
    const title2 = 'MARIO CLONE';
    drawText(ctx, title1, (VIEW_W - textWidth(title1, 3)) / 2, 48, PAL.coin, 3);
    drawText(ctx, title2, (VIEW_W - textWidth(title2, 2)) / 2, 76, PAL.white, 2);
    drawText(ctx, '2026 FAN REMAKE', (VIEW_W - textWidth('2026 FAN REMAKE', 1)) / 2, 112, '#aaa');

    const p = 'PRESS ENTER TO START';
    if (Math.floor(Date.now() / 500) % 2 === 0)
      drawText(ctx, p, (VIEW_W - textWidth(p, 1)) / 2, 140, PAL.white);
    drawText(ctx, 'ARROWS MOVE  Z JUMP  X RUN', 40, 168, '#8ac');
    drawText(ctx, 'A TRIBUTE TO THE CLASSIC', 44, 184, '#686');
  }
}
