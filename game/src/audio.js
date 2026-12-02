// STARFALL — Neon Harvest: all sound is synthesised with WebAudio.
// No audio files, no network. If the context cannot be created, the
// game keeps running silently.

const NOTES = {
  catch: [880, 1318.5],
  shard: [1046.5],
  comet: [523.25, 659.25, 783.99, 1046.5],
  hurt: [220, 164.8],
  near: [1567.98],
  powerup: [392, 523.25, 784],
  wave: [659.25, 830.6, 987.77],
  gameover: [392, 329.63, 261.63, 196],
  click: [1200],
};

const SAW_MELODIES = new Set(['hurt', 'gameover']);

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
      this.master = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, { type = 'sine', vol = 0.35, delay = 0 } = {}) {
    if (!this.ctx || this.muted || !this.master) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      // Audio must never break the game.
    }
  }

  melody(name) {
    const notes = NOTES[name];
    if (!notes) return;
    const saw = SAW_MELODIES.has(name);
    const vol = name === 'hurt' ? 0.5 : 0.35;
    notes.forEach((freq, i) => {
      this.tone(freq, 0.16, { type: saw ? 'sawtooth' : 'sine', vol, delay: i * 0.055 });
    });
  }

  // Catch chime: pitch climbs with the combo chain, up to chain 8.
  catch(chain) {
    if (!this.ctx || this.muted) return;
    const lift = Math.min(chain, 8) * 40;
    this.tone(880 + lift, 0.12, { vol: 0.35 });
    this.tone(1318.5 + lift, 0.14, { vol: 0.3, delay: 0.04 });
  }
}
