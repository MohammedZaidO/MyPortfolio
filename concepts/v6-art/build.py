"""Builds the 6.0 art-direction prototypes from the generated 6.0 homepage.
Output: concepts/v6-art/{a,b,c,r}/index.html. Prototype only; nothing here ships."""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = (ROOT / "docs/index.html").read_text()
P = "../../../docs/"
ARROW = '<svg class="fg-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6"/></svg>'
LOCK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>'
CONCEPTS = {
  "a": ("Obsidian Emerald", "Cinematic"),
  "b": ("Midnight Aurora", "Creative technology"),
  "c": ("Ivory Copper", "Editorial luxury"),
  "r": ("Recommended", "Emerald dark · Copper light · Aurora light"),
}

def shot(name, alt, eager=False):
    s = f'{P}assets/shots/{name}'
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<img src="{s}-1440.webp" srcset="{s}-800.webp 800w, {s}-1440.webp 1440w" '
            f'sizes="(min-width: 900px) 50vw, 100vw" width="1440" height="1000" alt="{alt}" {load} decoding="async">')

def card(cls, n, name, disc, ver, href, line, key, unit, prov, media, chip, private=False):
    priv = f'<span class="fg-priv mono">{LOCK} Private repo · sanitised case study</span>' if private else ''
    return f'''<article class="fg-card {cls}" style="--c:var(--{cls[3:]})">
  <div class="fg-media" aria-hidden="true">{media}<span class="fg-chip glass mono">{chip}</span></div>
  <div class="fg-info">
    <p class="fg-meta mono"><span>{n}</span><span>{disc}</span><span>{ver}</span></p>
    <h3 class="fg-name"><a href="{P}projects/{href}/">{name}</a>{ARROW}</h3>
    <p class="fg-line">{line}</p>
    <p class="fg-key"><b>{key}</b><span>{unit}</span><span class="prov" data-k="{prov}">{prov.title()}</span></p>
    {priv}
  </div>
</article>'''

RACE = '<div class="race" role="presentation">' + "".join(
    f'<div class="lane{" win" if i == 1 else ""}" style="--d:{d}s"><span class="mono">approve #{i+1}</span><i></i><b class="mono">{"200 OK" if i == 1 else "409"}</b></div>'
    for i, d in enumerate([1.25, 0.9, 1.4, 1.1])) + '</div>'

GALLERY = '<div class="fg" role="list">' + "".join(f'<div role="listitem" class="fg-cell">{c}</div>' for c in [
  card("fg-tg", "01", "TalentGraph", "Data engineering", "v2.2.0", "talentgraph",
       "An ingestion platform for public GitHub activity that can explain every batch: what arrived, what was stored, what was rejected and why.",
       "137,016 / 137,019", "rows from one real GH Archive hour", "recorded",
       shot("tg22-lineage", "", True), "1 duplicate · 2 quarantined"),
  card("fg-vd", "02", "VERIDIAN", "Agent governance", "Private", "veridian",
       "A gateway between tool-using AI agents and business APIs: default-deny policy, payload-bound approvals, signed audit chain.",
       "34 / 34", "unauthorised synthetic actions blocked", "synthetic",
       shot("veridian-gateway", ""), "policy · default deny", True),
  card("fg-fr", "03", "FlowRescue AI", "Scheduling optimisation", "Private", "flowrescue-ai",
       "Recovery plans for broken clinical schedules, with human approvals that cannot race. Synthetic data only.",
       "1 × 200, 3 × 409", "four concurrent approvals, one winner", "measured",
       RACE, "PostgreSQL · FOR UPDATE", True),
  card("fg-apex", "04", "APEX Engine", "Fintech SDK", "Dec 2026", "apex-engine",
       "A Canvas 2D charting SDK whose core never touches the DOM and returns an integrity receipt for every update.",
       "30.73 ms", "median load of 100,000 bars", "measured",
       shot("apex-terminal", ""), "receipt · accepted · gap · merged"),
]) + '</div>'

STACK = f'''<div class="hero-stack" aria-hidden="true">
  <figure class="hs hs-3">{shot("apex-terminal", "")}</figure>
  <figure class="hs hs-2">{shot("veridian-gateway", "")}</figure>
  <figure class="hs hs-1">{shot("tg22-overview", "", True)}</figure>
  <p class="hs-tag glass mono"><span class="dot"></span>4 flagship systems · every number labelled</p>
</div>'''

def build(key):
    h = SRC.replace("\"./site.webmanifest", f"\"{P}site.webmanifest").replace("\"./favicon", f"\"{P}favicon").replace('"./assets/', f'"{P}assets/').replace(' ./assets/', f' {P}assets/').replace('"./projects/', f'"{P}projects/').replace('"./brief/"', f'"{P}brief/"')
    h = h.replace(' data-root="./"', '', 1)
    h = re.sub(r"<html([^>]*)>", lambda m: f'<html{m.group(1)} data-art="{key}" data-root="{P}">', h, count=1)
    h = h.replace("</head>", f'<link rel="stylesheet" href="../art.css">\n<script src="../art.js" defer></script>\n</head>', 1)
    # hero: lift the reel out, put the layered stack + aurora in its place
    s = h.index('<div class="reel"'); e = h.index("\n  </div>\n</section>", s)
    reel = h[s:e]; h = h[:s] + STACK + h[e:]
    h = h.replace('<section class="hero" aria-labelledby="hero-title">',
                  '<section class="hero" id="top" aria-labelledby="hero-title">\n  <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>', 1)
    # flagship gallery in front of the evidence index
    h = h.replace('<ol class="fx-list">', GALLERY + '\n    <ol class="fx-list">', 1)
    cinema = f'''
<section class="band cinema" id="cinema" aria-labelledby="cinema-title">
  <div class="wrap">
    <div class="sh">
      <span class="sh-n">02 — Project cinema</span><span class="sh-ruler" aria-hidden="true"></span>
      <h2 id="cinema-title">Watch the systems <span class="serif">run</span>.</h2>
      <p class="sh-aside">Native 1920×1080 films are in final review. Until you clear each one, the stage shows its poster and nothing autoplays.</p>
    </div>
    {reel}
  </div>
</section>
'''
    w = h.index('id="work"'); we = h.index("</section>", w) + len("</section>")
    h = h[:we] + cinema + h[we:]
    for a, b in [("02 — Explorer", "03 — Explorer"), ("03 — Capabilities &amp; lab", "04 — Journey &amp; capabilities"),
                 ("04 — Workbench archive", "04 · continued — Workbench archive"), ("05 — About &amp; contact", "05 — Contact &amp; brief")]:
        h = h.replace(a, b)
    links = '''<li><a href="#work">Work</a></li>
      <li><a href="#cinema">Cinema</a></li>
      <li><a href="#explore">Explore</a></li>
      <li><a href="#lab">Journey</a></li>
      <li><a href="#contact">Contact</a></li>
      <li class="nav-brief"><a href="''' + P + '''brief/">60-second brief</a></li>'''
    h = re.sub(r'(<ul class="nav-links" id="site-menu">)(.*?)(</ul>)', lambda m: m.group(1) + "\n      " + links + "\n    " + m.group(3), h, count=1, flags=re.S)
    h = h.replace('<div class="nav-actions">', f'<div class="nav-actions">\n      <a class="nav-cta" href="#contact">Contact <span aria-hidden="true">→</span></a>', 1)
    name, sub = CONCEPTS[key]
    sw = "".join(f'<a href="../{k}/" {"aria-current=page" if k == key else ""}>{k.upper()}</a>' for k in CONCEPTS)
    h = h.replace("</body>", f'<nav class="concept-switch glass mono" aria-label="Prototype switcher"><span>Prototype · {name}</span>{sw}</nav>\n</body>', 1)
    h = re.sub(r"<title>(.*?)</title>", lambda m: f"<title>[{key.upper()} · {name}] {m.group(1)}</title>", h, count=1)
    out = ROOT / "concepts/v6-art" / key; out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(h)

for k in CONCEPTS: build(k)
print("built", ", ".join(CONCEPTS))
