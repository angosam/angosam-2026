# ANGOSAM Reunion 2026

Event pages with in-browser flyer generation for:

- `/national-reunion`: 2026 ANGOSAM National Convention (28–29 Dec)
- `/sixteens-aniversary`: Set 2016 10th Anniversary Reunion (27 Dec)

Every other path, `/` included, returns 404.

Each page shows a full informational flyer (downloadable) and an "I will be attending" generator. Visitors add a photo, crop it, add their name and optional set year, then download a square 2160×2160 lossless PNG (or share a high-quality JPEG). Photos never leave the browser: everything is drawn on a `<canvas>`.

## Editing details

Every time, venue and title lives in `src/lib/events.ts`. The pages and all four flyers read from it.

## Code map

- `src/lib/flyer/draw.ts`: canvas helpers (bokeh, gingham, laurel, ribbon, bunting, circle text, grain)
- `src/lib/flyer/national.ts`, `picnic.ts`: the four flyer designs (1080 design units, rendered at 2x)
- `src/components/AttendingGenerator.tsx`: upload, crop (react-easy-crop), live preview, export
- `src/components/EventPage.tsx`: page layout, themed per event

## Run

```sh
bun install
bun run dev
```

Deploy on Vercel as a standard Next.js app; no environment variables are needed.

## Photo credits

Free photos from Unsplash (Unsplash License), in `public/photos/`:

- `champagne-pour.jpg`: unsplash.com/photos/IG1VKwKUY7E
- `flute-bokeh.jpg`: unsplash.com/photos/GcvMbeAmI_8
- `picnic-golden.jpg`: unsplash.com/photos/1RWOsCxqe0k
- `picnic-meadow.jpg`: unsplash.com/photos/GyE2Iuk3j9g
