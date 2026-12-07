// The Last Order at Warung Senja — the painted warung itself: night sky,
// moon, string lights, wooden walls with brush-stroke texture, the counter,
// stove, sacks, table, lantern glow, steam and a soft vignette. Everything
// is drawn with canvas shapes and gradients; no image files exist.
import { W, H, FLOOR_TOP, PALETTE, clamp } from './config.js';

/** One soft brush stroke: a low-alpha rounded bar, the painter's fingerprint. */
function stroke(ctx, x, y, w, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A warm radial glow, like a lantern breathing in the dark. */
function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 340);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 360);
  // Stars, twinkling slowly.
  for (const s of state.stars) {
    ctx.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin(state.time * 0.7 + s.tw));
    ctx.fillStyle = '#ffeec2';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, low and amber over the rooftops.
  glow(ctx, 1090, 92, 120, '#f7e8b0', 0.5);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(1090, 92, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,178,110,0.5)';
  ctx.beginPath();
  ctx.arc(1076, 82, 8, 0, Math.PI * 2);
  ctx.arc(1104, 104, 6, 0, Math.PI * 2);
  ctx.arc(1098, 76, 5, 0, Math.PI * 2);
  ctx.fill();
  // Distant rooftops, a sleepy village silhouette.
  ctx.fillStyle = '#0a1a24';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(0, 262);
  ctx.lineTo(90, 262);
  ctx.lineTo(120, 238);
  ctx.lineTo(150, 262);
  ctx.lineTo(260, 262);
  ctx.lineTo(290, 284);
  ctx.lineTo(420, 284);
  ctx.lineTo(450, 258);
  ctx.lineTo(480, 284);
  ctx.lineTo(620, 284);
  ctx.lineTo(620, 300);
  ctx.closePath();
  ctx.fill();
  // A few far windows, warm and tiny.
  ctx.fillStyle = '#ffca66';
  for (const [x, y] of [[40, 272], [210, 270], [330, 290], [455, 268]]) {
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(state.time + x);
    ctx.fillRect(x, y, 10, 8);
  }
  ctx.globalAlpha = 1;
}

function drawStringLights(ctx, state) {
  // Two sagging strings of warm bulbs across the night.
  const strings = [
    { x0: 40, y0: 96, x1: 640, y1: 150, sag: 46 },
    { x0: 640, y0: 150, x1: 1240, y1: 100, sag: 40 },
  ];
  for (const s of strings) {
    ctx.strokeStyle = 'rgba(20,12,6,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + s.sag, s.x1, s.y1);
    ctx.stroke();
    const n = 11;
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      const x = s.x0 + (s.x1 - s.x0) * t;
      const yBase = (1 - t) * (1 - t) * s.y0 + 2 * (1 - t) * t * (Math.max(s.y0, s.y1) + s.sag) + t * t * s.y1;
      const flicker = 0.75 + 0.25 * Math.sin(state.time * 2.2 + i * 1.7);
      glow(ctx, x, yBase + 8, 26, '#ffb347', 0.5 * flicker);
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.arc(x, yBase + 8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath();
      ctx.arc(x, yBase + 8, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWallAndRoof(ctx, state) {
  // Back wall: deep teal planks with brush texture.
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 300, W, 262);
  ctx.fillStyle = PALETTE.wallLight;
  for (let x = 0; x < W; x += 86) {
    ctx.fillRect(x, 300, 3, 262);
  }
  // Seeded brush strokes so the wall reads painted, not flat.
  for (const b of state.brush) {
    stroke(ctx, b.x, b.y, b.w, b.c > 0.5 ? '#5a6f66' : '#22302e', b.a);
  }
  // Roof: dark tiles overhanging the top, with a warm edge where lanterns catch it.
  ctx.fillStyle = '#1d130b';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#33200f';
  for (let x = 0; x < W; x += 34) {
    ctx.beginPath();
    ctx.ellipse(x + 17, 64, 19, 9, 0, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = '#ffb347';
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, 62, W, 3);
  ctx.globalAlpha = 1;
  // Wooden posts holding the roof up.
  for (const x of [58, 640, 1222]) {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 14, 64, 28, 496);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(x - 14, 64, 6, 496);
  }
  // A hanging paper lantern by the door, swaying almost still.
  const sway = Math.sin(state.time * 0.6) * 3;
  glow(ctx, 640 + sway, 150, 90, '#ffb347', 0.55);
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 64);
  ctx.lineTo(640 + sway, 108);
  ctx.stroke();
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.ellipse(640 + sway, 150, 34, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.ellipse(640 + sway, 150, 22, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c65f1e';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(640 + sway, 150, 26 - Math.abs(i) * 2, 40, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawMenuBoard(ctx) {
  // Papan menu: tonight's last three orders, chalk on dark wood.
  ctx.save();
  ctx.translate(178, 168);
  ctx.fillStyle = '#241708';
  ctx.fillRect(-8, -8, 196, 168);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(0, 0, 180, 152);
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, 180, 152);
  ctx.fillStyle = '#f3e2c2';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MENU', 90, 26);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('MALAM TERAKHIR', 90, 44);
  ctx.strokeStyle = '#f3e2c2';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, 54);
  ctx.lineTo(166, 54);
  ctx.stroke();
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('• Es Teh Manis', 14, 78);
  ctx.fillText('• Mie Goreng', 14, 104);
  ctx.fillText('• Kopi Tubruk', 14, 130);
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillStyle = '#ffca66';
  ctx.fillText('— ala Nenek —', 14, 142);
  ctx.restore();
}

function drawWayang(ctx, state) {
  // The wayang kulit puppet on the wall; it swings when touched, and a
  // small brass key hangs in the shadow behind it.
  const cx = 755;
  const cy = 176;
  const angle = state.wayangAngle;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 26);
  ctx.stroke();
  // Shadow-puppet body: pierced leather silhouette, gold on dark.
  ctx.fillStyle = '#1c1206';
  ctx.beginPath();
  ctx.moveTo(-16, 26);
  ctx.quadraticCurveTo(-34, 70, -22, 120);
  ctx.quadraticCurveTo(-12, 150, 0, 168);
  ctx.quadraticCurveTo(12, 150, 22, 120);
  ctx.quadraticCurveTo(34, 70, 16, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c99327';
  ctx.beginPath();
  ctx.arc(0, 34, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1206';
  ctx.beginPath();
  ctx.moveTo(-14, 30);
  ctx.lineTo(-30, 12);
  ctx.lineTo(-6, 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c99327';
  ctx.beginPath();
  ctx.moveTo(-30, 12);
  ctx.lineTo(-38, -6);
  ctx.lineTo(-24, 8);
  ctx.closePath();
  ctx.fill();
  // Pierced dots along the sarong.
  ctx.fillStyle = '#e8b64c';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(-10 + i * 4, 96 + (i % 2) * 10, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // The key, glinting behind the puppet once it has swung aside.
  if (state.flags.wayangSwung && !state.flags.keyTaken) {
    const kx = cx + 44;
    const ky = 250;
    const glint = 0.5 + 0.5 * Math.sin(state.time * 3);
    glow(ctx, kx, ky, 30, '#ffe9a8', 0.35 + 0.3 * glint);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(kx, ky - 8, 8, 0, Math.PI * 2);
    ctx.moveTo(kx, ky);
    ctx.lineTo(kx, ky + 22);
    ctx.moveTo(kx, ky + 14);
    ctx.lineTo(kx + 8, ky + 14);
    ctx.moveTo(kx, ky + 22);
    ctx.lineTo(kx + 8, ky + 22);
    ctx.stroke();
  }
}

function drawShelf(ctx, state) {
  // The shelf above the counter: recipe box, jars, radio.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(830, 296, 330, 14);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(830, 296, 330, 4);
  // Kotak resep: Nenek's locked recipe box.
  const bx = 868;
  const by = 212;
  ctx.fillStyle = state.flags.boxOpen ? '#7a4a26' : '#5a3418';
  ctx.fillRect(bx, by, 104, 84);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(bx, by, 104, 12);
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 3;
  ctx.strokeRect(bx, by, 104, 84);
  ctx.beginPath();
  ctx.moveTo(bx, by + 42);
  ctx.lineTo(bx + 104, by + 42);
  ctx.stroke();
  if (!state.flags.boxOpen) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(bx + 52, by + 42, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1a0c';
    ctx.beginPath();
    ctx.arc(bx + 52, by + 42, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(bx + 49, by + 42, 6, 10);
  } else {
    // The lid stands open; a folded paper glows inside.
    ctx.fillStyle = '#f3e2c2';
    ctx.beginPath();
    ctx.moveTo(bx + 8, by + 6);
    ctx.lineTo(bx + 52, by - 26);
    ctx.lineTo(bx + 96, by + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7ead0';
    ctx.fillRect(bx + 18, by + 48, 68, 30);
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(bx + 24, by + 56 + i * 8);
      ctx.lineTo(bx + 80, by + 56 + i * 8);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#f3e2c2';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Resep Nenek', bx + 52, by + 100);
  // Jars of krupuk and coffee beans on the shelf.
  for (let i = 0; i < 2; i += 1) {
    const jx = 1000 + i * 62;
    ctx.fillStyle = 'rgba(220,190,140,0.35)';
    ctx.fillRect(jx, 238, 44, 58);
    ctx.fillStyle = i === 0 ? '#d98a3d' : '#4a2f1d';
    ctx.fillRect(jx + 4, 258, 36, 38);
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(jx - 2, 232, 48, 10);
  }
}

function drawCounter(ctx, state) {
  // The long wooden counter, its top catching the lantern light.
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(90, 470, 1100, 86);
  ctx.fillStyle = PALETTE.counterTop;
  ctx.fillRect(90, 470, 1100, 14);
  ctx.fillStyle = 'rgba(255,200,120,0.25)';
  ctx.fillRect(90, 470, 1100, 3);
  ctx.fillStyle = PALETTE.woodDark;
  for (let x = 150; x < 1190; x += 120) ctx.fillRect(x, 484, 4, 72);
  for (const b of state.brush) {
    if (b.y > 470 && b.y < 556) stroke(ctx, b.x, b.y, b.w, '#5a3418', b.a);
  }
  // Toples bumbu: spice jars on the counter, left side.
  for (let i = 0; i < 3; i += 1) {
    const jx = 160 + i * 58;
    const jy = 424;
    ctx.fillStyle = 'rgba(230,200,150,0.4)';
    ctx.beginPath();
    ctx.ellipse(jx + 16, jy + 46, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(jx, jy, 32, 46);
    ctx.fillStyle = ['#b8442c', '#d9a441', '#7a4a26'][i];
    ctx.fillRect(jx + 3, jy + 18, 26, 28);
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(jx - 2, jy - 6, 36, 10);
  }
  // Ketel: the brass kettle, steaming when the tea is on.
  const kx = 600;
  const ky = 470;
  ctx.fillStyle = '#c99327';
  ctx.beginPath();
  ctx.ellipse(kx, ky - 26, 34, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5f16';
  ctx.beginPath();
  ctx.ellipse(kx, ky - 44, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5f16';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(kx + 30, ky - 30);
  ctx.quadraticCurveTo(kx + 58, ky - 44, kx + 52, ky - 58);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(kx - 30, ky - 30);
  ctx.quadraticCurveTo(kx - 52, ky - 48, kx - 40, ky - 60);
  ctx.stroke();
  // Coffee dripper beside the kettle: cloth filter on a stand.
  const dx = 836;
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(dx - 24, 470);
  ctx.lineTo(dx - 24, 424);
  ctx.moveTo(dx + 24, 470);
  ctx.lineTo(dx + 24, 424);
  ctx.stroke();
  ctx.fillStyle = '#f3e2c2';
  ctx.beginPath();
  ctx.moveTo(dx - 26, 424);
  ctx.lineTo(dx + 26, 424);
  ctx.lineTo(dx + 12, 452);
  ctx.lineTo(dx - 12, 452);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.beginPath();
  ctx.ellipse(dx, 430, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c99327';
  ctx.fillRect(dx - 16, 452, 32, 18);
  // Radio on the counter, between the kettle and the coffee dripper,
  // humming keroncong under the wayang.
  const rx = 690;
  ctx.fillStyle = '#6b3a1e';
  ctx.fillRect(rx, 428, 84, 42);
  ctx.fillStyle = '#2c1a0c';
  ctx.beginPath();
  ctx.arc(rx + 20, 449, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffca66';
  ctx.fillRect(rx + 42, 438, 34, 8);
  ctx.strokeStyle = '#2c1a0c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rx + 70, 428);
  ctx.lineTo(rx + 92, 396);
  ctx.stroke();
  if (state.flags.radioOn) {
    ctx.fillStyle = '#ffca66';
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(state.time * 4);
    ctx.beginPath();
    ctx.arc(rx + 92, 396, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawStove(ctx, state) {
  // Kompor: the old stove with its wok. Cold and dark until oil and a match wake it.
  const sx = 330;
  const sy = 470;
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(sx, sy, 210, 86);
  ctx.fillStyle = '#4a4440';
  ctx.fillRect(sx, sy, 210, 10);
  ctx.fillStyle = '#1c1a18';
  ctx.fillRect(sx + 14, sy + 20, 182, 46);
  // Burner ring.
  ctx.fillStyle = '#171514';
  ctx.beginPath();
  ctx.arc(sx + 105, sy + 42, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6a625c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(sx + 105, sy + 42, 40, 0, Math.PI * 2);
  ctx.stroke();
  if (state.flags.stoveLit) {
    // Blue-orange flame licking the wok.
    const fl = 0.8 + 0.2 * Math.sin(state.time * 11);
    glow(ctx, sx + 105, sy + 30, 90, '#ff9d2e', 0.55 * fl);
    ctx.fillStyle = '#ff7a1e';
    for (let i = 0; i < 7; i += 1) {
      const fx = sx + 70 + i * 12;
      const fh = 16 + 10 * Math.abs(Math.sin(state.time * 9 + i * 1.3));
      ctx.beginPath();
      ctx.ellipse(fx, sy + 30 - fh / 2, 6, fh / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 5; i += 1) {
      const fx = sx + 78 + i * 14;
      const fh = 10 + 6 * Math.abs(Math.sin(state.time * 12 + i));
      ctx.beginPath();
      ctx.ellipse(fx, sy + 30 - fh / 2, 4, fh / 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (state.flags.stoveOiled) {
    ctx.fillStyle = '#8a6a2a';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('minyak tanah — ready for a match', sx + 105, sy + 78);
  }
  // Wajan: the wok, blackened by a hundred nights.
  const wx = sx + 105;
  const wy = sy - 8;
  ctx.fillStyle = '#17130f';
  ctx.beginPath();
  ctx.ellipse(wx, wy, 86, 26, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#241c14';
  ctx.beginPath();
  ctx.ellipse(wx, wy, 86, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0c0906';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(wx - 84, wy);
  ctx.lineTo(wx - 118, wy - 22);
  ctx.stroke();
  if (state.flags.dishMie) {
    // Mie Goreng piled in the wok: golden noodles, shallots, a chilli.
    ctx.fillStyle = '#e8a83c';
    for (let i = 0; i < 14; i += 1) {
      const nx = wx - 58 + ((i * 37) % 116);
      const ny = wy - 8 - ((i * 13) % 12);
      ctx.beginPath();
      ctx.ellipse(nx, ny, 12, 3.4, (i % 3) - 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#b8442c';
    ctx.fillRect(wx - 30, wy - 16, 14, 4);
    ctx.fillRect(wx + 12, wy - 12, 12, 4);
    ctx.fillStyle = '#7a9a3d';
    ctx.fillRect(wx - 6, wy - 18, 10, 3);
  } else if (state.flags.stoveLit) {
    ctx.fillStyle = 'rgba(232,168,60,0.25)';
    ctx.beginPath();
    ctx.ellipse(wx, wy - 4, 60, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFloorProps(ctx, state) {
  // The floor: packed earth and old planks, brushed and worn.
  const g = ctx.createLinearGradient(0, FLOOR_TOP, 0, H);
  g.addColorStop(0, PALETTE.floorLight);
  g.addColorStop(1, PALETTE.floor);
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_TOP, W, H - FLOOR_TOP);
  for (const b of state.brush) {
    if (b.y > FLOOR_TOP) stroke(ctx, b.x, b.y, b.w, '#241608', b.a);
  }
  ctx.fillStyle = 'rgba(255,200,120,0.10)';
  ctx.fillRect(0, FLOOR_TOP, W, 4);
  // Cooler: the blue ice box with the morning's fish.
  const cx = 86;
  const cy = 554;
  ctx.fillStyle = '#2e6f7a';
  ctx.fillRect(cx, cy, 132, 96);
  ctx.fillStyle = '#3d8a96';
  ctx.fillRect(cx, cy, 132, 14);
  ctx.fillStyle = '#d9eef2';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ES • IKAN', cx + 66, cy + 52);
  ctx.strokeStyle = '#1c4a52';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx, cy, 132, 96);
  if (!state.flags.fishTaken) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(cx + 66, cy + 76, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Karung beras: the rice sack, lifted a little so its top reads above the
  // dialogue box; behind it hides the oil can.
  ctx.save();
  ctx.translate(0, -12);
  const rx = state.flags.sackMoved ? 700 : 668;
  ctx.fillStyle = '#b89a6a';
  ctx.beginPath();
  ctx.moveTo(rx, 662);
  ctx.quadraticCurveTo(rx - 8, 600, rx + 22, 576);
  ctx.quadraticCurveTo(rx + 60, 560, rx + 96, 576);
  ctx.quadraticCurveTo(rx + 122, 600, rx + 114, 662);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5f36';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx + 10, 640);
  ctx.quadraticCurveTo(rx + 58, 628, rx + 106, 640);
  ctx.moveTo(rx + 14, 610);
  ctx.quadraticCurveTo(rx + 58, 600, rx + 102, 610);
  ctx.stroke();
  ctx.fillStyle = '#5a4020';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BERAS', rx + 58, 636);
  // The oil can, revealed once the sack is moved aside.
  if (state.flags.sackMoved && !state.flags.oilTaken) {
    const ox = 660;
    const oy = 640;
    const glint = 0.5 + 0.5 * Math.sin(state.time * 3);
    glow(ctx, ox, oy - 20, 34, '#ffe9a8', 0.3 + 0.3 * glint);
    ctx.fillStyle = '#7a1e1e';
    ctx.fillRect(ox - 16, oy - 44, 34, 44);
    ctx.fillStyle = '#a03d2d';
    ctx.fillRect(ox - 16, oy - 44, 34, 8);
    ctx.strokeStyle = '#4a1010';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ox + 16, oy - 36);
    ctx.lineTo(ox + 30, oy - 48);
    ctx.stroke();
  }
  ctx.restore();
  // Karung gula: the sugar sack with Mimi asleep on top, lifted so the cat
  // reads clearly above the dialogue box.
  ctx.save();
  ctx.translate(0, -18);
  const gx = 1052;
  ctx.fillStyle = '#cbb27a';
  ctx.beginPath();
  ctx.moveTo(gx, 662);
  ctx.quadraticCurveTo(gx - 10, 596, gx + 26, 570);
  ctx.quadraticCurveTo(gx + 70, 552, gx + 112, 570);
  ctx.quadraticCurveTo(gx + 140, 596, gx + 130, 662);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6f42';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx + 12, 640);
  ctx.quadraticCurveTo(gx + 66, 626, gx + 120, 640);
  ctx.stroke();
  ctx.fillStyle = '#5a4020';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.flags.sugarTaken ? 'GULA • kosong' : 'GULA', gx + 66, 634);
  ctx.restore();
}

function drawTable(ctx, state) {
  // Pak Darma's table, dressed with a batik cloth, waiting for three dishes.
  const tx = 880;
  const ty = 500;
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(tx, ty, 300, 16);
  ctx.fillStyle = PALETTE.cloth;
  ctx.beginPath();
  ctx.moveTo(tx + 8, ty + 14);
  ctx.lineTo(tx + 292, ty + 14);
  ctx.lineTo(tx + 282, 620);
  ctx.lineTo(tx + 18, 620);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c98a3d';
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(tx + 40 + i * 55, ty + 60, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx + 40 + i * 55, ty + 60, 5, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.cloth;
    ctx.fill();
    ctx.fillStyle = '#c98a3d';
  }
  // A small oil lamp on the table, the warmest light in the room.
  glow(ctx, tx + 150, ty - 30, 110, '#ffb347', 0.5);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(tx + 142, ty - 26, 16, 26);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(tx + 150, ty - 38, 12, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.ellipse(tx + 150, ty - 38, 5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // The served dishes appear here, one by one.
  const dishes = [
    { served: state.flags.servedTea, x: tx + 52, color: '#c96a1e', label: 'teh' },
    { served: state.flags.servedMie, x: tx + 150, color: '#e8a83c', label: 'mie' },
    { served: state.flags.servedKopi, x: tx + 248, color: '#3a2412', label: 'kopi' },
  ];
  for (const d of dishes) {
    if (!d.served) continue;
    ctx.fillStyle = '#f3e2c2';
    ctx.beginPath();
    ctx.ellipse(d.x, ty - 4, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.color;
    ctx.beginPath();
    ctx.ellipse(d.x, ty - 6, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (d.label === 'teh') {
      ctx.fillStyle = 'rgba(243,226,194,0.8)';
      ctx.fillRect(d.x - 3, ty - 24, 6, 20);
    }
  }
}

function drawSteamAndFireflies(ctx, state) {
  // Steam rises from the wok and the kettle, drifting in the lantern light.
  for (const p of state.steam) {
    const a = clamp(1 - p.age / p.life, 0, 1) * 0.35;
    ctx.fillStyle = `rgba(230,225,210,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(p.x + Math.sin(p.age * 3 + p.seed) * 8, p.y, p.r * (1 + p.age), 0, Math.PI * 2);
    ctx.fill();
  }
  // Fireflies drift over the yard outside.
  for (const f of state.fireflies) {
    const a = 0.25 + 0.55 * Math.abs(Math.sin(state.time * 1.4 + f.seed));
    glow(ctx, f.x, f.y, 10, '#d9f29a', a * 0.5);
    ctx.fillStyle = '#e8ffb0';
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

/** Paint the whole warung for this frame. Characters are drawn by character.js after this. */
export function drawScene(ctx, state) {
  drawSky(ctx, state);
  drawWallAndRoof(ctx, state);
  drawStringLights(ctx, state);
  drawMenuBoard(ctx);
  drawWayang(ctx, state);
  drawShelf(ctx, state);
  drawCounter(ctx, state);
  drawStove(ctx, state);
  drawFloorProps(ctx, state);
  drawTable(ctx, state);
  drawSteamAndFireflies(ctx, state);
  // Vignette: the night presses in at the edges, the warung glows at the centre.
  const v = ctx.createRadialGradient(W / 2, H / 2, 280, W / 2, H / 2, 760);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(6,10,14,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

/** Advance steam and fireflies; called once per frame from the main loop. */
export function updateAmbience(state, dt) {
  // A new puff every few frames while the stove is lit or tea is brewing.
  if ((state.flags.stoveLit || state.flags.dishTea) && state.rng() < dt * 14) {
    const fromWok = state.flags.stoveLit && state.rng() < 0.7;
    state.steam.push({
      x: fromWok ? 435 + (state.rng() - 0.5) * 60 : 600 + (state.rng() - 0.5) * 30,
      y: fromWok ? 440 : 430,
      r: 4 + state.rng() * 5,
      age: 0,
      life: 1.6 + state.rng() * 1.2,
      seed: state.rng() * 6,
    });
  }
  for (let i = state.steam.length - 1; i >= 0; i -= 1) {
    const p = state.steam[i];
    p.age += dt;
    p.y -= dt * 42;
    if (p.age >= p.life) state.steam.splice(i, 1);
  }
  if (state.fireflies.length < 7 && state.rng() < dt * 2) {
    state.fireflies.push({
      x: 60 + state.rng() * 1160,
      y: 90 + state.rng() * 200,
      seed: state.rng() * 6,
      vx: (state.rng() - 0.5) * 14,
      vy: (state.rng() - 0.5) * 8,
    });
  }
  for (const f of state.fireflies) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < 20 || f.x > 1260) f.vx *= -1;
    if (f.y < 60 || f.y > 320) f.vy *= -1;
  }
  // The wayang settles back to still after its swing.
  if (state.wayangSwing > 0) {
    state.wayangSwing -= dt;
    state.wayangAngle = Math.sin(state.wayangSwing * 6) * 0.35 * Math.max(0, state.wayangSwing);
    if (state.wayangSwing <= 0) state.wayangAngle = 0;
  }
}
