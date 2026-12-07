// The Last Order at Warung Senja — the four screenshot scenes. Each one
// sets the real game state forward to a moment a player could reach, with
// the same fixed seed, so the frame is what the game truly looks like and
// the same seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_ENDING } from './state.js';
import { say } from './dialogue.js';

/** Stage `name` (cover | puzzle | cook | ending) on a fresh state. */
export function stageShot(name, state) {
  const f = state.flags;
  state.screen = SCREEN_PLAY;
  state.labels = true;
  state.player.x = 420;
  state.player.targetX = 420;
  state.player.facing = 1;
  state.player.walking = false;

  if (name === 'cover') {
    // The full warung at dusk: Raka at the stove, Darma at his table, the
    // first order on Pak Darma's lips, matches and spoon in the strip.
    // Raka stands just right of the wok, facing it, clear of the pan.
    state.player.x = 545;
    state.player.targetX = 545;
    state.player.facing = -1;
    say(state, 'Pak Darma', "Three dishes, Raka. Es Teh Manis, Mie Goreng, Kopi Tubruk — just like your grandmother made them.");
    state.dialogueUntil = state.time + 3600;
    return;
  }

  if (name === 'puzzle') {
    // The sugar puzzle: Mimi asleep on the sack, the fish in hand and chosen.
    f.fishTaken = true;
    state.inventory = ['matches', 'spoon', 'fish'];
    state.selected = 'fish';
    state.player.x = 980;
    state.player.targetX = 980;
    state.player.facing = 1;
    // Labels are on for every shot, so the sugar sack's tag shows without a fake hover.
    say(state, 'Raka', 'Mimi sleeps on the sugar sack, guarding it like treasure. She only moves for fish.');
    state.dialogueUntil = state.time + 3600;
    return;
  }

  if (name === 'cook') {
    // The stove is lit, noodles in the wok, steam rising — dinner nearly done.
    f.fishTaken = true;
    f.catFed = true;
    state.cat.moved = true;
    f.sugarTaken = true;
    f.dishTea = true;
    f.servedTea = true;
    state.served = 1;
    f.sackMoved = true;
    f.oilTaken = true;
    f.stoveOiled = true;
    f.stoveLit = true;
    f.dishMie = true;
    // The tea is served already; the fresh Mie Goreng waits in the strip.
    state.inventory = ['matches', 'spoon', 'mie'];
    state.player.x = 545;
    state.player.targetX = 545;
    state.player.facing = -1;
    for (let i = 0; i < 9; i += 1) {
      state.steam.push({ x: 435 + (i % 3) * 22 - 22, y: 400 - i * 6, r: 5 + (i % 3) * 2, age: i * 0.15, life: 2.4, seed: i });
    }
    say(state, 'Raka', "The mie hits the wok — sizzle, smoke, kecap manis! Mie Goreng, done, just like Nenek's.");
    state.dialogueUntil = state.time + 3600;
    return;
  }

  if (name === 'ending') {
    // The last order served: three dishes on the table, the warm goodbye.
    f.fishTaken = true;
    f.catFed = true;
    state.cat.moved = true;
    f.sugarTaken = true;
    f.dishTea = true;
    f.servedTea = true;
    f.sackMoved = true;
    f.oilTaken = true;
    f.stoveOiled = true;
    f.stoveLit = true;
    f.dishMie = true;
    f.servedMie = true;
    f.wayangSwung = true;
    f.keyTaken = true;
    f.boxOpen = true;
    f.dishKopi = true;
    f.servedKopi = true;
    state.served = 3;
    state.inventory = ['matches', 'spoon'];
    state.player.x = 880;
    state.player.targetX = 880;
    state.player.facing = 1;
    state.screen = SCREEN_ENDING;
    say(state, 'Pak Darma', 'Forty years ago, your grandmother served me this same meal — and I gave her first star. Tonight I write about Warung Senja again.');
    state.dialogueUntil = state.time + 3600;
    return;
  }

  // Any other name is the cover.
  say(state, 'Pak Darma', "Three dishes, Raka. Es Teh Manis, Mie Goreng, Kopi Tubruk — just like your grandmother made them.");
  state.dialogueUntil = state.time + 3600;
}
