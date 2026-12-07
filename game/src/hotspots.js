// The Last Order at Warung Senja — the hotspots: everything in the warung
// that answers a click. Hovering one lights it up, names it, and sets the
// cursor to what the click will do: talk, use, or look closer.
import { interact } from './puzzles.js';

/** Every usable thing in the scene: its box, where Raka walks to, its verb, and its name. */
export const HOTSPOTS = [
  { id: 'stove', name: 'Kompor & Wajan', verb: 'use', rect: { x: 312, y: 420, w: 228, h: 150 }, walkX: 420 },
  { id: 'kettle', name: 'Ketel — Brass Kettle', verb: 'use', rect: { x: 556, y: 408, w: 108, h: 66 }, walkX: 600 },
  { id: 'spice', name: 'Toples Bumbu', verb: 'look', rect: { x: 148, y: 408, w: 140, h: 66 }, walkX: 205 },
  { id: 'cooler', name: 'Cooler — Ikan', verb: 'use', rect: { x: 80, y: 560, w: 146, h: 106 }, walkX: 150 },
  { id: 'rice', name: 'Karung Beras', verb: 'use', rect: { x: 652, y: 556, w: 140, h: 110 }, walkX: 720 },
  { id: 'sugar', name: 'Karung Gula & Mimi', verb: 'use', rect: { x: 1036, y: 520, w: 170, h: 146 }, walkX: 1115 },
  { id: 'wayang', name: 'Wayang Kulit', verb: 'use', rect: { x: 690, y: 160, w: 130, h: 190 }, walkX: 755 },
  { id: 'recipebox', name: 'Kotak Resep Nenek', verb: 'use', rect: { x: 856, y: 200, w: 128, h: 112 }, walkX: 925 },
  { id: 'radio', name: 'Radio Tua', verb: 'use', rect: { x: 684, y: 414, w: 104, h: 60 }, walkX: 730 },
  { id: 'menu', name: 'Papan Menu', verb: 'look', rect: { x: 168, y: 158, w: 200, h: 172 }, walkX: 260 },
  { id: 'darma', name: 'Pak Darma', verb: 'talk', rect: { x: 950, y: 380, w: 190, h: 140 }, walkX: 905 },
  { id: 'coffee', name: 'Penyaring Kopi', verb: 'use', rect: { x: 800, y: 408, w: 84, h: 66 }, walkX: 835 },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) return h;
  }
  return null;
}

/** The nearest hotspot to Raka, for Space / Enter. */
export function nearestHotspot(state) {
  let best = null;
  let bestD = Infinity;
  for (const h of HOTSPOTS) {
    const d = Math.abs(h.walkX - state.player.x);
    if (d < bestD) {
      bestD = d;
      best = h;
    }
  }
  return best;
}

/** Walk to the hotspot, then do what it does. Called when Raka arrives. */
export function useHotspot(state, hotspot, audio) {
  interact(state, hotspot.id, audio);
}

/** The cursor word for a hotspot's verb. */
export function cursorFor(hotspot) {
  if (!hotspot) return 'default';
  if (hotspot.verb === 'talk') return 'pointer';
  if (hotspot.verb === 'use') return 'pointer';
  return 'help';
}

/** Paint the glow, outline and label of the hovered hotspot — or every
// hotspot's label when H is held, so a player can always find their way. */
export function drawHotspots(ctx, state) {
  const showAll = state.labels;
  HOTSPOTS.forEach((h, index) => {
    const active = state.hover === h || showAll;
    if (!active) return;
    const r = h.rect;
    ctx.save();
    if (state.hover === h) {
      ctx.fillStyle = 'rgba(255,179,71,0.16)';
      ctx.beginPath();
      ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
      ctx.fill();
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // A small tag above the hotspot, with its verb and its name. Neighbours
    // on the same row take turns sitting higher, so no two tags ever collide.
    const label = `${h.verb === 'talk' ? 'Talk to' : h.verb === 'look' ? 'Look at' : 'Use'} — ${h.name}`;
    ctx.font = 'bold 13px Georgia, serif';
    const tw = ctx.measureText(label).width + 18;
    const lx = Math.max(8, Math.min(1280 - tw - 8, r.x + r.w / 2 - tw / 2));
    const ly = Math.max(70, r.y - 26 - (index % 2) * 28);
    ctx.fillStyle = 'rgba(16,10,5,0.9)';
    ctx.beginPath();
    ctx.roundRect(lx, ly, tw, 22, 6);
    ctx.fill();
    ctx.strokeStyle = '#c99327';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(lx, ly, tw, 22, 6);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'left';
    ctx.fillText(label, lx + 9, ly + 15);
    ctx.restore();
  });
}
