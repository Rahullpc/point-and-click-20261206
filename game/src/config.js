// The Last Order at Warung Senja — shared constants and the seeded random
// stream every painted detail and puff of steam draws from, so a shot
// staged with the same seed always paints the same frame.
export const W = 1280;
export const H = 720;
export const WALK_Y = 620;
export const WALK_SPEED = 340;
export const FLOOR_TOP = 556;
export const INVENTORY_Y = 652;
export const DIALOGUE_Y = 548;

// Warm amber against cool teal night: the whole palette of the warung.
export const PALETTE = {
  skyTop: '#0d2436',
  skyMid: '#123a4a',
  skyLow: '#1d4a4a',
  moon: '#f7e8b0',
  lantern: '#ffb347',
  lanternCore: '#ffd98a',
  woodDark: '#4a2f1d',
  wood: '#6b4423',
  woodLight: '#8a5a2e',
  wall: '#2c3a3a',
  wallLight: '#3d4f4a',
  floor: '#3a2a1a',
  floorLight: '#54371f',
  counter: '#7a4a26',
  counterTop: '#9c6a35',
  cloth: '#a03d2d',
  teal: '#2e7f7a',
  cream: '#f3e2c2',
  ink: '#1c130c',
};

/** Small deterministic PRNG (mulberry32) so stars, brush strokes and steam are stable per seed. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Clamp a value into a range. */
export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Distance on the walk line between two x positions. */
export function walkDistance(a, b) {
  return Math.abs(a - b);
}
