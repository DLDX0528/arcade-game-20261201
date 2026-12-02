// STARFALL — Neon Harvest: the rules core. State machine, scoring,
// combo, lives, waves, collisions. No drawing, no sound synthesis.

import {
  CATCHES_PER_WAVE,
  COMBO_MAX_MULT,
  COMBO_STEP,
  GROUND_Y,
  MAGNET_SECONDS,
  SCORE_COMET,
  SCORE_NEAR_MISS,
  SHIP_MAX_X,
  SHIP_MIN_X,
  SHIP_RADIUS,
  SHIP_SPEED,
  SHIP_START_X,
  SHIP_Y,
  START_LIVES,
  WAVE_NAMES,
} from './config.js';
import { Burst, FloatText, Spawner, makeDrop, moveDrop } from './entities.js';

export const Phases = {
  title: 'title',
  playing: 'playing',
  paused: 'paused',
  over: 'over',
};

const BEST_KEY = 'starfall-best';
const MAGNET_KINDS = new Set(['star', 'shard', 'comet']);

export class Game {
  constructor(sound) {
    this.sound = sound;
    this.phase = Phases.title;
    this.score = 0;
    this.best = this.loadBest();
    this.lives = START_LIVES;
    this.wave = 1;
    this.comboDisplay = 0;
    this.comboChain = 0;
    this.caught = 0;
    this.waveCaught = 0;
    this.shipX = SHIP_START_X;
    this.mouseTarget = null;
    this.drops = [];
    this.bursts = [];
    this.floats = [];
    this.spawner = new Spawner();
    this.elapsed = 0;
    this.shake = 0;
    this.magnet = 0;
    this.shield = false;
    this.flash = '';
    this.flashTime = 0;
    this.deathReason = '';
    this.stats = { caught: 0, missed: 0, near: 0, comets: 0 };
    this.input = null;
  }

  loadBest() {
    try {
      const v = Number(window.localStorage.getItem(BEST_KEY));
      return Number.isFinite(v) && v > 0 ? v : 0;
    } catch {
      return 0;
    }
  }

  saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, String(this.best));
    } catch {
      // Best score is nice to have, never fatal.
    }
  }

  waveName() {
    return WAVE_NAMES[Math.min(this.wave, WAVE_NAMES.length) - 1];
  }

  comboMult() {
    return Math.min(Math.floor(this.comboChain / COMBO_STEP), COMBO_MAX_MULT - 1) + 1;
  }

  startGame() {
    this.phase = Phases.playing;
    this.score = 0;
    this.lives = START_LIVES;
    this.wave = 1;
    this.comboDisplay = 0;
    this.comboChain = 0;
    this.caught = 0;
    this.waveCaught = 0;
    this.elapsed = 0;
    this.shake = 0;
    this.magnet = 0;
    this.shield = false;
    this.shipX = SHIP_START_X;
    this.mouseTarget = null;
    this.drops = [];
    this.bursts = [];
    this.floats = [];
    this.flash = 'CATCH THE GOLD — DODGE THE RED';
    this.flashTime = 2.2;
    this.deathReason = '';
    this.stats = { caught: 0, missed: 0, near: 0, comets: 0 };
    this.spawner.reset();
  }

  togglePause() {
    if (this.phase === Phases.playing) this.phase = Phases.paused;
    else if (this.phase === Phases.paused) this.phase = Phases.playing;
  }

  moveKeyboard(dir, dt) {
    if (dir === 0) return;
    this.mouseTarget = null;
    this.shipX += dir * SHIP_SPEED * dt;
    this.clampShip();
  }

  moveMouse(target, dt) {
    if (target === null || target === undefined) return;
    const step = SHIP_SPEED * 1.35 * dt;
    const diff = target - this.shipX;
    if (Math.abs(diff) <= step) this.shipX = target;
    else this.shipX += Math.sign(diff) * step;
    this.clampShip();
  }

  clampShip() {
    if (this.shipX < SHIP_MIN_X) this.shipX = SHIP_MIN_X;
    if (this.shipX > SHIP_MAX_X) this.shipX = SHIP_MAX_X;
  }

  addScore(base, x, y, label, color = '#ffd94d') {
    const actual = base * this.comboMult();
    this.score += actual;
    this.floats.push(new FloatText(x, y, `+${actual} ${label}`, color));
    return actual;
  }

  catchDrop(drop) {
    this.caught++;
    this.waveCaught++;
    this.stats.caught++;
    if (drop.kind === 'star' || drop.kind === 'shard') {
      this.comboChain++;
      this.comboDisplay = this.comboChain;
      const color = drop.kind === 'star' ? '#ffd94d' : '#4de8ff';
      this.addScore(drop.value, drop.x, drop.y - 20, drop.kind === 'star' ? 'STAR' : 'SHARD');
      this.sound.catch(this.comboChain);
      this.bursts.push(new Burst(drop.x, drop.y, '#ffd94d', 14, 260));
    } else if (drop.kind === 'comet') {
      this.comboChain += 2;
      this.comboDisplay = this.comboChain;
      this.stats.comets++;
      this.addScore(SCORE_COMET, drop.x, drop.y - 20, 'COMET!');
      this.bursts.push(new Burst(drop.x, drop.y, '#ff7ae2', 26, 380));
      this.magnet = MAGNET_SECONDS;
      this.flash = 'RAINBOW COMET! MAGNET ON';
      this.flashTime = 1.4;
      this.sound.melody('comet');
    } else if (drop.kind === 'orb') {
      this.shield = true;
      this.floats.push(new FloatText(drop.x, drop.y - 20, 'SHIELD UP', '#4de8ff'));
      this.bursts.push(new Burst(drop.x, drop.y, '#4de8ff', 18, 300));
      this.sound.melody('powerup');
    }
    if (this.waveCaught >= CATCHES_PER_WAVE) {
      this.waveCaught = 0;
      this.wave++;
      this.flash = `WAVE ${this.wave} — ${this.waveName()}`;
      this.flashTime = 2.0;
      this.sound.melody('wave');
    }
  }

  hitMeteor(drop) {
    if (this.shield) {
      this.shield = false;
      this.bursts.push(new Burst(this.shipX, SHIP_Y, '#4de8ff', 22, 340));
      this.floats.push(new FloatText(this.shipX, SHIP_Y - 50, 'SHIELD SAVED YOU', '#4de8ff'));
      this.shake = 8;
      this.sound.melody('powerup');
      return;
    }
    this.lives--;
    this.comboChain = 0;
    this.comboDisplay = 0;
    this.shake = 16;
    this.bursts.push(new Burst(this.shipX, SHIP_Y, '#ff3b4e', 26, 420));
    this.sound.melody('hurt');
    if (this.lives <= 0) {
      this.deathReason = 'A meteor found your skiff';
      this.gameOver();
    } else {
      this.flash = `HIT! ${this.lives} ${this.lives === 1 ? 'LIFE' : 'LIVES'}`;
      this.flashTime = 1.4;
    }
  }

  dropLanded(drop) {
    if (drop.kind !== 'star' && drop.kind !== 'shard') return;
    this.stats.missed++;
    if (this.comboChain >= 4) {
      this.floats.push(new FloatText(drop.x, GROUND_Y - 28, 'COMBO LOST', '#ff4d6d'));
    }
    this.comboChain = 0;
    this.comboDisplay = 0;
    this.bursts.push(new Burst(drop.x, GROUND_Y, '#c9a7ff', 8, 160));
  }

  gameOver() {
    this.phase = Phases.over;
    if (this.score > this.best) {
      this.best = this.score;
      this.saveBest();
    }
    this.sound.melody('gameover');
  }

  update(dt) {
    if (this.phase !== Phases.playing) return;
    this.elapsed += dt;
    if (this.flashTime > 0) this.flashTime -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - 40 * dt);
    if (this.magnet > 0) this.magnet -= dt;

    if (this.input) {
      this.moveKeyboard(this.input.direction(), dt);
      this.moveMouse(this.input.pointerTarget(), dt);
    }

    const fresh = this.spawner.tick(dt, this.wave);
    for (const d of fresh) this.drops.push(d);

    const kept = [];
    for (const drop of this.drops) {
      if (this.magnet > 0 && MAGNET_KINDS.has(drop.kind)) {
        drop.x += (this.shipX - drop.x) * 3.2 * dt;
      }
      const falling = moveDrop(drop, dt, this.elapsed);
      if (!falling) {
        this.dropLanded(drop);
        continue;
      }
      const dist = Math.hypot(drop.x - this.shipX, drop.y - SHIP_Y);
      if (dist < SHIP_RADIUS + drop.radius * 0.8) {
        if (drop.kind === 'meteor') this.hitMeteor(drop);
        else this.catchDrop(drop);
        if (this.phase !== Phases.playing) break;
        continue;
      }
      if (
        drop.kind === 'meteor' &&
        !drop.grazed &&
        Math.abs(drop.x - this.shipX) < 74 &&
        drop.y - SHIP_Y >= -30 &&
        drop.y - SHIP_Y <= 46
      ) {
        drop.grazed = true;
        this.score += SCORE_NEAR_MISS;
        this.stats.near++;
        this.floats.push(new FloatText(drop.x, drop.y - 30, '+5 CLOSE!', '#ff9a3d'));
        this.sound.melody('near');
      }
      kept.push(drop);
    }
    this.drops = kept;
    this.bursts = this.bursts.filter((b) => b.update(dt));
    this.floats = this.floats.filter((f) => f.update(dt));
  }

  // Screenshot presets. Maker-only: normal play never calls this.
  applyShot(name) {
    this.spawner.useSeed(20261201);
    this.spawner.reset();
    if (name === 'play') {
      this.startGame();
      this.score = 1250;
      this.wave = 3;
      this.comboChain = 8;
      this.comboDisplay = 8;
      this.caught = 34;
      this.waveCaught = 4;
      this.shipX = 560;
      this.drops = [
        makeDrop('star', 500, 300, 220, 3),
        makeDrop('star', 620, 180, 220, 3),
        makeDrop('shard', 760, 420, 220, 3),
        makeDrop('meteor', 880, 240, 260, 3),
        makeDrop('star', 380, 120, 220, 3),
        makeDrop('comet', 1020, 90, 300, 3),
      ];
      this.flash = '';
      this.flashTime = 0;
    } else if (name === 'frenzy') {
      this.startGame();
      this.score = 8420;
      this.wave = 7;
      this.comboChain = 20;
      this.comboDisplay = 20;
      this.caught = 108;
      this.waveCaught = 3;
      this.shipX = 640;
      this.magnet = 3;
      this.drops = [
        makeDrop('star', 560, 260, 340, 7),
        makeDrop('star', 660, 150, 340, 7),
        makeDrop('star', 740, 380, 340, 7),
        makeDrop('shard', 460, 470, 340, 7),
        makeDrop('meteor', 820, 200, 380, 7),
        makeDrop('meteor', 420, 120, 380, 7),
        makeDrop('comet', 980, 320, 420, 7),
        makeDrop('star', 1080, 140, 340, 7),
        makeDrop('orb', 300, 300, 300, 7),
      ];
      this.floats.push(new FloatText(640, 520, '+80 COMBO x6', '#ffd94d'));
      this.flash = 'WAVE 7 — SUPERNOVA';
      this.flashTime = 30;
    } else if (name === 'over') {
      this.startGame();
      this.score = 8420;
      this.best = 8420;
      this.wave = 7;
      this.caught = 108;
      this.stats.caught = 108;
      this.stats.near = 12;
      this.lives = 0;
      this.deathReason = 'A meteor found your skiff';
      this.flash = '';
      this.flashTime = 0;
      this.phase = Phases.over;
    }
  }
}
