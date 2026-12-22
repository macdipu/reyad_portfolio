# Portfolio: Md. Reyad Chowdhury

Single-page static site built with Astro and Tailwind CSS.

```
npm install
npm run dev       # local preview
npm run assets    # rebuild the share image (needs Chrome or Edge)
npm run build     # type check and build to dist/
```

## Changing text

Each section's text is in `src/features/<section>/<section>.data.ts`. Page title,
description and menu are in `src/shared/config/site.ts`. After a change run
`npm run build`.

The downloadable CV is `public/Md-Reyad-Chowdhury-CV.pdf`. It is a copy of the full CV
with the phone number, postcode and referee details removed. When the CV changes, replace
this file with a new cleaned copy and update the matching data files.

## Design, 3D and animation

- Colours, fonts and shared sizes: `src/shared/styles/global.css`
- `src/shared/components/Rosette.astro`: the engraved seal pattern used across the site
- `src/shared/motion/sections.ts`: one block of motion per section
- `src/features/experience/career.ts`: staircase with one step per month, built from the
  `start` and `end` dates in `experience.data.ts`; the current role grows by itself
- `src/features/credentials/papers.ts`: spiral with one tread per CA paper

Visitors who ask for reduced motion get the same content, standing still.

INTAXBD facts are in `src/features/intaxbd/intaxbd.data.ts` and come from intaxbd.com.

## Changing the photo

Replace `reyad-chowdhury.webp` (1024 pixels wide) and `reyad-chowdhury-small.webp`
(640 pixels wide) in `public/`, and check the size in `src/features/hero/hero.data.ts`.

## Publishing

`.github/workflows/deploy.yml` checks and builds every push and pull request, and
publishes `main` to GitHub Pages. In the repository choose Settings, Pages, Source:
GitHub Actions. The site address and subfolder are set automatically, including for a
custom domain added there.

On another host set `SITE_URL` to the final address, run `npm run build` and serve `dist`.

## Privacy

The original CV in `docs/` holds a phone number and referee details. That folder is in
`.gitignore`. Never move the original to `public/`.
