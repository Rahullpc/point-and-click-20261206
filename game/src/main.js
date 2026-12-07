// The Last Order at Warung Senja — boot and the one loop: input is read
// every frame, the world advances in fixed 1/60 s steps, and the painter
// draws what is there. Screens: title, play, paused, ending.
//
// ?seed=N fixes the night's stars and steam. ?shot=cover|puzzle|cook|ending
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { W, H, WALK_SPEED, clamp } from './config.js';
import { createState, note, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_ENDING } from './state.js';
import { drawScene, updateAmbience } from './scene.js';
import { drawRaka, drawDarma, drawCat } from './character.js';
import { hotspotAt, nearestHotspot, useHotspot, drawHotspots } from './hotspots.js';
import { say, drawDialogue, currentDialogue } from './dialogue.js';
import { drawInventory, slotRects } from './inventory.js';
import { createAudio } from './audio.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE, ACTION_MUTE, ACTION_LABELS } from './input.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261206;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let state = createState(seed);
const audio = createAudio();

/** Announce a screen change for screen readers and the status line. */
function announce(message) {
  status.textContent = message;
}

/** Start the night: the intro line, Pak Darma's order. */
function startGame() {
  state.screen = SCREEN_PLAY;
  say(state, 'Pak Darma', "One last night, Raka. Cook me your grandmother's three dishes, and I will tell you why I came.");
  announce('Playing. Click a hotspot to walk there and use it. H shows every label.');
}

/** Back to a fresh night, straight into play. */
function restartGame() {
  // __game.state is a getter over this same binding, so the new state is
  // visible to the play-test hook without any assignment here.
  state = createState(seed);
  startGame();
}

/** Raka walks toward his target; on arrival he does the job he came for. */
function updatePlayer(dt) {
  const p = state.player;
  const dir = p.targetX - p.x;
  if (Math.abs(dir) > 4) {
    const step = Math.sign(dir) * WALK_SPEED * dt;
    p.x += Math.abs(step) > Math.abs(dir) ? dir : step;
    p.facing = dir > 0 ? 1 : -1;
    p.walking = true;
  } else {
    p.x = p.targetX;
    p.walking = false;
    if (state.pendingHotspot) {
      const h = state.pendingHotspot;
      state.pendingHotspot = null;
      useHotspot(state, h, audio);
    }
  }
}

/** One fixed step of the world. */
function step(dt) {
  state.time += dt;
  updateAmbience(state, dt);
  if (state.screen === SCREEN_PLAY) {
    updatePlayer(dt);
    // The ending begins a few seconds after the third dish is served.
    if (state.pendingEnding && state.time >= state.endingAt) {
      state.pendingEnding = false;
      state.screen = SCREEN_ENDING;
      audio.chime();
      announce('Ending. Warung Senja lives on.');
    }
  }
  currentDialogue(state);
}

/** Paint everything, in depth order: sky, warung, people, labels, words, strip. */
function draw() {
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, state);
  drawCat(ctx, state, state.time);
  drawDarma(ctx, state, state.time);
  if (state.screen !== SCREEN_TITLE) drawRaka(ctx, state.player, state.time);
  // The dialogue box first, then the hotspot labels on top of it, so a label
  // is never clipped by the box; the ending carries its own words instead.
  if (state.screen !== SCREEN_ENDING) drawDialogue(ctx, state);
  if (state.screen === SCREEN_PLAY) drawHotspots(ctx, state);
  drawInventory(ctx, state);

  if (state.screen === SCREEN_TITLE) drawTitle();
  else if (state.screen === SCREEN_PAUSED) drawPaused();
  else if (state.screen === SCREEN_ENDING) drawEnding();
}

function drawTitle() {
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,18,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The Last Order', W / 2, 250);
  ctx.fillStyle = '#f3e2c2';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('at Warung Senja', W / 2, 296);
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 180, 322);
  ctx.lineTo(W / 2 + 180, 322);
  ctx.stroke();
  ctx.fillStyle = '#d9c9a8';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('One last night before the warung closes forever.', W / 2, 356);
  ctx.fillText('Cook Nenek\'s three dishes for the mysterious Pak Darma.', W / 2, 382);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— Click to begin —', W / 2, 436);
  ctx.fillStyle = '#8aa8a0';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Click a hotspot to walk & use it · Arrows / A D to walk · Space to use · H labels · M mute · Esc menu', W / 2, 486);
  ctx.restore();
}

function drawPaused() {
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,18,0.66)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e2c2';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('Paused — Istirahat', W / 2, 330);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#d9c9a8';
  ctx.fillText('Esc or Space to keep cooking · M to mute · R to start the night over', W / 2, 372);
  ctx.restore();
}

function drawEnding() {
  ctx.save();
  // Warm golden wash over the whole warung: the night turns kind.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(60,30,8,0.55)');
  g.addColorStop(1, 'rgba(20,10,4,0.78)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('Warung Senja Lives On', W / 2, 190);
  ctx.fillStyle = '#f3e2c2';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('“Forty years ago, your grandmother served me this same meal —', W / 2, 240);
  ctx.fillText('and I gave her first star. Tonight, I write about Warung Senja again.”', W / 2, 268);
  ctx.fillText('— Pak Darma, retired food critic', W / 2, 296);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#d9c9a8';
  ctx.fillText('Word spreads. The lanterns stay lit. The last order was only the beginning.', W / 2, 340);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('THE END — Terima kasih sudah bermain', W / 2, 400);
  ctx.fillStyle = '#8aa8a0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Press R to cook the night again', W / 2, 436);
  ctx.restore();
}

/** What a click does depends on where it lands: title, inventory, hotspot, or floor. */
function onClick(x, y) {
  audio.ensure();
  if (state.screen === SCREEN_TITLE) {
    startGame();
    return;
  }
  if (state.screen === SCREEN_ENDING) return;
  if (state.screen === SCREEN_PAUSED) {
    state.screen = SCREEN_PLAY;
    announce('Playing.');
    return;
  }
  // Inventory slots select (or deselect) an object.
  for (const slot of slotRects(state)) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      state.selected = state.selected === slot.id ? null : slot.id;
      audio.click();
      return;
    }
  }
  const h = hotspotAt(x, y);
  if (h) {
    state.pendingHotspot = h;
    state.player.targetX = clamp(h.walkX, 60, 1220);
    return;
  }
  // Bare floor: just walk there.
  if (y > 540 && y < 650) {
    state.pendingHotspot = null;
    state.player.targetX = clamp(x, 60, 1220);
  }
}

const input = createInput(canvas, {
  onClick,
  onRestartKey() {
    if (state.screen === SCREEN_ENDING || state.screen === SCREEN_PAUSED) restartGame();
  },
});

/** Keyboard actions, read once per frame. */
function handleActions() {
  const actions = input.takeActions();
  if (actions & ACTION_MUTE) {
    audio.setMuted(!audio.muted);
    state.muted = audio.muted;
    announce(audio.muted ? 'Muted.' : 'Sound on.');
  }
  if (actions & ACTION_LABELS) {
    state.labels = !state.labels;
  }
  if (actions & ACTION_PAUSE) {
    if (state.screen === SCREEN_PLAY) {
      state.screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (state.screen === SCREEN_PAUSED) {
      state.screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }
  if (actions & ACTION_CONFIRM) {
    if (state.screen === SCREEN_TITLE) startGame();
    else if (state.screen === SCREEN_PAUSED) {
      state.screen = SCREEN_PLAY;
      announce('Playing.');
    } else if (state.screen === SCREEN_PLAY) {
      const h = nearestHotspot(state);
      if (h) {
        state.pendingHotspot = h;
        state.player.targetX = clamp(h.walkX, 60, 1220);
      }
    }
  }
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    // Arrow keys steer Raka directly, cancelling any walk-to job.
    const dir = input.direction();
    if (dir !== 0 && state.screen === SCREEN_PLAY) {
      state.pendingHotspot = null;
      state.player.targetX = clamp(state.player.x + dir * WALK_SPEED * STEP * 3, 60, 1220);
    }
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
    // Hover follows the mouse even between frames.
    state.hover = hotspotAt(input.mouseX, input.mouseY);
    draw();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === SCREEN_PLAY) {
      state.screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });
  announce('The Last Order at Warung Senja. Click to begin.');
  requestAnimationFrame(frame);
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    // Let a little time pass so steam and glow settle into the frame.
    state.time += 0.6;
    updateAmbience(state, 0.6);
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// The play-test hook: the real state, live, for the verification script.
window.__game = {
  get state() {
    return state;
  },
  get screen() {
    return state.screen;
  },
};

if (shot) runShot(shot);
else runGame();
