// The Last Order at Warung Senja — the inventory strip: always visible at
// the bottom of the screen, each object drawn with canvas shapes. Raka
// starts with Nenek's matches and her wooden spoon; the rest is earned.
import { W, INVENTORY_Y } from './config.js';

/** Every object that can sit in the strip, with its name and how to draw it. */
export const ITEMS = {
  matches: { name: 'Korek Api', hint: 'matches — Nenek always kept a box by the stove' },
  spoon: { name: 'Sendok Kayu', hint: "Nenek's wooden spoon — it has stirred a thousand pots" },
  fish: { name: 'Ikan Kembung', hint: 'a fresh fish, still cold from the cooler' },
  sugar: { name: 'Gula', hint: 'sweet gula, for the Es Teh Manis' },
  oil: { name: 'Minyak Tanah', hint: 'kerosene, for the cold kompor' },
  key: { name: 'Kunci Kuningan', hint: 'a small brass key, warm from the lantern light' },
  tea: { name: 'Es Teh Manis', hint: 'amber, sweet, just like Nenek made it' },
  mie: { name: 'Mie Goreng', hint: 'noodles from the wok, smoky and golden' },
  kopi: { name: 'Kopi Tubruk', hint: 'thick, dark coffee, the way Nenek brewed it' },
};

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  const i = state.inventory.indexOf(id);
  if (i >= 0) state.inventory.splice(i, 1);
}

/** The strip's slot rectangles, left to right, for clicks and drawing. */
export function slotRects(state) {
  return state.inventory.map((id, i) => ({ id, x: 96 + i * 92, y: INVENTORY_Y + 8, w: 80, h: 52 }));
}

/** Draw one object small, inside its slot. */
export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'matches') {
    ctx.fillStyle = '#a03d2d';
    ctx.fillRect(-14, -8, 28, 16);
    ctx.fillStyle = '#f3e2c2';
    ctx.fillRect(-14, -8, 28, 5);
    ctx.fillStyle = '#e8dcc2';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(-10 + i * 9, 2, 4, 8);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(-8, 2, 2.4, 0, Math.PI * 2);
    ctx.arc(1, 2, 2.4, 0, Math.PI * 2);
    ctx.arc(10, 2, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'spoon') {
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(8, -8);
    ctx.stroke();
    ctx.fillStyle = '#a06a35';
    ctx.beginPath();
    ctx.ellipse(11, -11, 8, 6, 0.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'fish') {
    ctx.fillStyle = '#7aa8b8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(22, -7);
    ctx.lineTo(22, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c130c';
    ctx.beginPath();
    ctx.arc(-10, -2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'sugar') {
    ctx.fillStyle = '#cbb27a';
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.quadraticCurveTo(-14, -6, -6, -10);
    ctx.lineTo(6, -10);
    ctx.quadraticCurveTo(14, -6, 12, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3e2c2';
    ctx.beginPath();
    ctx.ellipse(0, -8, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7a1e1e';
    ctx.fillRect(-10, -10, 20, 22);
    ctx.fillStyle = '#a03d2d';
    ctx.fillRect(-10, -10, 20, 5);
    ctx.strokeStyle = '#4a1010';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -6);
    ctx.lineTo(18, -12);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -4, 7, 0, Math.PI * 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(9, 5);
    ctx.lineTo(13, 1);
    ctx.moveTo(13, 8);
    ctx.lineTo(17, 4);
    ctx.stroke();
  } else if (id === 'tea') {
    ctx.fillStyle = '#c96a1e';
    ctx.fillRect(-9, -8, 18, 20);
    ctx.fillStyle = 'rgba(243,226,194,0.85)';
    ctx.fillRect(-9, -8, 18, 5);
    ctx.strokeStyle = '#f3e2c2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -14);
    ctx.lineTo(-2, -8);
    ctx.stroke();
  } else if (id === 'mie') {
    ctx.fillStyle = '#f3e2c2';
    ctx.beginPath();
    ctx.ellipse(0, 4, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a83c';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(-10 + i * 5, -2 + (i % 2) * 4, 6, 2, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#b8442c';
    ctx.fillRect(-4, -6, 7, 3);
  } else if (id === 'kopi') {
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(-9, -10, 18, 22);
    ctx.fillStyle = '#1c130c';
    ctx.beginPath();
    ctx.ellipse(0, -10, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c99327';
    ctx.fillRect(-11, -12, 4, 12);
  }
  ctx.restore();
}

/** Paint the strip: dark wood bar, slots, icons, names, and the selected ring. */
export function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,6,0.92)';
  ctx.fillRect(0, INVENTORY_Y, W, 68);
  ctx.fillStyle = '#c99327';
  ctx.fillRect(0, INVENTORY_Y, W, 2);
  ctx.fillStyle = '#8a6f42';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TAS', 16, INVENTORY_Y + 22);
  ctx.fillStyle = '#6a5636';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  const served = state.served;
  ctx.fillText(`Dishes served: ${served} / 3`, W - 16, INVENTORY_Y + 22);
  for (const slot of slotRects(state)) {
    const item = ITEMS[slot.id];
    const selected = state.selected === slot.id;
    ctx.fillStyle = selected ? '#3d2c12' : '#241708';
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : '#6a4a22';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    drawItemIcon(ctx, slot.id, slot.x + slot.w / 2, slot.y + 24, 1);
    ctx.fillStyle = selected ? '#ffd98a' : '#d9c9a8';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, slot.x + slot.w / 2, slot.y + 46);
  }
  // The selected item's hint, so a player always knows what they hold.
  if (state.selected && ITEMS[state.selected]) {
    ctx.fillStyle = '#f3e2c2';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(ITEMS[state.selected].hint, 96 + state.inventory.length * 92 + 8, INVENTORY_Y + 42);
  }
  ctx.restore();
}
