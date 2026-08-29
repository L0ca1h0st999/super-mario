// Keyboard input with jump edge detection and start/pause/mute handling.
const PREVENT = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter']);

export class Input {
  constructor() {
    this.down = new Set();
    this.jumpEdge = false;
    this.startEdge = false;
    this.muteEdge = false;

    addEventListener('keydown', (e) => {
      if (PREVENT.has(e.key)) e.preventDefault();
      if (e.repeat) return;
      this.down.add(e.key);
      if ([' ', 'z', 'Z', 'ArrowUp', 'k', 'K'].includes(e.key)) this.jumpEdge = true;
      if (e.key === 'Enter') this.startEdge = true;
      if (e.key === 'p' || e.key === 'P') this.muteEdge = true;
      this.anyKeyEdge = e.key;
    });
    addEventListener('keyup', (e) => this.down.delete(e.key));
    addEventListener('blur', () => this.down.clear());
  }

  get left() { return this.down.has('ArrowLeft') || this.down.has('a') || this.down.has('A'); }
  get right() { return this.down.has('ArrowRight') || this.down.has('d') || this.down.has('D'); }
  get jumpHeld() { return [' ', 'z', 'Z', 'ArrowUp', 'k', 'K'].some(k => this.down.has(k)); }
  get run() { return this.down.has('Shift') || this.down.has('x') || this.down.has('X') || this.down.has('j') || this.down.has('J'); }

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
