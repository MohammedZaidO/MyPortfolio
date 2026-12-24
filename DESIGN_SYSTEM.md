# MyPortfolio 6.0 · R design system

Production styles live in `docs/assets/css/core.css` (tokens, nav, glass, buttons, dialogs) and
`docs/assets/css/home.css` (home chapters). Prototypes in `concepts/v6-art/` are frozen references.

## Palette

| Token | Dark · Obsidian Emerald | Light · Ivory Copper | Use |
|---|---|---|---|
| `--bg` / `--bg-2` | `#090F14` / `#0C151B` | `#F5F1E8` / `#EDE7DB` | page, alternating bands |
| `--surface` / `--surface-2` | `#111C23` / `#14232B` | `#FBF8F2` / `#E9E1D4` | cards, panels, active tabs |
| `--ink` / `--ink-2` / `--ink-3` | `#F4F7F6` / `#BACAC4` / `#8EA39C` | `#202925` / `#434F49` / `#535E58` | text hierarchy (all ≥ 4.5:1 on bg and surface) |
| `--citron` (accent) | `#54E6B1` emerald | `#A8532E` copper | primary action, active state, chapter numbers |
| `--k-measured` · `--k-recorded` · `--k-synthetic` · `--k-simulated` · `--k-planned` | emerald · cyan · violet · amber · grey | moss · teal · plum · copper · grey | provenance labels and charts |
| `--tg` `--vd` `--fr` `--apex` | cyan · emerald · coral · gold | teal · moss · copper · ochre | per-flagship accent |
| `--au1` `--au2` `--au3` | emerald / cyan / violet light | copper / sage / lavender light | hero aurora and contact glow only |

Violet is limited to `--au3` (≤ 13% alpha) and the *Synthetic* provenance label.

## Type

- `--sans` Bricolage-style grotesque for UI and headings; `--display` serif italic for one emphasised phrase per heading (light theme uses it for whole headings).
- `--mono` IBM Plex Mono for chapter labels, metrics and provenance.

## Glass

`.glass` and the nav capsule use `backdrop-filter` only inside `@supports`; without it they fall back to an opaque `--surface`. Glass is used for the nav, the cinema control bar, chips on media and player controls only.

## Motion tokens

| Token | Value | Used for |
|---|---|---|
| `--ease` | `cubic-bezier(.2,.7,.1,1)` | default entrance / hover |
| `--ease-io` | `cubic-bezier(.65,0,.35,1)` | nav indicator, theme cross-fade, drawers |
| `--ease-spring` | `cubic-bezier(.34,1.4,.5,1)` | magnetic buttons, chip pop |
| `--dur-1` | `.18s` | colour/hover feedback |
| `--dur-2` | `.32s` | nav indicator, tabs, filter re-layout |
| `--dur-3` | `.6s` | reveals, player open |
| `--dur-4` | `.9s` | image-mask reveals, card depth |
| `--dur-5` | `1.3s` | hero headline sequence |
| `--stagger` | `.06s` | per-item delay in a reveal group |

Rules: no scroll hijacking; reveals run once via IntersectionObserver; the aurora pauses off-screen and when the tab is hidden; pointer lighting, tilt and magnetic buttons only for `(pointer:fine)`; everything is disabled under `prefers-reduced-motion: reduce` and content is never left at opacity 0.

## Layout

- Desktop (≥1000 px wide, ≥640 px tall): each home chapter is `min-height:100svh`; the floating nav sits over the chapter's top padding. Content may grow beyond one screen at high zoom.
- Phones: natural flow, no forced full-screen sections.
- Chapters: 01 Introduction · 02 Flagship projects · 03 Project cinema · 04 Project explorer (cards + details drawer) · 05 Engineering journey (timeline + capabilities/lab tabs) · 06 Contact & brief.

## Content sources

- `content/projects.json` — curated project facts; `card` picks each flagship's media and headline evidence.
- `content/career.json` — education, experience, teamwork, resume link. Entries with `"published": false` are never rendered.
- `docs/data/github.json` — allowlisted public GitHub snapshot (weekly sync, no deploy).

## Cinema media

Production ships posters only and makes no video requests. `?media=review` reads a local, git-ignored `docs/media/review.json`:

```json
{ "status": "internal_review_only",
  "films": { "talentgraph": { "desktop": "tg-1080.mp4", "mobile": "tg-720.mp4", "captions": "tg.vtt" } } }
```

Video is created only on Play, one player at a time, captions via `<track>`, paused when scrolled away.
