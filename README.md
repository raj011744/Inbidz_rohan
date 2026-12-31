# Rohan Sharma: Art Beyond Dimensions

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # enquiry, crop and unit logic
npm run build
```

## Adding artwork

Put images in `public/artworks` and add one entry per piece to `src/data/artworks.ts`. Crop each image to the work itself:
the gallery's one wall takes exactly the size you enter. Sizes now are estimates from the photographs and are shown as
"approx."; put in the real ones with `measured: true` to drop that word. Relief and sculpture stand on a plinth as a
transparent cut-out (`cutout`). `wallArt` in the same file is the four pieces on the homepage wall
(3:2 images in `public/artworks/walk`).

Every Enquire button opens a WhatsApp chat with the number in `src/lib/enquiry.ts`.

## Hidden for now

- Design your canvas: set `showDesigner` to `true` in `src/lib/features.ts`.
- The studio room from the first homepage animation: `src/components/journey/Studio.tsx`, not imported anywhere.

## Logo

`src/components/Logo.tsx` on the site; files to share are in `public/brand`.

## Enquiries

The commission form opens a WhatsApp chat with Inbidz, with the enquiry already written. The visitor presses send, and can
attach images there. Change the number in `WHATSAPP_NUMBER` in `src/lib/enquiry.ts`. The site has no server code or storage.
