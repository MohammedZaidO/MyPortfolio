"""WCAG contrast of each prototype palette's text tokens against its surfaces."""
import re, pathlib, json
css = (pathlib.Path(__file__).parent / "art.css").read_text()
def lum(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
def cr(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la + .05) / (lb + .05)
blocks = {}
for sel, body in re.findall(r'(html\[data-art[^{]*)\{([^}]*)\}', css):
    toks = dict(re.findall(r'--([\w-]+):(#[0-9A-Fa-f]{6})', body))
    if "bg" in toks:
        for s in sel.split(","): blocks[s.strip()] = toks
pairs = [("ink","bg"),("ink-2","bg"),("ink-3","bg"),("ink-3","surface"),("ink-2","surface-2"),("citron-ink","bg"),("on-citron","citron"),
         ("k-measured","bg"),("k-recorded","bg"),("k-synthetic","bg"),("k-simulated","bg"),("tg","surface"),("vd","surface"),("fr","surface"),("apex","surface")]
fails = 0
for sel, t in blocks.items():
    if sel == 'html[data-art="r"][data-theme="light"]': t = blocks['html[data-art="c"]']
    row = []
    for f, g in pairs:
        r = cr(t[f], t[g]); row.append(f"{f}/{g} {r:.1f}{'' if r >= 4.5 else ' FAIL'}"); fails += r < 4.5
    print(sel, "\n   ", " | ".join(row))
print("pairs below 4.5:1 =", fails)
