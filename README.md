[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/phothan26/makefun-black-friday/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/phothan26/makefun-black-friday/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Real Deal Radar — Black Friday 2026, checked live

A static deal-finder site of real Black Friday and Cyber Monday deals, built
for [make.fun's black-friday-deal-finder-01 bounty](https://make.fun/bounty/black-friday-deal-finder-01)
($250 in USDC).

37 deals, each price-checked on 28 Nov 2026 (08:15–08:30 UTC) against a live
deals source that names the store — CNN Underscored's Black Friday guide,
The Verge's live deals blog, or TechSpot's Black Friday tracker. Every deal
shows its product, store, store link, sale price, usual price, discount,
and when its price was checked, plus an honest verdict: **NEW LOW** (a source
calls it a new low), **STRONG DEAL** (a real cut of 25%+), or **ROUTINE SALE**
(a real cut on a product that goes on sale at every event anyway).

The site is searchable and filterable by category, store, discount and
verdict, with sorting by discount, dollars saved or price. It runs from
static files only — no network requests — on desktop and on a phone.

## Run it

```sh
node main.ts            # writes the entry to /output (or $MAKEFUN_OUTPUT_DIR)
```

Serve `app/` with any static server to open the site, e.g.
`python3 -m http.server --directory app 8000`.

## Layout

- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored make.fun
  library.
- `app/` — the site: `index.html`, `style.css`, `main.js` (search, filters,
  hash routes), `views.js` (cards and the detail page), `data.js` (the 37
  checked deals).
- `screenshots/` — 4 real renders of the site (list, one deal, new-lows
  filter, phone view).
- `vendor/makefun-frontend.ts` — the kit's library, unchanged.
