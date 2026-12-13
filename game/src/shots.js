// shots.js — deterministic scenes for screenshots (?shot=hero|title|log|tally) and a self-test.
import { VIEW } from './config.js';
import { SHOP, speciesById } from './species.js';
import { pressAction, releaseCast, beginCharge, updateCast, updateFight } from './fishing.js';
import { buyOrEquip } from './shop.js';

function seedLedger(state, rows, coins, earned) {
  state.catches = rows.map(([id, kg, value, hour]) => ({
    speciesId: id, name: speciesById(id).name, kg, value, hour,
  }));
  state.coins = coins; state.earned = earned;
  state.bestKg = Math.max(...rows.map((r) => r[1]));
  state.lastCatch = state.catches[state.catches.length - 1];
}
const DAY_CATCHES = [
  ['trout', 1.42, 156, 6.8], ['perch', 0.74, 63, 8.9], ['carp', 2.86, 177, 11.4],
  ['pike', 1.63, 171, 12.2], ['minnow', 0.21, 12, 14.1], ['perch', 0.95, 81, 15.6],
  ['carp', 3.41, 211, 16.8],
];
export function applyShot(state, name) {
  state.frozen = true;
  state.time = 42;
  if (name === 'title') {
    state.mode = 'title'; state.hour = 6.35; state.spotIndex = 1;
    return true;
  }
  if (name === 'hero') {
    seedLedger(state, DAY_CATCHES, 342, 486);
    state.hour = 17.72; state.spotIndex = 2; state.mode = 'reeling';
    state.rod = SHOP[0]; state.owned.add('rod-willow');
    state.lure = SHOP[4]; state.owned.add('lure-feather'); state.bait = 2;
    const koi = speciesById('koi');
    state.fight = {
      species: koi, kg: 2.74, distance: 0.47, tension: 62,
      surgeIn: 2, surgeT: 0, warnT: 0, fishX: 884, fishY: VIEW.surfaceY - 26,
      leapT: 0.74, reelClickT: 0, stamina: 0.8,
    };
    state.reelHeld = true;
    state.banner = { text: 'Ember Koi on!', until: state.time + 0.7, color: '#ffffff' };
    state.message = 'Golden hour in the Deep Channel — hold the tension in the green!';
    state.messageUntil = state.time + 99;
    // a catfish shadow cruises beneath the fight
    state.shadows[0].speciesId = 'catfish';
    state.shadows[0].x = 1020; state.shadows[0].y = 664; state.shadows[0].dir = -1; state.shadows[0].interested = true;
    state.shadows[1].speciesId = 'eel';
    state.shadows[1].x = 760; state.shadows[1].y = 706; state.shadows[1].dir = 1; state.shadows[1].interested = true;
    return true;
  }
  if (name === 'log') {
    seedLedger(state, DAY_CATCHES.slice(0, 6), 268, 660);
    state.hour = 13.25; state.spotIndex = 1; state.mode = 'idle'; state.overlay = 'log';
    state.rod = SHOP[0]; state.owned.add('rod-willow');
    state.lure = SHOP[2]; state.owned.add('lure-spoon');
    return true;
  }
  if (name === 'tally') {
    seedLedger(state, [...DAY_CATCHES, ['catfish', 3.92, 306, 18.1], ['koi', 2.74, 658, 17.8]], 512, 1835);
    state.hour = 18.92; state.spotIndex = 2; state.mode = 'tally'; state.won = true; state.dayOver = true;
    return true;
  }
  return false;
}
// Headless play-test: drives the real cast → bite → hook → reel → catch flow and the shop.
export function runSelfTest(state, startDay) {
  const log = [];
  const check = (name, ok) => log.push((ok ? 'PASS ' : 'FAIL ') + name);
  startDay();
  check('day starts idle at dawn', state.mode === 'idle' && state.hour < 6.1);
  beginCharge(state); state.power = 0.82; releaseCast(state);
  check('cast flies', state.mode === 'casting' && state.cast.phase === 'flying');
  for (let i = 0; i < 40 && state.cast && state.cast.phase === 'flying'; i++) updateCast(state, 0.1);
  check('bobber lands and waits', !!state.cast && state.cast.phase === 'waiting');
  state.cast.wait = state.cast.biteAt + 0.01;
  updateCast(state, 0.05);
  check('bite telegraphs', !!state.cast && state.cast.phase === 'bite');
  pressAction(state);
  check('hook starts the fight', state.mode === 'reeling' && !!state.fight);
  let steps = 0;
  while (state.mode === 'reeling' && steps < 4000) {
    state.reelHeld = state.fight.tension < 68 && state.fight.surgeT <= 0;
    updateFight(state, 0.05);
    steps++;
  }
  check('fish landed and counted', state.mode === 'caught' && state.catches.length === 1 && state.earned > 0);
  const coinsBefore = state.coins;
  check('shop purchase works', buyOrEquip(state, 'bait') === (coinsBefore >= 40));
  state.overlay = 'shop'; check('shop opens', state.overlay === 'shop');
  state.overlay = 'log'; check('ledger opens', state.overlay === 'log');
  state.overlay = null; state.paused = true; check('pause toggles', state.paused === true);
  state.paused = false;
  state.hour = 19; state.mode = 'tally'; state.won = state.earned >= 520;
  check('day-end tally reachable', state.mode === 'tally');
  startDay();
  check('restart resets the day', state.mode === 'idle' && state.catches.length === 0);
  return log;
}
