# Deo & Romalyn wedding invitation

Two portrait pages, each exactly **1205 × 2208 pixels**.

- Page 1: wedding invitation, December 23, 2026, 9:00 AM, ceremony and reception venues, location, and dress code.
- Page 2: 17 Ninong and 15 Ninang, preserving the current website names and order.

The website link and the phrase "Reception to follow" are omitted as requested. The confirmed 9:00 AM time is presented as the ceremony time. No separate reception time was supplied.

## Files

Use the two PNGs for sharing or uploading into Canva. The combined PDF has two pages in the same proportions, tagged for a 300 dpi print size of approximately 4.02 × 7.36 inches per page. No bleed or crop marks are added. The SVGs contain the same design with outlined lettering and a relative link to the floral PNG in ../assets/. Keep the output and assets folders together when opening these SVGs.

The flowers and four color swatches use pastel pink, pastel blue, pastel green, and pastel lavender on a warm ivory background. Artwork was created and recolored with the built-in Imagegen tool, then the exact names and details were typeset separately to prevent spelling errors. The final PNG pages are 1205 × 2208 with text rendered from vector outlines at the final size.

## Edit the design

The blank floral background is in assets/. Text content and placement are in source/content.json and source/build.mjs. Font files and licenses are in assets/fonts/. Fonts are Cormorant Garamond, Cormorant Garamond Medium Italic, and Manrope. Main text color: #35483C. Sage labels: #79866E. Ivory: #FFF9F2.

The PNG and PDF are finished layouts. To edit wording in Canva, place the blank background on a custom 1205 × 2208 design and add text using the fonts above. For exact reproduction, use the source script; SVG lettering is outlined rather than editable typed text.

```sh
npm install
npm run build
```

To recreate the PDF, run source/make_pdf.py with Python, reportlab, and pypdf installed. Recheck the names and event details before sharing any revised version.
