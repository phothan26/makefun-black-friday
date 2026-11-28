// HTML for the deal board: cards, the list, and one deal's detail page.
// Every value from the data is escaped before it reaches the page.

import { CHECKED_AT, deals } from "./data.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0 });

export const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

export const SIGNAL_LABEL = {
  "new-low": "NEW LOW",
  strong: "STRONG DEAL",
  routine: "ROUTINE SALE",
};

const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

export function categories() {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function stores() {
  return [...new Set(deals.map((d) => d.store))].sort();
}

export function newLowCount() {
  return deals.filter((d) => d.signal === "new-low").length;
}

export function statsLine() {
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  return (
    `<strong>${deals.length} deals checked</strong> &middot; ` +
    `<strong>${newLowCount()} new lows</strong> &middot; ` +
    `$${totalSaved.toLocaleString("en-US")} in total savings &middot; ` +
    `all prices checked ${when(CHECKED_AT)}`
  );
}

function card(d) {
  return `<li class="card">
  <span class="badge ${escape(d.signal)}">${SIGNAL_LABEL[d.signal]}</span>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <p class="price-row">
    <span class="price">${usd(d.price)}</span>
    <span class="was">${usd(d.was)}</span>
    <span class="off">${pctOff(d)}% off</span>
    <span class="save">save ${usd(saved(d))}</span>
  </p>
  <p class="evidence"><strong>Why it&rsquo;s real:</strong> ${escape(d.note)}</p>
  <p class="checked">Checked ${when(d.checked)} &middot; source: ${escape(d.source)}</p>
  <p class="actions">
    <a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a>
    <a class="details-link" href="#/deal/${encodeURIComponent(d.id)}">Details</a>
  </p>
</li>`;
}

export function board(list) {
  if (list.length === 0) {
    return `<p class="empty">No deal matches those filters. Loosen the discount
      or clear the search and try again — every deal on this board was checked
      this morning, so a miss here means it is not on sale at that price.</p>`;
  }
  return `<ul class="grid">${list.map(card).join("")}</ul>`;
}

export function detail(d) {
  return `<article class="detail">
  <p><a class="back" href="#/">&larr; All deals</a></p>
  <span class="badge ${escape(d.signal)}">${SIGNAL_LABEL[d.signal]}</span>
  <h1>${escape(d.title)}</h1>
  <p class="meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <dl>
    <dt>Sale price</dt><dd><strong>${usd(d.price)}</strong> (${pctOff(d)}% off, save ${usd(saved(d))})</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Verdict</dt><dd><strong>${SIGNAL_LABEL[d.signal]}</strong> — ${escape(d.note)}</dd>
    <dt>Checked</dt><dd>${when(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">View it at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function missing() {
  return `<p class="empty">There is no deal at that address.
    <a href="#/">See all ${deals.length} checked deals</a>.</p>`;
}
