# HARDIK — Musician Boy Portfolio

A static, zero-dependency HTML/CSS/JavaScript portfolio featuring an editorial black-and-red hero layout, a 238-frame scroll-driven `<canvas>` animation, and an interactive hexagonal social media panel.

## Project Structure

- `index.html` — Page markup for the sticky scroll stage, background `PORTFOLIO` wordmark, hero identity, and hexagonal social media panel.
- `styles.css` — Black-and-red editorial styling, portrait silhouette masking, hover/touch tile transitions, and responsive breakpoints (desktop, tablet, mobile).
- `scroll-sequence.js` — Progressive stride preloader, async `img.decode()` warming, exponential scroll damping, and sub-frame canvas blending across all 238 PNG frames.
- `social-panel.js` — Interactive click handling and `SOCIAL_LINKS` configuration for the 7-tile hexagonal social panel.
- `Subject_transforms_between_refer_48c92f97_1080p-ezgif-split/` — 238 1920×1080 PNG animation frames (`ezgif-frame-001.png` through `ezgif-frame-238.png`).
- `launch-browser.ps1` — Windows local development helper script (not used in production).

## Running Locally

Because the browser loads 238 PNG frames and stylesheets, serve the project over a local HTTP server rather than opening `index.html` over `file://`:

```powershell
# Using Node.js (or run .\launch-browser.ps1 on Windows)
npx --yes serve . -l 4173
```

Then open `http://127.0.0.1:4173/`.

## Adding Social Media Links

Open `social-panel.js` and populate the `SOCIAL_LINKS` object with your actual profile URLs:

```js
const SOCIAL_LINKS = {
  youtube: "",
  instagram: "",
  tiktok: "",
  hub: "",
  creator: "",
  linkedin: "",
  x: ""
};
```

Leave any unconfigured entry as `""` to keep the tile non-navigating without jumping the scroll position.

## Static Deployment (GitHub & Vercel)

- **Framework Preset:** Other (Static HTML/CSS/JS)
- **Build Command:** None
- **Output Directory:** `.` (project root)
- **Notes before deploying:**
  - Exclude `launch-browser.ps1` from commits/deployments (for example via `.gitignore` / `.vercelignore`), as it contains local Windows development paths.
  - All 238 PNG frames total ~292 MB; consider Vercel bandwidth and deployment size limits for your hosting plan.
