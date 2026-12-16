# Engineering Portfolio — rev 4.0 (`docs/`)

Static, framework-free portfolio for Mohammed Zaid. The original site at the repository root (`index.html`, `style.css`, images) is untouched and remains the rollback option.

## Structure

```
docs/
  index.html                    home ("personal engineering journal"): hero + Fig. 1 schematic, dated journey with thread filters,
                                project index (search/filter, screenshot previews), sticky stories, notes, capabilities,
                                measurements, research, education & leadership, contact
  projects/<slug>/index.html    case studies: talentgraph, apex-engine, terranexus-ai, liwalink-nexus
  assets/css/site.css           design tokens (dark/light), margin-column journal layout, components, motion
  assets/css/cs-*.css           per-case-study art direction: cs-notebook (TalentGraph), cs-terminal (APEX),
                                cs-field (TerraNexus), cs-report (LiwaLink); loaded only on that page
  assets/js/cs-*.js             per-case-study modules: ER diagram + run log, streaming lab + SDK layers,
                                wiring sheet + sensor trace, settlement map + scenario tabs
  assets/js/site.js             progressive enhancement (no dependencies): theme + view transitions, nav indicator, command palette (Ctrl/⌘K), journey threads,
                                search/filter, index previews, sticky stories, tabs, charts, architecture diagrams, lightbox,
                                cursor ring / magnetic CTAs / parallax (fine pointer + motion allowed only)
  assets/shots/                 real screenshots of the public demos / local runs (WebP, 800 + 1440 w)
  assets/og/                    1200×630 social preview images (npm run og)
  assets/fonts/                 Instrument Serif, Instrument Sans, JetBrains Mono — self-hosted, latin subset (SIL OFL, see LICENSES-OFL.txt)
  assets/icons/                 PNG favicon, apple-touch and manifest icons rendered from favicon.svg (npm run icons)
  404.html · sitemap.xml · robots.txt · site.webmanifest · favicon.svg · .nojekyll
```

Scrolling is native (CSS `scroll-behavior`), with no scroll hijacking; every animation is disabled under `prefers-reduced-motion`. Content is plain HTML. Chart values and architecture diagrams live in `<script type="application/json">` blocks next to the markup that uses them, so every number sits beside its source link. Without JavaScript every page still renders its content, data tables and component lists.

## Content rules

- Every metric links to the report in the project repository it came from; synthetic or replay data is labelled where it appears.
- No contact form, testimonials, invented metrics or unverified experience.

## Run and test

```bash
npm ci
npm run serve          # http://localhost:4173/MyPortfolio/ (legacy site at /legacy/)
npm run check          # static audit; add -- --external to request every outbound link
npm run test:e2e       # Playwright + axe at 320/375/390/768/1024/1440 px, interactions, 404, legacy
npm run lighthouse     # writes reports/lighthouse.md
npm run og             # re-render social preview images
npm run screenshots    # re-capture demo screenshots (needs network)
```

Set `CHROME_PATH` to use a system Chrome instead of Playwright's Chromium.

## Release (owner approval required)

Not deployed. To publish later: GitHub → Settings → Pages → Deploy from branch → `main` / `docs`. Canonical URLs assume `https://mohammedzaido.github.io/MyPortfolio/`; update `BASE` in metadata, `sitemap.xml` and `robots.txt` if a custom domain is used.

## Hosting and rollback

GitHub Pages serves this folder from `main` → `/docs` at `https://mohammedzaido.github.io/MyPortfolio/`. Every page uses relative paths (the 404 page uses `/MyPortfolio/` absolute paths because it is served from any URL), so the site works under that base path and locally at `npm run serve`.

To roll back, use either option:

1. **Serve the legacy site:** Settings → Pages → Branch `main`, folder `/ (root)`. The original `index.html`, `style.css` and images at the repository root are unchanged. Or run `gh api -X PUT repos/MohammedZaidO/MyPortfolio/pages -f "source[branch]=main" -f "source[path]=/"`.
2. **Revert the redesign:** `git revert -m 1 <merge-commit>` on `main`, then keep or switch the Pages folder as above.

To take the site offline: Settings → Pages → Unpublish (or `gh api -X DELETE repos/MohammedZaidO/MyPortfolio/pages`).
