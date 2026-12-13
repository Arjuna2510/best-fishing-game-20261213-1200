// world.js — the day's state: clock, coins, ledger, ambient fish, ripples and particles.
import { DAY, VIEW, clamp } from './config.js';
import { BASE_ROD, SPOTS, speciesById } from './species.js';

export function createDay(rng) {
  const state = {
    rng, mode: 'title', overlay: null, paused: false, time: 0,
    hour: DAY.startHour, coins: 60, earned: 0, catches: [], bestKg: 0,
    spotIndex: 1, rod: BASE_ROD, lure: null, owned: new Set(), bait: 3,
    aimX: 860, power: 0, powerDir: 1, message: '', messageUntil: 0,
    cast: null, fight: null, lastCatch: null, banner: null,
    shadows: [], ripples: [], particles: [], birds: [], buttons: [],
    reelHeld: false, chargeHeld: false, dayOver: false, won: false, testLog: [],
  };
  for (let i = 0; i < 11; i++) state.shadows.push(spawnShadow(state, true));
  for (let i = 0; i < 5; i++) state.birds.push({ x: rng.range(0, VIEW.width), y: rng.range(60, 200), v: rng.range(14, 30), flap: rng.range(0, 6) });
  return state;
}
export function spotOf(state) { return SPOTS[state.spotIndex]; }
export function say(state, text, seconds = 2.6) {
  state.message = text; state.messageUntil = state.time + seconds;
}
export function spawnShadow(state, anywhere = false) {
  const rng = state.rng;
  const depthPick = rng.next();
  const depth = depthPick < 0.34 ? 'shallow' : depthPick < 0.72 ? 'mid' : 'deep';
  const pool = { shallow: ['minnow', 'perch'], mid: ['trout', 'carp', 'pike'], deep: ['catfish', 'eel', 'koi', 'mossback'] }[depth];
  return {
    speciesId: rng.pick(pool), depth,
    x: anywhere ? rng.range(420, 1240) : (rng.chance(0.5) ? 400 : 1260),
    y: depth === 'shallow' ? rng.range(500, 580) : depth === 'mid' ? rng.range(570, 660) : rng.range(650, 750),
    dir: rng.chance(0.5) ? 1 : -1, speed: rng.range(16, 42), phase: rng.range(0, 6.28), interested: false,
  };
}
export function updateAmbient(state, dt) {
  for (const s of state.shadows) {
    if (s.interested && state.cast) continue; // the fishing logic steers this one
    s.x += s.dir * s.speed * dt;
    s.phase += dt * 3;
    if (s.x < 390) s.dir = 1;
    if (s.x > 1255) s.dir = -1;
  }
  for (const b of state.birds) {
    b.x += b.v * dt; b.flap += dt * 7;
    if (b.x > VIEW.width + 40) { b.x = -40; b.y = state.rng.range(50, 210); }
  }
  state.ripples = state.ripples.filter((r) => (r.age += dt) < r.life);
  state.particles = state.particles.filter((p) => {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.gravity || 0) * dt;
    return p.age < p.life;
  });
}
export function addRipple(state, x, y, big = false) {
  state.ripples.push({ x, y, age: 0, life: big ? 1.6 : 1.1, maxR: big ? 74 : 42 });
}
export function splashParticles(state, x, y, count, color = '#dff4ff') {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y, vx: state.rng.range(-90, 90), vy: state.rng.range(-190, -40),
      gravity: 520, age: 0, life: state.rng.range(0.35, 0.8), size: state.rng.range(1.6, 3.6), color,
    });
  }
}
export function recordCatch(state, species, kg) {
  const value = Math.max(3, Math.round(kg * species.price));
  const entry = { speciesId: species.id, name: species.name, kg, value, hour: state.hour };
  state.catches.push(entry);
  state.coins += value; state.earned += value;
  state.bestKg = Math.max(state.bestKg, kg);
  state.lastCatch = entry;
  return entry;
}
export function ledgerTotals(state) {
  const bySpecies = new Map();
  for (const c of state.catches) {
    const row = bySpecies.get(c.speciesId) || { name: c.name, count: 0, kg: 0, value: 0 };
    row.count++; row.kg += c.kg; row.value += c.value;
    bySpecies.set(c.speciesId, row);
  }
  return [...bySpecies.values()].sort((a, b) => b.value - a.value);
}
export function advanceClock(state, dt) {
  const hoursPerSecond = (DAY.endHour - DAY.startHour) / DAY.seconds;
  state.hour = clamp(state.hour + dt * hoursPerSecond, DAY.startHour, DAY.endHour);
  return state.hour >= DAY.endHour;
}
export function depthAtX(x) {
  if (x < 700) return 'shallow';
  if (x < 980) return 'mid';
  return 'deep';
}
export { speciesById };
