// input.js — keyboard and mouse: one action button, spots, panels, pause, mute.
import { VIEW, clamp } from './config.js';
import { pressAction, releaseCast } from './fishing.js';
import { say, spotOf } from './world.js';
import { buyOrEquip, shopItemByIndex } from './shop.js';
import { ensureAudio, sfx, toggleMute } from './audio.js';

export function attachInput(canvas, state, hooks) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * VIEW.width,
      y: (event.clientY - rect.top) / rect.height * VIEW.height,
    };
  };
  const hitButton = (x, y) => state.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  function runAction(action) {
    ensureAudio(); sfx.ui();
    if (action === 'start' || action === 'restart') hooks.startDay();
    else if (action === 'shop') state.overlay = state.overlay === 'shop' ? null : 'shop';
    else if (action === 'log') state.overlay = state.overlay === 'log' ? null : 'log';
    else if (action.startsWith('buy:')) buyOrEquip(state, action.slice(4));
  }
  function actionDown() {
    ensureAudio();
    if (state.mode === 'title' || state.mode === 'tally' || state.overlay || state.paused) return;
    if (state.mode === 'caught') { hooks.dismissCatch(); return; }
    state.reelHeld = true;
    pressAction(state);
  }
  function actionUp() {
    state.reelHeld = false;
    if (state.mode === 'charging') releaseCast(state);
  }
  canvas.addEventListener('pointermove', (event) => {
    const p = toGame(event);
    state.aimX = clamp(p.x, 470, 1252);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toGame(event);
    const btn = hitButton(p.x, p.y);
    if (btn) { runAction(btn.action); return; }
    actionDown();
  });
  window.addEventListener('pointerup', actionUp);
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) event.preventDefault();
    if (event.repeat) return;
    ensureAudio();
    if (key === 'm') { say(state, toggleMute() ? 'Sound muted.' : 'Sound on.'); return; }
    if (key === 'p' || (key === 'escape' && !state.overlay)) {
      if (state.mode !== 'title' && state.mode !== 'tally') state.paused = !state.paused;
      return;
    }
    if (key === 'escape') { state.overlay = null; return; }
    if (key === 'r' && state.mode !== 'title') { hooks.startDay(); return; }
    if (state.paused) return;
    if (key === 'b') { state.overlay = state.overlay === 'shop' ? null : 'shop'; sfx.ui(); return; }
    if (key === 'l' || key === 'tab') { event.preventDefault(); state.overlay = state.overlay === 'log' ? null : 'log'; sfx.ui(); return; }
    if (state.overlay === 'shop' && /^[1-6]$/.test(key)) {
      const item = shopItemByIndex(Number(key) - 1);
      if (item) buyOrEquip(state, item.id);
      return;
    }
    if (state.overlay) return;
    if (key === 'enter' && (state.mode === 'title' || state.mode === 'tally')) { hooks.startDay(); return; }
    if ((key === 'a' || key === 'arrowleft' || key === 'd' || key === 'arrowright') && state.mode === 'idle') {
      const dir = (key === 'a' || key === 'arrowleft') ? -1 : 1;
      state.spotIndex = clamp(state.spotIndex + dir, 0, 2);
      sfx.ui();
      say(state, spotOf(state).name + ' — ' + spotOf(state).blurb);
      return;
    }
    if (key === ' ' || key === 'enter') actionDown();
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === ' ' || event.key === 'Enter') actionUp();
  });
  return { runAction, actionDown, actionUp };
}
