# Landing Page Showcase

I brought six separate landing-page demos together in one GitHub Pages showcase. I made the home page a simple directory; each demo opens at its own `/demo1/` through `/demo6/` address.

## Run locally

I use Node.js and npm for the main React showcase and the three React demos.

```powershell
npm ci
npm run dev
```

## Deploy

I deploy the root showcase and all six demo pages with the GitHub Actions workflow in `.github/workflows/pages.yml`. The workflow builds the React projects, copies the static pages, and publishes them together to GitHub Pages.
