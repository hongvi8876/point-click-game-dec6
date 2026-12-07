// Pip and the Lighthouse Lamp — mouse and keyboard. Clicks are hit-tested
// against the three hotspots, Pip himself, and the two inventory slots; the
// hovered hotspot also drives the cursor label, so the cursor always says
// what will answer back.
import { HOTSPOTS, INVENTORY, ITEM_ORDER, PIP, VIEW } from './config.js';
import { clickHotspot, clickPip, hotspotVerb, selectItem } from './world.js';

/** Convert a pointer event on the canvas to logical stage coordinates. */
export function toStageCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/** The hotspot id under a stage point, or null. */
export function hotspotAt(x, y) {
  for (const id of Object.keys(HOTSPOTS)) {
    if (pointInRect(x, y, HOTSPOTS[id])) return id;
  }
  return null;
}

/** The inventory item id under a stage point, or null. */
export function inventoryAt(x, y) {
  for (let index = 0; index < ITEM_ORDER.length; index += 1) {
    const slotX = INVENTORY.x + 96 + index * (INVENTORY.slot + 14);
    const slot = { x: slotX, y: INVENTORY.y + 8, width: INVENTORY.slot, height: 46 };
    if (pointInRect(x, y, slot)) return ITEM_ORDER[index];
  }
  return null;
}

/** Pip himself, by a generous circle around his body. */
export function pipAt(world, x, y) {
  const dx = x - world.pip.x;
  const dy = y - (PIP.floorY + 14 - PIP.height / 2);
  return dx * dx + dy * dy < 42 * 42;
}

/**
 * Handle a click at stage coordinates. Returns an event mask from world.js
 * (EVENT_UNLOCKED, EVENT_LIT, EVENT_WON) so the caller can play a sound.
 */
export function handleClick(world, x, y) {
  if (world.logbookOpen) {
    world.logbookOpen = false;
    return 0;
  }
  const item = inventoryAt(x, y);
  if (item) {
    selectItem(world, item);
    return 0;
  }
  const spot = hotspotAt(x, y);
  if (spot) return clickHotspot(world, spot);
  if (pipAt(world, x, y)) return clickPip(world);
  return 0;
}

/** The hover label for the cursor: what this spot will do, if anything. */
export function hoverLabel(world, x, y) {
  if (world.logbookOpen) return 'Close the book';
  const item = inventoryAt(x, y);
  if (item) return world.selected === item ? 'Put away' : `Hold the ${item === 'key' ? 'Brass Key' : 'Matches'}`;
  const spot = hotspotAt(x, y);
  if (spot) return hotspotVerb(world, spot);
  if (pipAt(world, x, y)) return 'Talk to Pip';
  return null;
}

/** Keyboard: 1 and 2 hold the inventory objects, R restarts, Esc puts things away. */
export function handleKey(world, key, onRestart) {
  if (key === 'Escape') {
    if (world.logbookOpen) world.logbookOpen = false;
    else world.selected = null;
    return 0;
  }
  if (key === 'r' || key === 'R') {
    onRestart();
    return 0;
  }
  if (key === '1') {
    selectItem(world, 'key');
    return 0;
  }
  if (key === '2') {
    selectItem(world, 'matches');
    return 0;
  }
  return 0;
}
