# Mystery Mailroom

Mystery Mailroom is a Phaser-based browser game for grades 3-4. Players inspect goofy monster mail, read clues, listen with Read to Me, and drag deliveries to the correct monster mailbox or special town slot.

## Highlights

- Cozy paper-cutout Monster Town presentation with placeholder SVG assets
- Daily Shift mode with randomized rounds, clue logic, sequencing, cause/effect, and inference
- Local browser save with neighborhood unlocks, badges, and sticker-book collectibles
- Touch-friendly drag and drop for iPads and Chromebooks in landscape
- Sound effects generated in code, so the MVP works even before final audio assets exist
- Read-to-Me support using browser speech synthesis with graceful fallback

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open the local URL shown by Vite in a browser.

## Production Build

```bash
npm run build
```

Vite outputs a static site in `dist/`.

## Cloudflare Workers Deployment

Mystery Mailroom deploys as a Cloudflare Workers static-assets site (moved off DreamHost
during the clint-engine migration — see `wrangler.jsonc`).

1. Run `npm install`.
2. Run `npm run build`. Vite outputs `dist/`, and `public/_headers` rides along into
   `dist/_headers` (Vite copies everything under `public/` verbatim).
3. Preview the build first: `npx wrangler versions upload` (production stays untouched until
   the preview passes a device playtest).
4. Deploy: `npx wrangler deploy`.

Local check before deploying: `npx wrangler dev --port 8805` serves the built `dist/` exactly
as Cloudflare would (confirm `npm run build` has already produced a current `dist/`).

## Placeholder Art And Asset Swaps

- Current placeholder art lives in `public/assets/images/`.
- The asset swap guide is in `docs/asset-replacement-notes.md`.
- Generated sound effects are handled in code by `src/systems/AudioManager.js`.
- Future Gemini-generated art can replace the current placeholders if the file paths stay the same.

Recommended first swaps:

- Replace the title logo and background cards with richer paper-cutout illustrations.
- Add individual monster portrait sprites for each mailbox target.
- Replace generic delivery icons with item-specific mail art.
- Add sticker and badge icon variants for each collectible.

## Project Structure

```text
index.html
public/assets/
src/
  config/
  data/
  scenes/
  systems/
  styles/
  ui/
```

## Future Expansion Ideas

- Easier and harder route difficulty presets
- Teacher dashboard notes exported locally as JSON
- More neighborhoods with new delivery rules
- Larger sequence chains and multi-step detective cases
- Fully illustrated monster portraits and animated paper layers
- Recorded voice narration to replace browser speech synthesis

