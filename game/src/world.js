// What a click does. Kept apart from input so the screenshot stager can call the same
// handlers and stage a real played state instead of faking one.
import { HOTSPOTS, ITEMS, LINES } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, allDone } from './state.js';

/** Is point (x, y) inside hotspot h's ellipse? */
export function hitHotspot(h, x, y) {
  const dx = (x - h.cx) / h.rx;
  const dy = (y - h.cy) / h.ry;
  return dx * dx + dy * dy <= 1;
}

/** The hotspot at (x, y), or null. Checked smallest first so the cat wins over the chef. */
export function hotspotAt(x, y) {
  const order = ['pot', 'radio', 'cat', 'chef'];
  for (const id of order) {
    if (hitHotspot(HOTSPOTS[id], x, y)) return id;
  }
  return null;
}

/** Inventory slot rectangles, in field space (laid out by the renderer). */
export function inventorySlots() {
  return ITEMS.map((item, i) => ({ id: item.id, x: 1008 + i * 128, y: 400, w: 112, h: 68 }));
}

export function itemAt(x, y) {
  for (const slot of inventorySlots()) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot.id;
  }
  return null;
}

/**
 * Handle one click at field coordinates. Returns a sound name for the sound module
 * ('click' | 'radio' | 'serve' | null), or 'start' / 'restart' for screen changes.
 */
export function handleClick(state, x, y) {
  if (state.screen === SCREEN_TITLE) {
    state.screen = SCREEN_PLAY;
    state.line = LINES.start;
    return 'start';
  }
  if (state.screen === SCREEN_END) {
    resetPlay(state);
    return 'restart';
  }

  const item = itemAt(x, y);
  if (item) {
    state.selected = state.selected === item ? null : item;
    if (item === 'ticket') state.line = LINES.ticket;
    else if (state.selected) state.line = { who: '你', text: '拿起了筷子。' };
    return 'click';
  }

  const id = hotspotAt(x, y);
  if (!id) return null;

  if (id === 'pot') {
    if (state.pot) {
      state.line = LINES.pot;
      return 'click';
    }
    if (state.selected !== 'chopsticks') {
      state.line = LINES.potNeed;
      return 'click';
    }
    state.pot = true;
    state.line = LINES.pot;
    return 'click';
  }
  if (id === 'radio') {
    if (!state.radio) {
      state.radio = true;
      state.line = LINES.radio;
      return 'radio';
    }
    state.line = LINES.radio;
    return 'click';
  }
  if (id === 'cat') {
    if (!state.cat) {
      state.cat = true;
      state.line = LINES.cat;
      return 'click';
    }
    state.line = LINES.cat;
    return 'click';
  }
  // chef
  if (allDone(state)) {
    state.served = true;
    state.screen = SCREEN_END;
    state.line = LINES.serve;
    return 'serve';
  }
  state.line = LINES.chefWait;
  return 'click';
}

function resetPlay(state) {
  state.screen = SCREEN_TITLE;
  state.pot = false;
  state.radio = false;
  state.cat = false;
  state.served = false;
  state.selected = null;
  state.line = null;
  state.hover = null;
  state.ticks = 0;
}
