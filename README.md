# Mohammed Zaid — Engineering Portfolio

**Live:** https://mohammedzaido.github.io/MyPortfolio/ · **60-second brief:** [/brief/](https://mohammedzaido.github.io/MyPortfolio/brief/)

A personal engineering journal: from robotics and embedded systems to AI, data engineering and intelligent software. Static HTML, CSS and JavaScript served by GitHub Pages from `docs/`, with no framework and no third-party scripts.

## What is on the site

| Section | What it shows |
|---|---|
| Hero + flagship reel | TalentGraph, VERIDIAN, FlowRescue AI and APEX Engine, poster-first (films load only after clearance) |
| Project explorer | 11 projects with area filters, search and a List / Atlas (skills map) view; filters are shareable URLs |
| Capabilities & lab | A small data-integrity lab: send normal, duplicate, gap, late and corrected ticks and read the receipt |
| Archive | The robotics and embedded work the journey started from |
| Case studies | Four public projects plus sanitised VERIDIAN and FlowRescue pages (private repositories, synthetic data) |

Every result is labelled **measured**, **recorded**, **synthetic**, **simulated** or **planned**.

## Content that follows GitHub

- `content/projects.json` — curated project text, tiers and provenance. Never overwritten by automation.
- `content/github-allowlist.json` — the only public repositories that are read.
- `tools/sync-github.mjs` — reads release metadata for the allowlist, validates and sanitises it, keeps the last valid entry if a request fails, and reports stable releases separately from pre-releases.
- `tools/build.mjs` — renders the generated blocks in `docs/` from the two sources above.
- `.github/workflows/github-sync.yml` — weekly and manual **dry run** with read-only permissions. It uploads a report and the proposed snapshot; it does not commit, deploy or edit the profile README.

## Develop

```bash
npm ci
npm run serve                 # http://localhost:4173/MyPortfolio/
node tools/build.mjs          # re-render generated blocks
npm run sync:dry              # dry-run GitHub sync → reports/github-sync/
npm run check                 # links, assets, metadata, sitemap
npm run test:unit             # sync fixtures (node --test)
npm run test:e2e              # Playwright: interactions, axe, overflow at 320–1920 px
npm run lighthouse            # LH_VIEWPORTS=1 for the 7 review viewports
```

## Repository layout

- `docs/` — the published site (GitHub Pages source).
- `content/`, `tools/` — content data and build scripts.
- `tests/` — Playwright, unit and Lighthouse scripts.
- `index.html`, `style.css` and images at the root — the original legacy portfolio, preserved unchanged.

Fonts are bundled under their own licences in `docs/assets/fonts/`.
