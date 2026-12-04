# Garden Editorial — revised wedding monogram

20-second, 1920 × 1080, 30fps H.264 loop. No audio. Full-screen couple photographs transition into oversized italic initials and asymmetrical watercolor flowers on textured paper.

The website is separate and is not modified or deployed by this project. Version one remains available through src/index.jsx and scripts/render.mjs; the default commands now render Garden Editorial.

## Commands

```sh
npm ci
npm run dev
npm run assets:v2
npm run preview
npm run render
npm run lint
npm run verify
npm run package:v2
```

Outputs: exports/v2/. Source: src/Cinematic.jsx. Text outlines: src/lettering-v2.json. Artwork generator: scripts/prepare-v2.mjs. Use the bundled photos and fonts to regenerate assets without the wedding website.

The renderer looks for Google Chrome in standard Windows locations. Set CHROME_PATH if needed. The first and last source frames match exactly; the H.264 encoding may introduce tiny compression differences. All decoration assets appear separately in the Canva package. CANVA-GUIDE-V2.md documents the layout and editable text.

The eight watercolor objects were generated for this project, with native artwork and prompt records in source-art/ and generated-assets.json. Photos remain the couple's supplied images. Font licensing is included in public/assets/fonts/OFL-LICENSE.txt. No external runtime images, audio, API keys, or paid stock are required.
