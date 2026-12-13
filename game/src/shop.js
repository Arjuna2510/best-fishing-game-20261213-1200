// shop.js — buying and equipping tackle; gear really changes reach, line and odds.
import { SHOP } from './species.js';
import { say } from './world.js';
import { sfx } from './audio.js';

export function buyOrEquip(state, itemId) {
  const item = SHOP.find((i) => i.id === itemId);
  if (!item) return false;
  if (item.kind === 'bait') {
    if (state.coins < item.price) { sfx.denied(); say(state, 'Not enough coins for ' + item.name + '.'); return false; }
    state.coins -= item.price; state.bait += item.uses;
    sfx.buy(); say(state, item.name + ' in the bag — bites will come sooner.');
    return true;
  }
  if (!state.owned.has(item.id)) {
    if (state.coins < item.price) { sfx.denied(); say(state, 'Not enough coins for the ' + item.name + ' yet.'); return false; }
    state.coins -= item.price; state.owned.add(item.id);
    sfx.buy();
  } else sfx.ui();
  if (item.kind === 'rod') { state.rod = item; say(state, item.name + ' in hand — ' + item.desc + '.'); }
  if (item.kind === 'lure') { state.lure = item; say(state, item.name + ' tied on — ' + item.desc + '.'); }
  return true;
}
export function shopItemByIndex(index) {
  return SHOP[index] || null;
}
