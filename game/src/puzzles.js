// The Last Order at Warung Senja — the three puzzles, solved from the story
// rather than by combining everything with everything. Each dish has its own
// chain, and Pak Darma remembers which ones he has been served.
import { say, darmaGreeting } from './dialogue.js';
import { addItem, removeItem, hasItem } from './inventory.js';
import { note, allServed, SCREEN_ENDING } from './state.js';

/** Serve the oldest cooked-but-unserved dish to Pak Darma. */
function serveDish(state, audio) {
  const order = [
    ['tea', 'dishTea', 'servedTea', 'Es Teh Manis'],
    ['mie', 'dishMie', 'servedMie', 'Mie Goreng'],
    ['kopi', 'dishKopi', 'servedKopi', 'Kopi Tubruk'],
  ];
  for (const [item, made, served, name] of order) {
    if (state.flags[made] && !state.flags[served]) {
      state.flags[served] = true;
      state.served += 1;
      removeItem(state, item);
      if (state.selected === item) state.selected = null;
      audio.chime();
      note(state, `served ${name} (${state.served}/3)`);
      if (allServed(state)) {
        say(state, 'Pak Darma', 'Three dishes... your grandmother would be so proud. Raka — I have something to tell you.');
        state.pendingEnding = true;
        state.endingAt = state.time + 3.2;
      } else if (state.flags.servedTea && !state.flags.servedMie) {
        say(state, 'Pak Darma', 'The Es Teh Manis... exactly her sweetness. Two more, and this old tongue will be satisfied.');
      } else if (state.flags.servedMie && !state.flags.servedKopi) {
        say(state, 'Pak Darma', 'Mie Goreng with that wok breath! One more, Raka — the coffee, the way she brewed it.');
      } else {
        say(state, 'Pak Darma', 'Ah... just like Nenek made it.');
      }
      return true;
    }
  }
  return false;
}

/**
 * Do what a hotspot does when Raka reaches it. The selected item is tried
 * first; otherwise the warung uses whatever in Raka's hands fits the job.
 */
export function interact(state, id, audio) {
  const f = state.flags;
  const sel = state.selected;

  if (id === 'cooler') {
    if (!f.fishTaken) {
      f.fishTaken = true;
      addItem(state, 'fish');
      audio.click();
      note(state, 'took fish from cooler');
      say(state, 'Raka', 'A fresh ikan kembung, still cold from the cooler. Mimi would love this...');
    } else {
      say(state, 'Raka', 'The cooler is empty now — just melting ice and yesterday\'s smell.');
    }
    return;
  }

  if (id === 'sugar') {
    if (!f.catFed) {
      if (sel === 'fish' || hasItem(state, 'fish')) {
        f.catFed = true;
        state.cat.moved = true;
        removeItem(state, 'fish');
        if (sel === 'fish') state.selected = null;
        audio.meow();
        note(state, 'fed the cat; cat moved off the sugar sack');
        say(state, 'Raka', 'Mimi sniffs the fish and trots away, tail high, purring. The sugar is mine at last!');
      } else {
        say(state, 'Raka', 'Mimi sleeps on the sugar sack, guarding it like treasure. She only moves for fish.');
      }
    } else if (!f.sugarTaken) {
      f.sugarTaken = true;
      addItem(state, 'sugar');
      audio.click();
      note(state, 'took sugar');
      say(state, 'Raka', 'Sweet gula, at last. Now the tea can be made — the ketel is waiting.');
    } else {
      say(state, 'Raka', 'The sack is empty. Every grain of gula is already in my pocket.');
    }
    return;
  }

  if (id === 'kettle') {
    if (f.dishTea) {
      say(state, 'Raka', 'The Es Teh Manis is already brewed and waiting to be served.');
    } else if (hasItem(state, 'sugar')) {
      f.dishTea = true;
      removeItem(state, 'sugar');
      addItem(state, 'tea');
      audio.pour();
      note(state, 'brewed Es Teh Manis');
      say(state, 'Raka', 'Hot water, tea leaves, gula — I pour it high, the way Nenek did. Es Teh Manis, done!');
    } else {
      say(state, 'Raka', 'The ketel is ready, but the sugar jar is empty. No gula, no Es Teh Manis.');
    }
    return;
  }

  if (id === 'rice') {
    if (!f.sackMoved) {
      f.sackMoved = true;
      audio.click();
      note(state, 'moved the rice sack; oil can revealed');
      say(state, 'Raka', 'I heave the karung beras aside — a can of minyak tanah hides behind it! Nenek always hid things here.');
    } else if (!f.oilTaken) {
      f.oilTaken = true;
      addItem(state, 'oil');
      audio.click();
      note(state, 'took oil can');
      say(state, 'Raka', 'Minyak tanah, for the kompor. Now the stove can burn again.');
    } else {
      say(state, 'Raka', 'Just rice, rice, and more rice. The warung could feed the whole village.');
    }
    return;
  }

  if (id === 'stove') {
    if (!f.stoveLit) {
      if (!f.stoveOiled) {
        if (hasItem(state, 'oil')) {
          f.stoveOiled = true;
          removeItem(state, 'oil');
          if (sel === 'oil') state.selected = null;
          audio.pour();
          note(state, 'poured oil into the stove');
          say(state, 'Raka', 'I pour the minyak tanah into the burner. Now a match will catch.');
        } else {
          say(state, 'Raka', 'The kompor is cold and dry. It needs minyak tanah before any flame will catch — where did Nenek keep it?');
        }
      } else if (hasItem(state, 'matches')) {
        f.stoveLit = true;
        audio.sizzle();
        note(state, 'lit the stove');
        say(state, 'Raka', 'The korek api catches — blue flame blooms under the wok! Now, the mie...');
      } else {
        say(state, 'Raka', 'The burner is oiled and waiting. I need a flame — where are my matches?');
      }
    } else if (!f.dishMie) {
      f.dishMie = true;
      addItem(state, 'mie');
      audio.sizzle();
      note(state, 'cooked Mie Goreng');
      say(state, 'Raka', 'The mie hits the wok — sizzle, smoke, kecap manis! Mie Goreng, done, just like Nenek\'s.');
    } else {
      say(state, 'Raka', 'The wok is clean and the Mie Goreng is already plated. On to the next dish.');
    }
    return;
  }

  if (id === 'wayang') {
    if (!f.wayangSwung) {
      f.wayangSwung = true;
      state.wayangSwing = 2.2;
      audio.click();
      note(state, 'swung the wayang; key revealed');
      say(state, 'Raka', 'The wayang sways on its string... something glints behind it — a small brass key!');
    } else if (!f.keyTaken) {
      f.keyTaken = true;
      addItem(state, 'key');
      audio.click();
      note(state, 'took the brass key');
      say(state, 'Raka', 'A brass key, warm from the lantern light. It must open Nenek\'s recipe box.');
    } else {
      say(state, 'Raka', 'The wayang hangs still now, watching over the warung like it always has.');
    }
    return;
  }

  if (id === 'recipebox') {
    if (!f.boxOpen) {
      if (hasItem(state, 'key')) {
        f.boxOpen = true;
        removeItem(state, 'key');
        if (sel === 'key') state.selected = null;
        audio.chime();
        note(state, 'opened the recipe box');
        say(state, 'Raka', 'The box opens. Nenek\'s handwriting: "Kopi Tubruk — coarse grounds, boiling water, patience."');
      } else {
        say(state, 'Raka', 'Locked tight. Nenek\'s recipe box — the key must be somewhere in this warung.');
      }
    } else {
      say(state, 'Raka', '"Kopi Tubruk — coarse grounds, boiling water, patience." I know it by heart now.');
    }
    return;
  }

  if (id === 'coffee') {
    if (f.dishKopi) {
      say(state, 'Raka', 'The Kopi Tubruk is already brewed — thick, dark, waiting to be served.');
    } else if (!f.boxOpen) {
      say(state, 'Raka', 'The coffee dripper is ready, but I don\'t remember Nenek\'s exact brew. Her recipe box holds it — locked.');
    } else {
      f.dishKopi = true;
      addItem(state, 'kopi');
      audio.pour();
      note(state, 'brewed Kopi Tubruk');
      say(state, 'Raka', 'Coarse grounds, boiling water, patience. I pour slowly and the coffee blooms. Kopi Tubruk, done!');
    }
    return;
  }

  if (id === 'radio') {
    f.radioOn = !f.radioOn;
    audio.click();
    if (f.radioOn) say(state, 'Raka', 'The radio crackles back to life — a keroncong tune. Nenek used to hum along.');
    else say(state, 'Raka', 'I switch the radio off. Tonight the warung needs quiet, not music.');
    return;
  }

  if (id === 'menu') {
    say(state, 'Raka', "Papan menu — tonight's last orders: Es Teh Manis, Mie Goreng, Kopi Tubruk. Three dishes, one last night.");
    return;
  }

  if (id === 'spice') {
    say(state, 'Raka', 'Toples bumbu — shallots, garlic, chilli, candlenut. The warung\'s perfume, bottled.');
    return;
  }

  if (id === 'darma') {
    if (serveDish(state, audio)) return;
    say(state, 'Pak Darma', darmaGreeting(state));
    return;
  }
}
