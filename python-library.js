(() => {
  "use strict";
  const grid = document.getElementById("pythonTopicGrid");
  if (!grid) return;

  const search = document.getElementById("pythonSearch");
  const filters = Array.from(document.querySelectorAll(".python-filter"));
  const topics = Array.from(grid.querySelectorAll(".python-topic"));
  const results = document.getElementById("pythonResults");
  const empty = document.getElementById("pythonEmpty");
  let activeFilter = "all";

  const normalise = (value) => value.toLowerCase().trim();

  function applyFilters() {
    const query = normalise(search.value);
    let visible = 0;

    topics.forEach((topic) => {
      const categoryMatch = activeFilter === "all" || topic.dataset.category === activeFilter;
      const searchText = normalise(topic.textContent + " " + (topic.dataset.search || ""));
      const searchMatch = !query || searchText.includes(query);
      const show = categoryMatch && searchMatch;
      topic.hidden = !show;
      if (show) visible += 1;
    });

    results.textContent = `Showing ${visible} of ${topics.length} topics.`;
    empty.hidden = visible !== 0;
  }

  search.addEventListener("input", applyFilters);
  filters.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filters.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      applyFilters();
    });
  });

  applyFilters();
})();