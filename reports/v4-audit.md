# Portfolio audit — before MyPortfolio 4.0

Audited on the `feature/portfolio-4-art-direction` branch (from `main` @ `9ed982f`). Sources inspected:
HTML, CSS, JS and images of `MohammedZaidO/Profile_Zaid` (2 commits, July 2025), `MohammedZaidO/MyPortfolio`
(legacy root site from Jan 2024 + the 3.0 site in `docs/`) and the profile README `MohammedZaidO/MohammedZaidO`.
Nothing in Profile_Zaid or the profile README was modified.

## 1. Side-by-side comparison

| | Profile_Zaid (2025) | MyPortfolio 3.0 (`docs/`, live) |
|---|---|---|
| Origin | vCard template by codewithsadee (MIT, © 2022), lightly re-labelled | Hand-written HTML/CSS/JS, no template, no framework |
| Pages | 6 HTML files (about, resume, portfolio, blog, contact, index redirect) | Home + 4 case studies + 404 |
| Images | 33 template images: memoji avatars, Dribbble-style UI shots, stock blog photos, template client logos | 33 real screenshots of the four apps (WebP, 800/1440 w) |
| Identity | "AI & Robotics Innovator", CTO/COO titles, sidebar with phone + birthday | "Applied AI & Data", editorial serif display type, schematic hero |
| Content basis | Unverified claims; conflicting dates; testimonials | Every metric linked to a repository report |
| Interactions | Sidebar toggle, portfolio filter, testimonial modal, non-functional contact form | Command palette, search + filters, hover previews, sticky stories, architecture diagrams, charts, lightbox, theme transition |
| Accessibility / perf | Not measured; Ionicons from unpkg CDN, Google Fonts | axe clean, Lighthouse 98–100, self-hosted fonts |
| Storytelling | Robotics → IoT → AI journey, hackathons, clubs, mentoring | Four systems told through decisions and evidence; journey absent |

## 2. Worth retaining from 3.0

- Engineering: native scrolling, reduced-motion paths, View-Transition theme switch, cross-document title morph, gzip-aware test server, 78 Playwright/axe tests, static audit, Lighthouse script.
- Interactions: command palette, project search/filters with URL state, screenshot previews (hover, focus and inline on touch), interactive architecture diagrams, evidence charts with data tables, lightbox, case-study TOC with `aria-current`.
- Content: evidence-linked benchmarks, decisions tables, explicit limitations, labelling of synthetic/simulated data, verified TalentGraph v2.2.0 material.
- Assets: real screenshots, self-hosted OFL fonts, original MZ monogram, OG images.

## 3. Useful ideas from Profile_Zaid (ideas only, no content copied)

- The *journey* framing — robotics and embedded hardware first, then computer vision, then data and AI — is genuinely personal and missing from 3.0.
- A dated resume-style chronology is easy for recruiters to scan.
- Hands-on hardware projects humanise the portfolio. In 4.0 they appear only where a public repository or the 2024 site supports them.

## 4. Template attribution and licensing

- Profile_Zaid is the vCard template (MIT, © 2022 codewithsadee); its `.github/FUNDING.yml` still points at the template author's Patreon. MIT requires the copyright notice to stay with any copied portion. **4.0 copies no code, markup, CSS or images from it**, so no attribution obligation transfers to MyPortfolio.
- Profile_Zaid images (avatars, project and blog images, client logos) are template placeholders, not your work, and must not be reused.
- MyPortfolio 3.0/4.0 fonts are SIL OFL 1.1, self-hosted with `docs/assets/fonts/LICENSES-OFL.txt`.
- The legacy root site loads Font Awesome and Google Fonts from CDNs and uses stock photography (face-recognition stock portrait, smart-lock product shot, Bluetooth-car kit photo). It stays untouched as history; none of it is reused in `docs/`.

## 5. Old, inconsistent, unsupported or inaccurate personal information (Profile_Zaid)

| Item | Problem | 4.0 treatment |
|---|---|---|
| Birthday | "October 3, 2003" (README) vs "March 22, 2003" (HTML) | Not published |
| Phone `+91 86886 02788`, Hyderabad location, `mohdzaidmz035@gmail.com` | Old contact details; you asked not to publish old numbers | Not published; LinkedIn + GitHub only |
| GitHub `zaid-tech`, LinkedIn `/in/mohammedzaid`, Instagram, Twitter | Different from the current accounts | Not published |
| CTO Neuron Robotics | 2024–Present (README, resume.html) vs Jan 2025–Present (index.html) | Not published — needs verification |
| COO Techsline | 2023–Present vs Mar 2025–Present | Not published — needs verification |
| "Scaled team from 3 → 12", "15+ team members", "40% revenue growth", "95% client satisfaction" | No evidence | Not published |
| R&D Intern / Head, Young Engineer Robotic Academy | 2023 vs Jan–Feb 2025 | Not published — needs verification |
| Intern, Pantech AI (Sep–Nov 2024) | No evidence | Not published — needs verification |
| Research Assistant, MJCET; flood-rescue drone paper "under review" | No publication link | Not published — needs verification |
| Testimonials (Dr. Uma N. Dulhare, Tanveer Aamina, Mohammed Sakhib Nawab) | Same quote attributed to two different people; unverified | Not published |
| GRE 337, IELTS 7, Oracle Generative AI Professional | No certificate links | Not published — needs verification |
| School: "Radiant High School / MS Junior College" vs "ABC Junior College, top 5%, 92%" | Contradictory; "ABC Junior College" looks like template filler | Not published |
| Skill stars / percentage bars | Self-rated, unmeasurable | Not used |
| Blog posts dated 2023–2025 | Template blog images with original titles ("Design conferences in 2022") | Not used |
| Projects: prosthetic arm, flood-rescue drone, YODDHA sumo robot, pet monitor, AI hologram teacher | No public repository or media found | Listed for verification only |

## 6. Verified in public repositories (used in 4.0)

| Fact | Source |
|---|---|
| 2023 — insurance-charge regression with scikit-learn RandomForest (learning project) | `MohammedZaidO/ml_dev` README |
| 2023 — vanilla JS shopping-cart exercise | `MohammedZaidO/shoppingcart` README |
| Jan 2024 — first portfolio listing face-recognition attendance (OpenCV), a face lock and a Bluetooth Arduino Uno car | `MyPortfolio` root `index.html` (commit `1d40caa`) |
| May 2024 — VishwaBot / "A.I Crafter": Python speech recognition → serial (9600 baud) → Arduino Uno driving head and two arm servos with a sonar sensor; 3D-printed hand STL files | `MohammedZaidO/Hackthon-Arm` |
| Dec 2024 – Feb 2025 — CodTech IT Solutions data-science internship tasks (ID CT12DS2991) | `CODTECH-Task1/2` READMEs |
| Sep 2025 — YOLOv8 smart traffic signal: custom ambulance detector + YOLOv8n vehicle counts drive lane switching | `MohammedZaidO/Smart_traffic_system` `main.py` |
| Apr 2026 — Android "Smart Silent Device" (Flutter/Dart, default-dialer InCallService) | `MohammedZaidO/BI` README |
| MSc Data Science & AI, Middlesex University Dubai (in progress); B.Tech AI & Data Science | Profile README |
| Dec 2026 — Tatweer Hackathon Ed. 2: TerraNexus AI and LiwaLink Nexus | Both repositories' READMEs |
| Dec 2026 — TalentGraph v2.2.0 release; APEX Engine | Repositories + release |
| TerraNexus TerraNode: Arduino Uno, soil probe A0, DHT11 on D2, status LEDs D5–D7, relay D8 (disabled), 115200 baud, 34 packets on 2026-12-15 | `firmware/arduino-uno/TerraNode_UNO`, `evidence/TerraNexus_AI_Physical_Evidence.json` |

## 7. Repeated layouts, oversized type and generic language in 3.0

Measured from `docs/assets/css/site.css` on `main`:

| Element | 3.0 size (max) |
|---|---|
| Contact "Say hello." | `clamp(84px,17vw,280px)` |
| Hero name | `clamp(64px,13.4vw,212px)` |
| Story titles | `clamp(64px,12.5vw,196px)` |
| Case-study `h1` | `clamp(64px,12vw,184px)` |
| Section titles | `clamp(52px,8.6vw,132px)` |

- Every home section repeats the same `§ NN` label + full-width giant serif title + right-hand dek pattern (8 times).
- All four stories share one layout (sticky screenshot + three steps), and all four case studies share one template (hero → screenshot → TOC + eight numbered sections → pager); only the accent colour changes.
- Generic phrasing: "builds data systems & applied AI", "Systems, in depth", "What I can own on a team", "Every system, told through the decision that shaped it".
- Heavy ruling on every block makes the page feel like a spreadsheet; vertical padding reaches 140 px per section.

## 8. Opportunities for distinct project presentations

- **TalentGraph** — the real `schema.sql` (10 tables, 6 views) supports a genuine ER diagram; the logged GH Archive run supports an execution log.
- **APEX Engine** — the SDK's layering (`core / renderer / feeds / api / interaction`) and the integrity taxonomy (`expected_closure`, `confirmed_missing`, `unknown_coverage`, duplicate, out-of-order) suit a terminal with a streaming timeline.
- **TerraNexus AI** — firmware pin map and 15 raw NDJSON frames support a bench wiring sheet and a real sensor trace.
- **LiwaLink Nexus** — eight public settlement coordinates with Arabic names, five optimisation scenarios and a per-SKU forecast table support a map, a scenario switcher and small multiples, plus a bilingual note.
