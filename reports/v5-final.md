# MyPortfolio 5.0 — final hybrid build ("The Curious Engineer")

About 60% C1 (Independent Engineering Magazine) and 40% C2 (Interactive Creative Studio), applied to the live 4.0 pages rather than rebuilt. Every verified feature is kept: command palette, search and filters, screenshot lightbox, diagrams, theme persistence, the 404 page and SEO. The concepts under `docs/concepts/` and the tag `checkpoint/v4.0-285cbbb` are preserved.

## What changed

| Area | 5.0 |
|---|---|
| Identity | The paper light theme (#F2EFE8, vermilion) is the primary look. The dark theme is immersive near-black with a citron accent. Type is Instrument Serif for display, Manrope for body text and IBM Plex Mono for labels, all self-hosted under the OFL. The wordmark is "Mohammed *Zaid.*" |
| Hero | A compact magazine cover: the availability line, name, role line, a "I'm Zaid." lead, CTAs and an at-a-glance list. The schematic legend reveals a real screenshot of each project (loaded on first hover or focus) behind a pointer-following light. |
| Selected work | Four different cards with project tints, a pointer light, slight tilt (fine pointer only), screenshot mask reveal and zoom, an animated arrow and a live preview each. TalentGraph: pipeline replay. APEX: simulated chart with receipts. TerraNexus: lens and hotspots over the recorded COM6 screen. LiwaLink: settlement map and the S1 MILP comparison. The searchable index follows. |
| Journey | Scrapbook artefacts beside the entries: real code excerpts (voice assistant.py, main.py) and two-image screenshot stacks you can cycle. No horizontal scrolling. |
| Stories, evidence, contact | Restyled to the new identity; the contact section has a pointer spotlight. |
| Case studies | The same navigation on every page, but each keeps its own composition: notebook, terminal, field report and regional report. Each has a pointer-lit hero. |

## Motion

- Native scrolling with smooth in-page anchors. No scroll hijacking, no custom cursor (the 3.0 ring never hides the native cursor) and no loading screen.
- Durations: hover 160 ms, cards 280 ms, reveals 440 ms. Entrance reveals use IntersectionObserver.
- Pointer light and tilt are batched with `requestAnimationFrame`. They are off on touch-only devices and under reduced motion.
- The schematic's SVG packets pause when off-screen or in a background tab. The TalentGraph replay runs once and stops in a hidden tab, and APEX replay stops when hidden.
- Below-the-fold charts and the journey pen line render in `requestIdleCallback`. Preview space is reserved before they start, so lazy loading never shifts the layout.

## Performance (lab measurements, local static server with gzip; not field or RUM data)

| Page | Mobile perf | A11y | BP | SEO | LCP | TBT | CLS | Desktop perf |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Home | 99 | 100 | 100 | 100 | 2.0 s | 30 ms | 0.001 | 100 |
| TalentGraph | 99 | 100 | 100 | 100 | 2.0 s | 0 ms | 0.012 | 100 |
| APEX Engine | 99 | 100 | 100 | 100 | 1.8 s | 0 ms | 0.011 | 100 |
| TerraNexus AI | 99 | 100 | 100 | 100 | 2.0 s | 80 ms | 0.012 | 100 |
| LiwaLink Nexus | 99 | 100 | 100 | 100 | 2.1 s | 0 ms | 0.011 | 100 |

Earlier home runs varied from 95 to 99 because TBT ranged from 20 to 220 ms. Moving charts and the journey line to idle time brought TBT to 20–160 ms.

| Budget | Target | Measured (home, cold cache, 390 px) |
|---|---|---|
| Initial transfer | ≤ 750 KB | 175.3 KiB, 11 requests |
| Initial JS (compressed) | < 100 KB | 16.3 KiB |
| LCP | < 2.5 s | 1.8–2.1 s (Lighthouse, simulated slow 4G) |
| CLS | < 0.1 | 0 on load, 0.0016 during rapid scroll and hover |
| Long tasks, 4× CPU | — | 1 on load (71 ms); 3 during rapid scroll and 36 hovers (max 65 ms) |
| INP | < 200 ms | Not measured in the field; lab interactions produced no long task above 65 ms |
| Memory | — | Post-GC JS heap 1.72 → 1.85 MiB after the stress run (one run; not a leak diagnosis) |

The LCP element on the home page is text (the hero name), so there is no LCP image to prioritise. Screenshots below the fold are lazy-loaded at 800 px wide with 1440 px `srcset`. The showcase card uses AVIF with WebP fallback, and hero screenshot reveals load only on first interaction.

### Asset sizes (raw / gzip KiB)

| File | Raw | Gzip |
|---|---:|---:|
| `index.html` | 117.9 | 24.7 |
| `assets/css/site.css` | 83.1 | 18.2 |
| `assets/js/site.js` | 37.4 | 10.8 |
| `assets/js/previews.js` | 13.1 | 4.9 |
| Case-study HTML | 41–59 | 11.7–14.2 |
| Case-study CSS / JS | 7–11 / 2.5–9.5 | 2.1–2.8 / 1.2–3.7 |
| Fonts used: Manrope (24.0), Instrument Serif ×2 (42.1), IBM Plex Mono ×2 (28.9) | woff2, Latin | — |

## Accessibility

- axe (WCAG 2.1 AA) passes on all five pages in both themes and at 1440 and 390 px. Lighthouse accessibility scores 100 everywhere.
- The browser review found two problems, both fixed and covered by regression tests:
  - The TalentGraph run-log `WARN` label was 4.38:1 in light theme; it is now darker.
  - APEX jump buttons were ignored during replay.
- Every preview works by keyboard: the APEX canvas is a `role="slider"` operated with arrow keys, and hotspots, settlements and methods are buttons. Labels for simulated, synthetic and recorded data are visible without hovering.

## Tests

- `npm run check`: PASS.
- `npm run test:e2e`: **134 passed**. That is the 121 earlier tests plus 13 in `tests/e2e/hybrid-v5.spec.mjs`, covering:
  - The showcase and previews.
  - Hero screenshot reveals.
  - Pointer light and tilt.
  - SVG pause and resume.
  - Reduced motion and touch.
  - Journey artefacts.
  - Fonts.
  - Transfer and JS budgets.
  - The two review fixes.
- Two older pointer tests now use raw mouse moves. On slow CI runners, `locator.hover()` kept re-scrolling the moving magnetic button.

## Limitations

- Lab data only: no field metrics or RUM, and no physical phones (touch was emulated in Chrome).
- No real screen-reader pass; axe and Chrome's accessibility tree were used instead.
- LinkedIn redirects automated browsers to a sign-in page.
- The full walkthrough is a continuous 1440 px capture played at about 2× speed (106 s). The recording tool's annotated export was auto-trimmed to 48 s.
- The unused Instrument Sans and JetBrains Mono font files remain in the repo but are no longer loaded.
