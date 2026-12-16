/* TerraNexus field report: wiring sheet + recorded sensor trace. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let lastMove = 0;
  addEventListener("pointermove", () => { lastMove = performance.now(); }, { passive: true });

  const bench = $("[data-bench]");
  if (bench) {
    const btns = $$(".pin-btn", bench), wires = $$(".wiring .w", bench), notes = $$(".pin-detail [data-note]", bench);
    const pick = k => {
      btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.pin === k)));
      wires.forEach(w => w.classList.toggle("on", w.dataset.w === k));
      notes.forEach(n => { n.hidden = n.dataset.note !== k; });
    };
    btns.forEach(b => {
      b.addEventListener("click", () => pick(b.dataset.pin));
      if (fine.matches) b.addEventListener("mouseenter", () => { if (performance.now() - lastMove < 120) pick(b.dataset.pin); });
    });
    pick("soil");
  }

  const tr = $("[data-trace]");
  if (tr) {
    const data = JSON.parse($("script[type='application/json']", tr).textContent);
    const plots = $(".trace-plots", tr), range = $("input[type=range]", tr), read = $(".trace-read", tr);
    const M = [["t", "Air temperature", "°C", 1], ["rh", "Relative humidity", "%", 0], ["soil", "Soil probe", "raw ADC", 0]];
    let key = "B";
    const ns = "http://www.w3.org/2000/svg";
    const build = () => {
      const rows = data[key];
      plots.innerHTML = M.map(([k, name]) => `<div class="plot" data-k="${k}"><h4><span>${name}</span><b></b></h4><svg viewBox="0 0 300 110"></svg></div>`).join("");
      M.forEach(([k, , unit, dp]) => {
        const svg = $(`.plot[data-k="${k}"] svg`, plots), vals = rows.map(r => r[k]);
        let lo = Math.min(...vals), hi = Math.max(...vals);
        const span = Math.max(hi - lo, k === "soil" ? 40 : k === "t" ? 4 : 6); const mid = (hi + lo) / 2; lo = mid - span / 2; hi = mid + span / 2;
        const X = i => 24 + i * (266 / Math.max(rows.length - 1, 1)), Y = v => 92 - (v - lo) / (hi - lo) * 78;
        const pts = vals.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
        svg.innerHTML = `<line class="ax" x1="24" y1="96" x2="290" y2="96"/><text x="0" y="${Y(hi) + 3}">${hi.toFixed(dp)}</text><text x="0" y="${Y(lo) + 3}">${lo.toFixed(dp)}</text><polyline class="ln" points="${pts}"/>` +
          vals.map((v, i) => `<circle class="pt" cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3"/>`).join("") + `<line class="xh" x1="0" y1="10" x2="0" y2="96"/>`;
        svg.dataset.unit = unit; svg.dataset.dp = dp;
        svg._X = X;
      });
      range.max = rows.length - 1; range.value = rows.length - 1;
      sync();
    };
    const sync = () => {
      const i = +range.value, r = data[key][i];
      M.forEach(([k, , unit, dp]) => {
        const svg = $(`.plot[data-k="${k}"] svg`, plots); const x = svg._X(i);
        $$(".pt", svg).forEach((c, j) => c.classList.toggle("cur", j === i));
        const xh = $(".xh", svg); xh.setAttribute("x1", x); xh.setAttribute("x2", x);
        $(`.plot[data-k="${k}"] h4 b`, plots).textContent = `${(+r[k]).toFixed(dp)} ${unit === "raw ADC" ? "" : unit}`.trim();
      });
      read.textContent = key === "B" ? `Frame seq ${r.seq} · uptime ${r.up.toFixed(1)} s · ${r.t} °C · ${r.rh}% RH · soil ${r.soil} (raw)` : `Observation seq ${r.seq} · ${r.t} °C · ${r.rh}% RH · VPD ${r.vpd} kPa · soil ${r.soil} (raw)`;
    };
    range.addEventListener("input", sync);
    $$(".seg button", tr).forEach(b => b.addEventListener("click", () => { key = b.dataset.s; $$(".seg button", tr).forEach(x => x.setAttribute("aria-pressed", String(x === b))); build(); }));
    build();
  }
})();
