// The Last Order at Warung Senja — the dialogue box: one speaker, one line,
// always legible at the bottom of the screen, above the inventory strip.
import { DIALOGUE_Y } from './config.js';

/** How long a line stays on screen before it fades (seconds). */
export const LINE_SECONDS = 5;

/** Show a line. Raka speaks as "Raka", the old man as "Pak Darma". */
export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
  state.dialogueUntil = state.time + LINE_SECONDS;
}

/** Hide the current line at once. */
export function clearDialogue(state) {
  state.dialogue = null;
}

/** The line currently showing, or null once its time is up. */
export function currentDialogue(state) {
  if (!state.dialogue) return null;
  if (state.time > state.dialogueUntil) {
    state.dialogue = null;
    return null;
  }
  return state.dialogue;
}

/** Paint the dialogue box: dark wood, a gold rule, speaker name, one clear line. */
export function drawDialogue(ctx, state) {
  const line = currentDialogue(state);
  if (!line) return;
  const x = 90;
  const y = DIALOGUE_Y;
  const w = 1100;
  const h = 96;
  ctx.save();
  ctx.fillStyle = 'rgba(16,10,5,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.stroke();
  // Speaker name on a small gold tab.
  ctx.fillStyle = '#c99327';
  ctx.beginPath();
  ctx.roundRect(x + 16, y - 14, 170, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#1c130c';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(line.speaker, x + 28, y + 5);
  // The line itself, wrapped to two lines at most.
  ctx.fillStyle = '#f3e2c2';
  ctx.font = '17px Georgia, serif';
  const words = line.text.split(' ');
  const lines = [''];
  for (const word of words) {
    const test = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(test).width > w - 48 && lines[lines.length - 1]) lines.push(word);
    else lines[lines.length - 1] = test;
  }
  lines.slice(0, 2).forEach((row, i) => {
    ctx.fillText(row, x + 24, y + 42 + i * 24);
  });
  ctx.restore();
}

/** Pak Darma's greeting changes with every dish he is served. */
export function darmaGreeting(state) {
  if (state.flags.servedKopi) return 'Three dishes, Raka. Your grandmother would be so proud.';
  if (state.flags.servedMie) return 'Mie Goreng with that wok breath! One more, Raka — the coffee, the way she brewed it.';
  if (state.flags.servedTea) return 'The Es Teh Manis... exactly her sweetness. Two more, and this old tongue will be satisfied.';
  return "Three dishes, Raka. Es Teh Manis, Mie Goreng, Kopi Tubruk — just like your grandmother made them.";
}
