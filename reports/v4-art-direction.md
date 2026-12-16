# MyPortfolio 4.0 — art direction: a personal engineering journal

## The idea

3.0 looked like a well-made studio site: one editorial grid, a giant serif on every section, and four case studies that differed only in accent colour. 4.0 keeps the engineering underneath and changes the voice. It is meant to read like the notebook of someone who started with servos and serial monitors and now builds data platforms — dated, annotated, specific.

Nothing here comes from a template. Profile_Zaid (the vCard template) was audited for ideas only; no markup, CSS, images or copy were taken from it.

## Shared system (all pages)

| Decision | Why |
|---|---|
| **Margin column.** Section labels (`Entry 01`…`Entry 09`), dates and notes sit in a fixed left margin (`--margin-col`, 120–190 px); the title and text sit in the main column. | Reads like a journal page and replaces the repeated full-width headline + rule pattern. |
| **Smaller type.** Hero 106 px max (was 212), section titles 56 px (was 132), case-study titles 90 px (was 184), contact 92 px (was 280); body stays 17 px. | Your brief; headings now introduce content instead of competing with it. |
| **Terracotta "pen"** (`--pen`) for margin notes, the journey line and annotations; acid-lime is kept for live/active states only. | One personal accent with a job, instead of decoration. |
| **Paper rules** — faint ruled lines behind the hero (`--paper-rule`), graph paper on TalentGraph (`--paper-grid`). | Texture that comes from engineering notebooks, kept below the AA contrast threshold for text. |
| **Less vertical padding** — sections 64–120 px (was 88–180), story steps 46 vh (was 72 vh). | Your brief; the home page is shorter despite a new section. |
| **Same fonts** (Instrument Serif / Sans, JetBrains Mono, self-hosted). | Already performant and licensed; the change is in how they are used. |

## Home

- **Hero:** name at ~106 px, a one-line origin story in italic serif ("I started with servos and serial monitors…"), a plain first-person paragraph and a *Currently* margin note (from the profile README). The interactive schematic is kept but moved to the side, smaller.
- **How I got here (new):** nine dated entries from 2023 to now. A pen line fills as you read; four thread filters (robotics & hardware, computer vision, data & ML, software) highlight entries without hiding any. Every entry except the MSc links to a repository, video or case study.
- **Rewritten section titles** in a natural voice: Projects, A closer look, Notes to self, What I work with, Measurements, Things I’ve tested, Education & leadership.
- Stories now alternate sides (TerraNexus and LiwaLink put the screenshot on the right) so four projects no longer read as one template.

## Case studies — four different presentations

| Project | Presentation | Distinct pieces |
|---|---|---|
| **TalentGraph** | Engineering notebook | Graph paper, monospace `[03]` cell headings with a cell bar, new **Schema** section with an interactive ER diagram of all 10 tables and 5 views from `schema.sql`, and a **run log** that steps through the GH Archive batch (137,019 → 137,016 + 2 + 1, WARN). |
| **APEX Engine** | Trading terminal | Dark instrument panel in both themes, a figures ticker of measured benchmarks, function-key headings (`F03`), a **Streaming lab** canvas that replays a seeded sequence through the SDK’s receipt statuses and gap classes, and an **SDK layer stack** (host → api → interaction → renderer → feeds → zero-DOM core, gateway on the side). |
| **TerraNexus AI** | Field report | Tied field label (device, board, capture, plant), italic serif `Obs.` headings, a red margin rule, **On the bench**: Arduino Uno wiring sheet from the firmware (dashed = not wired/disabled) and a recorded **sensor trace** with a frame scrubber and session switch, plus numbered field plates for screenshots. |
| **LiwaLink Nexus** | Regional BI / OR report | Bilingual masthead (English + Arabic RTL), a **Key findings** box, **The region** map of eight Al Dhafra settlements with Arabic names and Haversine distances, translated honesty labels, a **scenario switcher** for all five optimisation scenarios, and **forecast small multiples** for eight products. |

All four keep the shared header, TOC, decisions table, limitations, lightbox and pager, so the site stays one system.

## Motion and interaction

Kept: hover/focus/touch previews, search and filters, command palette, architecture diagrams, lightbox, theme transition, sticky stories, native smooth scrolling. Added interactions are click/keyboard first (buttons with `aria-pressed`, a WAI-ARIA tablist, a range input) and hover only mirrors them on fine pointers. Nothing autoplays: the APEX lab and run log start on request, and with reduced motion they render their complete end state instead of animating. No scroll hijacking, no WebGL, no new dependencies.
