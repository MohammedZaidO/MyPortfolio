# MyPortfolio 7.0 — research notes (design exploration only)

## 1. Design-skill repositories (read, not installed)

| Repo | Licence | What it ships / security notes | Used for |
|---|---|---|---|
| Leonxlnx/taste-skill | MIT | `install.sh` only symlinks skills into `~/.claude` / `~/.codex`. Main SKILL.md registers a **Stop hook** that runs `scripts/gate.mjs` automatically when installed, plus many Node scripts (look/style/gate) that launch a browser. Not installed, no script run. | Primary art direction |
| anthropics/skills → frontend-design | Apache-2.0 (LICENSE.txt in folder) | Markdown only, no code. | Composition, anti-default checklist |
| pbakaus/impeccable | Apache-2.0 | Launcher downloads a pinned Rust engine binary and talks to an account server (feature flags, Pro/sign-in). Not run; principles read from SKILL.md + references. | Critique framework |
| nextlevelbuilder/ui-ux-pro-max-skill | MIT | Python search over CSV data, no deps; `preview.py` emits Google Fonts links (third-party request). Not run. | Consistency checklist |
| emilkowalski/skills | MIT | Markdown; recipes assume React + Motion (not adopted, no framework added). | Interaction and motion rules |
| vercel-labs/agent-skills → web-design-guidelines | MIT (repo) | Pinned guideline snapshot with SHA-256; deploy/Vercel skills ignored (no paid services). | Final interface audit |

### Principles taken
- **Taste:** opening clear in 3 s, one subject or type idea dominates, ≤ 1 short paragraph. Portfolio = role, work, credits, contact; "change distance on project two". Skip eyebrows, uppercase mono labels, 01/02 numbering, card trios, badges, glow, accent italics, routine arrows. One big moment per page; quiet picture fade (opacity + 14 px, 600 ms, once); hover answers in colour/fill.
- **Frontend Design:** list of generated-design tells — cream #F4F1EA + serif + terracotta; near-black + single acid accent; mono data labels; "A · B · C" meta strings; "WORD — fragment" labels; "→" on every link; identical rounded cards. **6R uses most of these** (ivory/copper serif light theme, near-black/emerald dark theme, `02 — Flagship projects`, mono chips, middle-dot meta, arrows), which explains why it reads as "perfectly arranged" rather than personal. Spend boldness in one place.
- **Impeccable:** a portfolio is the *Experience* mode — the artefact leads and chrome recedes. Redesign treats the old look as anti-reference but keeps product truth, content, function and constraints.
- **UI UX Pro Max:** priority order a11y → touch (44 px) → performance (CLS) → style consistency → layout (no horizontal scroll) → type (16 px base) → animation (no width/height animation, reduced motion).
- **Emil Kowalski:** ask whether it should animate at all; never animate keyboard-initiated actions; ease-out for entrances (`cubic-bezier(.23,1,.32,1)`), ease-in-out for on-screen movement (`cubic-bezier(.77,0,.175,1)`); UI motion < 300 ms, drawers ≤ 500 ms; press scale .97; never from scale(0); origin-aware popovers.
- **Vercel guidelines:** used as the final audit pass (focus states, semantic controls, `prefers-reduced-motion`, image dimensions).

## 2. Inspected portfolios (screenshots in review pack: board-1 / board-2)

Sources: Awwwards portfolio category (reachable), Godly (reachable, only recent.design extracted), CSS Design Awards (timed out), Land-book (403), Mobbin sections search, 21st.dev not used for layouts.

| Site | Seen | Principle taken |
|---|---|---|
| brittanychiang.com | Split: fixed identity column left, scrolling experience/projects right | Identity stays visible while work scrolls (Concept C) |
| rauno.me | One huge sentence introducing the person, single bold shape | Hero can be one sentence at display size (Concept A) |
| emilkowal.ski, paco.me | Near-text-only lists, tiny type, lots of air | Restraint; project = one line + link |
| konrad.design | Giant wordmark full-bleed, editorial nav row | Name as typographic object; full width |
| quentinbrivet.fr | Magazine masthead, serif display, "First the rhythm, then the depth" | Rhythm before depth — but avoid serif/cream tell |
| sebastianfritze.com | Masthead name + full-width photograph | Wide imagery with narrow captions |
| divithchhajed.com | Bold condensed type + personal silhouette | Personal mark without a photo |
| jdittmann.com, uixmat.dev, kiabai.me | Dark interactive stages, one gesture to enter | One immersive moment (Concept B), but no gate before content |
| matteomunno.com | Playful 3D object hero | One memorable object instead of many decorations |
| recent.design (Godly) | Dense visual index of work | Index view for secondary projects |
| abdulsamad.co.uk | Large centred claim + globe | Avoided: claim-led, award language |
| Mobbin: metic., Unseen Studio, MOUTHWASH, Studio Freight, baked.design, ramp.design | Split case rows (text left, wide shot right), filterable grids, asymmetric 2-up with one huge tile, draggable wall | Asymmetric pairs with unequal sizes; filter chips only where they filter |
