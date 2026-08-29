// Web Audio chiptune engine: square/triangle wave music sequencer for the
// overworld theme plus synthesized sound effects. No audio files needed.
const STEP = 0.1; // seconds per 8th-note step

function freq(note) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(note);
  if (!m) return 0;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
  const semis = base + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  return 440 * Math.pow(2, (semis - 69) / 12);
}

// Overworld theme arrangement (melody + bass), '.' = rest.
const MELODY = (
  'E5 E5 . E5 . C5 E5 . G5 . . . G4 . . . ' +
  // A section (played twice)
  ('C5 . . G4 . . E4 . . A4 . B4 . Bb4 A4 . ' +
   'G4 E5 G5 A5 . F5 G5 . E5 . C5 D5 B4 . . . ').repeat(2) +
  // B section
  '. G5 F#5 F5 D#5 . E5 . G#4 A4 C5 . A4 C5 D5 . ' +
  '. G5 F#5 F5 D#5 . E5 . C6 . C6 C6 . . . . ' +
  '. G5 F#5 F5 D#5 . E5 . G#4 A4 C5 . A4 C5 D5 . ' +
  '. D#5 . . D5 . . . C5 . . . . . . . '
).trim().split(/\s+/);

const BASS = (
  'D3 D3 . D3 . D3 D3 . G3 . . . G2 . . . ' +
  ('G2 . . E3 . . C3 . F2 . . C3 . . D3 . ' +
   'E3 . C3 . G2 . G2 . C3 . G3 . C3 . . . ').repeat(2) +
  'C3 . . G3 . . C4 . F3 . . C4 . . F3 . ' +
  'C3 . . G3 . . C4 . F3 . F3 F3 . . . . ' +
  'C3 . . G3 . . C4 . F3 . . C4 . . F3 . ' +
  'G3 . . G3 . . . . C3 . . . . . . . '
).trim().split(/\s+/);

export class AudioSys {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicOn = false;
    this.step = 0;
    this.nextStep = undefined;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
  }

  // ---- one oscillator blip ----
  blip({ type = 'square', from, to = null, dur = 0.1, gain = 0.12, when = 0 }) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    if (to) osc.frequency.linearRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  notes(seq, type = 'square', gain = 0.11, noteLen = 0.09, gap = 0.1) {
    if (!this.ctx) return;
    let when = 0;
    for (const n of seq) {
      if (n !== '.') this.blip({ type, from: freq(n), dur: noteLen, gain, when });
      when += gap;
    }
  }

  play(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'jump': this.blip({ type: 'square', from: 180, to: 760, dur: 0.16, gain: 0.1 }); break;
      case 'coin': this.blip({ type: 'square', from: 988, dur: 0.07, gain: 0.12 });
        this.blip({ type: 'square', from: 1319, dur: 0.35, gain: 0.12, when: 0.07 }); break;
      case 'stomp': this.blip({ type: 'square', from: 350, to: 60, dur: 0.12, gain: 0.12 }); break;
      case 'bump': this.blip({ type: 'square', from: 100, to: 70, dur: 0.08, gain: 0.12 }); break;
      case 'break': for (let i = 0; i < 4; i++)
        this.blip({ type: 'square', from: 500 + i * 130, to: 80, dur: 0.1, gain: 0.08, when: i * 0.02 }); break;
      case 'kick': this.blip({ type: 'square', from: 500, to: 150, dur: 0.09, gain: 0.1 }); break;
      case 'sprout': this.blip({ type: 'triangle', from: 200, to: 900, dur: 0.35, gain: 0.14 }); break;
      case 'powerup': this.notes(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 'square', 0.1, 0.06, 0.05); break;
      case '1up': this.notes(['E5', 'G5', 'E6', 'C6', 'D6', 'G6'], 'square', 0.1, 0.09, 0.1); break;
      case 'die': this.notes(['C5', 'G4', 'E4', 'C4'], 'square', 0.12, 0.16, 0.17); break;
      case 'flag': this.blip({ type: 'square', from: 1000, to: 200, dur: 0.6, gain: 0.1 }); break;
      case 'clear': this.notes(['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'], 'square', 0.1, 0.12, 0.13); break;
      case 'gameover': this.notes(['C5', 'G4', 'E4', 'A4', 'B4', 'A4', 'G#4', 'C4'], 'square', 0.12, 0.2, 0.22); break;
    }
  }

  // ---- music sequencer ----
  startMusic() {
    this.musicOn = true;
    if (this.ctx) { this.step = 0; this.nextStep = this.ctx.currentTime + 0.05; }
  }
  stopMusic() { this.musicOn = false; this.nextStep = undefined; }

  // call once per frame; schedules notes slightly ahead of time
  update() {
    if (!this.ctx || !this.musicOn || this.muted) return;
    const now = this.ctx.currentTime;
    if (this.nextStep === undefined) { this.step = 0; this.nextStep = now + 0.05; }
    const ahead = 0.25;
    while (this.nextStep < now + ahead) {
      const when = Math.max(0, this.nextStep - now);
      const mn = MELODY[this.step % MELODY.length];
      if (mn !== '.') this.blip({ type: 'square', from: freq(mn), dur: STEP * 0.9, gain: 0.07, when });
      const bn = BASS[this.step % BASS.length];
      if (bn !== '.') this.blip({ type: 'triangle', from: freq(bn), dur: STEP * 0.95, gain: 0.16, when });
      this.step++;
      this.nextStep += STEP;
    }
  }
}
