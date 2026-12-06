// Painted rendering for The Last Light of Gullrock — everything is drawn
// with canvas 2D shapes and gradients: no image files, no network.

import { DLG_Y, H, INV_Y, ITEMS, SCENES, W, mulberry32 } from './config.js';
import { objectiveList, playTime } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sky(ctx, top, mid, bot) {
  const g = ctx.createLinearGradient(0, 0, 0, 592);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 592);
}

function sun(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, color); g.addColorStop(0.5, color + 'cc'); g.addColorStop(1, color + '00');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}

function sea(ctx, y, base, crest) {
  const g = ctx.createLinearGradient(0, y, 0, 592);
  g.addColorStop(0, crest); g.addColorStop(1, base);
  ctx.fillStyle = g; ctx.fillRect(0, y, W, 592 - y);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  const rnd = mulberry32(41);
  for (let i = 0; i < 26; i++) {
    const wy = y + 12 + rnd() * (580 - y);
    const wx = rnd() * W; const wl = 30 + rnd() * 90;
    ctx.beginPath(); ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + wl / 2, wy - 4, wx + wl, wy); ctx.stroke();
  }
}

function gulls(ctx, n, seed) {
  const rnd = mulberry32(seed);
  ctx.strokeStyle = 'rgba(40,40,50,0.8)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = 80 + rnd() * 1100; const y = 40 + rnd() * 160; const s = 8 + rnd() * 10;
    const flap = Math.sin((rnd() * 6) + 0) * 3;
    ctx.beginPath();
    ctx.moveTo(x - s, y + flap); ctx.quadraticCurveTo(x - s / 2, y - 5, x, y);
    ctx.quadraticCurveTo(x + s / 2, y - 5, x + s, y + flap); ctx.stroke();
  }
}

// Wren: small hooded figure in a teal cloak, lantern in hand.
function drawWren(ctx, x, y, s, lanternLit) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // cloak
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath(); ctx.moveTo(0, -58); ctx.quadraticCurveTo(-26, -40, -24, 0);
  ctx.lineTo(24, 0); ctx.quadraticCurveTo(26, -40, 0, -58); ctx.fill();
  ctx.fillStyle = '#27605b';
  ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(24, 0); ctx.lineTo(18, 8); ctx.lineTo(-18, 8); ctx.closePath(); ctx.fill();
  // hood + face
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath(); ctx.arc(0, -62, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(2, -60, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath(); ctx.arc(0, -70, 12, Math.PI, 0); ctx.fill();
  // arm + lantern
  ctx.strokeStyle = '#2e6f6a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -38); ctx.lineTo(30, -22); ctx.stroke();
  if (lanternLit) {
    const g = ctx.createRadialGradient(32, -14, 2, 32, -14, 26);
    g.addColorStop(0, 'rgba(255,210,110,0.9)'); g.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(32, -14, 26, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(26, -24, 12, 20);
  ctx.fillStyle = lanternLit ? '#ffd76e' : '#9a8a6a'; ctx.fillRect(28, -21, 8, 14);
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(25, -27, 14, 4);
  ctx.restore();
}

// Old Tomas: bearded fisherman in a yellow oilskin, flat cap, pipe.
function drawTomas(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#c8a13a';
  ctx.beginPath(); ctx.moveTo(0, -64); ctx.quadraticCurveTo(-30, -44, -27, 0);
  ctx.lineTo(27, 0); ctx.quadraticCurveTo(30, -44, 0, -64); ctx.fill();
  ctx.fillStyle = '#8a6d24'; ctx.fillRect(-27, -6, 54, 8);
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(0, -70, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath(); ctx.moveTo(-11, -66); ctx.quadraticCurveTo(0, -44, 11, -66);
  ctx.quadraticCurveTo(0, -58, -11, -66); ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.beginPath(); ctx.ellipse(0, -82, 15, 6, 0, 0, 7); ctx.fill();
  ctx.fillRect(-15, -84, 30, 5);
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10, -62); ctx.lineTo(24, -56); ctx.stroke();
  ctx.restore();
}

function drawShip(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(52, 0); ctx.lineTo(38, 16); ctx.lineTo(-38, 16); ctx.closePath(); ctx.fill();
  ctx.fillRect(-4, -58, 5, 58);
  ctx.fillStyle = '#e8ddc0';
  ctx.beginPath(); ctx.moveTo(2, -56); ctx.quadraticCurveTo(34, -40, 30, -12); ctx.lineTo(2, -12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2, -50); ctx.quadraticCurveTo(-28, -38, -24, -12); ctx.lineTo(-2, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76e'; ctx.beginPath(); ctx.arc(0, -62, 3, 0, 7); ctx.fill();
  ctx.restore();
}

function drawLighthouseExterior(ctx, x, y, s, lit) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#3d2f26';
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.lineTo(56, -30); ctx.lineTo(-56, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath(); ctx.moveTo(-48, -30); ctx.lineTo(48, -30); ctx.lineTo(36, -210); ctx.lineTo(-36, -210); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b4452f';
  ctx.beginPath(); ctx.moveTo(-44, -80); ctx.lineTo(44, -80); ctx.lineTo(41, -120); ctx.lineTo(-41, -120); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-39, -160); ctx.lineTo(39, -160); ctx.lineTo(37, -195); ctx.lineTo(-37, -195); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c2118'; ctx.fillRect(-42, -244, 84, 36);
  ctx.fillStyle = lit ? '#ffe9a8' : '#5a6a72';
  ctx.fillRect(-34, -238, 68, 24);
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.moveTo(-48, -244); ctx.lineTo(48, -244); ctx.lineTo(30, -268); ctx.lineTo(-30, -268); ctx.closePath(); ctx.fill();
  if (lit) {
    const g = ctx.createRadialGradient(0, -226, 4, 0, -226, 60);
    g.addColorStop(0, 'rgba(255,225,140,0.95)'); g.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -226, 60, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 300, 260, 640, 300, 720);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,8,20,0.35)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 592);
}

function drawHotspotMarkers(ctx, w) {
  const t = w.time;
  for (const h of SCENES[w.scene].hotspots) {
    const cx = h.x + h.w / 2; const cy = h.y + h.h / 2;
    const pulse = 0.45 + 0.25 * Math.sin(t * 2 + h.x);
    ctx.strokeStyle = `rgba(255,214,110,${pulse})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    rr(ctx, h.x + 4, h.y + 4, h.w - 8, h.h - 8, 10); ctx.stroke();
    ctx.setLineDash([]);
    if (w.hover === h.id) {
      ctx.strokeStyle = 'rgba(255,240,180,0.95)'; ctx.lineWidth = 3;
      rr(ctx, h.x + 2, h.y + 2, h.w - 4, h.h - 4, 10); ctx.stroke();
      ctx.fillStyle = 'rgba(20,16,8,0.85)';
      const label = h.label;
      ctx.font = 'bold 15px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(W - tw - 28, w.mouse.x + 14));
      const ly = Math.max(8, w.mouse.y - 30);
      rr(ctx, lx, ly, tw + 20, 26, 6); ctx.fill();
      ctx.fillStyle = '#ffe9a8'; ctx.fillText(label, lx + 10, ly + 18);
    }
  }
}

function drawLampRoom(ctx, w) {
  sky(ctx, '#2a2a44', '#7a5a6e', '#c98a5a');
  sun(ctx, 1080, 120, 90, '#ffb45e');
  sea(ctx, 470, '#2c3e55', '#5a7a96');
  drawShip(ctx, 180, 440, 1.1);
  // stone walls
  ctx.fillStyle = '#4a4038'; ctx.fillRect(0, 0, 60, 592); ctx.fillRect(1220, 0, 60, 592);
  ctx.fillStyle = '#5a4c40';
  for (let y = 0; y < 592; y += 46) { ctx.fillRect(0, y, 60, 3); ctx.fillRect(1220, y, 60, 3); }
  // floor
  ctx.fillStyle = '#6b543a'; ctx.fillRect(0, 520, W, 72);
  ctx.fillStyle = '#5a4630';
  for (let x = 0; x < W; x += 90) ctx.fillRect(x, 520, 3, 72);
  // window with sea view
  ctx.fillStyle = '#2c2118'; rr(ctx, 84, 100, 220, 260, 8); ctx.fill();
  ctx.save(); ctx.beginPath(); rr(ctx, 96, 112, 196, 236, 6); ctx.clip();
  const wg = ctx.createLinearGradient(0, 112, 0, 348);
  wg.addColorStop(0, '#c98a5a'); wg.addColorStop(0.5, '#7a5a6e'); wg.addColorStop(1, '#2c3e55');
  ctx.fillStyle = wg; ctx.fillRect(96, 112, 196, 236);
  drawShip(ctx, 190, 300, 0.7);
  ctx.restore();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(194, 112); ctx.lineTo(194, 348); ctx.moveTo(96, 230); ctx.lineTo(292, 230); ctx.stroke();
  // the great lamp
  const lit = !!w.flags.lit;
  if (lit) {
    const g = ctx.createRadialGradient(640, 260, 20, 640, 260, 300);
    g.addColorStop(0, 'rgba(255,220,130,0.55)'); g.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(640, 260, 300, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#3a2f26'; ctx.fillRect(590, 420, 100, 100);
  ctx.fillStyle = '#2c2118'; ctx.fillRect(570, 400, 140, 24);
  // lens panels
  ctx.fillStyle = lit ? 'rgba(255,233,168,0.95)' : 'rgba(150,170,175,0.55)';
  ctx.beginPath(); ctx.moveTo(640, 90); ctx.lineTo(740, 140); ctx.lineTo(740, 300); ctx.lineTo(640, 350); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(640, 90); ctx.lineTo(540, 140); ctx.lineTo(540, 300); ctx.lineTo(640, 350); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(640, 90); ctx.lineTo(640, 350); ctx.moveTo(540, 140); ctx.lineTo(740, 140); ctx.moveTo(540, 300); ctx.lineTo(740, 300); ctx.stroke();
  ctx.fillStyle = '#3a2f26'; ctx.beginPath(); ctx.moveTo(600, 90); ctx.lineTo(680, 90); ctx.lineTo(660, 60); ctx.lineTo(620, 60); ctx.closePath(); ctx.fill();
  if (lit) {
    // sweeping beam
    const a = w.beam;
    ctx.save(); ctx.translate(640, 220); ctx.rotate(a);
    const bg = ctx.createLinearGradient(0, 0, 700, 0);
    bg.addColorStop(0, 'rgba(255,240,170,0.55)'); bg.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(700, -90); ctx.lineTo(700, 90); ctx.lineTo(0, 18); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // crank
  ctx.fillStyle = '#4a4038'; ctx.fillRect(960, 380, 110, 140);
  ctx.strokeStyle = '#c8a13a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(1015, 400, 34, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1015, 400); ctx.lineTo(1045, 372); ctx.stroke();
  ctx.fillStyle = '#c8a13a'; ctx.beginPath(); ctx.arc(1045, 372, 8, 0, 7); ctx.fill();
  // logbook on a stand
  ctx.fillStyle = '#3a2f26'; ctx.fillRect(1090, 500, 110, 14);
  ctx.fillStyle = '#e8ddc0'; ctx.beginPath(); ctx.moveTo(1085, 500); ctx.lineTo(1135, 470); ctx.lineTo(1185, 500); ctx.closePath(); ctx.fill();
  // stairs down
  ctx.fillStyle = '#2c2118'; ctx.fillRect(330, 430, 150, 130);
  ctx.fillStyle = '#6b543a';
  for (let i = 0; i < 5; i++) ctx.fillRect(340 + i * 6, 440 + i * 24, 130 - i * 12, 10);
  drawWren(ctx, 430, 500, 1.15, lit);
  vignette(ctx);
}

function drawCottage(ctx, w) {
  // warm interior
  const g = ctx.createLinearGradient(0, 0, 0, 592);
  g.addColorStop(0, '#5a4630'); g.addColorStop(1, '#3d2f22');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 592);
  ctx.fillStyle = '#6b543a';
  for (let x = 0; x < W; x += 110) ctx.fillRect(x, 0, 3, 592);
  ctx.fillStyle = '#7a6248'; ctx.fillRect(0, 500, W, 92);
  ctx.fillStyle = '#6b543a';
  for (let x = 0; x < W; x += 120) ctx.fillRect(x, 500, 3, 92);
  // fireplace with fire
  ctx.fillStyle = '#4a3a30'; ctx.fillRect(900, 220, 280, 300);
  ctx.fillStyle = '#2c2118'; rr(ctx, 950, 320, 180, 200, 10); ctx.fill();
  const fg = ctx.createRadialGradient(1040, 470, 10, 1040, 470, 110);
  fg.addColorStop(0, 'rgba(255,180,80,0.9)'); fg.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(1040, 470, 110, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff9a3a';
  ctx.beginPath(); ctx.moveTo(1010, 500); ctx.quadraticCurveTo(1020, 430, 1040, 420); ctx.quadraticCurveTo(1060, 430, 1070, 500); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath(); ctx.moveTo(1000, 505); ctx.lineTo(1080, 505); ctx.lineTo(1070, 520); ctx.lineTo(1010, 520); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6d4a'; ctx.fillRect(890, 200, 300, 24);
  // note on mantel
  ctx.fillStyle = '#e8ddc0'; ctx.save(); ctx.translate(1030, 190); ctx.rotate(-0.06); ctx.fillRect(-28, -18, 56, 36); ctx.restore();
  // portrait of Old Bram
  ctx.fillStyle = '#c8a13a'; ctx.fillRect(614, 112, 142, 182);
  ctx.fillStyle = '#2c3e55'; ctx.fillRect(624, 122, 122, 162);
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(685, 180, 26, 0, 7); ctx.fill();
  ctx.fillStyle = '#d8d8d8'; ctx.beginPath(); ctx.moveTo(660, 196); ctx.quadraticCurveTo(685, 226, 710, 196); ctx.quadraticCurveTo(685, 208, 660, 196); ctx.fill();
  ctx.fillStyle = '#5a4632'; ctx.fillRect(656, 138, 58, 10);
  ctx.fillStyle = '#3a2f26'; ctx.fillRect(650, 240, 70, 44);
  // desk + drawer
  ctx.fillStyle = '#4a3524'; ctx.fillRect(200, 380, 220, 140);
  ctx.fillStyle = '#5a4230'; ctx.fillRect(210, 390, 200, 110);
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(230, 410, 160, 60);
  ctx.fillStyle = '#c8a13a'; ctx.beginPath(); ctx.arc(310, 440, 7, 0, 7); ctx.fill();
  if (w.flags.key) {
    ctx.fillStyle = '#e8ddc0'; ctx.save(); ctx.translate(310, 400); ctx.rotate(-0.2); ctx.fillRect(-30, -14, 60, 28); ctx.restore();
  }
  // cloth hook
  ctx.fillStyle = '#3a2a1c'; ctx.beginPath(); ctx.arc(855, 190, 8, 0, 7); ctx.fill();
  if (!w.flags.cloth) {
    ctx.fillStyle = '#d8e8e0'; ctx.save(); ctx.translate(855, 240); ctx.rotate(0.08);
    ctx.fillRect(-26, -44, 52, 88); ctx.restore();
    ctx.fillStyle = '#9ab8ac'; ctx.fillRect(833, 210, 44, 6); ctx.fillRect(833, 240, 44, 6);
  }
  // stairs up + cellar door + door out
  ctx.fillStyle = '#2c2118'; ctx.fillRect(420, 180, 130, 340);
  ctx.fillStyle = '#6b543a';
  for (let i = 0; i < 6; i++) ctx.fillRect(430 + i * 5, 480 - i * 52, 110 - i * 8, 12);
  ctx.fillStyle = '#4a3524'; ctx.fillRect(40, 180, 120, 330);
  ctx.fillStyle = '#5a4230'; ctx.fillRect(50, 190, 100, 310);
  ctx.fillStyle = '#c8a13a'; ctx.beginPath(); ctx.arc(140, 350, 8, 0, 7); ctx.fill();
  if (!w.flags.cellarUnlocked) {
    ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(50, 190); ctx.lineTo(150, 500); ctx.moveTo(150, 190); ctx.lineTo(50, 500); ctx.stroke();
  }
  ctx.fillStyle = '#4a3524'; ctx.fillRect(1150, 200, 110, 310);
  ctx.fillStyle = '#7a9ab8'; ctx.fillRect(1162, 212, 86, 130);
  ctx.fillStyle = '#c98a5a'; ctx.fillRect(1162, 350, 86, 148);
  drawWren(ctx, 640, 500, 1.15, false);
  vignette(ctx);
}

function drawGarden(ctx, w) {
  sky(ctx, '#3a3a58', '#8a6a7a', '#d89a62');
  sun(ctx, 240, 130, 100, '#ffb45e');
  sea(ctx, 380, '#2c3e55', '#5a7a96');
  drawShip(ctx, 620, 400, 0.9);
  gulls(ctx, 7, 9);
  // cliffs
  ctx.fillStyle = '#4a4038';
  ctx.beginPath(); ctx.moveTo(0, 380); ctx.lineTo(0, 592); ctx.lineTo(W, 592); ctx.lineTo(W, 430);
  ctx.lineTo(900, 460); ctx.lineTo(700, 420); ctx.lineTo(480, 470); ctx.lineTo(260, 440); ctx.lineTo(0, 380); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a5044';
  ctx.beginPath(); ctx.moveTo(0, 430); ctx.lineTo(0, 592); ctx.lineTo(W, 592); ctx.lineTo(W, 470); ctx.lineTo(0, 430); ctx.closePath(); ctx.fill();
  // grass
  ctx.fillStyle = '#4a6a3a'; ctx.fillRect(0, 470, W, 122);
  ctx.fillStyle = '#5a7a44';
  const rnd = mulberry32(7);
  for (let i = 0; i < 60; i++) {
    const x = rnd() * W; const y = 480 + rnd() * 100;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 12); ctx.lineTo(x + 6, y); ctx.closePath(); ctx.fill();
  }
  // lighthouse exterior
  drawLighthouseExterior(ctx, 150, 470, 0.85, !!w.flags.lit);
  // shed
  ctx.fillStyle = '#5a4630'; ctx.fillRect(1050, 280, 170, 210);
  ctx.fillStyle = '#3a2f26'; ctx.beginPath(); ctx.moveTo(1030, 280); ctx.lineTo(1135, 220); ctx.lineTo(1240, 280); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c2118'; ctx.fillRect(1100, 360, 70, 130);
  ctx.fillStyle = '#c8a13a'; ctx.beginPath(); ctx.arc(1135, 425, 7, 0, 7); ctx.fill();
  // rowboat
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath(); ctx.moveTo(120, 480); ctx.lineTo(380, 480); ctx.lineTo(350, 540); ctx.lineTo(150, 540); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3524'; ctx.fillRect(200, 470, 100, 12); ctx.fillRect(160, 500, 180, 8);
  // Tomas + Wren
  drawTomas(ctx, 895, 490, 1.25);
  drawWren(ctx, 640, 505, 1.15, !!w.flags.lit);
  vignette(ctx);
}

function drawCellar(ctx, w) {
  const g = ctx.createLinearGradient(0, 0, 0, 592);
  g.addColorStop(0, '#241d18'); g.addColorStop(1, '#3a2f26');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 592);
  ctx.fillStyle = '#4a4038';
  for (let y = 0; y < 592; y += 70) ctx.fillRect(0, y, W, 4);
  ctx.fillStyle = '#5a4630'; ctx.fillRect(0, 500, W, 92);
  // hanging lamp glow
  const lg = ctx.createRadialGradient(640, 120, 10, 640, 120, 260);
  lg.addColorStop(0, 'rgba(255,200,110,0.5)'); lg.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(640, 120, 260, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 90); ctx.stroke();
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(628, 88, 24, 34);
  ctx.fillStyle = '#ffd76e'; ctx.fillRect(632, 96, 16, 20);
  // oil barrel
  ctx.fillStyle = '#4a3524'; ctx.beginPath(); ctx.ellipse(235, 490, 85, 22, 0, 0, 7); ctx.fill();
  ctx.fillRect(150, 300, 170, 190);
  ctx.beginPath(); ctx.ellipse(235, 300, 85, 22, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(235, 350, 85, 20, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(235, 440, 85, 20, 0, 0, 7); ctx.stroke();
  // wick box
  ctx.fillStyle = '#6b543a'; ctx.fillRect(420, 400, 150, 90);
  ctx.fillStyle = '#7a6248'; ctx.fillRect(410, 385, 170, 22);
  if (!w.flags.wick) {
    ctx.fillStyle = '#e8ddc0'; ctx.fillRect(450, 360, 90, 30);
    ctx.fillStyle = '#c8b898'; ctx.fillRect(450, 360, 90, 6);
  }
  // sea chest
  ctx.fillStyle = '#5a3a24'; ctx.fillRect(700, 400, 200, 90);
  ctx.fillStyle = '#6b4a2a'; ctx.beginPath(); ctx.ellipse(800, 400, 100, 26, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c8a13a'; ctx.fillRect(790, 420, 20, 26);
  if (w.flags.pipe) {
    ctx.fillStyle = '#e8ddc0'; ctx.save(); ctx.translate(800, 380); ctx.rotate(0.3); ctx.fillRect(-40, -12, 80, 24); ctx.restore();
  }
  // cobwebs
  ctx.strokeStyle = 'rgba(220,220,220,0.5)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(1000, 110); ctx.lineTo(1000 + i * 28, 270); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1170, 110); ctx.lineTo(1000 + i * 28, 270); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(1085, 190, 60, 0.2, 2.6); ctx.stroke();
  // stairs up
  ctx.fillStyle = '#2c2118'; ctx.fillRect(1120, 240, 130, 280);
  ctx.fillStyle = '#6b543a';
  for (let i = 0; i < 5; i++) ctx.fillRect(1130 + i * 5, 480 - i * 46, 110 - i * 8, 12);
  drawWren(ctx, 560, 500, 1.15, true);
  vignette(ctx);
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save(); ctx.translate(x, y);
  const s = size / 56;
  ctx.scale(s, s);
  ctx.strokeStyle = '#c8a13a'; ctx.lineWidth = 2;
  switch (id) {
    case 'key':
      ctx.strokeStyle = '#e8c85a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-6, -8, 9, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(18, 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, 10); ctx.lineTo(18, 16); ctx.lineTo(12, 20); ctx.stroke();
      break;
    case 'cloth':
      ctx.fillStyle = '#d8e8e0'; ctx.fillRect(-20, -16, 40, 32);
      ctx.fillStyle = '#9ab8ac'; ctx.fillRect(-20, -6, 40, 4); ctx.fillRect(-20, 6, 40, 4);
      break;
    case 'oil':
      ctx.fillStyle = '#8a2a2a'; ctx.fillRect(-14, -6, 28, 24);
      ctx.fillStyle = '#6b1f1f'; ctx.fillRect(-14, -6, 28, 6);
      ctx.fillStyle = '#c8a13a'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(10, -18); ctx.lineTo(16, -18); ctx.lineTo(8, -4); ctx.closePath(); ctx.fill();
      break;
    case 'wick':
      ctx.fillStyle = '#e8ddc0'; ctx.fillRect(-16, -10, 32, 20);
      ctx.strokeStyle = '#8a7a5a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(16, -4); ctx.moveTo(-16, 4); ctx.lineTo(16, 4); ctx.stroke();
      break;
    case 'pipe':
      ctx.fillStyle = '#6b4a2a'; ctx.beginPath(); ctx.arc(-4, 8, 10, 0, 7); ctx.fill();
      ctx.fillRect(4, 2, 20, 8);
      ctx.strokeStyle = '#4a3524'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-4, 16); ctx.lineTo(-14, 20); ctx.stroke();
      break;
    case 'flint':
      ctx.fillStyle = '#7a7a7a'; ctx.beginPath(); ctx.moveTo(-18, 8); ctx.lineTo(0, -12); ctx.lineTo(18, 8); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c8c8c8'; ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(6, 2); ctx.lineTo(2, 10); ctx.lineTo(-4, 10); ctx.closePath(); ctx.fill();
      break;
    default:
      ctx.fillStyle = '#888'; ctx.fillRect(-14, -14, 28, 28);
  }
  ctx.restore();
}

function drawTopBar(ctx, w) {
  ctx.fillStyle = 'rgba(16,12,8,0.72)';
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('The Last Light of Gullrock', 18, 30);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#d8c8a8';
  ctx.fillText(SCENES[w.scene].name, 330, 30);
  // dusk meter
  const done = objectiveList(w).filter((o) => o.done).length;
  ctx.fillStyle = '#d8c8a8'; ctx.font = '14px Georgia, serif';
  ctx.fillText('Dusk approaches:', 880, 30);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i < done ? '#ffd76e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1000 + i * 22, 25, 7, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#d8c8a8';
  ctx.fillText(`${done}/6 tasks`, 1140, 30);
}

function drawObjectives(ctx, w) {
  const list = objectiveList(w);
  ctx.fillStyle = 'rgba(16,12,8,0.66)';
  rr(ctx, 980, 56, 284, 24 + list.length * 24, 8); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('Before dusk:', 994, 76);
  ctx.font = '13px Georgia, serif';
  list.forEach((o, i) => {
    const y = 96 + i * 24;
    ctx.fillStyle = o.done ? '#8ac86a' : '#d8c8a8';
    ctx.fillText(o.done ? '✓' : '○', 994, y);
    ctx.fillStyle = o.done ? 'rgba(216,200,168,0.55)' : '#e8ddc0';
    ctx.fillText(o.text, 1014, y);
  });
}

function drawDialogue(ctx, w) {
  ctx.fillStyle = '#1c1712'; ctx.fillRect(0, DLG_Y, W, INV_Y - DLG_Y);
  ctx.fillStyle = '#c8a13a'; ctx.fillRect(0, DLG_Y, W, 3);
  if (w.dialogue) {
    const d = w.dialogue;
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(d.speaker, 28, DLG_Y + 28);
    ctx.fillStyle = '#f0e8d0'; ctx.font = 'italic 17px Georgia, serif';
    wrapText(ctx, d.text, 28, DLG_Y + 56, 720, 22);
    d.choices.forEach((c, i) => {
      const y = DLG_Y + 14 + i * 30;
      const x = 800;
      const hovered = w.mouse.x >= x && w.mouse.x <= 1252 && w.mouse.y >= y && w.mouse.y <= y + 26;
      ctx.fillStyle = hovered ? '#8a6d24' : '#3a2f22';
      rr(ctx, x, y, 452, 26, 6); ctx.fill();
      ctx.strokeStyle = '#c8a13a'; ctx.lineWidth = 1; rr(ctx, x, y, 452, 26, 6); ctx.stroke();
      ctx.fillStyle = '#ffe9a8'; ctx.font = '15px Georgia, serif';
      ctx.fillText(c.label, x + 12, y + 18);
    });
  } else {
    ctx.fillStyle = '#f0e8d0'; ctx.font = 'italic 18px Georgia, serif'; ctx.textAlign = 'left';
    wrapText(ctx, w.narration, 28, DLG_Y + 34, 1224, 24);
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = ''; let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy); line = word; yy += lh;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

function drawInventory(ctx, w) {
  ctx.fillStyle = '#14100c'; ctx.fillRect(0, INV_Y, W, H - INV_Y);
  ctx.fillStyle = '#c8a13a'; ctx.fillRect(0, INV_Y, W, 3);
  ctx.fillStyle = '#d8c8a8'; ctx.font = 'bold 16px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('Inventory', 18, INV_Y + 26);
  ctx.fillStyle = '#8a7a5a'; ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('Click an item, then a hotspot to use it', 18, INV_Y + 48);
  ctx.fillText('Keys 1–6 select · Esc closes dialogue', 18, INV_Y + 68);
  if (w.inventory.length === 0) {
    ctx.fillStyle = '#8a7a5a'; ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('(empty — explore the cottage and the cellar)', 300, INV_Y + 62);
  }
  w.inventory.forEach((id, i) => {
    const x = 300 + i * 72; const y = INV_Y + 12;
    const selected = w.selected === id;
    ctx.fillStyle = selected ? '#8a6d24' : '#2a221a';
    rr(ctx, x, y, 62, 76, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76e' : '#6b5a3a'; ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x, y, 62, 76, 8); ctx.stroke();
    drawItemIcon(ctx, id, x + 31, y + 30, 44);
    ctx.fillStyle = '#e8ddc0'; ctx.font = '11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, x + 31, y + 66);
    ctx.textAlign = 'left';
  });
  if (w.selected) {
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(`Using: ${ITEMS[w.selected].name} — click a hotspot, or click the item again to put it away.`, 780, INV_Y + 62);
  } else if (w.toast && w.time - w.toastAt < 4) {
    ctx.fillStyle = '#8ac86a'; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(w.toast, 780, INV_Y + 62);
  }
}

function drawTitle(ctx, w) {
  sky(ctx, '#2a2a44', '#7a5a6e', '#c98a5a');
  sun(ctx, 1000, 150, 120, '#ffb45e');
  sea(ctx, 480, '#2c3e55', '#5a7a96');
  drawShip(ctx, 900, 460, 1.2);
  drawLighthouseExterior(ctx, 320, 560, 1.15, false);
  gulls(ctx, 8, 3);
  ctx.fillStyle = 'rgba(16,12,8,0.55)'; ctx.fillRect(0, 180, W, 240);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 64px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('The Last Light', 640, 270);
  ctx.fillText('of Gullrock', 640, 340);
  ctx.fillStyle = '#f0e8d0'; ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A point-and-click adventure — relight the lamp before dusk,', 640, 382);
  ctx.fillText('or the Starling will wreck on the rocks.', 640, 410);
  const pulse = 0.6 + 0.4 * Math.sin(w.time * 3);
  ctx.fillStyle = `rgba(255,233,168,${pulse})`; ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', 640, 500);
  ctx.fillStyle = '#d8c8a8'; ctx.font = '15px Georgia, serif';
  ctx.fillText('Click hotspots to explore · Click an inventory item, then a hotspot, to use it · Four scenes, six tasks, one storm', 640, 560);
  ctx.textAlign = 'left';
}

function drawWin(ctx, w) {
  // night sea with the sweeping beam
  sky(ctx, '#0e1226', '#1c2a4a', '#3a4a6a');
  sea(ctx, 420, '#16233a', '#2c4a6a');
  drawShip(ctx, 760, 420, 1.3);
  const a = w.beam;
  ctx.save(); ctx.translate(300, 300); ctx.rotate(a);
  const bg = ctx.createLinearGradient(0, 0, 900, 0);
  bg.addColorStop(0, 'rgba(255,240,170,0.6)'); bg.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(900, -110); ctx.lineTo(900, 110); ctx.lineTo(0, 22); ctx.closePath(); ctx.fill();
  ctx.restore();
  drawLighthouseExterior(ctx, 300, 560, 1.15, true);
  // rock for Wren to stand on
  ctx.fillStyle = '#2c2620';
  ctx.beginPath(); ctx.ellipse(520, 585, 110, 26, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(410, 585, 220, 8);
  drawWren(ctx, 520, 560, 1.3, true);
  ctx.fillStyle = 'rgba(16,12,8,0.6)'; ctx.fillRect(0, 150, W, 210);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 52px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('The Light Is Lit!', 640, 230);
  ctx.fillStyle = '#f0e8d0'; ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The beam sweeps the bay. The Starling turns away from the rocks,', 640, 280);
  ctx.fillText('and Gullrock keeps its light — thanks to Wren.', 640, 312);
  const secs = Math.round(playTime(w));
  const mins = Math.floor(secs / 60);
  ctx.fillStyle = '#d8c8a8'; ctx.font = '18px Georgia, serif';
  ctx.fillText(`Finished in ${mins}m ${secs % 60}s · ${w.clicks} clicks · all 6 tasks complete`, 640, 345);
  const pulse = 0.6 + 0.4 * Math.sin(w.time * 3);
  ctx.fillStyle = `rgba(255,233,168,${pulse})`; ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click anywhere to play again —', 640, 520);
  ctx.textAlign = 'left';
}

export function render(ctx, w) {
  ctx.clearRect(0, 0, W, H);
  if (w.screen === 'title') { drawTitle(ctx, w); return; }
  if (w.screen === 'win') {
    drawWin(ctx, w);
    drawDialogue(ctx, w);
    drawInventory(ctx, w);
    return;
  }
  if (w.scene === 'lamp') drawLampRoom(ctx, w);
  else if (w.scene === 'cottage') drawCottage(ctx, w);
  else if (w.scene === 'garden') drawGarden(ctx, w);
  else drawCellar(ctx, w);
  drawHotspotMarkers(ctx, w);
  drawTopBar(ctx, w);
  drawObjectives(ctx, w);
  drawDialogue(ctx, w);
  drawInventory(ctx, w);
}
