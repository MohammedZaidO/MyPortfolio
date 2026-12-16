# Content changes that need your verification

Everything below is new or reworded in 4.0. Items marked **verify** rely on a source I could read but cannot confirm is how you want it described.

| # | Where | Text on the site | Source | Status |
|---|---|---|---|---|
| 1 | Home hero | "I started with servos and serial monitors. These days I build data pipelines, models and the software around them." | Hackthon-Arm, TerraNexus firmware, project repos | verify wording |
| 2 | Home hero | "I’m studying for an MSc in Data Science & AI at Middlesex University Dubai." | Profile README | verified source |
| 3 | Home hero — Currently | Improving TalentGraph data quality / lineage / recoverable ingestion; measuring TerraNexus soil-sensor calibration and controlled irrigation | Profile README "Currently working on" | verify still current |
| 4 | Journey 2023 | First ML project: scikit-learn random forest predicting insurance charges; vanilla JS shopping cart | `ml_dev`, `shoppingcart` READMEs | verify you want learning projects shown |
| 5 | Journey Jan 2024 | First site listed face-recognition attendance (OpenCV), a face-unlock smart lock and a Bluetooth Arduino Uno car | Legacy `index.html` (commit `1d40caa`) | **verify** these were your builds (no repos) |
| 6 | Journey May 2024 | VishwaBot: built for a hackathon; Python speech recognition → serial (9600 baud) → Arduino Uno moving head and arm servos with an ultrasonic sensor; 3D-printed hand parts from STL files | `Hackthon-Arm` code + README; YouTube demo (channel "Mohd Kaif") | **verify** hackathon name/team; whether you designed the STL parts |
| 7 | Journey Dec 2024 – Feb 2025 | Eight-week remote data-science internship with CodTech IT Solutions; task notebooks public | `CODTECH-Task1/2` READMEs | **verify** you want this listed |
| 8 | Journey Sep 2025 | YOLOv8 ambulance detector + YOLOv8n vehicle counts; busier lane gets green; ambulance holds green 6 s | `Smart_traffic_system/main.py` | verified from code |
| 9 | Journey Apr 2026 | Flutter Android default-dialer app silencing non-priority calls in class; restaurant receptionist demo routing Hindi, Telugu and English | `BI`, `aivaiter` READMEs | **verify** you want both listed |
| 10 | Journey "Now" | MSc in Dubai after a B.Tech in AI & Data Science; "most of what follows was built alongside the course" | Profile README | **verify** the second sentence |
| 11 | Journey dates | Dates are GitHub publication dates (repo creation) | GitHub metadata | verify; real build dates may differ |
| 12 | Home | Section titles and decks rewritten (Projects, A closer look, Notes to self, What I work with, Measurements, Things I’ve tested, Education & leadership); contact text | — | verify voice |
| 13 | Home — research | "Interested in AI engineering · data & analytics engineering · intelligent automation · applied research" | Profile README | verified source |
| 14 | TalentGraph — Schema | 10 tables, 5 views, column lists, purpose notes | `schema.sql`, `docs/data_quality.md`, study guide | verified from code |
| 15 | TalentGraph — run log | Stage order and figures (137,019 / 1 / 2 / 137,016, WARN, 16.664 s, 8,222.6 ev/s, 5.37 MB) | `benchmarks/RESULTS.md` §3 | figures verified; stage order is a reconstruction (labelled) |
| 16 | APEX — ticker | 30.73 ms, 45.14 ms, 388 ms, 0.30 / 13.80 ms, 21.08 kB, 17.89 kB, 0 px, 0 deps | Same figures already on the 3.0 page | verified in 3.0 release check |
| 17 | APEX — lab | Receipt statuses, gap classes and reason strings | `src/core/contracts/*.ts`, `series-store.ts` | statuses verified; sequence is illustrative (labelled) |
| 18 | APEX — layers | Module lists per layer, gateway responsibilities | `src/` tree, README architecture | verified from code |
| 19 | TerraNexus — field label | terranode-uno-01, ATmega328P, 15 Dec 2026, COM6 115200, Zone B — Tomatoes · plant T-01 | Evidence JSON, firmware | verified source |
| 20 | TerraNexus — bench | Pin map A0/D2/D5–D7/D8 (relay disabled)/A1, A2 not wired; 8-sample ADC; 2.5 s sampling; 30 s relay cap | `TerraNode_UNO.ino` | verified from code |
| 21 | TerraNexus — trace | Session B 15 frames, Session A 5 observations | Evidence JSON | verified source |
| 22 | LiwaLink — masthead | Arabic name "ليوا لينك نكسس" | Not in i18n file (brand is Latin there) | **verify** Arabic rendering of the name |
| 23 | LiwaLink — masthead | Tagline EN/AR, navigation and prototype-notice strings | `frontend/src/lib/i18n.tsx` | verified source |
| 24 | LiwaLink — findings / scenarios | All S1–S5 figures for four methods | `OPTIMIZATION_BENCHMARK_REPORT.md` | verified source |
| 25 | LiwaLink — region | Eight settlements, coordinates, Arabic names; distances computed in the browser | `backend/app/seed.py` | verified source |
| 26 | LiwaLink — forecast | WAPE for 8 products × 3 models; "I kept the boosted model … for its P10/P90 bands" | `FORECAST_EVALUATION_REPORT.md` | figures verified; **verify** first-person rationale |

## Deliberately not published

Phone number, birthday(s), Hyderabad location, old email and social handles, CTO/COO titles, revenue/team-size/client claims, testimonials, GRE/IELTS/Oracle claims, school details, prosthetic arm, flood-rescue drone, YODDHA sumo robot, pet monitor, AI hologram teacher, FlowRescue and SIGHTLINE. Send evidence for any of them and they can be added.
