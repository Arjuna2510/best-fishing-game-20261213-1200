// render.js — painting Dawnwater: sky, hills, water, pier, angler, fish and the line.
import { VIEW, clamp, lerp, phaseBlend } from './config.js';
import { speciesById, spotOf } from './world.js';
import { rodTip } from './fishing.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function hillLayer(ctx, baseY, amp, color, seed, t) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, VIEW.surfaceY);
  for (let x = 0; x <= VIEW.width; x += 32) {
    const y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.3;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, VIEW.surfaceY); ctx.closePath(); ctx.fill();
  // pine silhouettes along the ridge
  ctx.fillStyle = color;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 + seed * 977) % VIEW.width);
    const y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.3;
    const h = 22 + ((i * 37) % 26);
    ctx.beginPath();
    ctx.moveTo(x, y - h); ctx.lineTo(x - h * 0.32, y + 2); ctx.lineTo(x + h * 0.32, y + 2);
    ctx.closePath(); ctx.fill();
  }
  void t;
}
export function drawSkyAndWater(ctx, state) {
  const pal = phaseBlend(state.hour);
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.surfaceY);
  sky.addColorStop(0, pal.sky[0]); sky.addColorStop(0.62, pal.sky[1]); sky.addColorStop(1, pal.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.width, VIEW.surfaceY);
  // sun travels the arc of the day
  const dayT = clamp((state.hour - 6) / 13, 0, 1);
  const sunX = lerp(150, 1130, dayT), sunY = VIEW.surfaceY - 40 - Math.sin(dayT * Math.PI) * 300;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 260);
  glow.addColorStop(0, pal.sun + 'd9'); glow.addColorStop(0.35, pal.sun + '59'); glow.addColorStop(1, pal.sun + '00');
  ctx.save(); ctx.globalAlpha = 0.28 + pal.glow * 0.4; ctx.fillStyle = glow;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520); ctx.restore();
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(sunX, sunY, 26, 0, 6.29); ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 291 + state.time * (4 + i)) % (VIEW.width + 320)) - 160;
    const cy = 56 + (i * 53) % 150;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, 6.29); ctx.fill();
    }
  }
  // birds
  ctx.strokeStyle = 'rgba(30,40,55,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const b of state.birds) {
    const f = Math.sin(b.flap) * 6;
    ctx.beginPath();
    ctx.moveTo(b.x - 11, b.y + f); ctx.quadraticCurveTo(b.x - 4, b.y - 4, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 4, b.y - 4, b.x + 11, b.y + f); ctx.stroke();
  }
  hillLayer(ctx, VIEW.surfaceY - 58, 120, 'rgba(58,84,104,0.55)', 1.7, state.time);
  hillLayer(ctx, VIEW.surfaceY - 26, 74, 'rgba(38,66,66,0.8)', 4.2, state.time);
  // water body
  const water = ctx.createLinearGradient(0, VIEW.surfaceY, 0, VIEW.height);
  water.addColorStop(0, pal.water[0]); water.addColorStop(0.35, pal.water[1]); water.addColorStop(1, '#0a1a28');
  ctx.fillStyle = water; ctx.fillRect(0, VIEW.surfaceY, VIEW.width, VIEW.height - VIEW.surfaceY);
  // sun glitter path
  ctx.save(); ctx.globalAlpha = 0.16 + pal.glow * 0.3;
  for (let i = 0; i < 46; i++) {
    const y = VIEW.surfaceY + 8 + i * 7.4;
    const w = 26 + i * 4.6;
    const x = sunX + Math.sin(state.time * 2 + i * 1.7) * (10 + i * 0.8);
    ctx.fillStyle = pal.sun;
    roundRect(ctx, x - w / 2, y, w, 3, 2); ctx.fill();
  }
  ctx.restore();
  // shimmer lines
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const y = VIEW.surfaceY + 16 + (i * 47) % 320;
    const x = (i * 211 + Math.sin(state.time * 0.8 + i) * 26) % VIEW.width;
    const len = 34 + (i * 29) % 70;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  // surface line
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(0, VIEW.surfaceY - 1, VIEW.width, 2.5);
  // underwater light shafts + weed beds
  ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#cfeaff';
  for (let i = 0; i < 5; i++) {
    const x = 520 + i * 170 + Math.sin(state.time * 0.4 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.surfaceY); ctx.lineTo(x + 60, VIEW.surfaceY);
    ctx.lineTo(x + 130, VIEW.height); ctx.lineTo(x + 30, VIEW.height);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(46,96,64,0.8)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 30; i++) {
    const x = 430 + (i * 97) % 830, h = 40 + (i * 41) % 90;
    const sway = Math.sin(state.time * 1.1 + i * 1.3) * 9;
    ctx.beginPath(); ctx.moveTo(x, VIEW.height);
    ctx.quadraticCurveTo(x + sway, VIEW.height - h * 0.6, x + sway * 1.6, VIEW.height - h); ctx.stroke();
  }
  // ripples
  for (const r of state.ripples) {
    const t = r.age / r.life;
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * (1 - t)).toFixed(3) + ')';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 8 + r.maxR * t, (8 + r.maxR * t) * 0.26, 0, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 4 + r.maxR * 0.6 * t, (4 + r.maxR * 0.6 * t) * 0.26, 0, 0, 6.29); ctx.stroke();
  }
  return pal;
}
// One fish, drawn as its species: silhouette, pattern, fins, eye. dir=1 faces right.
export function drawFish(ctx, species, x, y, scale, dir, wiggle, alpha = 1, shadow = false) {
  const L = species.len * scale, H = L * species.girth;
  ctx.save();
  ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = alpha;
  const tailSwing = Math.sin(wiggle) * H * 0.34;
  const body = shadow ? 'rgba(10,26,38,0.55)' : species.body;
  const belly = shadow ? 'rgba(10,26,38,0.4)' : species.belly;
  const fin = shadow ? 'rgba(10,26,38,0.55)' : species.fin;
  // tail
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.72, -H * 0.75 + tailSwing, -L * 0.78, -H * 0.62 + tailSwing);
  ctx.quadraticCurveTo(-L * 0.62, tailSwing * 0.6, -L * 0.78, H * 0.62 + tailSwing);
  ctx.quadraticCurveTo(-L * 0.72, H * 0.75 + tailSwing, -L * 0.42, 0);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-L * 0.22, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.95, L * 0.24, -H * 0.4);
  ctx.quadraticCurveTo(0, -H * 0.3, -L * 0.22, -H * 0.42);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, body); grad.addColorStop(0.62, body); grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.3, -H * 0.56, -L * 0.1, -H * 0.5);
  ctx.quadraticCurveTo(-L * 0.46, -H * 0.34, -L * 0.46, 0);
  ctx.quadraticCurveTo(-L * 0.46, H * 0.34, -L * 0.1, H * 0.5);
  ctx.quadraticCurveTo(L * 0.3, H * 0.56, L * 0.52, 0);
  ctx.fill();
  if (!shadow) {
    ctx.save();
    ctx.clip();
    if (species.pattern === 'bands') {
      ctx.fillStyle = 'rgba(122,62,16,0.55)';
      for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.34 + i * L * 0.17, -H / 2, L * 0.07, H);
    } else if (species.pattern === 'stripe' || species.pattern === 'glowline') {
      ctx.fillStyle = species.pattern === 'glowline' ? 'rgba(190,255,244,0.9)' : 'rgba(70,96,48,0.7)';
      ctx.fillRect(-L * 0.46, -H * 0.09, L * 0.98, H * 0.18);
    } else if (species.pattern === 'spots' || species.pattern === 'dapple') {
      ctx.fillStyle = species.pattern === 'spots' ? 'rgba(90,44,20,0.65)' : 'rgba(226,240,190,0.55)';
      for (let i = 0; i < 16; i++) {
        const px = -L * 0.4 + ((i * 53) % 80) / 80 * L * 0.82;
        const py = -H * 0.36 + ((i * 31) % 70) / 70 * H * 0.66;
        ctx.beginPath(); ctx.arc(px, py, H * 0.07, 0, 6.29); ctx.fill();
      }
    } else if (species.pattern === 'scales' || species.pattern === 'moss') {
      ctx.strokeStyle = species.pattern === 'moss' ? 'rgba(30,44,24,0.7)' : 'rgba(120,96,52,0.65)';
      ctx.lineWidth = 2;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
        ctx.beginPath();
        ctx.arc(-L * 0.36 + c * L * 0.13 + (r % 2) * L * 0.06, -H * 0.3 + r * H * 0.2, H * 0.13, 0.15, 2.9);
        ctx.stroke();
      }
    } else if (species.pattern === 'ember') {
      ctx.fillStyle = 'rgba(255,246,230,0.92)';
      for (const [px, py, r] of [[-0.24, -0.14, 0.2], [0.08, 0.12, 0.24], [0.3, -0.2, 0.15]]) {
        ctx.beginPath(); ctx.ellipse(px * L, py * H * 2, r * L * 0.5, r * H, 0.4, 0, 6.29); ctx.fill();
      }
    }
    ctx.restore();
    // gill + pectoral fin + eye
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(L * 0.24, 0, H * 0.34, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(L * 0.16, H * 0.16);
    ctx.quadraticCurveTo(L * 0.02, H * 0.62, -L * 0.12, H * 0.5);
    ctx.quadraticCurveTo(L * 0.02, H * 0.3, L * 0.16, H * 0.16);
    ctx.fill();
    if (species.id === 'catfish') {
      ctx.strokeStyle = 'rgba(230,228,245,0.9)'; ctx.lineWidth = 2.2;
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(L * 0.48, s * H * 0.1);
        ctx.quadraticCurveTo(L * 0.72, s * H * 0.3, L * 0.86, s * H * 0.16); ctx.stroke();
      }
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.14, Math.max(3, H * 0.1), 0, 6.29); ctx.fill();
    ctx.fillStyle = '#14202c';
    ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.14, Math.max(1.8, H * 0.055), 0, 6.29); ctx.fill();
  }
  ctx.restore();
}
export function drawShadows(ctx, state) {
  for (const s of state.shadows) {
    const species = speciesById(s.speciesId);
    const near = s.interested;
    drawFish(ctx, species, s.x, s.y, near ? 0.92 : 0.8, s.dir, s.phase, near ? 0.95 : 0.62, !near);
  }
}
export function drawPierAndAngler(ctx, state) {
  const spot = spotOf(state);
  // pier deck + posts
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(0, VIEW.pierY, 560, 16);
  ctx.fillStyle = '#77593c';
  for (let x = 4; x < 556; x += 46) ctx.fillRect(x, VIEW.pierY + 2, 40, 5);
  ctx.fillStyle = '#46341f';
  for (const x of [40, 180, 320, 460, 536]) ctx.fillRect(x, VIEW.pierY + 14, 16, 150);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (const x of [40, 180, 320, 460, 536]) ctx.fillRect(x, VIEW.surfaceY + 4, 16, 4);
  // reeds + lily pads at the shallow edge
  ctx.strokeStyle = '#3f6b3a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = 566 + (i * 23) % 130, h = 54 + (i * 29) % 56;
    const sway = Math.sin(state.time * 1.2 + i) * 5;
    ctx.beginPath(); ctx.moveTo(x, VIEW.surfaceY + 26);
    ctx.quadraticCurveTo(x + sway, VIEW.surfaceY - h * 0.5, x + sway * 1.7, VIEW.surfaceY - h); ctx.stroke();
    if (i % 4 === 0) { ctx.fillStyle = '#7a5a34'; ctx.fillRect(x + sway * 1.7 - 3, VIEW.surfaceY - h - 14, 6, 16); }
  }
  ctx.fillStyle = '#3e7d4e';
  for (const [x, y, r] of [[724, 470, 30], [792, 492, 22], [676, 500, 18], [1160, 478, 26]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0.4, 5.9); ctx.fill();
  }
  ctx.fillStyle = '#f2a7c3';
  ctx.beginPath(); ctx.arc(724, 462, 7, 0, 6.29); ctx.fill();
  // spot signposts
  ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (let i = 0; i < 3; i++) {
    const names = ['REEDS', 'PIER END', 'CHANNEL'];
    const xs = [96, 228, 360];
    ctx.fillStyle = '#46341f'; ctx.fillRect(xs[i] - 3, VIEW.pierY - 44, 6, 44);
    ctx.fillStyle = i === state.spotIndex ? '#ffd166' : '#e8dcc0';
    roundRect(ctx, xs[i] - 44, VIEW.pierY - 72, 88, 26, 6); ctx.fill();
    ctx.fillStyle = '#3a2c18'; ctx.fillText(names[i], xs[i], VIEW.pierY - 54);
  }
  // tackle box + bucket of the day's catch
  ctx.fillStyle = '#a8432f'; roundRect(ctx, spot.anglerX - 86, VIEW.pierY - 30, 52, 30, 5); ctx.fill();
  ctx.fillStyle = '#7e2f20'; ctx.fillRect(spot.anglerX - 86, VIEW.pierY - 30, 52, 8);
  ctx.fillStyle = '#8fa3ad';
  ctx.beginPath();
  ctx.moveTo(spot.anglerX + 44, VIEW.pierY - 34); ctx.lineTo(spot.anglerX + 84, VIEW.pierY - 34);
  ctx.lineTo(spot.anglerX + 78, VIEW.pierY); ctx.lineTo(spot.anglerX + 50, VIEW.pierY);
  ctx.closePath(); ctx.fill();
  if (state.catches.length) {
    const last = speciesById(state.catches[state.catches.length - 1].speciesId);
    drawFish(ctx, last, spot.anglerX + 64, VIEW.pierY - 38, 0.42, 1, state.time * 2, 1, false);
  }
  drawAngler(ctx, state);
}
function drawAngler(ctx, state) {
  const x = spotOf(state).anglerX, feetY = VIEW.pierY;
  const tip = rodTip(state);
  const lean = state.fight ? -8 : state.mode === 'charging' ? -state.power * 10 : 0;
  ctx.lineCap = 'round';
  // legs + boots
  ctx.strokeStyle = '#33414f'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x, feetY - 74); ctx.lineTo(x - 14, feetY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, feetY - 74); ctx.lineTo(x + 18, feetY - 4); ctx.stroke();
  ctx.fillStyle = '#22282e';
  ctx.fillRect(x - 26, feetY - 8, 24, 8); ctx.fillRect(x + 10, feetY - 8, 26, 8);
  // coat
  ctx.fillStyle = '#c95f33';
  ctx.beginPath();
  ctx.moveTo(x - 22, feetY - 66);
  ctx.quadraticCurveTo(x - 26 + lean, feetY - 128, x - 6 + lean, feetY - 142);
  ctx.lineTo(x + 20 + lean, feetY - 140);
  ctx.quadraticCurveTo(x + 28, feetY - 100, x + 24, feetY - 64);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a84a26'; ctx.fillRect(x - 22, feetY - 76, 46, 9);
  // head + hat
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(x + 6 + lean, feetY - 158, 16, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(x + 6 + lean, feetY - 168, 30, 7, -0.06, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 6 + lean, feetY - 176, 17, 11, 0, 3.14, 6.29); ctx.fill();
  ctx.fillStyle = '#b23a1d'; ctx.fillRect(x - 11 + lean, feetY - 172, 34, 5);
  // arms to the rod handle
  const handX = x + 44 + lean, handY = feetY - 112;
  ctx.strokeStyle = '#c95f33'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(x + 14 + lean, feetY - 132); ctx.quadraticCurveTo(x + 36, feetY - 124, handX, handY); ctx.stroke();
  ctx.strokeStyle = '#a84a26';
  ctx.beginPath(); ctx.moveTo(x + 10 + lean, feetY - 126); ctx.quadraticCurveTo(x + 30, feetY - 104, handX - 8, handY + 12); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(handX, handY, 7, 0, 6.29); ctx.fill();
  // rod, bent by the fight
  const bend = state.fight ? clamp(state.fight.tension / 100, 0, 1) : state.mode === 'charging' ? state.power * 0.5 : 0.12;
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(handX - 16, handY + 14);
  ctx.quadraticCurveTo(lerp(handX, tip.x, 0.55), lerp(handY, tip.y, 0.55) - 26 + bend * 34, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(lerp(handX, tip.x, 0.6), lerp(handY, tip.y, 0.6) - 22 + bend * 30, tip.x, tip.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath(); ctx.arc(handX + 2, handY + 14, 9, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#7d838c'; ctx.lineWidth = 2.4;
  const spin = state.reelHeld && state.fight ? state.time * 22 : 0.6;
  ctx.beginPath(); ctx.moveTo(handX + 2, handY + 14);
  ctx.lineTo(handX + 2 + Math.cos(spin) * 13, handY + 14 + Math.sin(spin) * 13); ctx.stroke();
}
export function drawLineAndBobber(ctx, state) {
  const tip = rodTip(state);
  let end = null, sag = 0;
  if (state.cast) { end = { x: state.cast.x, y: state.cast.y + state.cast.bobDip }; sag = state.cast.phase === 'flying' ? 8 : 34; }
  if (state.fight) { end = { x: state.fight.fishX - 30, y: state.fight.fishY - 8 }; sag = clamp(46 - state.fight.tension * 0.5, 2, 46); }
  if (state.mode === 'idle' || state.mode === 'charging') {
    end = { x: tip.x + 26, y: tip.y + 64 + Math.sin(state.time * 2) * 3 }; sag = 4;
  }
  if (!end) return;
  const tension = state.fight ? state.fight.tension : 30;
  ctx.strokeStyle = tension > 82 ? '#ff6b57' : tension > 62 ? '#ffd166' : 'rgba(240,248,255,0.92)';
  ctx.lineWidth = state.fight ? 2.6 : 2;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, (tip.y + end.y) / 2 + sag, end.x, end.y);
  ctx.stroke();
  if (state.cast && state.cast.phase !== 'flying') {
    // bobber: red top, white belly, dip tells the story
    const bx = end.x, by = end.y;
    ctx.fillStyle = '#f4f6f8';
    ctx.beginPath(); ctx.ellipse(bx, by, 9, 11, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.ellipse(bx, by - 4, 9, 7, 0, 3.14, 6.29); ctx.fill();
    ctx.fillRect(bx - 1.6, by - 22, 3.2, 12);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(bx, by - 24, 4, 0, 6.29); ctx.fill();
    if (state.cast.phase === 'nibble') drawCallout(ctx, bx + 26, by - 58, '…', '#ffffff');
    if (state.cast.phase === 'bite') drawCallout(ctx, bx + 30, by - 66, '!', '#ffd166', 44);
  }
  if (state.mode === 'idle' || state.mode === 'charging') {
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(end.x, end.y, 6, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#f4f6f8';
    ctx.beginPath(); ctx.arc(end.x, end.y + 3, 6, 0, 3.14); ctx.fill();
  }
}
export function drawCallout(ctx, x, y, text, color, size = 30) {
  ctx.save();
  ctx.font = '900 ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(16,28,40,0.85)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
  ctx.restore();
}
export function drawFightFish(ctx, state) {
  const f = state.fight;
  if (!f) return;
  const shake = f.warnT > 0 ? Math.sin(state.time * 46) * 4 : 0;
  const scale = 0.85 + f.kg / Math.max(2, f.species.kg[1]) * 0.55;
  drawFish(ctx, f.species, f.fishX + shake, f.fishY, scale, -1, state.time * (f.surgeT > 0 ? 16 : 9), 1, false);
  if (f.warnT > 0) drawCallout(ctx, f.fishX, f.fishY - 74, 'SURGE INCOMING — ease off!', '#ff8c69', 25);
  else if (f.surgeT > 0) drawCallout(ctx, f.fishX, f.fishY - 74, 'IT RUNS!', '#ff6b57', 28);
}
export function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = clamp(1 - p.age / p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
