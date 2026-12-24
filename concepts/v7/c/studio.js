import { trackSections, reduce } from "../shared/proto.js";
trackSections([...document.querySelectorAll(".toc a")]);

// Expandable details (disclosure pattern); height animates via grid rows, not height.
document.querySelectorAll(".more").forEach(b => b.addEventListener("click", () => {
  const open = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", open);
  document.getElementById(b.getAttribute("aria-controls")).classList.toggle("open", open);
}));

const fine = matchMedia("(hover:hover) and (pointer:fine)").matches && !reduce.matches;
if (fine) {
  // Pinned screenshots shift a few pixels with the pointer.
  const wall = document.querySelector(".wallpin");
  let raf = 0;
  document.querySelector(".now").addEventListener("pointermove", e => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = wall.getBoundingClientRect();
      wall.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5).toFixed(3));
      wall.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
  });
  // Hovering a project row reveals its screenshot beside the pointer.
  const peek = document.querySelector(".peek");
  let raf2 = 0;
  document.querySelectorAll(".row[data-img]").forEach(row => {
    row.addEventListener("pointerenter", () => {
      peek.src = `../../../docs/assets/shots/${row.dataset.img}-800.webp`;
      peek.classList.add("on");
    });
    row.addEventListener("pointerleave", () => peek.classList.remove("on"));
    row.addEventListener("pointermove", e => {
      cancelAnimationFrame(raf2);
      raf2 = requestAnimationFrame(() => {
        const x = Math.min(e.clientX + 24, innerWidth - 360), y = Math.min(e.clientY + 24, innerHeight - 230);
        peek.style.setProperty("--x", x + "px"); peek.style.setProperty("--y", y + "px");
      });
    });
  });
}
