// Boot, input and the render loop for The Last Light of Gullrock.
import { DLG_Y, H, INV_Y, W } from './config.js';
import { render } from './render.js';
import {
  SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, activateHotspot, chooseDialogue,
  closeDialogue, createWorld, goTo, hotspotAt, inventorySlotAt, startGame,
} from './world.js';
import { applyShot } from './shots.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const w = createWorld();
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');

window.addEventListener('error', (e) => {
  status.textContent = `ERROR: ${e.message}`;
});

function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

function choiceAt(x, y) {
  if (!w.dialogue) return -1;
  for (let i = 0; i < w.dialogue.choices.length; i++) {
    const cy = DLG_Y + 14 + i * 30;
    if (x >= 800 && x <= 1252 && y >= cy && y <= cy + 26) return i;
  }
  return -1;
}

canvas.addEventListener('pointermove', (e) => {
  const p = toGameCoords(e);
  w.mouse = p;
  w.hover = hotspotAt(w, p.x, p.y);
  canvas.style.cursor = w.hover || choiceAt(p.x, p.y) >= 0 || inventorySlotAt(w, p.x, p.y) >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const p = toGameCoords(e);
  w.mouse = p;
  if (w.screen === SCREEN_TITLE) {
    sfx('click'); startGame(w); return;
  }
  if (w.screen === SCREEN_WIN) {
    // Play again: fresh world, straight into play.
    const fresh = createWorld();
    Object.assign(w, fresh);
    startGame(w);
    return;
  }
  // Dialogue choices first.
  const ci = choiceAt(p.x, p.y);
  if (ci >= 0) { sfx('click'); chooseDialogue(w, ci); return; }
  // Inventory slots.
  const slot = inventorySlotAt(w, p.x, p.y);
  if (slot >= 0) {
    const id = w.inventory[slot];
    w.selected = w.selected === id ? null : id;
    sfx('click');
    return;
  }
  // Hotspots (ignored while a dialogue is open).
  if (w.dialogue) return;
  const hs = hotspotAt(w, p.x, p.y);
  if (hs) {
    const before = w.inventory.length;
    activateHotspot(w, hs);
    if (w.inventory.length > before) sfx('pickup');
    else if (w.flags.lit || w.screen === SCREEN_WIN) sfx('success');
    else sfx('click');
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && w.dialogue) { closeDialogue(w); return; }
  const n = Number(e.key);
  if (n >= 1 && n <= w.inventory.length) {
    const id = w.inventory[n - 1];
    w.selected = w.selected === id ? null : id;
  }
});

let last = performance.now();
let shotDone = false;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shotName) w.time += dt;
  if (w.flags.lit) w.beam = -0.6 + 0.5 * Math.sin(w.time * 0.25);
  render(ctx, w);
  if (shotName && !shotDone) {
    shotDone = true;
    document.title = `shot:${shotName}:ready`;
    status.textContent = `shot ${shotName} ready`;
    return; // frozen frame for the screenshot
  }
  if (!shotName) requestAnimationFrame(frame);
}

// Shot mode: build the scene through the real rules, then freeze one frame.
if (shotName) {
  startGame(w);
  // startGame opens the intro dialogue; shots replay from a fresh world,
  // so reset and let the preset drive everything.
  const fresh = createWorld();
  Object.assign(w, fresh);
  w.time = 3.0;
  if (!applyShot(w, shotName)) {
    status.textContent = `ERROR: unknown shot ${shotName}`;
  } else {
    status.textContent = `shot ${shotName} ready`;
  }
  render(ctx, w);
  document.title = `shot:${shotName}:ready`;
} else {
  w.time = 0;
  requestAnimationFrame(frame);
}

// Seed is accepted for parity with other entries; the art is hand-drawn
// and deterministic, so the seed only varies decorative gull placement.
void seed;
void goTo;
