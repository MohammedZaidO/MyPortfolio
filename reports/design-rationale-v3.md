# Portfolio rev 3.0: creative direction and design rationale

## Direction

The 2.0 site was clean but looked like a typical product dashboard: rounded cards, a sans-serif hero and a pill-shaped grid of projects. Rev 3.0 aims for an **engineering publication**, a mix of editorial magazine and technical drawing. It should read like a well-set report that happens to be interactive.

**References studied (inspiration only, nothing copied):**
- **Mobbin site sections:** editorial portfolio heroes (metic., Freshman, Locomotive, Studio Freight, Stripe Press), project index lists (Locomotive, Varsity, A24, Waka Waka) and contact sections with oversized type (Craft, Vucko, basement.studio).
- **21st.dev components:** "project index" patterns with cursor-following screenshots (Project Index, Hover Image List, Interactive List Preview).
- **Swiss / International style:** strict 12-column grid, hairline rules, numbered sections, monospace metadata, deliberate asymmetry.

## Visual system

| Element | Decision | Reason |
|---|---|---|
| Palette | Obsidian `#0c0c0a` / warm ivory `#f1ece2` with stone neutrals; acid-lime `#c9f35c` (dark) and terracotta `#a8411c` (light) as the only accents | Avoids the purple–blue AI look; the accents are used sparingly for state (active, progress, focus), not decoration. |
| Themes | Designed separately. Dark uses hairline rules and a lime accent. Light uses heavier ink rules, terracotta italics and darker project colours that pass contrast checks | An inverted palette loses hierarchy; each theme has its own rule weight and accent. |
| Type | Instrument Serif (display), Instrument Sans (text), JetBrains Mono (metadata, figures). Self-hosted latin subsets, SIL OFL | Editorial contrast between serif headlines and mono data labels; ~145 kB of fonts, with only the serif preloaded. |
| Scale | Fluid `clamp()` throughout, from a 212 px hero down to 11 px mono labels | Large type does the work that gradients and cards used to do. |
| Grid | 12 columns with asymmetric spans (hero intro 5 / figure 7; story media 7 / steps 4) | Intentional tension instead of equal-width cards. |
| Shapes | 2–3 px radii, hairline borders, corner registration ticks on figures | Architectural / drafting language; no glassmorphism or glow. |
| Imagery | Real app screenshots only; original SVG motifs per project (ledger lines, candlesticks, contour lines, producer network); hero "Fig. 1" engineering drawing | No stock or robot imagery. |

**Project identities (one system, four voices):**
- **TalentGraph:** mono wordmark, ledger-line background, sage teal.
- **APEX Engine:** a dark "terminal" band in both themes, italic serif, acid lime, candlestick motif.
- **TerraNexus AI:** terracotta wash, topographic contours and the Arabic label الظفرة (Al Dhafra).
- **LiwaLink Nexus:** ochre, dotted survey grid and producer-network motif.

## Interaction model

All interactions use native browser features (CSS transforms and opacity, IntersectionObserver, `<dialog>`, View Transitions). There is no animation library, and the Lenis smooth-scroll library was removed, so scrolling is fully native.

| Interaction | Mouse | Keyboard | Touch | Reduced motion |
|---|---|---|---|---|
| Index screenshot preview | Follows cursor with a small velocity tilt | Pinned beside the focused row | Inline thumbnails | Shown without tilt |
| Sticky system stories | Active step swaps the screenshot | Same (scroll-driven) | Screenshot inline under each step | Instant swap |
| Command palette | Header button | Ctrl/⌘K, arrows, Enter, Esc; focus returns to the trigger | Header button (≥ 640 px) | No entrance animation |
| Cursor ring with labels | Fine pointers only; native cursor stays visible | n/a | Off | Off |
| Magnetic CTAs | ≤ 6 px pull | n/a | Off | Off |
| Parallax | 3–4% layer offset | n/a | Off | Off |
| Theme switch | Circular View Transition from the toggle | Same | Same | Instant |
| Page transitions | Cross-document View Transitions; project titles morph from index to case study | Same | Same | Disabled |
| Headline reveals, chart bars, process line | IntersectionObserver, staggered | Same | Same | Content fully visible, static |

## Case studies as publications

Each case study is laid out like a technical paper with a numbered table of contents:

1. Context & problem
2. Architecture (interactive)
3. Decisions & alternatives
4. Implementation
5. Evidence
6. Screens
7. Limitations & trade-offs
8. Future development

The "Decisions & alternatives" tables come only from the repositories' own decision records. The "Future development" items come only from each project's documented limitations or plans, and every section links its source. TalentGraph moved to release **v2.2.0**, using that release's screenshots, benchmark tables and limitations.

## What was deliberately not done

- No loading screen, scroll hijacking, hidden cursor or autoplaying video.
- No skill bars, testimonials, invented metrics or private projects (FlowRescue and SIGHTLINE are not referenced anywhere).
- No new runtime dependencies. The only third-party JavaScript (Lenis) was removed.
