# The Last Order at Warung Senja

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Rahullpc/point-and-click-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Rahullpc/point-and-click-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click culinary mystery set in a night warung in Indonesia. You are
Raka, a young cook who has inherited his grandmother's warung on its very last
night before it closes forever. A mysterious customer, Pak Darma — an old
wayang dalang — orders Nenek's three last dishes. Cook all three, serve them,
and learn why he really came.

## How to play

- **Click a hotspot** — Raka walks there and uses it at once. Hover a hotspot
  to see its name and what the click will do.
- **Arrow keys / A D** — walk. **Space / Enter** — use the nearest hotspot.
- **H** — show every hotspot label. **Esc** — pause menu. **M** — mute.
- **Click an inventory item** to select it; the strip is always visible.

## The three dishes

1. **Es Teh Manis** — the sugar jar is empty and Mimi the cat sleeps on the
   sugar sack. A fish from the cooler will change her mind.
2. **Mie Goreng** — the kompor is cold and dry. Minyak tanah hides behind the
   rice sack; a match wakes the flame.
3. **Kopi Tubruk** — Nenek's recipe box is locked. The key hangs behind the
   wayang puppet.

Serve each dish to Pak Darma — he remembers every one — and the warm ending
follows the third.

## Tech

- Plain static files under `game/` — no build step, no network, no external
  images or fonts. All art is drawn in code on a 2D canvas (1280×720); all
  sound is synthesized live with WebAudio.
- Serve locally with `node serve.ts` and open http://localhost:8080.
- Screenshots: `?shot=cover|puzzle|cook|ending` stages each scene
  deterministically (fixed seed).
