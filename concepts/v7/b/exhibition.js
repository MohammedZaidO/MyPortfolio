import { trackSections, reduce } from "../shared/proto.js";
trackSections([...document.querySelectorAll(".bar nav a")]);

// Subtle gallery spotlight that follows a fine pointer in the hall only.
const hall = document.querySelector(".hall");
if (matchMedia("(hover:hover) and (pointer:fine)").matches && !reduce.matches) {
  let raf = 0;
  hall.addEventListener("pointermove", e => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = hall.getBoundingClientRect();
      hall.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
      hall.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  });
}

// Exhibit selection: WAI-ARIA tabs with roving focus.
const rail = document.querySelector(".rail");
const tabs = [...rail.querySelectorAll("[role=tab]")];
const mq = matchMedia("(max-width:999px)");
const orient = () => rail.setAttribute("aria-orientation", mq.matches ? "horizontal" : "vertical");
orient(); mq.addEventListener("change", orient);

function select(tab, { focus = false, animate = true } = {}) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    const p = document.getElementById(t.getAttribute("aria-controls"));
    p.hidden = !on;
    p.classList.toggle("show", on && animate && !reduce.matches);
  });
  if (focus) tab.focus();
  if (mq.matches) tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduce.matches ? "auto" : "smooth" });
}
tabs.forEach(t => t.addEventListener("click", e => select(t, { animate: e.detail !== 0 })));
rail.addEventListener("keydown", e => {
  const i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  const map = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
  let n = null;
  if (e.key in map) n = (i + map[e.key] + tabs.length) % tabs.length;
  if (e.key === "Home") n = 0;
  if (e.key === "End") n = tabs.length - 1;
  if (n === null) return;
  e.preventDefault();
  select(tabs[n], { focus: true, animate: false }); // keyboard: instant, no motion
});
document.querySelectorAll("[data-go]").forEach(a => a.addEventListener("click", () => select(document.getElementById("tab-" + a.dataset.go))));

// "Enter the room": the exhibit artwork travels into the detail dialog (shared-element view transition).
const dlg = document.querySelector(".room");
let origin = null;
function fill(panel) {
  dlg.querySelector("#room-t").textContent = panel.querySelector("h3").textContent;
  dlg.querySelector(".room-art").replaceChildren(panel.querySelector(".art").cloneNode(true));
  dlg.querySelector(".room-more").replaceChildren(...panel.querySelector(".more").cloneNode(true).childNodes);
  dlg.querySelector(".room-acts").replaceChildren(...[...panel.querySelectorAll(".acts a")].map(a => a.cloneNode(true)));
  dlg.querySelector(".room-art img")?.removeAttribute("loading");
}
const vt = (fn, from, to) => {
  if (!document.startViewTransition || reduce.matches) return fn();
  from.style.viewTransitionName = "exhibit-art";
  const t = document.startViewTransition(() => { from.style.viewTransitionName = ""; fn(); to().style.viewTransitionName = "exhibit-art"; });
  t.finished.finally(() => { to().style.viewTransitionName = ""; });
};
document.querySelectorAll(".enter").forEach(b => b.addEventListener("click", () => {
  const panel = b.closest(".ex"); origin = b;
  const art = panel.querySelector(".art");
  vt(() => { fill(panel); dlg.showModal(); }, art, () => dlg.querySelector(".room-art .art"));
}));
dlg.addEventListener("cancel", e => { e.preventDefault(); closeRoom(); });
dlg.querySelector("form").addEventListener("submit", e => { e.preventDefault(); closeRoom(); });
dlg.addEventListener("click", e => { if (e.target === dlg) closeRoom(); });
function closeRoom() {
  const panel = origin?.closest(".ex");
  const done = () => { dlg.close(); origin?.focus(); };
  if (!panel) return done();
  vt(done, dlg.querySelector(".room-art .art"), () => panel.querySelector(".art"));
}
