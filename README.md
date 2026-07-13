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

## DreamHost Deployment

1. Run `npm install`.
2. Run `npm run build`.
3. Upload the contents of `dist/` to the target DreamHost web directory such as `public_html/mystery-mailroom/`.
4. Because the Vite config uses `base: "./"`, the game can live at the root of a domain or inside a subfolder.
5. If DreamHost caching is enabled, clear the cache after replacing the build.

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

