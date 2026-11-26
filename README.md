# Hearth & Ledger — a household budget site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/musikpagi2/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/musikpagi2/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth & Ledger keeps one household's money in order — the Alder family of four, with three months of real figures (September–November 2026). It runs entirely offline from static files: no build step, no network requests, no external fonts or images, and it works on a desktop and on a phone.

## What it does

- **Dashboard** — income vs spending at a glance, a spending donut by category, income-vs-spending bars and a spending trend, bills still to pay, and the latest transactions.
- **Income** — every payday, split by salary, business and side work, with totals.
- **Expenses by category** — filter by category, see each category against its plan with hand-rolled SVG donut and budget bars.
- **Monthly budget planner** — set the plan per category; totals update live as you type, with a needs / wants / savings split.
- **Savings goals** — emergency fund, new roof, summer holiday and next car, with progress bars and an add-to-goal form that works.
- **Bills & recurring** — every monthly bill by due date, with working mark-paid toggles.
- **Ledger** — the full transaction list with search, category filter, and working add / edit / delete.

Switch months in the header to see September, October or November. Edits are kept in memory and saved to localStorage when the browser allows it (guarded with try/catch).

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.

## Layout

- `app/index.html` — the shell: header, month switcher, navigation, transaction dialog
- `app/style.css` — the whole look (system fonts only)
- `app/main.js` — state, routing, and every control's wiring
- `app/views.js` — one render function per page
- `app/data.js` — the household's figures: months, categories, goals, bills
- `app/charts.js` — hand-rolled SVG donut, bar, budget-bar and trend-line charts
