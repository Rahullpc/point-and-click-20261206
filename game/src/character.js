// The Last Order at Warung Senja — the people of the warung: Raka, the young
// cook, who reads by silhouette (apron, headband, quick step), Pak Darma,
// the old dalang seated at his table, and Mimi the cat, asleep on the sugar
// until a fish changes her mind.
import { WALK_Y } from './config.js';

/** Raka: apron, rolled sleeves, red headband, walking with a small bob. */
export function drawRaka(ctx, player, time) {
  const x = player.x;
  const bob = player.walking ? Math.abs(Math.sin(time * 10)) * 3 : Math.sin(time * 1.5) * 1;
  const y = WALK_Y - bob;
  const f = player.facing;
  ctx.save();
  ctx.translate(x, y);
  // Soft shadow on the floor.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs: dark trousers, mid-step when walking.
  const step = player.walking ? Math.sin(time * 10) * 8 : 0;
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(-12 + step * 0.4, -34, 9, 34);
  ctx.fillRect(3 - step * 0.4, -34, 9, 34);
  // Shirt and apron.
  ctx.fillStyle = '#e8dcc2';
  ctx.fillRect(-15, -78, 30, 46);
  ctx.fillStyle = '#a03d2d';
  ctx.beginPath();
  ctx.moveTo(-13, -76);
  ctx.lineTo(13, -76);
  ctx.lineTo(16, -30);
  ctx.lineTo(-16, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a2a1e';
  ctx.fillRect(-13, -76, 26, 4);
  // Arms: one swinging, one resting on the apron.
  ctx.fillStyle = '#d9a077';
  const swing = player.walking ? Math.sin(time * 10) * 6 : 0;
  ctx.fillRect(-21, -74 + swing * 0.5, 8, 30);
  ctx.fillRect(13, -74 - swing * 0.5, 8, 30);
  // Head: warm skin, hair under a red ikat headband.
  ctx.fillStyle = '#d9a077';
  ctx.beginPath();
  ctx.arc(0, -92, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c130c';
  ctx.beginPath();
  ctx.arc(0, -96, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a03d2d';
  ctx.fillRect(-14, -100, 28, 6);
  ctx.fillRect(13 * f, -100, 8, 14);
  // Eyes looking the way he walks.
  ctx.fillStyle = '#1c130c';
  ctx.beginPath();
  ctx.arc(3 * f, -92, 1.8, 0, Math.PI * 2);
  ctx.arc(9 * f, -92, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Pak Darma: an old dalang at his table — batik shirt, grey hair, a
// patient smile. He never moves; his words do, as the dishes arrive. */
export function drawDarma(ctx, state, time) {
  const x = 1030;
  const y = 500;
  const breathe = Math.sin(time * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x, y + breathe * 0.3);
  // Shadow behind the table edge.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 118, 60, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Batik shirt: deep indigo with gold parang curves.
  ctx.fillStyle = '#2c3a6b';
  ctx.beginPath();
  ctx.moveTo(-52, 116);
  ctx.quadraticCurveTo(-58, 10, -34, -6);
  ctx.lineTo(34, -6);
  ctx.quadraticCurveTo(58, 10, 52, 116);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(-20 + i * 20, 40 + i * 22, 16, 0.4, Math.PI - 0.4);
    ctx.stroke();
  }
  // Arms resting on the table.
  ctx.fillStyle = '#2c3a6b';
  ctx.fillRect(-58, 30, 20, 70);
  ctx.fillRect(38, 30, 20, 70);
  ctx.fillStyle = '#c99a72';
  ctx.beginPath();
  ctx.arc(-48, 102, 10, 0, Math.PI * 2);
  ctx.arc(48, 102, 10, 0, Math.PI * 2);
  ctx.fill();
  // Head: lined face, grey hair, a small smile.
  ctx.fillStyle = '#c99a72';
  ctx.beginPath();
  ctx.arc(0, -34, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.arc(0, -44, 26, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.arc(-24, -34, 5, 0, Math.PI * 2);
  ctx.arc(24, -34, 5, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, half-closed in a storyteller's calm.
  ctx.strokeStyle = '#1c130c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -36);
  ctx.lineTo(-4, -36);
  ctx.moveTo(4, -36);
  ctx.lineTo(14, -36);
  ctx.stroke();
  // Smile.
  ctx.beginPath();
  ctx.arc(0, -24, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // A walking stick leaning on his chair, the dalang's companion.
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(66, 116);
  ctx.lineTo(76, -20);
  ctx.stroke();
  ctx.fillStyle = '#c99327';
  ctx.beginPath();
  ctx.arc(76, -22, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Mimi the cat: a curled ginger comma on the sugar sack — or, once fed,
// stretched out by the cooler, washing her face in the lamplight. */
export function drawCat(ctx, state, time) {
  const cat = state.cat;
  const x = cat.moved ? 300 : cat.x;
  const y = cat.moved ? 648 : cat.y;
  const breathe = Math.sin(time * 2) * 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!cat.moved) {
    // Asleep, curled tight, tail wrapped around her nose.
    ctx.fillStyle = '#d98a3d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 18 + breathe, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a83c';
    ctx.beginPath();
    ctx.ellipse(-8, -6, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head tucked in, ears up.
    ctx.fillStyle = '#d98a3d';
    ctx.beginPath();
    ctx.arc(24, -10, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, -20);
    ctx.lineTo(18, -30);
    ctx.lineTo(24, -20);
    ctx.closePath();
    ctx.moveTo(26, -22);
    ctx.lineTo(32, -30);
    ctx.lineTo(36, -20);
    ctx.closePath();
    ctx.fill();
    // Stripes on the curled back.
    ctx.strokeStyle = '#a85f1e';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 12 - 4, -14);
      ctx.quadraticCurveTo(i * 12, -4, i * 12 - 4, 6);
      ctx.stroke();
    }
    // Closed eye, a curved line.
    ctx.strokeStyle = '#5a3418';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(26, -10, 4, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  } else {
    // Awake and sitting, tail curled around her paws.
    ctx.fillStyle = '#d98a3d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(6, -20, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, -30);
    ctx.lineTo(0, -40);
    ctx.lineTo(6, -30);
    ctx.closePath();
    ctx.moveTo(10, -32);
    ctx.lineTo(16, -40);
    ctx.lineTo(20, -30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8a83c';
    ctx.beginPath();
    ctx.ellipse(0, 10, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Open eyes, green and pleased.
    ctx.fillStyle = '#4a7a2a';
    ctx.beginPath();
    ctx.arc(2, -22, 2.6, 0, Math.PI * 2);
    ctx.arc(11, -22, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c96a6a';
    ctx.beginPath();
    ctx.arc(7, -14, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
