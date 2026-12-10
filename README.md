# Landing Page Showcase

I brought six separate landing-page demos together in one GitHub Pages showcase. The home page is a minimal radial menu: I link each circle to a demo, and every demo opens in its own tab.

## Run locally

I use Node.js and npm for the main React showcase and the three React demos.

```powershell
npm ci
npm run dev
```

## Deploy

I deploy the root showcase and all six demo pages with the GitHub Actions workflow in `.github/workflows/pages.yml`. The workflow builds the React projects, copies the static pages, and publishes them together to GitHub Pages.
