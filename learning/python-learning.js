(() => {
  "use strict";
  const grid = document.getElementById("plGrid");
  if (!grid) return;
  const search = document.getElementById("plSearch");
  const buttons = Array.from(document.querySelectorAll(".pl-filters button"));
  const cards = Array.from(grid.querySelectorAll(".pl-card"));
  const count = document.getElementById("plCount");
  const empty = document.getElementById("plEmpty");
  let category = "all";

  function update() {
    const query = search.value.toLowerCase().trim();
    let shown = 0;
    cards.forEach((card) => {
      const matchesCategory = category === "all" || card.dataset.category === category;
      const text = (card.textContent + " " + (card.dataset.search || "")).toLowerCase();
      const matchesSearch = !query || text.includes(query);
      const visible = matchesCategory && matchesSearch;
      card.hidden = !visible;
      if (visible) shown += 1;
    });
    count.textContent = `Showing ${shown} of ${cards.length} lessons and projects.`;
    empty.hidden = shown !== 0;
  }

  search.addEventListener("input", update);
  buttons.forEach((button) => button.addEventListener("click", () => {
    category = button.dataset.filter;
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    update();
  }));
  update();
})();