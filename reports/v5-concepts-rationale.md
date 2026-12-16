# MyPortfolio 5.0 — "The Curious Engineer": concept rationale

Two working homepage prototypes, built on the 4.0 branch without touching the live site, the legacy site or the 4.0 pages. Both use the same verified content and the same four project previews; they differ in art direction, composition and interaction.

- C1: `/MyPortfolio/concepts/c1/`
- C2: `/MyPortfolio/concepts/c2/`
- Both are `noindex`, excluded from the sitemap and linked to nothing on the live pages.
- 4.0 is preserved at tag `checkpoint/v4.0-285cbbb`.

## Shared foundation

| Element | What it uses |
|---|---|
| Statement | "I'm Zaid. I build things with data and software, and I like knowing how a system works all the way through." |
| Availability | The wording you approved for 3.0, unchanged |
| Portrait | None. No authorised photo exists, so the wordmark and statement do that job |
| TalentGraph preview | Replays the counts of the recorded GH Archive hour (137,019 received → 137,016 inserted, 1 duplicate, 2 quarantined, 16.664 s), labelled as a demonstration |
| APEX preview | Seeded candles on a canvas, labelled "Simulated data · not market prices". Arrow keys move the crosshair; duplicate / gap / correction receipts follow the SDK's vocabulary. No API calls |
| TerraNexus preview | The real recorded COM6 hardware screen, with a lens and six annotated hotspots (device, port, 34 packets / 0 errors, UNCALIBRATED, raw ADC 613, serial log) and the Session A raw-ADC trace |
| LiwaLink preview | The eight public settlement coordinates with English and Arabic names and Haversine distances, plus the S1 scenario (lowest price first vs MILP: 1 vs 5 suppliers, HHI 1.000 vs 0.202, AED 7,395.00 vs 9,247.22), labelled synthetic |
| Journey | Years only, labelled as GitHub publication years. Artefacts are real code excerpts (voice assistant.py, main.py) and real screenshots |
| Capability map | Six areas linked to six projects, with buttons, a live panel and a table fallback |
| Fonts | Manrope, Instrument Serif and IBM Plex Mono, self-hosted, all SIL OFL |
| Motion | Native scroll only, no libraries. Every effect has a keyboard, touch and reduced-motion path |

## How the two differ

| | C1 — Independent Engineering Magazine | C2 — Interactive Creative Studio |
|---|---|---|
| Mood | Calm, printed, editorial | Bold, product-like, playful |
| Default theme | Light paper (#F2EFE8) with vermilion | Near-black with citron |
| Type | Instrument Serif headlines, Manrope body, mono folios | Manrope 600–800 with tight tracking; serif italic only for emphasis |
| Wordmark | "Mohammed *Zaid.*" serif masthead with an issue line | "zaid/" lowercase mark with a citron slash |
| Hero | The statement beside an "In this issue" contents list, then a layered collage of real screens | The statement with a citron highlight on "I'm Zaid.", a grid revealed by a pointer spotlight, and a project index that reveals each screenshot |
| Selected work | Four different spreads: an overlapping notebook card, a dark terminal insert with a tilted thumbnail, a taped field note beside the lens, a report panel with the map | Four sticky cards that stack as you scroll, each with its own tint, pointer spotlight, slight 3D tilt and a raised preview layer |
| Journey | A two-column scrapbook with offset pages and fanned artefact stacks | A sideways strip of tiles with outlined years that fill on hover |
| Capabilities | A ruled-paper map with ink lines | A glowing constellation with citron links |
| Contact | "Write to me." with a colophon | "Say hello." with a spotlight field |
| Best for | Recruiters and managers who read; reads as authored and personal | Engineering and product teams; reads as crafted and interactive |
| Risk | Can feel quiet if overdone | The sticky deck and dark default can feel like a product page rather than a person |

## Results (local)

| Check | C1 | C2 |
|---|---|---|
| Lighthouse mobile (perf / a11y / best practices) | 98 / 100 / 100 | 99 / 100 / 100 |
| Lighthouse desktop | 100 / 100 / 100 | 100 / 100 / 100 |
| axe (WCAG 2.1 AA), both themes | 0 serious | 0 serious |
| Sideways scrolling at 320–1440 px, both themes | none | none |
| New tests (`tests/e2e/concepts-v5.spec.mjs`) | 20/20 pass | |

## Recommendation: C1 as the base, with C2's interaction layer

C1 is closer to who the site is for. It reads as one person's publication, the serif and paper give it an identity no template has, and its varied spreads already solve "every project looks the same". It is also the calmer read for a recruiter in the first ten seconds.

C2's strongest ideas should move across:
- The pointer-spotlight index that reveals each project's screen in the hero.
- The per-project tint and spotlight on the project cards (without the sticky stacking).
- The citron highlight on "I'm Zaid." as the one playful mark, used once.
- The sideways journey strip on phones, where C1's two-column scrapbook collapses to a long list.

## What the full build would add after approval

- The command palette, project search and filters, the screenshot lightbox and the 404 page from 4.0, restyled to the chosen direction.
- The four case-study pages restyled and kept distinct: notebook, terminal feature, field journal and regional report.
- Cross-page View Transitions from each project card to its case study, with a plain-navigation fallback.
- A full test pass, Lighthouse, a recorded browser review and an updated PR.
