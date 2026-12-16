# Fact check — MyPortfolio 4.0 (final refinement)

Every public claim was checked against the repository that produced it, the profile README or explicit confirmation. Anything that could not be confirmed was **removed from the public site** rather than softened. GitHub repository creation dates are not treated as build dates.

## 1. Verified and published

| # | Where | Claim | Source |
|---|---|---|---|
| 1 | Home hero, glance | MSc Data Science & AI, Middlesex University Dubai; B.Tech in AI & Data Science | Profile README |
| 2 | Home glance | Python, SQL, PostgreSQL, Power BI, scikit-learn, OR-Tools, FastAPI, TypeScript | Profile README; project repos |
| 3 | Home availability line | "Open to AI & Data Engineering opportunities, research and meaningful collaborations · UAE" | Owner-approved wording (3.0 release) |
| 4 | Home "Currently" | TalentGraph data quality & lineage; TerraNexus soil-sensor calibration | Profile README "Currently working on" |
| 5 | Home research | AI engineering, data & analytics engineering, intelligent automation, applied research | Profile README |
| 6 | Journey 2023 | First ML project (random-forest insurance charges) and a vanilla-JS cart | `ml_dev`, `shoppingcart` READMEs; year = GitHub publication |
| 7 | Journey 2024 | Voice-controlled robotic arm: speech recognition → serial (9600 baud) → Arduino Uno servos + ultrasonic sensor; STL hand parts in repo | `Hackthon-Arm` code + README; year = GitHub publication |
| 8 | Journey 2025 | YOLOv8 ambulance priority traffic signal | `Smart_traffic_system/main.py`; year = GitHub publication |
| 9 | Journey 2026 | Tatweer Hackathon Edition 2, team The Elites — TerraNexus AI (Environment) and LiwaLink Nexus (Community) | Both project READMEs |
| 10 | TalentGraph | v2.2.0 release; schema (10 tables, 5 views); COPY + set-based merge; contracts, quarantine, lineage, `replay_batch`, Prefect 3, `/metrics` | Release tag, `schema.sql`, README, `recovery.py`, `orchestration.py` |
| 11 | TalentGraph | **Synthetic** `bench_*` namespaces: 2.17–2.18× vs v2.1 row-by-row | `benchmarks/RESULTS.md` §1–2 |
| 12 | TalentGraph | **Real** GH Archive hour 2026-01-01-0: 137,019 received / 137,016 inserted / 1 duplicate / 2 quarantined, 16.664 s, 8,222.6 events/s, 5.37 MB heap, WARN | `benchmarks/RESULTS.md` §3 |
| 13 | APEX Engine | Zero-DOM TypeScript core, Canvas 2D, zero runtime dependencies, receipt statuses, gateway | `src/`, `tsconfig.core.json`, README |
| 14 | APEX Engine | Core benchmark: 100k bars load 30.73 ms median | `docs/BENCHMARKS.md` §1 |
| 15 | APEX Engine | **Live, local, authenticated** Twelve Data session: 615.8 s; paint p50/p95/p99 0.50/1.80/3.20 ms; interactions pass | `docs/BENCHMARKS.md` §5 |
| 16 | APEX Engine | **Public demo is simulated/replay**: FCP 388 ms, paint p50/p95 0.30/13.80 ms | `docs/BENCHMARKS.md` §2 |
| 17 | TerraNexus AI | Arduino Uno `terranode-uno-01`, COM6 @ 115200, 34 packets, 0 duplicates, 0 parse errors; raw uncalibrated ADC | Evidence JSON, firmware |
| 18 | TerraNexus AI | Lab classifier 99.00% (200 PlantVillage images); deployed screener answers on 30.34% of field images | Validation report |
| 19 | TerraNexus AI | **Simulated** irrigation scenario: LP 4.2–11.0% lower stress score than equal split within budget; no water savings claimed | Validation report §6 |
| 20 | LiwaLink Nexus | S1–S5 scenario figures, AED 9,247.22 vs 7,395.00, HHI 0.202, 451/900 filled, WAPE results | Optimisation and forecast reports |
| 21 | LiwaLink Nexus | Synthetic data (seed = 42), chronological 80/20 split, eight settlements and coordinates | `seed.py`, reports |
| 22 | LiwaLink Nexus | Arabic name ليوا لينك نكسس | Confirmed by the owner |

## 2. Published, wording to confirm

These are accurate to the repositories but describe the owner's role or voice.

| # | Where | Text |
|---|---|---|
| 23 | TalentGraph, APEX briefs | "Independent project … built with AI-assisted tools I directed and reviewed." |
| 24 | TerraNexus, LiwaLink briefs | "Team project with The Elites … I own and maintain the public repository." (individual split of team work not stated) |
| 25 | All briefs | "What I learned" lines and the home hero/lead (first person) |

## 3. Removed from the public site

Items that could not be confirmed from an authoritative current source were taken off the site. The details are kept in a private checklist outside this repository.

- Three early projects listed on the 2024 legacy site (no source repositories).
- Event details for the robotic-arm project.
- An internship entry.
- Two 2026 app entries.
- The sentence linking the projects to the MSc course.
- Month-level journey dates (replaced with publication years).
- Dataiku (no evidence found) and any CV link (no authorised current CV).

## 4. Never published

Phone numbers, birthdays, old locations, old email and social handles, old job titles, revenue/client/team-size claims, testimonials, test scores and certifications from the 2022 template site, current application status, and the private FlowRescue AI and SIGHTLINE projects.
