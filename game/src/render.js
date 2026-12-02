// STARFALL — Neon Harvest: all drawing. Reads game state, never
// changes it. HUD, background, ship, drops, particles, floaters and
// the title / paused / game-over panels.

import {
  COLORS,
  GROUND_Y,
  MAX_LIVES,
  SHIP_RADIUS,
  SHIP_Y,
  VIEW_H,
  VIEW_W,
} from './config.js';
import { Phases } from './game.js';

function starPath(ctx, x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5 - Math.PI / 2;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function heartPath(ctx, x, y, size) {
  const s = size / 22;
  ctx.beginPath();
  ctx.moveTo(x, y + 8 * s);
  ctx.bezierCurveTo(x - 12 * s, y - 2 * s, x - 7 * s, y - 10 * s, x, y - 4 * s);
  ctx.bezierCurveTo(x + 7 * s, y - 10 * s, x + 12 * s, y - 2 * s, x, y + 8 * s);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.stars = [];
    for (let i = 0; i < 110; i++) {
      this.stars.push({
        x: Math.random() * VIEW_W,
        y: Math.random() * VIEW_H,
        size: 0.6 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  drawBackground(game) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    grad.addColorStop(0, COLORS.spaceTop);
    grad.addColorStop(1, COLORS.spaceBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.save();
    ctx.globalAlpha = 0.16;
    let neb = ctx.createRadialGradient(980, 170, 0, 980, 170, 420);
    neb.addColorStop(0, COLORS.nebulaPink);
    neb.addColorStop(1, 'rgba(255, 46, 136, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(560, -250, 840, 840);
    neb = ctx.createRadialGradient(220, 620, 0, 220, 620, 380);
    neb.addColorStop(0, COLORS.nebulaCyan);
    neb.addColorStop(1, 'rgba(0, 229, 255, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(-160, 240, 760, 760);
    ctx.restore();

    ctx.fillStyle = COLORS.starfield;
    for (const s of this.stars) {
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(game.elapsed * 1.4 + s.phase));
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = COLORS.groundLine;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 2);
    ctx.globalAlpha = 1;
  }

  drawShip(game) {
    const ctx = this.ctx;
    const x = game.shipX;
    const y = SHIP_Y;

    if (game.magnet > 0) {
      ctx.save();
      ctx.strokeStyle = COLORS.cometPink;
      ctx.globalAlpha = 0.28 + 0.1 * Math.sin(game.elapsed * 6);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (game.shield) {
      ctx.save();
      ctx.strokeStyle = COLORS.shardCyan;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, SHIP_RADIUS + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const flameLen = 14 + Math.sin(game.elapsed * 22) * 5;
    ctx.save();
    ctx.fillStyle = COLORS.flame;
    ctx.beginPath();
    ctx.moveTo(x - 9, y + 16);
    ctx.lineTo(x + 9, y + 16);
    ctx.lineTo(x, y + 16 + flameLen);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.shadowColor = COLORS.shipCyan;
    ctx.shadowBlur = 22;
    ctx.fillStyle = COLORS.shipCyan;
    ctx.beginPath();
    ctx.moveTo(x, y - 30);
    ctx.lineTo(x - 26, y + 20);
    ctx.lineTo(x - 12, y + 10);
    ctx.lineTo(x + 12, y + 10);
    ctx.lineTo(x + 26, y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = COLORS.shipWhite;
    ctx.beginPath();
    ctx.arc(x, y - 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawDrop(drop) {
    const ctx = this.ctx;
    ctx.save();
    ctx.shadowBlur = 18;
    if (drop.kind === 'star') {
      ctx.shadowColor = COLORS.starGold;
      ctx.fillStyle = COLORS.starGold;
      starPath(ctx, drop.x, drop.y, drop.radius, drop.angle);
      ctx.fill();
      ctx.fillStyle = COLORS.starInner;
      starPath(ctx, drop.x, drop.y, drop.radius * 0.5, drop.angle);
      ctx.fill();
    } else if (drop.kind === 'shard') {
      ctx.shadowColor = COLORS.shardCyan;
      ctx.translate(drop.x, drop.y);
      ctx.rotate(drop.angle);
      ctx.fillStyle = COLORS.shardCyan;
      ctx.fillRect(-9, -9, 18, 18);
      ctx.fillStyle = COLORS.shardInner;
      ctx.fillRect(-4, -4, 8, 8);
    } else if (drop.kind === 'comet') {
      ctx.shadowColor = COLORS.cometPink;
      const trail = ctx.createLinearGradient(0, drop.y - 70, 0, drop.y);
      trail.addColorStop(0, 'rgba(255, 122, 226, 0)');
      trail.addColorStop(1, COLORS.cometPink);
      ctx.strokeStyle = trail;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y - 66);
      ctx.lineTo(drop.x, drop.y);
      ctx.stroke();
      ctx.fillStyle = COLORS.cometHead;
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, drop.radius * 0.7, 0, Math.PI * 2);
      ctx.fill();
    } else if (drop.kind === 'meteor') {
      ctx.shadowColor = COLORS.meteorRed;
      ctx.fillStyle = COLORS.meteorBody;
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.meteorCore;
      ctx.beginPath();
      ctx.arc(drop.x - 5, drop.y - 5, drop.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.meteorPit;
      ctx.beginPath();
      ctx.arc(drop.x + 8, drop.y + 7, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(drop.x - 9, drop.y + 9, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLORS.meteorRed;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, drop.radius + 2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (drop.kind === 'orb') {
      ctx.shadowColor = COLORS.shardCyan;
      ctx.strokeStyle = COLORS.shardCyan;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = COLORS.shardCyan;
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('S', drop.x, drop.y + 1);
    }
    ctx.restore();
  }

  drawBursts(game) {
    const ctx = this.ctx;
    ctx.save();
    for (const b of game.bursts) {
      ctx.globalAlpha = 1 - b.age / b.life;
      ctx.fillStyle = b.color;
      for (const s of b.sparks) {
        const px = b.x + s.vx * b.age;
        const py = b.y + s.vy * b.age + 160 * b.age * b.age;
        ctx.fillRect(px, py, s.size, s.size);
      }
    }
    ctx.restore();
  }

  drawFloats(game) {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of game.floats) {
      ctx.globalAlpha = 1 - f.age / f.life;
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }

  drawHud(game) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = COLORS.hudBand;
    ctx.fillRect(0, 0, VIEW_W, 74);

    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = COLORS.hudDim;
    ctx.textAlign = 'left';
    ctx.fillText('LIVES', 28, 22);
    for (let i = 0; i < MAX_LIVES; i++) {
      const x = 52 + i * 34;
      ctx.beginPath();
      heartPath(ctx, x, 48, 22);
      if (i < game.lives) {
        ctx.fillStyle = COLORS.danger;
        ctx.fill();
      } else {
        ctx.globalAlpha = 0.18;
        ctx.fillStyle = COLORS.danger;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = COLORS.danger;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('SCORE', 640, 20);
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(String(game.score).padStart(6, '0'), 640, 48);

    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('WAVE', 1252, 20);
    ctx.fillStyle = COLORS.nebulaGold;
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(`${game.wave} • ${game.waveName()}`, 1252, 48);

    if (game.comboChain >= 4) {
      ctx.textAlign = 'center';
      ctx.fillStyle = COLORS.nebulaGold;
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`COMBO x${game.comboMult()} (${game.comboChain} IN A ROW)`, 640, 96);
    }
    if (game.magnet > 0) {
      ctx.textAlign = 'left';
      ctx.fillStyle = COLORS.cometPink;
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(`MAGNET ${Math.ceil(game.magnet)}s`, 28, 100);
    }
    if (game.shield) {
      ctx.textAlign = 'left';
      ctx.fillStyle = COLORS.shardCyan;
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('SHIELD READY', 28, 122);
    }
    ctx.restore();
  }

  drawPanel(title, titleColor, lines) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = COLORS.panel;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = titleColor;
    ctx.shadowBlur = 34;
    ctx.fillStyle = titleColor;
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText(title, 640, 250);
    ctx.shadowBlur = 0;
    let y = 360;
    for (const line of lines) {
      const big = line.big === true;
      ctx.font = big ? 'bold 30px sans-serif' : '22px sans-serif';
      ctx.fillStyle = line.color || COLORS.hudText;
      ctx.fillText(line.text, 640, y);
      y += big ? 52 : 40;
    }
    ctx.restore();
  }

  drawTitle(game) {
    this.drawPanel('STARFALL', COLORS.nebulaCyan, [
      { text: 'NEON HARVEST — catch the gold, dodge the red', big: true },
      { text: 'Move: ← → or A D or mouse', color: COLORS.hudDim },
      { text: 'Gold stars score • rainbow comets grant a magnet', color: COLORS.hudDim },
      { text: 'A missed star breaks your combo • a meteor costs a life', color: COLORS.hudDim },
      { text: 'Press ENTER or CLICK to launch • P pause • M mute', big: true, color: COLORS.nebulaGold },
    ]);
  }

  drawPaused() {
    this.drawPanel('PAUSED', COLORS.nebulaGold, [
      { text: 'Take a breath, pilot', big: true },
      { text: 'Press P or ENTER to keep flying', color: COLORS.hudDim },
    ]);
  }

  drawOver(game) {
    const isNewBest = game.score >= game.best && game.score > 0;
    this.drawPanel('GAME OVER', COLORS.danger, [
      { text: game.deathReason, big: true },
      { text: `FINAL SCORE   ${game.score}`, big: true, color: COLORS.nebulaGold },
      isNewBest
        ? { text: '★ NEW BEST SCORE ★', color: COLORS.cometPink }
        : { text: `BEST  ${game.best}`, color: COLORS.cometPink },
      {
        text: `WAVE REACHED ${game.wave} • STARS CAUGHT ${game.stats.caught} • NEAR MISSES ${game.stats.near}`,
        color: COLORS.hudDim,
      },
      { text: 'Press R or CLICK to fly again', big: true, color: COLORS.nebulaGold },
    ]);
  }

  render(game) {
    const ctx = this.ctx;
    ctx.save();
    if (game.shake > 0) {
      ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    }
    this.drawBackground(game);
    if (game.phase === Phases.title) {
      this.drawTitle(game);
      this.drawShip(game);
      ctx.restore();
      return;
    }
    for (const drop of game.drops) this.drawDrop(drop);
    this.drawBursts(game);
    this.drawShip(game);
    this.drawFloats(game);
    this.drawHud(game);
    if (game.flash && game.flashTime > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(game.flashTime, 1);
      ctx.fillStyle = COLORS.nebulaGold;
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(game.flash, 640, 150);
      ctx.restore();
    }
    if (game.phase === Phases.paused) this.drawPaused();
    if (game.phase === Phases.over) this.drawOver(game);
    ctx.restore();
  }
}
