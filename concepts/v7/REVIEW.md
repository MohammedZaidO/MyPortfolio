# MyPortfolio 7.0 — three homepage concepts (local exploration only)

Branch `design/portfolio-7-atelier`, based on `71c6839` (v6.0.0). Not pushed, merged or deployed. The live 6R site, `docs/`, tags and `ROLLBACK.md` are untouched. Prototypes live in `concepts/v7/{a,b,c}/` and reuse `docs/assets` fonts and screenshots; they are `noindex`.

Run locally: `python3 -m http.server 8077` from the repo root, then open `/concepts/v7/a/`, `/b/`, `/c/` (add `?theme=dark` or `?theme=light`).

## The three concepts

| | A · Engineering Atelier | B · Interactive Engineering Exhibition | C · Personal Technology Studio |
|---|---|---|---|
| Idea | A drafting table: the name is the headline, one line drawing turns a robot arm into a data pipeline and a trust shield | A dark gallery: wall text, one lit stage, eight exhibits you walk through | A studio desk: identity pinned on the left, work scrolls past as an index |
| Composition | Full-bleed asymmetric rows; each project sits at a different distance and size; images bleed off the edge | Hall → tabbed stage (rail + large artwork + plaque) → side room placards → journey → visitors' book | Two columns: sticky identity + scrolling index rows with expandable details and a parts table |
| Signature interaction | Hero drawing traces itself once; screenshots unveil top-down when they enter; FlowRescue race lanes resolve to one winner | Choosing an exhibit unveils its artwork; “Enter the room” carries the image into a detail dialog (shared-element view transition) | Hovering a row floats that project's screenshot beside the pointer; Details open in place; pinned screenshots shift a few px with the pointer |
| Type | Manrope 800 display (up to 248 px), Instrument Sans body | Instrument Serif wall text and titles, Instrument Sans body | Manrope 750 headings, Instrument Sans body |
| Light | `#ECECE8` film, `#141617` ink, `#4A4E50` pencil, `#B8321A` markup red | `#F6F6F3` gallery white, `#121214` ink, `#8A5600` bronze | `#F1F2F4` desk, `#16181D` ink, `#50545E`, `#2E43D8` cobalt |
| Dark | `#121314`, `#ECEBE6`, `#A3A6A4`, `#FF7B5C` | `#0C0C0E` / `#16161A` wall, `#F1EFE9`, `#A9A7A0`, `#F2C26B` spotlight | `#0E1014` / `#161920`, `#E8EAF0`, `#9DA3B0`, `#8D9BFF` |
| Default theme | Light | Dark | Light |
| Page height, 1440 / 390 | 7.4 / 9.1 screens | 4.6 / 5.5 | 4.5 / 5.6 |

Shared motion tokens (`shared/base.css`): ease-out `cubic-bezier(.23,1,.32,1)` for entrances, ease-in-out `cubic-bezier(.77,0,.175,1)` for movement on screen; 160 ms press/hover, 240 ms UI, 600 ms reveal (opacity + 14 px, once), press scale .97. Theme change is a circular wipe from the toggle (View Transitions), instant from the keyboard or with reduced motion. No scroll hijacking, no forced horizontal navigation, no parallax beyond a few pixels, no perpetual animation, no cursor replacement.

## Compared with live 6R

| | 6R (live) | 7.0 concepts |
|---|---|---|
| Look | Ivory/copper serif light theme and near-black/emerald dark theme; glass capsule nav; numbered chapter labels; mono chips | Each concept has one palette idea and one accent; no glass cards, numbered eyebrows, chips or mono labels |
| Width | Content in a centred container | A: full-bleed images; B: stage uses 3/4 of the width; C: two-column use of the full width |
| Hero | Headline + summary + buttons | Your four lines, nothing else, plus one focal object (A drawing, B exhibit list, C pinned screenshots) |
| Work | 4 flagship cards + explorer grid | All 8 projects on the home page, each with name, purpose, one result, category and an explore link; detail moved into dialogs/expanders/case studies |
| Cinema | Poster-only section | Removed; no film UI anywhere |
| Lighthouse mobile (local server, no compression) | 95, LCP 2.8 s, 334 KiB | A 100 / LCP 1.7 s; B 99 / 1.8 s; C 99 / 2.0 s; 132–245 KiB |

## Weaknesses

- **A:** the longest page (7.4 desktop screens); the hero drawing is abstract and needs a caption in production; Ava and AIVaiter have no images, so they sit as text.
- **B:** a recruiter sees one project at a time; seven of eight need a click. Dark default may feel heavy in daylight. The sample visitor phrases on Ava/AIVaiter are illustrative, not quotes from the products.
- **C:** the pinned-identity split is a known developer-portfolio pattern (closest to brittanychiang.com), so it is the least original; hover previews do nothing on touch, so phones rely on Details.
- **All:** prototypes are hand-written HTML; production would render from `content/projects.json` and `content/career.json` through `tools/build.mjs`, and the 151 browser tests would need new selectors for whichever concept is chosen. Lighthouse SEO is 60–63 only because prototypes are `noindex`. Not tested on a physical phone or with a screen reader; INP not measured.

## Recommendation

**A · Engineering Atelier**, borrowing B's “Enter the room” transition for opening a project. A is the most personal (the drawing is your robotics-to-data story, not decoration), uses the full width with real asymmetry, shows all eight projects without clicks, and has the best mobile Lighthouse result. B is the most memorable interaction but hides work behind tabs; C is the most efficient for recruiters but the least distinctive.

SIGHTLINE is not shown in any concept because of its third-party API terms; it can be added to the secondary section once you confirm it may be published.
