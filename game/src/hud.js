// hud.js — the interface that stays out of the water: top bar, meters, ledger, shop, tally.
import { DAY, VIEW, clamp, formatClock, phaseForHour } from './config.js';
import { SHOP, speciesById } from './species.js';
import { ledgerTotals, spotOf } from './world.js';
import { drawCallout, drawFish, roundRect } from './render.js';
import { isMuted } from './audio.js';

const INK = '#f4f1e6', DIM = '#c9d4dc', GOLD = '#ffd166';
function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = 'rgba(14,26,38,' + alpha + ')';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
}
function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 700) {
  ctx.font = weight + ' ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = align; ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
function button(ctx, state, x, y, w, h, label, action, active = false) {
  ctx.fillStyle = active ? '#e2703a' : 'rgba(20,38,54,0.85)';
  roundRect(ctx, x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4;
  roundRect(ctx, x, y, w, h, 9); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 5, 14, '#ffffff', 'center', 800);
  state.buttons.push({ x, y, w, h, action });
}
export function drawTopBar(ctx, state) {
  panel(ctx, 14, 12, 1252, 58, 0.72);
  // sun-arc clock
  const dayT = clamp((state.hour - DAY.startHour) / (DAY.endHour - DAY.startHour), 0, 1);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(66, 58, 34, Math.PI, 2 * Math.PI); ctx.stroke();
  const ang = Math.PI + dayT * Math.PI;
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(66 + Math.cos(ang) * 34, 58 + Math.sin(ang) * 34, 7, 0, 6.29); ctx.fill();
  text(ctx, formatClock(state.hour), 112, 42, 25, INK, 'left', 900);
  text(ctx, phaseForHour(state.hour).name + ' · ' + spotOf(state).name, 112, 62, 14, DIM);
  // coins + goal
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(430, 34, 11, 0, 6.29); ctx.fill();
  text(ctx, 'c', 430, 40, 14, '#7a5410', 'center', 900);
  text(ctx, state.coins + ' coins', 448, 42, 22, GOLD, 'left', 900);
  text(ctx, 'earned ' + state.earned + ' / ' + DAY.goalCoins + ' goal', 448, 62, 13.5, DIM);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, 448, 66, 0, 0, 0); ctx.fill();
  const goalT = clamp(state.earned / DAY.goalCoins, 0, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; roundRect(ctx, 620, 26, 170, 12, 6); ctx.fill();
  ctx.fillStyle = goalT >= 1 ? '#7bd88a' : GOLD; roundRect(ctx, 620, 26, 170 * goalT, 12, 6); ctx.fill();
  text(ctx, goalT >= 1 ? 'GOAL MET — fish for glory!' : 'day goal', 620, 56, 13, DIM);
  // catch count + gear
  text(ctx, '🎣 ' + state.catches.length + ' caught', 820, 42, 21, INK, 'left', 900);
  text(ctx, state.rod.name + (state.lure ? ' · ' + state.lure.name : '') + ' · bait ×' + state.bait, 820, 62, 13.5, DIM);
  button(ctx, state, 1066, 22, 84, 38, 'Shop [B]', 'shop', state.overlay === 'shop');
  button(ctx, state, 1158, 22, 84, 38, 'Ledger [L]', 'log', state.overlay === 'log');
}
export function drawLedgerStrip(ctx, state) {
  if (!state.catches.length && state.mode === 'title') return;
  const rows = state.catches.slice(-3).reverse();
  const x = 952, y = 588, w = 314, h = 128;
  panel(ctx, x, y, w, h, 0.74);
  text(ctx, 'DAY LEDGER', x + 16, y + 28, 15, GOLD, 'left', 900);
  text(ctx, state.catches.length + ' fish · ' + state.earned + 'c earned', x + w - 16, y + 28, 14, INK, 'right', 800);
  if (!rows.length) text(ctx, 'No catch yet — the page is blank.', x + 16, y + 58, 14.5, DIM);
  rows.forEach((c, i) => {
    const ry = y + 58 + i * 24;
    drawFish(ctx, speciesById(c.speciesId), x + 40, ry - 5, 0.3, 1, state.time * 3 + i, 1, false);
    text(ctx, c.name, x + 72, ry, 14.5, INK);
    text(ctx, c.kg.toFixed(2) + ' kg', x + 248, ry, 13.5, DIM, 'right');
    text(ctx, '+' + c.value + 'c', x + w - 16, ry, 15, GOLD, 'right', 900);
  });
}
export function drawMeters(ctx, state) {
  if (state.mode === 'charging') {
    const x = 440, y = 742, w = 400;
    panel(ctx, x - 18, y - 44, w + 36, 76, 0.8);
    text(ctx, 'CAST POWER — release to throw!', x + w / 2, y - 18, 16, INK, 'center', 900);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; roundRect(ctx, x, y, w, 18, 9); ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#7bd88a'); grad.addColorStop(0.6, GOLD); grad.addColorStop(1, '#ff6b57');
    ctx.fillStyle = grad; roundRect(ctx, x, y, w * state.power, 18, 9); ctx.fill();
    text(ctx, 'shallows', x, y + 36, 12.5, DIM);
    text(ctx, 'deep channel', x + w, y + 36, 12.5, DIM, 'right');
  }
  if (state.fight) {
    const f = state.fight, x = 390, y = 736, w = 500;
    panel(ctx, x - 18, y - 58, w + 36, 104, 0.82);
    text(ctx, 'LINE TENSION', x, y - 32, 15, GOLD, 'left', 900);
    text(ctx, f.species.name + ' · ' + f.kg.toFixed(2) + ' kg', x + w, y - 32, 15, INK, 'right', 800);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x, y - 22, w, 20, 10); ctx.fill();
    ctx.fillStyle = 'rgba(123,216,138,0.85)';
    ctx.fillRect(x + w * 0.32, y - 22, w * 0.46, 20);
    ctx.fillStyle = 'rgba(255,107,87,0.9)';
    ctx.fillRect(x + w * 0.82, y - 22, w * 0.18, 20);
    const tx = x + w * clamp(f.tension / 100, 0, 1);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(tx, y - 30); ctx.lineTo(tx - 9, y - 46); ctx.lineTo(tx + 9, y - 46); ctx.closePath(); ctx.fill();
    ctx.fillRect(tx - 2.5, y - 24, 5, 24);
    text(ctx, 'slack — it gains line', x, y + 18, 12.5, DIM);
    text(ctx, 'GREEN = reel fast', x + w / 2, y + 18, 13, '#7bd88a', 'center', 900);
    text(ctx, 'RED = snap!', x + w, y + 18, 12.5, '#ff8c69', 'right', 900);
    // distance-to-landing bar
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, x, y + 26, w, 9, 5); ctx.fill();
    ctx.fillStyle = '#8fd0ff'; roundRect(ctx, x, y + 26, w * (1 - clamp(f.distance, 0, 1)), 9, 5); ctx.fill();
  }
  if (state.mode === 'idle' && !state.overlay) {
    panel(ctx, 356, 728, 568, 52, 0.66);
    text(ctx, 'Hold SPACE / mouse to charge · A/D change spot · B shop · L ledger', 640, 752, 16.5, INK, 'center', 800);
    text(ctx, spotOf(state).blurb, 640, 772, 13.5, DIM, 'center');
  }
  if (state.cast && state.cast.phase !== 'flying' && !state.overlay) {
    const label = state.cast.phase === 'bite' ? 'NOW! Press SPACE / click to hook!'
      : state.cast.phase === 'nibble' ? 'A nibble… do NOT strike yet.'
      : 'Waiting… watch the bobber. The plunge is the bite.';
    panel(ctx, 416, 728, 448, 46, 0.66);
    text(ctx, label, 640, 757, 17, state.cast.phase === 'bite' ? GOLD : INK, 'center', 900);
  }
}
export function drawMessageAndBanner(ctx, state) {
  if (state.message && state.time < state.messageUntil && state.mode !== 'title') {
    ctx.font = '700 17px system-ui, sans-serif';
    const w = Math.min(920, ctx.measureText(state.message).width + 44);
    panel(ctx, 640 - w / 2, 84, w, 40, 0.72);
    text(ctx, state.message, 640, 110, 17, INK, 'center');
  }
  if (state.banner && state.time < state.banner.until) {
    const t = 1 - (state.banner.until - state.time);
    drawCallout(ctx, 640, 210 - Math.min(1, t * 3) * 8, state.banner.text, state.banner.color, 54);
  }
}
export function drawCaughtCard(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  const species = speciesById(c.speciesId);
  panel(ctx, 440, 196, 400, 238, 0.9);
  text(ctx, 'CAUGHT!', 640, 240, 30, GOLD, 'center', 900);
  drawFish(ctx, species, 640, 306, 1.25, 1, state.time * 6, 1, false);
  text(ctx, c.name, 640, 372, 26, INK, 'center', 900);
  text(ctx, c.kg.toFixed(2) + ' kg · worth ' + c.value + ' coins · catch #' + state.catches.length, 640, 400, 16.5, DIM, 'center');
  text(ctx, species.note, 640, 424, 13.5, DIM, 'center', 600);
}
export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,32,0.34)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 330, 108, 620, 452, 0.86);
  text(ctx, 'DAWNWATER', 640, 196, 72, '#ffffff', 'center', 900);
  text(ctx, "A Day's Fishing Ledger", 640, 232, 25, GOLD, 'center', 800);
  text(ctx, 'One lake, one pier, dawn to dusk. Earn ' + DAY.goalCoins + ' coins', 640, 276, 18, INK, 'center');
  text(ctx, 'before the light goes — then the ledger decides your day.', 640, 300, 18, INK, 'center');
  const lines = [
    'Hold SPACE / mouse — charge the cast, release to throw',
    'Nibbles lie. Strike only on the plunge and the !',
    'Hold to reel, keep tension in the GREEN, ease off surges',
    'A / D — move between Reed Shallows, Pier End, Deep Channel',
    'B — tackle shop    L — day ledger    P — pause    M — mute',
    'Dawn loves trout & ember koi · dusk wakes catfish & glass eels',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 338 + i * 28, 16.5, i < 3 ? INK : DIM, 'center', i < 3 ? 800 : 600));
  button(ctx, state, 500, 496, 280, 54, '▶  Start fishing', 'start');
  void state;
}
export function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,32,0.45)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 300, 96, 680, 580, 0.94);
  text(ctx, 'TACKLE SHOP', 340, 148, 32, GOLD, 'left', 900);
  text(ctx, state.coins + ' coins', 940, 148, 24, GOLD, 'right', 900);
  text(ctx, 'Gear changes the cast: rods reach deeper water, lures bend the odds.', 340, 176, 15, DIM);
  SHOP.forEach((item, i) => {
    const y = 196 + i * 72;
    const owned = state.owned.has(item.id);
    const equipped = (state.rod.id === item.id) || (state.lure && state.lure.id === item.id);
    const afford = state.coins >= item.price;
    ctx.fillStyle = equipped ? 'rgba(226,112,58,0.28)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, 330, y, 620, 60, 11); ctx.fill();
    text(ctx, (i + 1) + '. ' + item.name, 352, y + 27, 19, INK, 'left', 900);
    text(ctx, item.desc, 352, y + 49, 14, DIM);
    if (item.kind === 'bait') text(ctx, 'in bag: ×' + state.bait, 700, y + 27, 14, DIM, 'right');
    const label = equipped ? 'EQUIPPED' : owned ? 'Equip' : item.price + 'c';
    button(ctx, state, 838, y + 11, 92, 38, label, 'buy:' + item.id, equipped);
    if (!owned && !afford) text(ctx, 'need ' + (item.price - state.coins) + 'c more', 930, y + 58, 11.5, '#ff8c69', 'right');
  });
  text(ctx, 'Click a row or press 1–6 · B / Esc to close · the day clock pauses here', 640, 652, 14, DIM, 'center');
}
export function drawLedger(ctx, state) {
  ctx.fillStyle = 'rgba(10,20,32,0.45)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 290, 96, 700, 580, 0.94);
  text(ctx, 'DAY LEDGER', 330, 148, 32, GOLD, 'left', 900);
  text(ctx, formatClock(state.hour) + ' · ' + phaseForHour(state.hour).name, 950, 148, 18, DIM, 'right', 800);
  text(ctx, 'What the day was worth, species by species.', 330, 176, 15, DIM);
  const rows = ledgerTotals(state);
  if (!rows.length) text(ctx, 'Blank page. Cast something.', 640, 300, 20, DIM, 'center');
  rows.forEach((row, i) => {
    const y = 222 + i * 46;
    drawFish(ctx, speciesById(state.catches.find((c) => c.name === row.name).speciesId), 386, y - 6, 0.5, 1, state.time * 3 + i, 1, false);
    text(ctx, row.name, 442, y, 19, INK, 'left', 800);
    text(ctx, '×' + row.count, 700, y, 17, DIM, 'right');
    text(ctx, row.kg.toFixed(2) + ' kg', 820, y, 17, DIM, 'right');
    text(ctx, row.value + 'c', 950, y, 19, GOLD, 'right', 900);
  });
  const ty = 222 + Math.max(1, rows.length) * 46 + 18;
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(330, ty - 24); ctx.lineTo(950, ty - 24); ctx.stroke();
  text(ctx, state.catches.length + ' fish · heaviest ' + state.bestKg.toFixed(2) + ' kg', 330, ty + 8, 17, INK, 'left', 800);
  text(ctx, 'EARNED ' + state.earned + ' / ' + DAY.goalCoins + 'c', 950, ty + 8, 20, state.earned >= DAY.goalCoins ? '#7bd88a' : GOLD, 'right', 900);
  text(ctx, 'L / Esc to close · the day clock pauses here', 640, 652, 14, DIM, 'center');
}
export function drawTally(ctx, state) {
  ctx.fillStyle = 'rgba(8,16,28,0.5)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 320, 104, 640, 560, 0.94);
  text(ctx, state.won ? '🌅 A DAY WELL FISHED' : '🌆 DUSK TAKES THE LAKE', 640, 172, 36, state.won ? '#7bd88a' : GOLD, 'center', 900);
  text(ctx, state.won
    ? 'The ledger clears ' + DAY.goalCoins + ' coins. The pier keeper nods, impressed.'
    : 'Short of the ' + DAY.goalCoins + '-coin goal — but every ledger teaches the lake.', 640, 206, 16.5, INK, 'center');
  const rows = ledgerTotals(state);
  rows.slice(0, 6).forEach((row, i) => {
    const y = 254 + i * 42;
    drawFish(ctx, speciesById(state.catches.find((c) => c.name === row.name).speciesId), 412, y - 6, 0.42, 1, i * 2, 1, false);
    text(ctx, row.name + ' ×' + row.count, 486, y, 18, INK, 'left', 800);
    text(ctx, row.kg.toFixed(2) + ' kg', 760, y, 16, DIM, 'right');
    text(ctx, row.value + 'c', 880, y, 18, GOLD, 'right', 900);
  });
  if (!rows.length) text(ctx, 'Not a single fish. The lake keeps its secrets.', 640, 300, 18, DIM, 'center');
  const sy = 254 + Math.min(6, Math.max(1, rows.length)) * 42 + 26;
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.beginPath(); ctx.moveTo(380, sy - 26); ctx.lineTo(900, sy - 26); ctx.stroke();
  text(ctx, 'TOTAL EARNED', 400, sy + 12, 19, INK, 'left', 900);
  text(ctx, state.earned + ' coins', 880, sy + 12, 26, GOLD, 'right', 900);
  text(ctx, state.catches.length + ' fish · heaviest ' + state.bestKg.toFixed(2) + ' kg · ' + state.coins + ' coins in purse', 640, sy + 46, 15.5, DIM, 'center');
  button(ctx, state, 500, 584, 280, 54, '↻  Fish another day', 'restart');
}
export function drawPause(ctx, state) {
  ctx.fillStyle = 'rgba(8,16,28,0.55)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 470, 270, 340, 220, 0.94);
  text(ctx, 'PAUSED', 640, 348, 40, INK, 'center', 900);
  text(ctx, 'P / Esc to resume · R restart day', 640, 390, 16, DIM, 'center');
  text(ctx, isMuted() ? 'Sound: muted [M]' : 'Sound: on [M]', 640, 422, 15, DIM, 'center');
  void state;
}
