# NEPAL 77 — Explore Nepal, One District at a Time

A React + Vite travel checklist for exploring all 77 districts of Nepal across the seven provinces.

## Features
- Browse and search all 77 districts, grouped by province
- Curated starter list of destinations for each district
- Interactive Nepal map with district-centre pins
- Mark districts and individual destinations as visited
- Journey dashboard with province-by-province progress
- Progress saved in your browser using localStorage
- Responsive layout for desktop and mobile

## Run locally
```bash
npm install
npm run dev
```

## Deploy to GitHub Pages
The included GitHub Actions workflow builds and deploys the site on pushes to `main`.

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Push to `main` (or run the workflow manually from the Actions tab).
4. Your site will be published at https://thebibekkoirala.github.io/nepal-77/

## Notes
- Map pins represent approximate district centres, not official administrative boundary polygons.
- Destination lists are a curated starting point and should be expanded and fact-checked before being treated as a complete tourism directory.
- Visit progress is stored locally in the browser on the device where it is recorded.