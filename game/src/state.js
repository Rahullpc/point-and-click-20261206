// The Last Order at Warung Senja — the whole game state in one plain object:
// where Raka stands, what he carries, what the warung remembers, and which
// of the three last dishes are cooked, served, or still only a wish.
import { WALK_Y, mulberry32 } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_ENDING = 'ending';

/** A fresh night at the warung. Raka starts by the stove, carrying only what Nenek left him. */
export function createState(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: rng() * 1280, y: rng() * 250, r: 0.6 + rng() * 1.6, tw: rng() * Math.PI * 2 });
  }
  const brush = [];
  for (let i = 0; i < 260; i += 1) {
    brush.push({ x: rng() * 1280, y: 60 + rng() * 500, w: 8 + rng() * 42, a: 0.03 + rng() * 0.06, c: rng() });
  }
  return {
    seed,
    rng,
    stars,
    brush,
    screen: SCREEN_TITLE,
    time: 0,
    // Raka, the young cook.
    player: { x: 420, y: WALK_Y, targetX: 420, facing: 1, walking: false, step: 0 },
    // What Raka carries; the strip always shows at least the first two.
    inventory: ['matches', 'spoon'],
    selected: null,
    hover: null,
    labels: false,
    muted: false,
    // One line of dialogue at a time, with its speaker.
    dialogue: null,
    dialogueUntil: 0,
    // The warung remembers everything Pak Darma is owed.
    flags: {
      fishTaken: false,
      catFed: false,
      sugarTaken: false,
      dishTea: false,
      sackMoved: false,
      oilTaken: false,
      stoveOiled: false,
      stoveLit: false,
      dishMie: false,
      wayangSwung: false,
      keyTaken: false,
      boxOpen: false,
      dishKopi: false,
      servedTea: false,
      servedMie: false,
      servedKopi: false,
      radioOn: true,
    },
    served: 0,
    // Steam puffs above the wok and kettle, fireflies over the yard.
    steam: [],
    fireflies: [],
    // The cat: asleep on the sugar sack until a fish changes her mind.
    cat: { x: 1115, y: 530, moved: false, nap: 0 },
    // The wayang puppet swings when touched, revealing what hangs behind it.
    wayangSwing: 0,
    wayangAngle: 0,
    // A short log the play-test reads to prove the night really happened.
    log: [],
  };
}

/** Note an event in the state log (and nowhere else). */
export function note(state, text) {
  state.log.push(`${state.time.toFixed(1)}s ${text}`);
  if (state.log.length > 200) state.log.shift();
}

/** The three dishes, in the order Nenek wrote them on the menu board. */
export function dishList(state) {
  return [
    { id: 'tea', name: 'Es Teh Manis', made: state.flags.dishTea, served: state.flags.servedTea },
    { id: 'mie', name: 'Mie Goreng', made: state.flags.dishMie, served: state.flags.servedMie },
    { id: 'kopi', name: 'Kopi Tubruk', made: state.flags.dishKopi, served: state.flags.servedKopi },
  ];
}

/** True once every dish has been served and the ending may begin. */
export function allServed(state) {
  return state.flags.servedTea && state.flags.servedMie && state.flags.servedKopi;
}
