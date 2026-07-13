# Mystery Mailroom Asset Replacement Notes

These placeholder assets are intentionally lightweight SVGs so the game can load quickly during MVP development and on school devices.

Suggested replacement flow:

1. Keep the current folder names and file names where possible so source code does not need to change.
2. Replace the SVG placeholders in `public/assets/images/` with Gemini-generated PNG, WebP, or SVG art at the same path.
3. Preserve the same art categories:
   - `logos/` for title cards and branding
   - `backgrounds/` for scene art
   - `textures/` for paper grain, shadows, and reusable overlays
   - `icons/` for buttons, badges, and UI markers
   - `ui/` for frame art and panels
4. If a replacement needs a different size, keep the visual center and transparent margins consistent so the layout stays stable on iPads and Chromebooks.
5. Use the same cozy paper-cutout look: layered shapes, warm edges, friendly contrast, and clear silhouettes.

Recommended future asset set:

- Main title art with a cleaner hand-cut paper look
- Monster portrait sheets for recipients
- Neighborhood background cards for each zone
- Sticker-book art for collectibles
- Badge icons for achievements
- Delivery-item sprites with transparent backgrounds

This note can stay in sync with the game without code changes as long as file paths remain stable.
