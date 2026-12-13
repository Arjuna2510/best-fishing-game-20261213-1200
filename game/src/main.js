// main.js — Dawnwater's loop: clock, updates, drawing order, day start and day end.
import { DAY, VIEW } from './config.js';
import { makeRandom, seedFromQuery } from './random.js';
import { advanceClock, createDay, say, updateAmbient } from './world.js';
import { updateCast, updateCharging, updateFight } from './fishing.js';
import { drawFightFish, drawLineAndBobber, drawParticles, drawPierAndAngler, drawShadows, drawSkyAndWater } from './render.js';
import { drawCaughtCard, drawLedger, drawLedgerStrip, drawMessageAndBanner, drawMeters, drawPause, drawShop, drawTally, drawTitle, drawTopBar } from './hud.js';
import { attachInput } from './input.js';
import { applyShot, runSelfTest } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const state = createDay(makeRandom(seedFromQuery(params)));
state.frozen = false;

function resize() {
  const scale = Math.min(innerWidth / VIEW.width, innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale * devicePixelRatio);
  canvas.height = Math.round(VIEW.height * scale * devicePixelRatio);
  canvas.style.width = Math.round(VIEW.width * scale) + 'px';
  canvas.style.height = Math.round(VIEW.height * scale) + 'px';
  canvas.style.margin = Math.round((innerHeight - VIEW.height * scale) / 2) + 'px auto';
}
addEventListener('resize', resize);
resize();

function startDay() {
  const fresh = createDay(makeRandom(seedFromQuery(params) + Math.floor(performance.now()) % 100000));
  Object.assign(state, fresh);
  state.frozen = false;
  state.mode = 'idle';
  say(state, 'Dawn on Dawnwater. Hold SPACE to charge your first cast — trout bite early!', 4.5);
  sfx.dawn();
  document.getElementById('status').textContent = 'A new fishing day begins at dawn.';
}
function dismissCatch() {
  state.mode = 'idle';
  say(state, 'Into the ledger it goes. Cast again, or press B for tackle.', 2.8);
}
attachInput(canvas, state, { startDay, dismissCatch });

const shot = params.get('shot');
if (shot) applyShot(state, shot);
if (params.get('test') === '1') {
  const results = runSelfTest(state, startDay);
  document.getElementById('status').textContent = 'SELFTEST ' + results.join(' | ');
  document.title = 'SELFTEST ' + (results.every((r) => r.startsWith('PASS')) ? 'ALL PASS' : 'FAILURES');
  state.mode = 'idle';
}

function endDay() {
  state.dayOver = true;
  state.won = state.earned >= DAY.goalCoins;
  state.mode = 'tally';
  state.cast = null; state.fight = null; state.overlay = null;
  document.getElementById('status').textContent =
    'Day over. Earned ' + state.earned + ' coins from ' + state.catches.length + ' fish.';
}
function update(dt) {
  if (state.frozen || state.paused) return;
  state.time += dt;
  updateAmbient(state, dt);
  if (state.mode === 'title' || state.mode === 'tally') return;
  if (!state.overlay && advanceClock(state, dt)) { endDay(); return; }
  updateCharging(state, dt);
  updateCast(state, dt);
  updateFight(state, dt);
  if (state.mode === 'caught' && state.time - state.caughtAt > 3.2) dismissCatch();
}
function draw() {
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
  state.buttons = [];
  drawSkyAndWater(ctx, state);
  drawShadows(ctx, state);
  drawPierAndAngler(ctx, state);
  drawFightFish(ctx, state);
  drawLineAndBobber(ctx, state);
  drawParticles(ctx, state);
  if (state.mode !== 'title') {
    drawTopBar(ctx, state);
    if (!state.overlay && state.mode !== 'tally') drawLedgerStrip(ctx, state);
    drawMeters(ctx, state);
    drawMessageAndBanner(ctx, state);
  }
  if (state.mode === 'caught') drawCaughtCard(ctx, state);
  if (state.overlay === 'shop') drawShop(ctx, state);
  if (state.overlay === 'log') drawLedger(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'tally') drawTally(ctx, state);
  if (state.paused) drawPause(ctx, state);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__dawnwater = state;
