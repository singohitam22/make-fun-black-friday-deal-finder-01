// Black Friday Deal Radar — renders the deals, search, filters and sorting.
// All data comes from deals.js in this same folder; nothing is fetched.

import { DEALS, SIGNAL_LABELS, CATEGORIES, STORES } from "./deals.js";

const grid = document.getElementById("deal-grid");
const resultLine = document.getElementById("result-line");
const emptyNote = document.getElementById("empty");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const storeSelect = document.getElementById("store");
const minDiscSelect = document.getElementById("mindisc");
const sortSelect = document.getElementById("sort");

const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function fillSelect(select, values) {
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  }
}

fillSelect(categorySelect, CATEGORIES);
fillSelect(storeSelect, STORES);

function dealCard(deal) {
  const saved = deal.usual - deal.sale;
  const article = document.createElement("article");
  article.className = "deal";
  article.id = "deal-" + deal.id;

  const top = document.createElement("div");
  top.className = "deal-top";
  const store = document.createElement("span");
  store.className = "store";
  store.textContent = deal.store;
  const category = document.createElement("span");
  category.className = "category";
  category.textContent = deal.category;
  top.append(store, category);

  const title = document.createElement("h2");
  title.textContent = deal.name;

  const prices = document.createElement("div");
  prices.className = "price-row";
  const sale = document.createElement("span");
  sale.className = "sale";
  sale.textContent = money(deal.sale);
  const usual = document.createElement("span");
  usual.className = "usual";
  usual.textContent = "was " + money(deal.usual);
  const off = document.createElement("span");
  off.className = "off-badge";
  off.textContent = "−" + deal.off + "%";
  prices.append(sale, usual, off);

  const savedLine = document.createElement("p");
  savedLine.className = "saved";
  savedLine.innerHTML = "";
  const savedStrong = document.createElement("strong");
  savedStrong.textContent = "You save " + money(saved);
  savedLine.append(savedStrong);
  savedLine.append(" (" + deal.off + "% off the usual price)");

  const verdict = document.createElement("p");
  verdict.className = "verdict signal-" + deal.signal;
  const verdictLabel = document.createElement("strong");
  verdictLabel.textContent = SIGNAL_LABELS[deal.signal];
  verdict.append(verdictLabel);
  verdict.append(document.createTextNode(deal.evidence));

  const meta = document.createElement("p");
  meta.className = "meta";
  const checkedLine = document.createElement("span");
  checkedLine.textContent = "Price checked: " + deal.checked;
  const sourceLine = document.createElement("span");
  sourceLine.textContent = "Source: " + deal.source;
  meta.append(checkedLine, sourceLine);

  const link = document.createElement("a");
  link.className = "deal-link";
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "View deal at " + deal.store + " →";

  article.append(top, title, prices, savedLine, verdict, meta, link);
  return article;
}

const SORTERS = {
  "off-desc": (a, b) => b.off - a.off || a.sale - b.sale,
  "saved-desc": (a, b) => b.usual - b.sale - (a.usual - a.sale),
  "price-asc": (a, b) => a.sale - b.sale,
  "price-desc": (a, b) => b.sale - a.sale,
  "name-asc": (a, b) => a.name.localeCompare(b.name),
};

function currentDeals() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categorySelect.value;
  const store = storeSelect.value;
  const minDisc = Number(minDiscSelect.value);
  const sort = SORTERS[sortSelect.value] || SORTERS["off-desc"];

  const filtered = DEALS.filter((deal) => {
    if (category !== "All" && deal.category !== category) return false;
    if (store !== "All" && deal.store !== store) return false;
    if (deal.off < minDisc) return false;
    if (query) {
      const haystack = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
  return filtered.sort(sort);
}

function render() {
  const deals = currentDeals();
  grid.replaceChildren(...deals.map(dealCard));
  emptyNote.hidden = deals.length > 0;
  const totalSaved = deals.reduce((sum, deal) => sum + (deal.usual - deal.sale), 0);
  resultLine.textContent =
    deals.length === DEALS.length
      ? `Showing all ${deals.length} deals — total saving ${money(totalSaved)} if you bought them all.`
      : `Showing ${deals.length} of ${DEALS.length} deals — total saving ${money(totalSaved)} on this selection.`;
}

for (const control of [searchInput, categorySelect, storeSelect, minDiscSelect, sortSelect]) {
  control.addEventListener("input", render);
}

// Keep the header totals honest: compute them from the same data.
document.getElementById("stat-count").textContent = String(DEALS.length);
document.getElementById("stat-best").textContent =
  "−" + Math.max(...DEALS.map((deal) => deal.off)) + "%";
document.getElementById("stat-saved").textContent =
  money(DEALS.reduce((sum, deal) => sum + (deal.usual - deal.sale), 0)).replace(/\.00$/, "");

render();
