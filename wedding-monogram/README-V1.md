# Deo & Romalyn — Wedding monogram

Local Remotion project for a 20-second, 1920×1080, 30fps silent wedding loop. No website files or online deployment are involved.

## Deliverables

- `exports/Deo-Romalyn-Wedding-Monogram-1080p.mp4`
- `exports/Deo-Romalyn-Monogram-Still.png`
- `exports/Deo-Romalyn-Names-Still.png`
- `exports/Deo-Romalyn-Canva-Assets.zip`
- `exports/Deo-Romalyn-Remotion-Source.zip`
- `CANVA-GUIDE.md`

## Edit and render

Requires Node.js 24 or later and Chrome. All visual assets are included; no image generation account or paid stock service is needed to re-render.

```powershell
npm ci
npm run dev
```

Open the local Studio address printed in the terminal. Main animation: `src/Monogram.jsx`. Outlined name paths and target letter positions: `src/lettering.json`. Composition length: `src/index.jsx`.

```powershell
npm run lint
npm run preview
npm run render
npm run verify
```

`npm run preview` renders ten full-resolution review frames and the two delivery stills. `npm run render` exports H.264/yuv420p at CRF 18. The renderer uses installed Chrome on Windows; otherwise set `CHROME_PATH` to your browser executable. If none is supplied, Remotion can download its own headless browser.

`npm run assets` recreates the web assets and outlined lettering from the included `source-art` masters, bundled font, and photo files. It also rewrites `src/lettering.json`; save any manual lettering edits first. Asset preparation uses Sharp and Fontkit. The font is Cormorant Garamond Regular, bundled under the SIL Open Font License in `public/assets/fonts/OFL-LICENSE.txt`.

All motion is based on the current frame. There are no CSS animations, external image URLs, audio streams, or random effects. Frame 0 and frame 599 both show the same ivory background.

## Provenance

Couple photographs are copied from the owner's invitation project and are not AI edited. Eight floral cutouts were made with the built-in image-generation tool; prompts and native filenames are listed in `generated-assets.json`. Native masters are retained in `source-art`. The 2048px delivery exports are scaled from the generated masters, with alpha preserved. Corner bouquets reuse these same assets.

Remotion implementation references: [interactivity](https://www.remotion.dev/docs/studio/interactivity-best-practices) and [renderMedia](https://www.remotion.dev/docs/renderer/render-media).
