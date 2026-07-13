# Block Party

Block Party is a Three.js voxel building sandbox for K-4 geometry, measurement, and spatial reasoning practice.

## Run Locally

From this repository root:

```bash
python3 -m http.server 4174 --directory block-party
```

Then open:

```text
http://localhost:4174/
```

The app uses pinned Three.js r128 and OrbitControls browser scripts, with local cached copies in `js/lib/` and CDN URLs kept as fallbacks. All gameplay code is plain browser JavaScript.

## What Is Implemented

- Title screen and grade-band picker
- 16 by 16 Three.js building grid
- Left-click or tap block placement
- Block face placement and erase mode
- Right-drag or Orbit tool camera controls
- Grade-filtered color palettes
- Undo stack
- Live stats panel
- Challenge card deck with 30 challenge definitions
- Challenge completion, stat highlighting, and confetti
- Local save/load with screenshots
- Web Audio API placeholder sounds

## Asset Swaps

Placeholder visuals are generated in CSS, inline SVG, and Three.js. Final Gemini images can be placed in `assets/images/` and wired into the UI without touching world logic.
