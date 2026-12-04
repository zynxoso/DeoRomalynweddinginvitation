# Deo & Romalyn — Garden Editorial

This revised design opens with full-screen photographs, then becomes a floral monogram on textured ivory paper. All files are local. No subscription or paid stock is required.

## Start in Canva

Create a 1920 × 1080 video or presentation. Upload the PNG files from this package. Use the finished MP4 when you want the exact animation. To rearrange the artwork, build a page from the separate objects below. The MP4 itself has no editable layers.

The two reference stills show the photograph opening and the monogram hold. The individual flowers are movable and resizable transparent images; the petals are not separate vector shapes. Lettering SVGs contain outlined paths so their appearance does not depend on installed fonts.

## Text and colors

Exact editable text: **Deo & Romalyn**. Initials: **D & R**. No date.

Font: **Cormorant Garamond Medium Italic**, weight 500. If Canva does not offer this weight, use Cormorant Garamond Italic or the supplied outlined lettering. The font file and its SIL Open Font License are included for compatible editing apps; font upload availability in Canva depends on your account.

| Use | Color |
|---|---|
| Main lettering | #344D40 |
| Photo lettering | #FFFCF3 |
| Gold ampersand | #A78B5A |
| Fine gold lines | #B79C6B |
| Paper center | #FFFDF4 |
| Ivory paper | #F1F0E3 |
| Sage paper edge | #D6DFCA |

Flowers supply blush pink, soft peach, butter yellow, and lavender. The artwork has soft watercolor edges; there are no rectangular backgrounds on the floral PNGs.

## Monogram page: layer order, bottom to top

Coordinates below use the 1920 × 1080 page, measured from its top-left corner. Width and height include transparent padding.

| Layer | File | Placement |
|---|---|---|
| 1 | backgrounds/garden-paper.png | Full page, 1920 × 1080 |
| 2 | arrangements/botanical-impression.png | Full page, 1920 × 1080; opacity already included |
| 3 | ornaments/open-gold-oval.png | Full page, 1920 × 1080; opacity 80% |
| 4 | arrangements/lower-left-bouquet.png | Full page, 1920 × 1080; transparent canvas |
| 5 | arrangements/upper-right-bouquet.png | Full page, 1920 × 1080; transparent canvas |
| 6 | ornaments/fine-ribbon.png | Full page, 1920 × 1080; opacity 75% |
| 7 | lettering/intertwined-monogram.png | x 580, y 220, width 780, height 620 |

The large flowers deliberately extend beyond the screen edges. Names and initials remain inside the 96px safe margin. The bouquets reproduce the held composition at frame 390 (13 seconds). To change their arrangement, use the eight individual images in florals/ instead. The precise per-element placements, sizes, and rotations are in floral-layout.json.

## Photograph opening

Place photos/garden-bench.jpg full page with a centered crop, then add backgrounds/photo-shade.png full page. Add lettering/full-names-ivory.png at x 335, y 720, width 1250, height 260. For the second photograph, use photos/pine-road.jpg. Keep both faces visible when adjusting the crop. High-resolution originals are included and have no AI face edits.

## Animation timing

- 0–4 seconds: garden-bench photograph with ivory names and a subtle zoom.
- About 4–7 seconds: dissolve into the pine-road photograph.
- About 6–10.5 seconds: ivory paper and flowers appear; the names contract into the initials while the gold oval draws around them.
- 10.5–17 seconds: hold the floral monogram with slight botanical movement.
- 17–20 seconds: dissolve back to the opening photo and restore the full names.

The first and final source frames are identical. Remotion drives each frame of the lettering movement. Canva can recreate simple fades, but use the source project to preserve the precise names-to-monogram transition.

## Included artwork

Eight individual transparent florals: four flowers, two branches, and two sprigs. Each PNG is 2048px on its longest edge. These are prepared exports from the supplied generated artwork, whose native originals are retained in the source project. Also included: two assembled bouquets, botanical impression, textured background, photo shading, gold oval and ribbon, six lettering PNG/SVG pairs, both full-resolution photos, reference stills, and the font license.

## Render again

The separate Remotion source ZIP includes the project and lockfile. Install Node.js compatible with package.json, run `npm ci`, then `npm run render`. It uses an installed Google Chrome browser. If Chrome lives elsewhere, set `CHROME_PATH` to its executable. Run `npm run dev` for the editor and `npm run preview` for stills. Rendering is local and requires no billing setup.
