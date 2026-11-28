// Real Deal Radar: search, filters and hash routes for the deal board.
//
//   #/                     the board, every checked deal
//   #/?signal=new-low      the board, pre-filtered (chips and selects read
//   #/?category=Audio        the same parameters, so a filtered view is
//   #/deal/<id>             one deal, with its full evidence
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import {
  board,
  categories,
  detail,
  missing,
  pctOff,
  saved,
  statsLine,
  stores,
} from "./views.js";

const app = document.getElementById("app");
const stats = document.getElementById("stats");
const count = document.getElementById("count");
const chips = document.getElementById("chips");
const search = document.getElementById("search");
const storeSel = document.getElementById("store");
const discountSel = document.getElementById("discount");
const signalSel = document.getElementById("signal");
const sortSel = document.getElementById("sort");

const state = { q: "", category: "", store: "", minPct: 0, signal: "", sort: "pct" };

stats.innerHTML = statsLine();

for (const s of stores()) {
  const opt = document.createElement("option");
  opt.value = s;
  opt.textContent = s;
  storeSel.appendChild(opt);
}

function chipButton(label, value) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chip";
  b.textContent = label;
  b.setAttribute("aria-pressed", String(state.category === value));
  b.addEventListener("click", () => {
    state.category = state.category === value ? "" : value;
    syncChips();
    render();
  });
  return b;
}

function syncChips() {
  for (const b of chips.querySelectorAll(".chip")) {
    b.setAttribute(
      "aria-pressed",
      String(b.textContent === "All" ? state.category === "" : b.textContent === state.category),
    );
  }
}

chips.appendChild(chipButton("All", ""));
for (const c of categories()) chips.appendChild(chipButton(c, c));

function matches(d) {
  const q = state.q.trim().toLowerCase();
  if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
  if (state.category && d.category !== state.category) return false;
  if (state.store && d.store !== state.store) return false;
  if (state.signal && d.signal !== state.signal) return false;
  if (pctOff(d) < state.minPct) return false;
  return true;
}

function sortList(list) {
  const copy = [...list];
  if (state.sort === "pct") copy.sort((a, b) => pctOff(b) - pctOff(a) || saved(b) - saved(a));
  else if (state.sort === "saved") copy.sort((a, b) => saved(b) - saved(a));
  else if (state.sort === "price") copy.sort((a, b) => a.price - b.price);
  else copy.sort((a, b) => a.title.localeCompare(b.title));
  return copy;
}

function render() {
  window.__shotReady = false;
  const [path, query] = location.hash.replace(/^#/, "").split("?");
  const params = new URLSearchParams(query ?? "");
  if (params.has("signal")) state.signal = params.get("signal");
  if (params.has("category")) state.category = params.get("category");
  if (params.has("store")) state.store = params.get("store");
  signalSel.value = state.signal;
  storeSel.value = state.store;
  syncChips();

  const dealMatch = path.match(/^\/deal\/([^/?]+)$/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Real Deal Radar`;
    app.innerHTML = found ? detail(found) : missing();
    count.textContent = "";
  } else {
    document.title = "Real Deal Radar — Black Friday 2026, checked live";
    const shown = sortList(deals.filter(matches));
    app.innerHTML = board(shown);
    count.textContent =
      shown.length === deals.length
        ? `Showing all ${deals.length} checked deals, biggest discount first.`
        : `Showing ${shown.length} of ${deals.length} checked deals.`;
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

search.addEventListener("input", () => {
  state.q = search.value;
  render();
});
storeSel.addEventListener("change", () => {
  state.store = storeSel.value;
  render();
});
discountSel.addEventListener("change", () => {
  state.minPct = Number(discountSel.value);
  render();
});
signalSel.addEventListener("change", () => {
  state.signal = signalSel.value;
  render();
});
sortSel.addEventListener("change", () => {
  state.sort = sortSel.value;
  render();
});

window.addEventListener("hashchange", render);
render();
