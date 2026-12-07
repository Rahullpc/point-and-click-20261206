// The Last Order at Warung Senja — mouse and keyboard: click a hotspot and
// Raka walks there and uses it at once; arrows or A/D walk; Space or Enter
// uses the nearest hotspot; H shows every label; Esc pauses; M mutes.
import { hotspotAt, nearestHotspot, cursorFor } from './hotspots.js';
import { slotRects } from './inventory.js';

export const ACTION_NONE = 0;
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_LABELS = 8;

export function createInput(canvas, hooks) {
  const input = {
    mouseX: 0,
    mouseY: 0,
    keys: new Set(),
    actions: ACTION_NONE,
    /** The hotspot the mouse is over right now, or null. */
    hovered: null,
  };

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPos(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.hovered = hotspotAt(p.x, p.y);
    canvas.style.cursor = cursorFor(input.hovered);
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPos(event);
    hooks.onClick(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') {
      input.actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'Escape') {
      input.actions |= ACTION_PAUSE;
    } else if (event.code === 'KeyM') {
      input.actions |= ACTION_MUTE;
    } else if (event.code === 'KeyH') {
      input.actions |= ACTION_LABELS;
    } else if (event.code === 'KeyR') {
      hooks.onRestartKey();
    }
  });

  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.code);
  });

  /** -1, 0 or 1 from the arrow keys / A / D. */
  input.direction = function direction() {
    const left = input.keys.has('ArrowLeft') || input.keys.has('KeyA');
    const right = input.keys.has('ArrowRight') || input.keys.has('KeyD');
    if (left && !right) return -1;
    if (right && !left) return 1;
    return 0;
  };

  input.takeActions = function takeActions() {
    const a = input.actions;
    input.actions = ACTION_NONE;
    return a;
  };

  /** Which inventory slot, if any, sits under the mouse. */
  input.slotAt = function slotAt(state, x, y) {
    for (const slot of slotRects(state)) {
      if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot.id;
    }
    return null;
  };

  input.nearestHotspot = function nearest(state) {
    return nearestHotspot(state);
  };

  return input;
}
