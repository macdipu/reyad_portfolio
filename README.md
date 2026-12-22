# Portfolio: Md. Reyad Chowdhury

Single-page static site built with Astro and Tailwind CSS.

```
npm install
npm run dev       # local preview
npm run assets    # rebuild the public CV PDF and share image (needs Chrome or Edge)
npm run build     # type check and build to dist/
```

## Changing text

Each section's text is in `src/features/<section>/<section>.data.ts`. Page title,
description and menu are in `src/shared/config/site.ts`. After a change run
`npm run assets`, so the CV matches the site, then `npm run build`.

## Animation and 3D

- `src/shared/motion/scene.ts`: Three.js entries that form the tick and the ledger
- `src/shared/motion/reveals.ts`: GSAP scroll animations
- `src/shared/motion/index.ts`: starts both after the page has loaded

Visitors who ask their device for reduced motion get a still tick and no movement.

## Changing the photo

Replace `public/reyad-chowdhury.webp` with a 4:5 portrait, or change `photo` in
`src/features/hero/hero.data.ts`.

## Publishing

`.github/workflows/deploy.yml` checks and builds every push and pull request, and
publishes `main` to GitHub Pages. In the repository choose Settings, Pages, Source:
GitHub Actions. The site address and subfolder are set automatically, including for a
custom domain added there.

On another host set `SITE_URL` to the final address, run `npm run build` and serve `dist`.

## Privacy

The original CV in the project root holds a phone number and referee details. It is
in `.gitignore`. Never move it to `public/`.
