# MyPortfolio 4.0 — final refinement rationale

Continues the 4.0 journal draft; nothing was rebuilt from scratch.

## Recruiter-first homepage

- **Hero.** One line says what the work is ("Applied AI and data engineering…"); one short paragraph gives the robotics-to-data story. The primary action now goes to the projects, not the journal.
- **At a glance.** A small definition list in the hero answers the 15–30 second questions: study (MSc, Middlesex University Dubai; B.Tech), what I build, core tools (Python, SQL, PostgreSQL, Power BI, scikit-learn, OR-Tools, FastAPI, TypeScript) and current work. GitHub and LinkedIn sit next to the main button.
- **Order.** Projects → Problems I like working on → A closer look → Toolkit → Journey → Evidence → Research → About → Contact. Work comes before biography.
- **Problems I like working on** replaces the "Notes to self" principles block. Four questions a manager would ask (*Can we trust this number? What does this choice cost? Is the feed telling the truth? How sure is the model?*), each answered in two lines and linked to the project that shows it. The five principles survive as a one-line "house rules" footer. The list is a staggered two-column layout, not another card grid.
- **Journey.** Only entries backed by a repository or the profile README remain. Dates are years, labelled as GitHub publication years.

## Case studies: same questions, different forms

Each page now opens with a brief that answers the same eight questions — problem, why it matters, my part, implementation, relevance, results, limits, what I learned — in a form that belongs to the project:

| Project | Brief form | New evidence section | Section names |
|---|---|---|---|
| TalentGraph | Notebook "cover sheet" with `In [n]` / `Out [n]` cells on graph paper | Real vs synthetic workload key; **Recovery & orchestration**; **Reproduce it** (README commands) | The question · Pipeline sketch · Build notes · Runs · Known issues · Next |
| APEX Engine | Dark terminal readout, `$ apex --brief`, uppercase keys | **Live session vs public demo**: solid dark panel for the authenticated 615.8 s Twelve Data run, dashed panel for the simulated public demo | SDK architecture · Layer by layer · Benchmarks · Caveats · Roadmap |
| TerraNexus AI | Field-report "Abstract" in ruled boxes; threats-to-validity cell hatched | **Irrigation: simulated, not measured**, with a stamped disclaimer and the four-strategy comparison table | Context · System · Bench setup · Method choices · Results · Threats to validity · Next season |
| LiwaLink Nexus | Executive-summary memo wrapped around the existing key findings | (Findings, map, scenarios and forecasts already present) | Platform · Approach · Procurement scenarios · Demand forecasting · Recommendations & next steps |

The table of contents on each page is generated from its own headings, so navigation reflects the different structures.

## Interactions

- Lightbox: previous/next buttons, arrow keys, a live "n / total" counter and a short cross-fade (skipped with reduced motion).
- Problem rows: the project-colour dot grows on hover and on keyboard focus.
- APEX live panel: a slow pulsing dot marks the live run (static under reduced motion).
- Kept from earlier 4.0/3.0: header scroll progress on case studies, TOC highlighting, interactive diagrams, command palette, search and filters, theme transitions, magnetic main button (fine pointers only).
- No scroll hijacking, custom cursors, parallax or loading screens. Nothing is available on hover only.

## Content rules applied

- Unconfirmed items were removed, not reworded (see `v4-fact-check.md`).
- Synthetic, simulated, replayed and live data are labelled where they appear.
- No production, commercial, clinical or water-saving claims.
- No CV link, no Dataiku, no application status, no private projects.
