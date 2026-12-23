# Landing Page Showcase

I keep my landing pages here, together on one GitHub Pages site. A figure made of dust opens the page and then stands behind the row of pages. I drag the row or the bead in the top bar to move between them, and every page opens in its own tab. In the footer he does what you press.

**Live:** https://playzae.github.io/landing-page-showcase/

## Run it

I use Node.js 22 or newer.

```powershell
npm ci
npm run site
npm run preview
```

`npm run site` builds the front page and every demo into `site/`, exactly as GitHub Pages serves them. `npm run preview` then opens it at http://localhost:5210. When only the front page changed, `npm run site -- front` is enough.

## Add a page

1. I put it in `demos/demo8/`. A page with a `package.json` is built, a plain `index.html` is copied.
2. I save a 1200 x 750 picture of it as `public/shots/demo8.webp`.
3. I add a line to `src/demos.ts`.

## Deploy

Pushing to `main` runs `.github/workflows/pages.yml`, which runs `npm run site` and publishes `site/`.

## Credits

- The figure is the engine of [Particle Agent](https://21st.dev/@movin/components/particle-agent) by @movin, changed for this page.
- The row follows [Coverflow Carousel](https://21st.dev/@ruixen.ui/components/coverflow-carousel) by @ruixen.ui.
- SpaceBuds Pro is an unofficial concept, not affiliated with oraimo. Its arms, music and sounds are credited on the page and in `demos/demo7/public/audio/CREDITS.md`.
