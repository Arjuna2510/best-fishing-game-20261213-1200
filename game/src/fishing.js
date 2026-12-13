// fishing.js — the cast, the wait, reading nibble from bite, and the tension fight.
import { VIEW, clamp, lerp } from './config.js';
import { SPECIES, speciesById } from './species.js';
import { addRipple, depthAtX, recordCatch, say, splashParticles, spotOf } from './world.js';
import { sfx } from './audio.js';

export function rodTip(state) {
  const bend = state.fight ? clamp(state.fight.tension / 100, 0, 1) * 46 : state.mode === 'charging' ? state.power * 22 : 6;
  return { x: spotOf(state).anglerX + 118 - bend * 0.4, y: 318 + bend };
}
export function maxCastX(state) {
  return clamp(spotOf(state).anglerX + 430 * state.rod.cast, 520, 1245);
}
export function beginCharge(state) {
  if (state.mode !== 'idle') return;
  state.mode = 'charging'; state.power = 0; state.powerDir = 1;
}
export function releaseCast(state) {
  if (state.mode !== 'charging') return;
  const from = rodTip(state);
  const reach = 190 + state.power * (maxCastX(state) - spotOf(state).anglerX - 190);
  const targetX = clamp(spotOf(state).anglerX + reach + state.rng.range(-14, 14), 470, 1252);
  state.cast = {
    phase: 'flying', t: 0, dur: 0.55 + state.power * 0.55,
    fromX: from.x, fromY: from.y, toX: targetX, toY: VIEW.surfaceY + 6,
    x: from.x, y: from.y, bobDip: 0, wait: 0, nibbles: 0, nextNibble: 0, biteAt: 0, fish: null, species: null,
  };
  state.usedBait = state.bait > 0;
  if (state.usedBait) state.bait--;
  state.mode = 'casting';
  sfx.cast();
}
function pickSpeciesForCast(state, landingX) {
  const depth = depthAtX(landingX);
  const spotDepth = spotOf(state).depth;
  return state.rng.weighted(SPECIES, (s) => {
    let w = 10;
    if (s.depth === depth) w *= 3.2; else if (s.depth === spotDepth) w *= 1.4; else w *= 0.22;
    const [lo, hi] = s.hours;
    const goldenKoi = s.id === 'koi' && state.hour > 17 && state.hour < 18.6;
    if (state.hour < lo || state.hour > hi) w *= goldenKoi ? 2.6 : 0.04;
    else if (state.hour < lo + 1 || state.hour > hi - 1) w *= 1.7; // dawn/dusk edges bite best
    if (state.lure && state.lure.loves.includes(s.id)) w *= 4.5;
    if (s.id === 'mossback') w *= 0.16;
    if (s.id === 'koi') w *= 0.4;
    return w;
  });
}
function landBobber(state) {
  const c = state.cast;
  c.phase = 'waiting'; c.x = c.toX; c.y = c.toY;
  c.species = pickSpeciesForCast(state, c.toX);
  const baitBonus = state.bait >= 0 && state.usedBait ? 0.55 : 1;
  c.biteAt = state.rng.range(2.6, 6.5) * baitBonus * (c.species.id === 'mossback' ? 1.5 : 1);
  c.nextNibble = state.rng.range(0.9, 1.8);
  // A shadow of the chosen species slides in under the bobber so the wait can be read.
  let fish = state.shadows.find((s) => s.speciesId === c.species.id) || state.shadows[0];
  fish.speciesId = c.species.id; fish.interested = true;
  c.fish = fish;
  addRipple(state, c.x, c.y, true);
  splashParticles(state, c.x, c.y, 16);
  sfx.splash();
  say(state, 'Bobber down in the ' + depthAtX(c.x) + ' water. Watch it — nibbles lie, the plunge does not.', 3.2);
}
export function updateCast(state, dt) {
  const c = state.cast;
  if (!c) return;
  if (c.phase === 'flying') {
    c.t += dt / c.dur;
    const t = clamp(c.t, 0, 1);
    c.x = lerp(c.fromX, c.toX, t);
    c.y = lerp(c.fromY, c.toY, t) - Math.sin(t * Math.PI) * 150;
    if (c.t >= 1) landBobber(state);
    return;
  }
  // waiting / nibbling / biting: steer the interested fish toward the bobber
  const fish = c.fish;
  if (fish) {
    const tx = c.x + Math.sin(state.time * 0.7) * 46;
    const ty = VIEW.surfaceY + 66 + Math.sin(state.time * 1.3) * 12;
    fish.dir = tx >= fish.x ? 1 : -1;
    fish.x += clamp(tx - fish.x, -70 * dt, 70 * dt);
    fish.y += clamp(ty - fish.y, -50 * dt, 50 * dt);
    fish.phase += dt * 5;
  }
  c.wait += dt;
  c.bobDip = Math.max(0, c.bobDip - dt * 26);
  if (c.phase === 'waiting') {
    if (c.wait >= c.nextNibble && c.wait < c.biteAt - 0.7) {
      c.phase = 'nibble'; c.nibbleT = 0; c.nibbles++;
      c.bobDip = 7; addRipple(state, c.x, c.y); sfx.nibble();
    } else if (c.wait >= c.biteAt) startBite(state);
  } else if (c.phase === 'nibble') {
    c.nibbleT += dt;
    if (c.nibbleT > 0.55) {
      c.phase = 'waiting';
      c.nextNibble = c.wait + state.rng.range(0.8, 1.7);
      if (c.wait >= c.biteAt) startBite(state);
    }
  } else if (c.phase === 'bite') {
    c.biteT += dt;
    c.bobDip = 20;
    if (c.biteT > c.species.biteWindow) {
      endCast(state, 'Too slow — the ' + c.species.name + ' spat the hook and is gone.');
      sfx.escape();
    }
  }
}
function startBite(state) {
  const c = state.cast;
  c.phase = 'bite'; c.biteT = 0; c.bobDip = 20;
  addRipple(state, c.x, c.y, true);
  splashParticles(state, c.x, c.y, 26);
  sfx.bite();
  state.banner = { text: 'BITE!', until: state.time + 0.9, color: '#ffd166' };
}
export function endCast(state, text) {
  if (state.cast && state.cast.fish) state.cast.fish.interested = false;
  state.cast = null; state.fight = null; state.mode = 'idle';
  if (text) say(state, text, 3.4);
}
// The one button does everything, and timing is the skill:
// press during a nibble and you scare the fish; press on the plunge and you hook it.
export function pressAction(state) {
  if (state.mode === 'idle') { beginCharge(state); return; }
  if (!state.cast) return;
  const c = state.cast;
  if (c.phase === 'nibble' || c.phase === 'waiting') {
    endCast(state, c.phase === 'nibble'
      ? 'You struck at a nibble — the fish bolted. Wait for the plunge and the !'
      : 'You yanked an empty line. Patience: nibbles first, then the bite.');
    sfx.escape();
  } else if (c.phase === 'bite') hookFish(state);
}
export function hookFish(state) {
  const c = state.cast;
  const species = c.species;
  const kg = Math.round(state.rng.range(species.kg[0], species.kg[1]) * 100) / 100;
  state.fight = {
    species, kg, distance: clamp((c.x - spotOf(state).anglerX) / 620, 0.35, 1),
    tension: 42, surgeIn: state.rng.range(1.6, 2.8), surgeT: 0, warnT: 0,
    fishX: c.x, fishY: VIEW.surfaceY + 58, leapT: 0, reelClickT: 0, stamina: 1,
  };
  if (c.fish) c.fish.interested = false;
  state.cast = null;
  state.mode = 'reeling';
  sfx.hook(); sfx.splash(true);
  splashParticles(state, state.fight.fishX, VIEW.surfaceY, 34);
  state.banner = { text: species.name + ' on!', until: state.time + 1.4, color: '#ffffff' };
  say(state, 'Hold to reel, ease off in the red — and never reel through a surge.', 3.4);
}
export function updateFight(state, dt) {
  const f = state.fight;
  if (!f) return;
  const strength = f.species.fight * (0.7 + f.kg / Math.max(1, f.species.kg[1]));
  // Surge cycle: a readable warning shake, then the fish runs.
  if (f.surgeT > 0) f.surgeT -= dt;
  else if (f.warnT > 0) {
    f.warnT -= dt;
    if (f.warnT <= 0) { f.surgeT = state.rng.range(0.8, 1.3); sfx.strain(); }
  } else {
    f.surgeIn -= dt;
    if (f.surgeIn <= 0) { f.warnT = 0.65; f.surgeIn = state.rng.range(2.2, 3.8) / Math.max(0.5, strength); }
  }
  const surging = f.surgeT > 0;
  if (state.reelHeld) {
    const inGreen = f.tension > 32 && f.tension < 78;
    f.distance -= dt * (inGreen ? 0.115 : 0.07) / (0.65 + strength * 0.45);
    f.tension += dt * (surging ? 62 : 30) * strength / state.rod.line;
    f.reelClickT -= dt;
    if (f.reelClickT <= 0) { sfx.reelTick(); f.reelClickT = 0.09; }
  } else {
    f.tension -= dt * 46;
    f.distance += dt * (surging ? 0.055 : 0.012) * strength;
  }
  if (surging && !state.reelHeld) f.tension += dt * 10 * strength / state.rod.line;
  f.tension = clamp(f.tension, 0, 112);
  f.distance = clamp(f.distance, 0, 1.15);
  f.stamina = clamp(f.stamina - dt * 0.02, 0.45, 1);
  const anglerX = spotOf(state).anglerX;
  f.fishX = anglerX + 150 + f.distance * 640;
  f.leapT += dt;
  const leap = Math.max(0, Math.sin(f.leapT * 2.1)) ** 3;
  f.fishY = VIEW.surfaceY + 54 - leap * (surging ? 118 : 74);
  if (leap > 0.92 && state.rng.chance(dt * 6)) splashParticles(state, f.fishX, VIEW.surfaceY, 12);
  if (f.tension >= 100) {
    const name = f.species.name;
    endCast(state, 'SNAP! The line parted — the ' + name + ' keeps your lure. A stronger rod holds more red.');
    sfx.snap();
    state.banner = { text: 'LINE SNAPPED', until: state.time + 1.4, color: '#ff8c69' };
    return;
  }
  if (f.distance >= 1.12) {
    endCast(state, 'It ran to the deep and shook free. Reel in the green to gain line.');
    sfx.escape();
    return;
  }
  if (f.distance <= 0.02) landCatch(state);
}
function landCatch(state) {
  const f = state.fight;
  const entry = recordCatch(state, f.species, f.kg);
  const rare = f.species.price >= 150 || f.kg > 5;
  state.fight = null;
  state.mode = 'caught';
  state.caughtAt = state.time;
  splashParticles(state, spotOf(state).anglerX + 170, VIEW.surfaceY, 44, '#ffe9a8');
  addRipple(state, spotOf(state).anglerX + 170, VIEW.surfaceY + 6, true);
  sfx.caught(rare); sfx.coin();
  state.banner = { text: '+' + entry.value + ' coins', until: state.time + 1.8, color: '#ffd166' };
}
export function updateCharging(state, dt) {
  if (state.mode !== 'charging') return;
  state.power += state.powerDir * dt * 0.85;
  if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
  if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
}
export { speciesById };
