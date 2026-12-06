// Tiny WebAudio blips — generated, no sound files. Silent until the
// player first interacts (browser autoplay policy), and never required.
let ac = null;

export function ensureAudio() {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') void ac.resume();
  } catch { /* audio is optional */ }
}

function blip(freq, dur, type, gain) {
  if (!ac) return;
  try {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(); o.stop(ac.currentTime + dur);
  } catch { /* ignore */ }
}

export function sfx(kind) {
  if (!ac) return;
  if (kind === 'click') blip(660, 0.07, 'triangle', 0.06);
  else if (kind === 'pickup') { blip(520, 0.08, 'sine', 0.08); setTimeout(() => blip(780, 0.1, 'sine', 0.08), 70); }
  else if (kind === 'success') { blip(523, 0.12, 'sine', 0.09); setTimeout(() => blip(659, 0.12, 'sine', 0.09), 110); setTimeout(() => blip(784, 0.2, 'sine', 0.09), 220); }
  else if (kind === 'locked') blip(180, 0.12, 'square', 0.05);
}
