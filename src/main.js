// Entry point: boots canvas + renderer + audio, runs the fixed-timestep loop
// and maps UI states (title / ready / playing / paused / game over / clear).
import { VIEW_W, VIEW_H, FPS } from './config.js';
import { Game } from './game.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { AudioSys } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const game = new Game();
const renderer = new Renderer(ctx);
const input = new Input();
const audio = new AudioSys();

// Web Audio must be created/resumed inside a user-gesture handler.
addEventListener('keydown', () => audio.unlock());
addEventListener('pointerdown', () => audio.unlock());

let ui = 'title';     // 'title' | 'game'
let paused = false;

function startGame() {
  audio.unlock();
  game.newGame();
  ui = 'game';
  paused = false;
}

function handleUiKeys() {
  if (input.muteEdge) {
    input.muteEdge = false;
    audio.unlock();       // P may be the first key ever pressed
    audio.toggleMute();
  }
  if (input.startEdge) {
    input.startEdge = false;
    if (ui === 'title') startGame();
    else if (game.state === 'gameover') { audio.stopMusic(); ui = 'title'; }
    else if (game.state === 'clear' && game.clearTimer > 240) { audio.stopMusic(); ui = 'title'; }
    else if (game.state === 'play') paused = !paused;
  }
  // NOTE: jumpEdge is NOT cleared here — keydowns land between frames and
  // frameInput() is the single consumer of that edge.
}

// React to simulation events with sound.
function drainEvents() {
  for (const ev of game.events) {
    switch (ev.type) {
      case 'music:start': audio.startMusic(); break;
      case 'music:stop': audio.stopMusic(); break;
      case 'die': audio.play('die'); break;
      case 'gameover': audio.play('gameover'); break;
      case 'clear': audio.play('clear'); break;
      default: audio.play(ev.type); break;
    }
  }
  game.events.length = 0;
}

// --- fixed timestep loop ---
let last = performance.now();
let acc = 0;
function loop(now) {
  requestAnimationFrame(loop);
  acc += Math.min(0.1, (now - last) / 1000);
  last = now;
  while (acc >= 1 / FPS) {
    acc -= 1 / FPS;
    step();
  }
  render();
}

function step() {
  handleUiKeys();
  if (ui === 'game' && !paused) {
    game.update(input.frameInput());
    drainEvents();
  } else {
    input.frameInput(); // consume edges so they don't queue up
  }
  audio.update();
}

function render() {
  renderer.muted = audio.muted;
  if (ui === 'title') { renderer.drawTitle(); return; }
  let mode = 'game';
  if (game.state === 'ready') mode = 'ready';
  else if (game.state === 'gameover') mode = 'gameover';
  else if (paused) mode = 'paused';
  else if (game.state === 'clear') mode = 'clear';
  renderer.draw(game, mode);
}

requestAnimationFrame(loop);
