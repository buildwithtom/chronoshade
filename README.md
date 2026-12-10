# Chronoshade

**Time, without telling time.**

A quiet architectural clock. A single window, a plaster room, and the passing of a day expressed through light rather than digits.

## Experience

- Live mode follows the device's local clock.
- Drag the daylight strip to explore any moment of a day.
- Play the day compresses 24 hours into approximately one minute while the tab is active.
- Return to now restores live mode.
- Fullscreen is available on browsers supporting the Fullscreen API.

The scene is a bespoke SVG illustration. The light palette, projected window shape and sky interpolate between time-of-day keyframes. This is an artistic approximation, not a geographic solar simulation; no location permission is needed.

## Run locally

No dependencies, API keys or build step. Serve the project over HTTP:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. Opening index.html directly from disk may prevent ES module loading.

## Tests

Node.js 18+:

```sh
node --test
```

## Deploy

Use any static host. For Cloudflare Pages, select the repository, use no framework or build command and set the output directory to the repository root. For GitHub Pages, select the main branch and root folder in repository settings.

## Structure

- `index.html`: accessible room illustration and controls
- `styles.css`: visual identity and responsive layout
- `src/light.mjs`: pure lighting and shadow model
- `src/main.mjs`: clock and playback controller
- `test/light.test.mjs`: model regression tests

No external assets, tracking, accounts, or network requests are required by the experience.
