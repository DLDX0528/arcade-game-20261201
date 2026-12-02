// STARFALL — Neon Harvest: all tuning numbers and colours in one place.
// Every other module reads from here; nothing else hard-codes a number.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const GROUND_Y = 748;

export const SHIP_START_X = 640;
export const SHIP_Y = 690;
export const SHIP_RADIUS = 30;
export const SHIP_SPEED = 620;
export const SHIP_MIN_X = 50;
export const SHIP_MAX_X = 1230;

export const START_LIVES = 3;
export const MAX_LIVES = 5;
export const CATCHES_PER_WAVE = 15;

export const SCORE_STAR = 10;
export const SCORE_SHARD = 5;
export const SCORE_COMET = 50;
export const SCORE_NEAR_MISS = 5;
export const COMBO_STEP = 4;
export const COMBO_MAX_MULT = 8;

export const SPAWN_INTERVAL_BASE = 0.62;
export const SPAWN_INTERVAL_MIN = 0.2;
export const FALL_SPEED_BASE = 170;
export const FALL_SPEED_PER_WAVE = 26;
export const METEOR_SHARE_BASE = 0.22;
export const METEOR_SHARE_PER_WAVE = 0.02;
export const METEOR_SHARE_MAX = 0.45;

export const MAGNET_SECONDS = 6;
export const SHIELD_BLOCKS = 1;

export const WAVE_NAMES = [
  'FIRST LIGHT',
  'STAR DRIFT',
  'METEOR SHOWER',
  'COMET RUSH',
  'NEBULA STORM',
  'VOID SURGE',
  'SUPERNOVA',
];

export const COLORS = {
  spaceTop: '#0a0624',
  spaceBottom: '#1b0b3a',
  pageBg: '#070417',
  ground: '#2a1650',
  groundLine: '#00e5ff',
  nebulaPink: '#ff2e88',
  nebulaCyan: '#00e5ff',
  nebulaGold: '#ffd166',
  starGold: '#ffd94d',
  starInner: '#fff6c9',
  shardCyan: '#4de8ff',
  shardInner: '#dffaff',
  cometPink: '#ff7ae2',
  cometHead: '#ffe3f6',
  meteorRed: '#ff3b4e',
  meteorBody: '#5c1620',
  meteorCore: '#ff8a5c',
  meteorPit: '#3a0d14',
  shipCyan: '#39f5ff',
  shipWhite: '#eafcff',
  flame: '#ff9a3d',
  hudText: '#f2f6ff',
  hudDim: '#9fb4d8',
  danger: '#ff4d6d',
  starfield: '#cfe6ff',
  panel: 'rgba(6, 4, 20, 0.72)',
  hudBand: 'rgba(6, 4, 20, 0.55)',
};
