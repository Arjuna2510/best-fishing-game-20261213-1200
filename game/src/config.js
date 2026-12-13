// config.js — fixed dimensions, the day clock, and the goal for one day on Dawnwater.
export const VIEW = { width: 1280, height: 800, surfaceY: 438, pierY: 486 };
export const DAY = { startHour: 6, endHour: 19, seconds: 270, goalCoins: 520 };
export const PHASES = [
  { name: 'First Light', until: 7.5, sky: ['#2e4468', '#e8906f', '#ffd9a0'], water: ['#3d6a86', '#16324a'], sun: '#ffb37a', glow: 0.55 },
  { name: 'Morning', until: 11, sky: ['#5fa8d3', '#a8d4ea', '#fdf3d8'], water: ['#4d93b5', '#1d4a63'], sun: '#fff3c4', glow: 0.35 },
  { name: 'Midday', until: 14.5, sky: ['#3f8fd2', '#9fd3ef', '#eaf7ff'], water: ['#3f8fb8', '#17455f'], sun: '#ffffff', glow: 0.22 },
  { name: 'Afternoon', until: 17, sky: ['#5b93c4', '#c9d9c8', '#ffe9bd'], water: ['#47839f', '#1b4258'], sun: '#ffe9a8', glow: 0.38 },
  { name: 'Golden Hour', until: 18.4, sky: ['#4a4a7d', '#e2703a', '#ffc46b'], water: ['#5b6f92', '#1c2f4d'], sun: '#ff9e4f', glow: 0.8 },
  { name: 'Dusk', until: 19.01, sky: ['#232946', '#7d4a6e', '#e88ca0'], water: ['#33455f', '#101d30'], sun: '#ff8c69', glow: 0.65 },
];
export function phaseForHour(hour) {
  return PHASES.find((p) => hour < p.until) || PHASES[PHASES.length - 1];
}
export function formatClock(hour) {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export function mixColor(hexA, hexB, t) {
  const pa = [1, 3, 5].map((i) => parseInt(hexA.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(hexB.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',') + ')';
}
export function phaseBlend(hour) {
  let prev = PHASES[0], prevUntil = DAY.startHour;
  for (const p of PHASES) {
    if (hour < p.until) {
      const span = Math.max(0.001, p.until - prevUntil);
      const t = clamp((hour - prevUntil) / span, 0, 1);
      const eased = t * t * (3 - 2 * t);
      return {
        name: p.name, glow: lerp(prev.glow, p.glow, eased), sun: p.sun,
        sky: p.sky.map((c, i) => mixColor(prev.sky[i], c, eased)),
        water: p.water.map((c, i) => mixColor(prev.water[i], c, eased)),
      };
    }
    prev = p; prevUntil = p.until;
  }
  const last = PHASES[PHASES.length - 1];
  return { name: last.name, glow: last.glow, sun: last.sun, sky: last.sky, water: last.water };
}
