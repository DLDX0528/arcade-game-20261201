// STARFALL — Neon Harvest: keyboard + mouse input, cleaned up into a
// per-frame steering state. Knows nothing about game rules.

import { VIEW_W } from './config.js';

export class Input {
  constructor(canvas, callbacks = {}) {
    this.leftHeld = false;
    this.rightHeld = false;
    this.pointerX = null;
    this.pointerActive = false;
    this.pressed = new Set();
    this.canvas = canvas;
    this.onStart = callbacks.onStart || (() => {});
    this.onPause = callbacks.onPause || (() => {});
    this.onMute = callbacks.onMute || (() => {});

    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
    canvas.addEventListener('pointermove', (e) => this.handlePointer(e));
    canvas.addEventListener('pointerdown', (e) => {
      this.handlePointer(e);
      this.onStart('Pointer');
    });
  }

  handleKeyDown(e) {
    if (e.repeat) return;
    this.pressed.add(e.code);
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.leftHeld = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') this.rightHeld = true;
    if (e.code === 'KeyP' || e.code === 'Escape') this.onPause();
    if (e.code === 'KeyM') this.onMute();
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyR') {
      this.onStart(e.code);
    }
    if (
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight' ||
      e.code === 'Space'
    ) {
      e.preventDefault();
    }
  }

  handleKeyUp(e) {
    this.pressed.delete(e.code);
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.leftHeld = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') this.rightHeld = false;
  }

  handlePointer(e) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0) return;
    const scale = VIEW_W / rect.width;
    this.pointerX = (e.clientX - rect.left) * scale;
    this.pointerActive = true;
  }

  // -1 left, +1 right, 0 still (both held cancels out).
  direction() {
    if (this.leftHeld && !this.rightHeld) return -1;
    if (this.rightHeld && !this.leftHeld) return 1;
    return 0;
  }

  pointerTarget() {
    if (!this.pointerActive || this.pointerX === null) return null;
    return this.pointerX;
  }

  clearPointer() {
    this.pointerActive = false;
    this.pointerX = null;
  }
}
