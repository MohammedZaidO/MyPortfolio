# MyPortfolio 7.0 hybrid — Atelier × Exhibition (local review branch)

Branch `design/portfolio-7-hybrid`, not pushed. Production 6R (`v6.0.0`, `71c6839`) and all checkpoints are untouched.

## What it is
- **Foundation (Concept A):** drafting palette (grey paper + markup red / near-black + coral), Manrope display type, very large name, one robotics-to-intelligent-systems line drawing, asymmetric full-width project rows.
- **Interaction (Concept B):** every project visual and its Details button opens a native `<dialog>` "room"; the visual travels into the room with a View Transition where supported, and focus returns to the opener on close.
- **Navigation:** floating glass capsule with Home, Work, About, Contact on all nine pages, plus the existing Ctrl/Cmd+K search, theme toggle, GitHub/LinkedIn and mobile menu. Case-study content is unchanged.

## Project compositions (data from `content/projects.json` → `home` field)
| Project | Composition | Visual (all real captures or labelled diagrams) |
|---|---|---|
| TalentGraph | oversized, bleeds off the left edge, second screen floats | lineage + overview screenshots |
| VERIDIAN | split: text / request-path drawing / screenshot | gateway screenshot + SVG |
| FlowRescue AI | chart | replay of the measured 1 × 200, 3 × 409 race |
| APEX Engine | interactive | terminal screenshot + in-browser integrity receipts lab |
| TerraNexus AI | stacked, tilted pair | hardware + vision screenshots |
| LiwaLink Nexus | full-bleed panorama | discover screenshot |
| Ava, AIVaiter | paired sketches | labelled flow diagrams ("not a screenshot") |

Each row shows name, one sentence, one verified result with its provenance label, one visual, and Explore project. Stack, all evidence, status and links live in the room or the case study.

## Motion (every effect has a reduced-motion path)
- Lineage draws once (~2.5 s), three packets travel it three times, then stop. Fine pointers light the nearest stage and a soft light follows the cursor in the hero. Text never waits for the drawing.
- Images unveil and floating screens drift with CSS scroll-driven animations (`animation-timeline: view()`); browsers without support show them statically.
- FlowRescue lanes resolve once when the row enters.
- No scroll hijacking, no snapping on desktop, no loaders, no perpetual animation, no custom cursor.

## Phones (< 900 px)
Work becomes a horizontal swipe gallery (native scroll-snap) with a picker of all eight names (`aria-pressed`, follows the swipe). Every card keeps name, sentence, result and actions. Rooms work by touch.

## Privacy unchanged
SIGHTLINE absent; VERIDIAN, FlowRescue, Ava and MOS have no repository links; no video/caption requests; CV, email and internship stay hidden (career data unchanged).

## Known limitations
- Desktop page is longer than 6R (8.3 vs 6.1 screens at 1440) because all eight projects are visible without clicks; phones are shorter (5.4 vs 8.0).
- View Transitions run in Chromium; Firefox/Safari open the room without the travel animation.
- Ava shows `19 / 20` held-out synthetic visitor questions (93 / 100 dev set), reproduced locally from `evals/run_ava_eval.mjs` on the unmerged `feat/ava-enterprise-platform` branch of the private Ava repo. The eval re-implements the router rules in plain Node (patterns checked identical to `src/services/modeRouter.ts`); the four live Ollama probes were not reproduced (no Ollama here).
- AIVaiter keeps descriptive copy, no result: its `40 / 40` hospitality eval tests a booking function defined inside the test file (SQLite), not the app's `reservations.ts` service, and lives on an unmerged branch.
- On 2× desktop screens the LiwaLink panorama and TalentGraph lineage use 1440 px captures (≈0.5–0.8 image px per device px). Sharper copies need fresh captures; the live LiwaLink demo has since changed, so it was not recaptured. TerraNexus now ships 1920 px originals.
- Scroll smoothness measured headless (Chromium, rAF frame timing): normal and rapid wheel scrolling at 1440 and 390, both themes, p95 16.7–16.8 ms, no frame over 50 ms, no long tasks, CLS 0.
- Not tested on a physical device or with a screen reader; real-user INP not measured.
