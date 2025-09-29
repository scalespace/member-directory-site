const state = { all: [], filtered: [], search: "", building: "", sector: "", sort: "asc" };
const els = {
  results: document.getElementById("results"),
  empty: document.getElementById("emptyState"),
  template: document.getElementById("cardTemplate"),
  search: document.getElementById("searchInput"),
  building: document.getElementById("buildingFilter"),
  sector: document.getElementById("sectorFilter"),
  sort: document.getElementById("sortBy"),
  clear: document.getElementById("clearFilters")
};

async function loadData() {
  try {
    const res = await fetch("companies.json", { cache: "no-store" });
    state.all = await res.json();
    applyFilters();
  } catch (e) {
    els.results.innerHTML = "<li>Failed to load data.</li>";
  }
}
function applyFilters() {
  const q = state.search.trim().toLowerCase();
  let rows = state.all.filter(r => {
    const matchBuilding = !state.building || r.building === state.building;
    const matchSector = !state.sector || r.sector === state.sector;
    const hay = [r.name, r.description, r.sector, r.building, r.keywords || ""].join(" ").toLowerCase();
    const matchSearch = !q || hay.includes(q);
    return matchBuilding && matchSector && matchSearch;
  });
  rows.sort((a, b) => state.sort === "asc"
    ? (a.name||'').toLowerCase().localeCompare((b.name||'').toLowerCase())
    : (b.name||'').toLowerCase().localeCompare((a.name||'').toLowerCase()));
  state.filtered = rows;
  render();
}
function render() {
  els.results.innerHTML = "";
  if (!state.filtered.length) { els.empty.hidden = false; return; }
  els.empty.hidden = true;
  for (const row of state.filtered) {
    const node = els.template.content.cloneNode(true);
    node.querySelector(".logo").src = row.logo || "";
    node.querySelector(".logo").alt = (row.name || "Company") + " logo";
    node.querySelector(".name").textContent = row.name || "";
    node.querySelector(".desc").textContent = row.description || "";
    node.querySelector(".tags").textContent = [row.sector, row.building].filter(Boolean).join(" • ");
    node.querySelector(".website").href = row.website || "#";
    els.results.appendChild(node);
  }
}
els.search.addEventListener("input", e => { state.search = e.target.value; applyFilters(); });
els.building.addEventListener("change", e => { state.building = e.target.value; applyFilters(); });
els.sector.addEventListener("change", e => { state.sector = e.target.value; applyFilters(); });
els.sort.addEventListener("change", e => { state.sort = e.target.value; applyFilters(); });
els.clear.addEventListener("click", () => {
  state.search = ""; state.building = ""; state.sector = ""; state.sort = "asc";
  els.search.value = ""; els.building.value = ""; els.sector.value = ""; els.sort.value = "asc";
  applyFilters();
});
loadData();
