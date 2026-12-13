// audio.js — every sound is synthesized with WebAudio: casts, splashes, bites and jingles.
let ctx = null, master = null, muted = false;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
}
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export const isMuted = () => muted;
function tone(freq, dur, type = 'sine', vol = 0.25, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, vol, filterFreq, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}
export const sfx = {
  cast() { noiseBurst(0.35, 0.18, 2400); tone(700, 0.3, 'sine', 0.05, 1500); },
  splash(big = false) { noiseBurst(big ? 0.55 : 0.3, big ? 0.4 : 0.22, 1100); tone(320, 0.25, 'sine', 0.1, 90); },
  nibble() { tone(880, 0.08, 'sine', 0.12); tone(880, 0.08, 'sine', 0.1, null, 0.13); },
  bite() { tone(1240, 0.16, 'square', 0.14); tone(1560, 0.22, 'square', 0.14, null, 0.12); noiseBurst(0.3, 0.3, 1400); },
  hook() { tone(520, 0.18, 'triangle', 0.25, 980); },
  reelTick() { tone(1900, 0.03, 'square', 0.05); },
  strain() { tone(140, 0.3, 'sawtooth', 0.1, 210); },
  snap() { noiseBurst(0.15, 0.4, 4000); tone(900, 0.4, 'sawtooth', 0.16, 120); },
  escape() { tone(660, 0.35, 'sine', 0.16, 330); },
  coin() { tone(1320, 0.1, 'square', 0.1); tone(1760, 0.18, 'square', 0.1, null, 0.08); },
  caught(rare = false) {
    const notes = rare ? [659, 880, 1108, 1318, 1760] : [523, 659, 784, 1046];
    notes.forEach((f, i) => tone(f, 0.28, 'triangle', 0.22, null, i * 0.11));
    noiseBurst(0.5, 0.25, 900);
  },
  ui() { tone(740, 0.06, 'sine', 0.1); },
  buy() { tone(988, 0.1, 'square', 0.12); tone(1318, 0.2, 'square', 0.12, null, 0.09); },
  denied() { tone(220, 0.2, 'square', 0.12, 180); },
  dawn() { [392, 523, 659].forEach((f, i) => tone(f, 0.6, 'sine', 0.14, null, i * 0.18)); },
};
