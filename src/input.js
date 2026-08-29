// Keyboard input. Keys are mapped by physical key code (e.code), NOT e.key:
// e.key changes case while Shift is held, so a keydown of 'A' followed by a
// keyup of 'a' (Shift released in between) would leave the key stuck down —
// the classic "movement key locks up" bug. e.code is layout/case stable.

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', Space: 'jump', KeyZ: 'jump', KeyK: 'jump',
  ShiftLeft: 'run', ShiftRight: 'run', KeyX: 'run', KeyJ: 'run',
  Enter: 'start',
  KeyP: 'mute',
};

export class Input {
  constructor() {
    this.down = new Set();       // action names currently held
    this.jumpEdge = false;
    this.startEdge = false;
    this.muteEdge = false;

    addEventListener('keydown', (e) => {
      const action = KEYMAP[e.code];
      if (!action) return;
      e.preventDefault();
      this.down.add(action);     // idempotent; also refreshes on OS key-repeat
      if (e.repeat) return;      // edges fire only on the initial press
      if (action === 'jump') this.jumpEdge = true;
      if (action === 'start') this.startEdge = true;
      if (action === 'mute') this.muteEdge = true;
    });

    addEventListener('keyup', (e) => {
      this.down.delete(KEYMAP[e.code]);
    });

    // Lost keyups (window switch, RDP, devtools focus) must not stick keys.
    addEventListener('blur', () => this.releaseAll());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.releaseAll();
    });
  }

  releaseAll() {
    this.down.clear();
    // edges are kept: a jump pressed on the very frame the window blurs
    // would otherwise be lost, and stale edges are consumed each frame anyway.
  }

  get left() { return this.down.has('left'); }
  get right() { return this.down.has('right'); }
  get jumpHeld() { return this.down.has('jump'); }
  get run() { return this.down.has('run'); }

  // Per-frame input for the simulation; consumes the jump edge.
  frameInput() {
    const inp = {
      left: this.left, right: this.right,
      jump: this.jumpHeld, jumpPressed: this.jumpEdge,
      run: this.run,
    };
    this.jumpEdge = false;
    return inp;
  }
}
