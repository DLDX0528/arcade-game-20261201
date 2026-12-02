// STARFALL — Neon Harvest: wiring and the frame loop. Connects input,
// sound, game state and renderer, and exposes the maker hooks used by
// the screenshot driver and the self-test.

import { VIEW_H, VIEW_W } from './config.js';
import { SoundBank } from './audio.js';
import { Game, Phases } from './game.js';
import { Input } from './input.js';
import { Renderer } from './render.js';
import { makeDrop } from './entities.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const sound = new SoundBank();
const game = new Game(sound);
const renderer = new Renderer(canvas);
const muteEl = document.getElementById('mute-state');

function updateMuteLabel() {
  if (muteEl) muteEl.textContent = sound.muted ? 'MUTED (M)' : 'SOUND ON (M)';
}

const input = new Input(canvas, {
  onStart: () => {
    sound.unlock();
    if (game.phase === Phases.title || game.phase === Phases.over) {
      game.startGame();
    } else if (game.phase === Phases.paused) {
      game.togglePause();
    }
  },
  onPause: () => {
    sound.unlock();
    game.togglePause();
  },
  onMute: () => {
    sound.toggleMute();
    updateMuteLabel();
  },
});
game.input = input;
updateMuteLabel();

// Params: prefer the query string; under file:// a query string is part
// of the path, so fall back to the hash (e.g. index.html#shot=play).
function readParams() {
  let raw = window.location.search;
  if (!raw || raw === '?') {
    const hash = window.location.hash || '';
    raw = hash.startsWith('#') ? hash.slice(1) : hash;
  }
  return new URLSearchParams(raw.startsWith('?') ? raw.slice(1) : raw);
}

const params = readParams();
const shot = params.get('shot');
if (shot === 'play' || shot === 'frenzy' || shot === 'over') {
  game.applyShot(shot);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  game.update(dt);
  renderer.render(game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__starfall = {
  game,
  input,
  start: () => game.startGame(),
  state: () => ({
    phase: game.phase,
    score: game.score,
    lives: game.lives,
    wave: game.wave,
    chain: game.comboChain,
    drops: game.drops.length,
    stats: { ...game.stats },
  }),
};

// Self-test: a fixed schedule through the real update path. Logs each
// step into #testlog; the page title becomes SELFTEST PASS / FAIL.
if (params.get('selftest') === '1') {
  const logEl = document.getElementById('testlog');
  const log = (line) => {
    if (logEl) logEl.textContent += `${line}\n`;
  };
  const shipDrop = (kind, radius) => {
    const d = makeDrop(kind, game.shipX, 690, 100, 1);
    d.y = 690;
    d.radius = radius;
    d.sway = 0;
    d.spin = 0;
    d.grazed = true;
    game.drops.push(d);
  };
  setTimeout(() => {
    log(`title phase=${game.phase}`);
    game.startGame();
    log(`start phase=${game.phase} lives=${game.lives} score=${game.score}`);
  }, 300);
  setTimeout(() => {
    log(`before catch score=${game.score}`);
    shipDrop('star', 16);
  }, 700);
  setTimeout(() => {
    log(`after catch score=${game.score} caught=${game.stats.caught} chain=${game.comboChain}`);
    log(`before hit lives=${game.lives}`);
    shipDrop('meteor', 24);
  }, 900);
  setTimeout(() => {
    log(`after hit lives=${game.lives} score=${game.score}`);
    game.lives = 1;
    log('set lives=1');
    shipDrop('meteor', 24);
  }, 1100);
  setTimeout(() => {
    log(`final phase=${game.phase} score=${game.score} lives=${game.lives} wave=${game.wave}`);
    document.title = game.phase === Phases.over ? 'SELFTEST PASS' : 'SELFTEST FAIL';
  }, 1300);
}
