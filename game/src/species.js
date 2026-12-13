// species.js — the fish of Dawnwater, the three fishing spots, and the tackle shop stock.
// Every species has its own silhouette, pattern, depth, hours, fight and price per kilo.
export const SPECIES = [
  { id: 'minnow', name: 'Reed Minnow', body: '#b8c98a', belly: '#eef3d0', fin: '#7d9b57', pattern: 'stripe', len: 52, girth: 0.34, kg: [0.08, 0.35], price: 55, depth: 'shallow', hours: [6, 19], fight: 0.35, biteWindow: 1.15, note: 'Quick, silver-green, always near the reeds.' },
  { id: 'perch', name: 'Sunperch', body: '#e8a13c', belly: '#ffe3a3', fin: '#c46a1e', pattern: 'bands', len: 78, girth: 0.52, kg: [0.3, 1.1], price: 85, depth: 'shallow', hours: [7, 17], fight: 0.55, biteWindow: 1.0, note: 'Amber bands, bold at midday.' },
  { id: 'trout', name: 'Amber Trout', body: '#c97b4a', belly: '#f6ddba', fin: '#8a4b2a', pattern: 'spots', len: 104, girth: 0.42, kg: [0.6, 2.4], price: 110, depth: 'mid', hours: [6, 10.5], fight: 0.85, biteWindow: 0.9, note: 'Dawn hunter; leaps when hooked.' },
  { id: 'carp', name: 'Mirror Carp', body: '#a88f5f', belly: '#e8d9ae', fin: '#7a6238', pattern: 'scales', len: 126, girth: 0.58, kg: [1.2, 4.6], price: 62, depth: 'mid', hours: [9, 18], fight: 0.95, biteWindow: 1.05, note: 'Heavy, patient, worth the wait.' },
  { id: 'pike', name: 'Reed Pike', body: '#5d7d4a', belly: '#d9e6bd', fin: '#3e5a30', pattern: 'dapple', len: 138, girth: 0.34, kg: [1.0, 3.8], price: 105, depth: 'mid', hours: [6.5, 12], fight: 1.15, biteWindow: 0.8, note: 'Long jaw, longer temper.' },
  { id: 'catfish', name: 'Dusk Catfish', body: '#4c4a63', belly: '#9a97b3', fin: '#33314a', pattern: 'plain', len: 142, girth: 0.5, kg: [1.8, 6.5], price: 78, depth: 'deep', hours: [16.5, 19], fight: 1.25, biteWindow: 0.95, note: 'Whiskers first, questions later.' },
  { id: 'eel', name: 'Glass Eel', body: '#8fd0c8', belly: '#e2f6f1', fin: '#4f9a92', pattern: 'glowline', len: 150, girth: 0.22, kg: [0.4, 1.4], price: 190, depth: 'deep', hours: [17.5, 19], fight: 1.05, biteWindow: 0.75, note: 'A ribbon of dusk light. Slippery!' },
  { id: 'koi', name: 'Ember Koi', body: '#e4572e', belly: '#ffd9a8', fin: '#b23a1d', pattern: 'ember', len: 118, girth: 0.5, kg: [1.4, 3.6], price: 240, depth: 'deep', hours: [6, 8.5], fight: 1.35, biteWindow: 0.85, note: 'The lake keeps one ember lit. Golden hour loves it too.' },
  { id: 'mossback', name: 'Old Mossback', body: '#44543c', belly: '#8a9a72', fin: '#2c3a26', pattern: 'moss', len: 178, girth: 0.62, kg: [5.5, 11], price: 130, depth: 'deep', hours: [6, 19], fight: 1.7, biteWindow: 0.8, note: 'Older than the pier. Bring a strong line.' },
];
export const speciesById = (id) => SPECIES.find((s) => s.id === id);

export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', anglerX: 168, depth: 'shallow', blurb: 'Minnows and sunperch in the warm edge water.' },
  { id: 'pier', name: 'Old Pier End', anglerX: 300, depth: 'mid', blurb: 'Trout, carp and pike cruise the drop-off.' },
  { id: 'channel', name: 'Deep Channel', anglerX: 432, depth: 'deep', blurb: 'Catfish, glass eels — and older things.' },
];

// Shop stock: rods lengthen the cast and strengthen the line, lures bend the odds,
// bait makes bites come sooner. Prices are in the coins a catch is worth.
export const SHOP = [
  { id: 'rod-willow', kind: 'rod', name: 'Willow Rod', price: 140, desc: '+35% cast, stronger line', cast: 1.35, line: 1.35 },
  { id: 'rod-emberglass', kind: 'rod', name: 'Emberglass Rod', price: 340, desc: '+70% cast, far stronger line', cast: 1.7, line: 1.9 },
  { id: 'lure-spoon', kind: 'lure', name: 'Copper Spoon', price: 90, desc: 'Trout & pike strike far more often', loves: ['trout', 'pike'] },
  { id: 'lure-moth', kind: 'lure', name: 'Glow Moth', price: 150, desc: 'Eels & catfish find you at dusk', loves: ['eel', 'catfish'] },
  { id: 'lure-feather', kind: 'lure', name: 'Royal Feather', price: 220, desc: 'Ember koi cannot resist it', loves: ['koi'] },
  { id: 'bait', kind: 'bait', name: 'Honey Bait ×5', price: 40, desc: 'Bites come sooner (uses 1 per cast)', uses: 5 },
];
export const BASE_ROD = { id: 'rod-reed', kind: 'rod', name: 'Reed Rod', cast: 1, line: 1 };
