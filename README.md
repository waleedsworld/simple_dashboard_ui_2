<div align="center">

# Simple Dashboard UI 2

### A fast, dependency-free analytics dashboard — built with nothing but HTML, CSS and vanilla JavaScript.

No React. No build step. No 300 npm packages. Just open the file and watch the charts draw themselves. 📊

![Simple Dashboard UI 2 — dark theme](docs/media/dashboard-dark.png)

</div>

---

## The short pitch

`simple_dashboard_ui_2` started life as a single hero section — one headline, one button, one `alert()`. Cute, but it wasn't really a *dashboard*.

So it grew up. It's now a proper, good-looking analytics dashboard: KPI cards with live sparklines, an animated revenue chart drawn on a raw `<canvas>`, a donut breakdown of traffic, a recent-orders table, a live activity feed, dark/light theming, and a mobile layout that actually behaves. Every pixel ships in **three files** — one HTML, one CSS, one JS — and it runs straight off the file system. No toolchain to babysit.

It's the kind of thing you'd reach for when you want a dashboard shell *today* without inheriting a framework's worth of homework.

---

## See it move

![Animated demo — range switching, chart tooltips and theme toggle](docs/media/demo.gif)

*Switching time ranges, hovering the revenue chart, and flipping between dark and light — all in real time.*

---

## Screenshots

| Light theme | Longer range (90D) |
| :---: | :---: |
| ![Light theme](docs/media/dashboard-light.png) | ![90-day range](docs/media/dashboard-90d.png) |

| Mobile | Mobile navigation drawer |
| :---: | :---: |
| ![Mobile view](docs/media/mobile-dark.png) | ![Mobile nav open](docs/media/mobile-nav.png) |

---

## What's inside

- **📈 Hand-drawn charts, zero libraries.** The revenue area chart and the traffic donut are painted on `<canvas>` with plain JavaScript — animated draw-in, hover tooltips, crosshair, the works. No Chart.js, no D3, no bundle bloat.
- **🧮 Four KPI cards** with trend deltas (green up / red down) and inline SVG sparklines.
- **🕹️ Interactive time ranges.** Flip between **7D / 30D / 90D** and every widget re-seeds and re-animates. The mock data is deterministic, so a given range always looks the same.
- **🌗 Real dark & light themes.** One click to toggle, remembered in `localStorage`, and it respects your OS `prefers-color-scheme` on first visit.
- **📱 Genuinely responsive.** The sidebar collapses into an off-canvas drawer with a scrim on small screens; grids reflow from four columns down to one.
- **⌨️ Keyboard-friendly.** Hit `/` anywhere to jump to search, `Esc` to leave it.
- **🧾 Data-rich surfaces.** Recent-orders table with status badges, plus a "live" activity feed with a connecting timeline.
- **♿ Accessibility-aware.** Semantic landmarks, `aria` labels, and full `prefers-reduced-motion` support (animations bow out gracefully).

---

## Quick start (yes, it's this easy)

You genuinely don't need much. Pick whichever path fits you.

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge — anything from the last few years).
- *Optional:* [Python 3](https://www.python.org/downloads/) **or** [Node.js](https://nodejs.org/) if you'd like to serve it over `http://` (recommended, so the Google Fonts and relative asset paths behave perfectly).

### Option A — just open it

```bash
# clone the repo
git clone https://github.com/waleedsworld/simple_dashboard_ui_2.git
cd simple_dashboard_ui_2

# open index.html in your browser
open index.html        # macOS
# xdg-open index.html  # Linux
# start index.html     # Windows
```

That's it. The dashboard is live in your browser.

### Option B — serve it locally (recommended)

Serving over HTTP avoids any `file://` quirks and mirrors how it'll run in production.

```bash
# with Python (already on most machines)
python3 -m http.server 8080

# ...or with Node
npx serve .
```

Then visit **http://localhost:8080** and you're in.

> No `npm install`. No `build`. No `dist/`. What you see in the repo is exactly what ships. ✨

---

## Project structure

```
simple_dashboard_ui_2/
├── index.html          # markup + layout (sidebar, topbar, cards, tables)
├── assets/
│   ├── styles.css      # design system: CSS variables, themes, responsive rules
│   └── app.js          # data model, canvas charts, theming, interactions
├── docs/media/         # screenshots + demo GIF for this README
└── .github/workflows/  # optional GitHub Pages deploy workflow
```

Want to plug in your own numbers? Open `assets/app.js` — the mock-data generators (`buildSeries`, `kpis`, `channelData`, `orders`) are small and clearly named. Swap them for a `fetch()` to your API and the whole UI comes along for free.

---

## Tech notes

- **Fonts:** [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) for headings, [Public Sans](https://fonts.google.com/specimen/Public+Sans) for body, [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) for numbers (that crisp, data-terminal feel).
- **Theming** is pure CSS custom properties toggled via a `data-theme` attribute on `<html>` — no framework, no re-render.
- **Charts** use the Canvas 2D API with a cubic ease-out animation and a device-pixel-ratio-aware setup so they stay sharp on retina screens.
- **State** for the range selector lives in a tiny plain object; there's no store, no reactivity library, on purpose.

---

## Live demo

**Deploying soon** — a hosted version is on the way. In the meantime, Option A above gets you the full experience in about ten seconds.

---

## Contributing & ideas

This is a lean starter meant to be forked and bent to your needs. Some fun directions:

- Wire it to a real API (or a websocket for a genuinely-live feed).
- Add a second dashboard "view" per sidebar entry.
- Persist the selected range alongside the theme.
- Export the revenue chart as PNG.

PRs and issues welcome. Keep it dependency-free if you can — that's half the charm.

---

<div align="center">

Built with vanilla web tech and a lot of care by **Waleed Ajmal**.

*Small footprint. Big dashboard energy.*

</div>
