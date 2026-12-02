// STARFALL — Neon Harvest: spawning, drops, particles and floating text.
// No scoring or life/death here; that lives in game.js.

import { GROUND_Y } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RADII = { star: 16, shard: 16, comet: 22, meteor: 24, orb: 20 };
const VALUES = { star: 10, shard: 5, comet: 50, meteor: 0, orb: 0 };

export function makeDrop(kind, x, y, speed, wave) {
  const sway = kind === 'star' ? 26 : kind === 'meteor' ? 14 + wave * 2 : 0;
  return {
    kind,
    x,
    y,
    speed: kind === 'comet' ? speed * 1.7 : speed,
    phase: Math.random() * Math.PI * 2,
    sway,
    radius: RADII[kind],
    angle: Math.random() * Math.PI * 2,
    spin: -1.5 + Math.random() * 3,
    grazed: false,
    value: VALUES[kind],
  };
}

export class Spawner {
  constructor() {
    this.timer = 0.4;
    this.rng = Math.random;
    this.streamLeft = 0;
    this.streamX = 0;
  }

  useSeed(seed) {
    this.rng = mulberry32(seed);
  }

  reset() {
    this.timer = 0.4;
    this.streamLeft = 0;
    this.streamX = 0;
  }

  interval(wave) {
    return Math.max(0.62 - wave * 0.045, 0.2);
  }

  meteorShare(wave) {
    return Math.min(0.22 + wave * 0.02, 0.45);
  }

  baseSpeed(wave) {
    return 170 + wave * 26;
  }

  pickKind(wave) {
    const r = this.rng();
    if (r < 0.045) return 'comet';
    if (r < 0.095) return 'orb';
    if (r < 0.095 + this.meteorShare(wave)) return 'meteor';
    if (r < 0.85) return 'star';
    return 'shard';
  }

  makeStream(wave) {
    const count = 3 + Math.floor(this.rng() * 3);
    const cx = 120 + this.rng() * 1040;
    const out = [];
    for (let i = 0; i < count; i++) {
      const x = cx + (this.rng() * 90 - 45);
      const y = -30 - i * 52;
      out.push(makeDrop('star', x, y, this.baseSpeed(wave), wave));
    }
    return out;
  }

  tick(dt, wave) {
    this.timer -= dt;
    if (this.timer > 0) return [];
    this.timer = this.interval(wave) * (0.75 + this.rng() * 0.5);
    if (this.rng() < 0.22) return this.makeStream(wave);
    const kind = this.pickKind(wave);
    const x = 60 + this.rng() * 1160;
    const speed = this.baseSpeed(wave) * (0.85 + this.rng() * 0.4);
    return [makeDrop(kind, x, -40, speed, wave)];
  }
}

export class Burst {
  constructor(x, y, color, count, power) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.life = 0.55;
    this.age = 0;
    this.sparks = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.4 + Math.random() * 0.6) * power;
      this.sparks.push({
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 2 + Math.random() * 4,
      });
    }
  }

  update(dt) {
    this.age += dt;
    for (const s of this.sparks) {
      s.vy += 320 * dt;
      s.vx *= 1 - 0.6 * dt;
    }
    return this.age < this.life;
  }
}

export class FloatText {
  constructor(x, y, text, color) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.age = 0;
    this.life = 1.0;
  }

  update(dt) {
    this.age += dt;
    this.y -= 46 * dt;
    return this.age < this.life;
  }
}

// Moves one drop a frame. Returns true while still falling, false once
// it has crossed the ground line (GROUND_Y + 30) and counts as landed.
export function moveDrop(drop, dt, elapsed) {
  drop.y += drop.speed * dt;
  drop.angle += drop.spin * dt;
  if (drop.sway > 0) {
    drop.x += Math.sin(elapsed * 2.2 + drop.phase) * drop.sway * dt;
  }
  if (drop.x < 24) drop.x = 24;
  if (drop.x > 1256) drop.x = 1256;
  return drop.y <= GROUND_Y + 30;
}
