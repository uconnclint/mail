# Swish!

Solve the math, time the shot, beat the defender, nothing but net.

## Run

From this folder:

```bash
python3 -m http.server 4177
```

Then open:

```text
http://localhost:4177/
```

The game uses Phaser 3.88.2 from the CDN and plain `<script defer>` tags. No build step or npm install is required.

## Current Build

- Full scene flow: boot, title, difficulty select, game, halftime, results, shop.
- Math generation for Rookie, Varsity, and All-Star.
- Shot clock, answer buttons, keyboard controls, power meter, defender timing, arcade-physics ball shots.
- Swish, bank, block, miss, turnover, scoring, halftime, and final stats.
- Coin economy and cosmetic shop with localStorage persistence.
- Generated placeholder art/textures and procedural audio tones, so the game runs before final Gemini/audio assets exist.

## Asset Replacement

BootScene currently generates the image keys at runtime:

- `player_idle`, `player_shoot`, `defender_idle`, `defender_block`
- `basketball`, `hoop`, `coin`, `confetti_particle`
- `bg_court`, `bg_title`, `bg_locker`
- `court_neon`, `court_blacktop`, `court_space`
- jersey and shoe thumbnails from `ShopData`

When final assets are ready, replace the generated texture section in `src/scenes/BootScene.js` with matching `this.load.image(...)` calls and keep the same texture keys so the rest of the game does not need to change.
