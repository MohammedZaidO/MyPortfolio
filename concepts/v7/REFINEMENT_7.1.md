# MyPortfolio 7.1 — visual density and proportion refinement

Branch `feature/portfolio-7.1-refinement` from `7d7834c` (`v7.0.0`). Local only; not merged or deployed.

## What changed
- **Type scale** (`.home` tokens in `home.css`): `--t-hero` 36→104 px, `--t-h2` ≈30→46 px, `--t-h3` 24→34 px, `--t-metric` 20→24 px, body 16 px, captions 13 px. No `zoom`, no global scaling.
- **Width**: home sections use `--edge = max(gutter, (100vw − 1320px) / 2)`, so content stays within 1320 px on wide screens.
- **Hero**: no forced viewport height; name, role/MSc/actions, then the lineage drawing capped at 150–210 px tall. Selected Work starts on the first desktop screen.
- **Projects**: one grid, three row types —
  - featured: TalentGraph (screenshot left), VERIDIAN (screenshot right);
  - medium, alternating: FlowRescue AI (measured-test replay left), APEX Engine (screenshot + receipts lab right);
  - balanced pair: TerraNexus AI | LiwaLink Nexus;
  - compact editorial listing: Ava | AIVaiter.
  Screenshots are capped at 420 px (300 px in paired rows) and open full-size in the detail panel. Phones keep the swipe gallery.
- **Case studies**: titles 49–54 px at 1440, section headings 27–32 px, metrics 20–24 px, tighter section rhythm. Content, diagrams and evidence unchanged.
- **Fixes found while testing**: TOC marks the last section active at the page end (short final sections never reached the band); a picker chip on phones also scrolls the gallery into view.
- **LCP**: the first project screenshot loads eagerly from the 800 px file on phones (it now sits in the first phone screen).

## Rollback
Nothing is deployed. To discard: `git checkout main && git branch -D feature/portfolio-7.1-refinement`. Live 7.0 stays at `v7.0.0` / `7d7834c`. After a future 7.1 merge, revert that merge commit through a PR (see `ROLLBACK.md`).

# 7.1 computed typography (px, font-size / measured in Chromium)

| Element | Width | 7.0 | 7.1 | Target |
|---|---|---:|---:|---|
| Hero name | 1366 | 153.0 px | 86.1 px | 76–92 @1440, ≤104; mobile 36–44 |
| Hero name | 1440 | 161.3 px | 90.2 px | 76–92 @1440, ≤104; mobile 36–44 |
| Hero name | 1920 | 215.0 px | 104.0 px | 76–92 @1440, ≤104; mobile 36–44 |
| Hero name | 390 | 60.8 px | 39.0 px | 76–92 @1440, ≤104; mobile 36–44 |
| Hero name | 320 | 49.9 px | 36.0 px | 76–92 @1440, ≤104; mobile 36–44 |
| Section heading | 1440 | 88.0 px | 40.7 px | 36–46 desktop |
| Section heading | 1920 | 89.6 px | 45.6 px | 36–46 desktop |
| Section heading | 390 | 38.4 px | 29.6 px | 36–46 desktop |
| Project title | 1440 | 57.6 px | 31.8 px | 26–34 desktop |
| Project title | 1920 | 57.6 px | 33.6 px | 26–34 desktop |
| Project title | 390 | 32.0 px | 26.0 px | 26–34 desktop |
| Project metric | 1440 | 30.4 px | 21.8 px | 20–24 |
| Project metric | 390 | 22.4 px | 20.0 px | 20–24 |
| Project body | 1440 | 17.0 px | 16.0 px | 15–16 |
| Project body | 390 | 17.0 px | 16.0 px | 15–16 |
| Role line | 1440 | 33.6 px | 22.3 px | — |
| Role line | 390 | 20.0 px | 17.6 px | — |
| Case-study title (talentgraph) | 1440 | 76.0 px | 49.0 px | 44–56 |
| Case-study title (veridian) | 1440 | 97.3 px | 54.4 px | 44–56 |
| Case-study title (flowrescue-ai) | 1440 | 97.3 px | 54.4 px | 44–56 |
| Case-study title (apex-engine) | 1440 | 80.0 px | 50.4 px | 44–56 |
| Case-study title (terranexus-ai) | 1440 | 97.3 px | 54.4 px | 44–56 |
| Case-study title (liwalink-nexus) | 1440 | 97.3 px | 54.4 px | 44–56 |
| Brief title | 1440 | 66.9 px | 48.0 px | — |

# Page height (screens = scrollHeight / viewport height)

| Page | Width | 7.0 | 7.1 |
|---|---|---:|---:|
| / | 320 | 6.51 | 5.7 |
| /projects/talentgraph/ | 320 | 21.16 | 20.92 |
| /projects/veridian/ | 320 | 11.19 | 10.93 |
| /projects/flowrescue-ai/ | 320 | 9.98 | 9.8 |
| /projects/apex-engine/ | 320 | 17.21 | 16.84 |
| /projects/terranexus-ai/ | 320 | 18.45 | 18.05 |
| /projects/liwalink-nexus/ | 320 | 20.58 | 20.13 |
| /brief/ | 320 | 4.4 | 4.38 |
| / | 375 | 5.56 | 4.75 |
| /projects/talentgraph/ | 375 | 17.13 | 16.9 |
| /projects/veridian/ | 375 | 8.86 | 8.73 |
| /projects/flowrescue-ai/ | 375 | 8.01 | 7.86 |
| /projects/apex-engine/ | 375 | 13.76 | 13.48 |
| /projects/terranexus-ai/ | 375 | 15 | 14.75 |
| /projects/liwalink-nexus/ | 375 | 16.29 | 16.03 |
| /brief/ | 375 | 3.32 | 3.31 |
| / | 390 | 5.39 | 4.59 |
| /projects/talentgraph/ | 390 | 16.24 | 15.99 |
| /projects/veridian/ | 390 | 8.47 | 8.34 |
| /projects/flowrescue-ai/ | 390 | 7.61 | 7.46 |
| /projects/apex-engine/ | 390 | 13 | 12.8 |
| /projects/terranexus-ai/ | 390 | 14.24 | 13.98 |
| /projects/liwalink-nexus/ | 390 | 15.4 | 15.09 |
| /brief/ | 390 | 3.13 | 3.12 |
| / | 430 | 4.97 | 4.05 |
| /projects/talentgraph/ | 430 | 14.26 | 14.09 |
| /projects/veridian/ | 430 | 7.36 | 7.22 |
| /projects/flowrescue-ai/ | 430 | 6.65 | 6.55 |
| /projects/apex-engine/ | 430 | 11.62 | 11.42 |
| /projects/terranexus-ai/ | 430 | 12.7 | 12.52 |
| /projects/liwalink-nexus/ | 430 | 13.49 | 13.28 |
| /brief/ | 430 | 2.62 | 2.61 |
| / | 1366 | 9.12 | 5.95 |
| /projects/talentgraph/ | 1366 | 11.25 | 10.81 |
| /projects/veridian/ | 1366 | 5.96 | 5.6 |
| /projects/flowrescue-ai/ | 1366 | 5.72 | 5.4 |
| /projects/apex-engine/ | 1366 | 10.09 | 9.63 |
| /projects/terranexus-ai/ | 1366 | 10.84 | 10.38 |
| /projects/liwalink-nexus/ | 1366 | 11.12 | 10.62 |
| /brief/ | 1366 | 1.94 | 1.86 |
| / | 1440 | 8.35 | 5.19 |
| /projects/talentgraph/ | 1440 | 9.76 | 9.37 |
| /projects/veridian/ | 1440 | 5.22 | 4.89 |
| /projects/flowrescue-ai/ | 1440 | 4.92 | 4.63 |
| /projects/apex-engine/ | 1440 | 8.76 | 8.36 |
| /projects/terranexus-ai/ | 1440 | 9.41 | 8.99 |
| /projects/liwalink-nexus/ | 1440 | 9.64 | 9.21 |
| /brief/ | 1440 | 1.67 | 1.6 |
| / | 1920 | 7.81 | 4.55 |
| /projects/talentgraph/ | 1920 | 8.2 | 7.86 |
| /projects/veridian/ | 1920 | 4.41 | 4.11 |
| /projects/flowrescue-ai/ | 1920 | 4.11 | 3.89 |
| /projects/apex-engine/ | 1920 | 7.37 | 7.01 |
| /projects/terranexus-ai/ | 1920 | 7.92 | 7.55 |
| /projects/liwalink-nexus/ | 1920 | 8.1 | 7.71 |
| /brief/ | 1920 | 1.4 | 1.33 |

# Home first screen

| Width | Hero height 7.0 | Hero height 7.1 | Hero share of viewport 7.1 |
|---|---:|---:|---:|
| 320×700 | 644 px | 481 px | 69% |
| 375×812 | 747 px | 509 px | 63% |
| 390×844 | 776 px | 494 px | 59% |
| 430×932 | 857 px | 462 px | 50% |
| 1366×768 | 768 px | 508 px | 66% |
| 1440×900 | 900 px | 561 px | 62% |
| 1920×1080 | 1080 px | 607 px | 56% |
