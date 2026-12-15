(() => {
  "use strict";

  const buttons = [...document.querySelectorAll("[data-filter]")];
  const cards = [...document.querySelectorAll("[data-categories]")];
  const status = document.getElementById("filter-status");
  const year = document.getElementById("year");

  if (year) year.textContent = String(new Date().getFullYear());

  function applyFilter(category) {
    let visible = 0;
    for (const card of cards) {
      const categories = (card.dataset.categories || "").split(/\s+/);
      const show = category === "all" || categories.includes(category);
      card.hidden = !show;
      if (show) visible += 1;
    }

    for (const button of buttons) {
      const active = button.dataset.filter === category;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    }

    if (status) {
      status.textContent = "Showing " + visible + " of " + cards.length + " engineering projects.";
    }
  }

  buttons.forEach(button => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter));
  });

  // Reusable bookmark links such as #work open the complete collection.
  const workLink = document.querySelector('a[href="#work"]');
  if (workLink) {
    workLink.addEventListener("click", () => applyFilter("all"));
  }

  applyFilter("all");
})();
