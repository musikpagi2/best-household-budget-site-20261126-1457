// Hearth & Ledger — the pages.
// One clear job: turn the household's state into HTML for each route.
// Every view is a pure function of (state): it reads the active month,
// the budgets, goals and bills, and returns a string of HTML. Event
// wiring lives in main.js; drawing lives in charts.js.

import { CATEGORIES, MONEY_RULE, categoryById } from "./data.js";
import { donutChart, barChart, budgetBar, trendLine } from "./charts.js";

// The month the views read is the state's own copy (edits land there),
// never the shipped data — so a transaction added on the Ledger page
// shows on the Dashboard straight away.
function stateMonth(state) {
  return state.allMonths.find((m) => m.id === state.monthId) ?? state.allMonths[state.allMonths.length - 1];
}

// ---- small helpers shared by the views ---------------------------------

export function fmt(amount) {
  return "$" + Number(amount).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function monthIncome(month) {
  return month.income.reduce((sum, item) => sum + item.amount, 0);
}

export function monthSpending(month) {
  return month.transactions
    .filter((t) => t.kind === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spendingByCategory(month) {
  const totals = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of month.transactions) {
    if (t.kind !== "expense") continue;
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  }
  return CATEGORIES.map((c) => ({ ...c, spent: totals.get(c.id) ?? 0 }))
    .filter((c) => c.spent > 0)
    .sort((a, b) => b.spent - a.spent);
}

function shortDate(iso) {
  const [, m, d] = iso.split("-");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${names[Number(m) - 1]} ${Number(d)}`;
}

function statCard(label, value, sub) {
  return `<div class="stat-card"><span class="stat-label">${esc(label)}</span>
    <span class="stat-value">${value}</span><span class="stat-sub">${esc(sub)}</span></div>`;
}

function transactionRows(transactions, { withActions = false } = {}) {
  return transactions.map((t) => {
    const cat = categoryById(t.category);
    return `<tr>
      <td>${shortDate(t.date)}</td>
      <td><strong>${esc(t.payee)}</strong>${t.note ? `<br><span class="tx-note">${esc(t.note)}</span>` : ""}</td>
      <td><span class="chip" style="--chip:${cat.colour}">${esc(cat.label)}</span></td>
      <td class="num ${t.kind === "expense" ? "out" : "in"}">${t.kind === "expense" ? "−" : "+"}${fmt(t.amount)}</td>
      ${withActions ? `<td class="row-actions">
        <button type="button" class="btn small" data-edit-tx="${esc(t.id)}">Edit</button>
        <button type="button" class="btn small danger" data-delete-tx="${esc(t.id)}">Delete</button>
      </td>` : ""}
    </tr>`;
  }).join("\n");
}

// ---- Dashboard ----------------------------------------------------------

export function renderDashboard(state) {
  const month = stateMonth(state);
  const income = monthIncome(month);
  const spent = monthSpending(month);
  const left = income - spent;
  const savedPct = income > 0 ? Math.round((left / income) * 100) : 0;
  const byCat = spendingByCategory(month);
  const recent = [...month.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const topGoal = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target)[0];
  const incomeVsSpent = state.allMonths.flatMap((m) => [
    { label: `${m.id.slice(5)} in`, value: monthIncome(m), colour: "#2e7d5b" },
    { label: `${m.id.slice(5)} out`, value: monthSpending(m), colour: "#c65d3b" },
  ]);
  const spendTrend = state.allMonths.map((m) => ({
    label: m.label.replace(" 2026", ""),
    value: monthSpending(m),
  }));

  return `
  <section class="hero">
    <div>
      <h1>November, in one glance</h1>
      <p class="lede">The Alder household brought in <strong>${fmt(income)}</strong> and spent
      <strong>${fmt(spent)}</strong> in ${esc(month.label)}. That leaves <strong>${fmt(left)}</strong>
      for the savings goals — a ${savedPct}% savings rate this month.</p>
      <p class="hero-links"><a class="btn primary" href="#/ledger">Add a transaction</a>
      <a class="btn" href="#/planner">Review the plan</a></p>
    </div>
    <div class="hero-chart">
      ${donutChart(byCat.map((c) => ({ label: c.label, value: c.spent, colour: c.colour })), "spent")}
      <ul class="legend">${byCat.slice(0, 6).map((c) =>
        `<li><span class="dot" style="background:${c.colour}"></span>${esc(c.label)} <strong>${fmt(c.spent)}</strong></li>`).join("")}</ul>
    </div>
  </section>

  <section class="stats">
    ${statCard("Income", fmt(income), `${month.income.length} paydays this month`)}
    ${statCard("Spent", fmt(spent), `${month.transactions.length} expenses logged`)}
    ${statCard("Left over", fmt(left), `${savedPct}% of income saved`)}
    ${statCard("Closest goal", esc(topGoal.name), `${fmt(topGoal.saved)} of ${fmt(topGoal.target)} · ${Math.round((topGoal.saved / topGoal.target) * 100)}%`)}
  </section>

  <div class="two-col">
    <section class="card">
      <h2>Income vs spending, last three months</h2>
      ${barChart(incomeVsSpent)}
      <p class="card-note">Green is money in, terracotta is money out. October's spending dipped
      because the car stayed parked most of the month — Tom cycled to jobs.</p>
    </section>
    <section class="card">
      <h2>Spending trend</h2>
      ${trendLine(spendTrend)}
      <p class="card-note">Spending is drifting down: ${fmt(monthSpending(state.allMonths[0]))} in September,
      ${fmt(monthSpending(state.allMonths[1]))} in October, ${fmt(spent)} so far in November.</p>
    </section>
  </div>

  <div class="two-col">
    <section class="card">
      <h2>Still to pay in November</h2>
      ${unpaid.length === 0
        ? `<p class="card-note">Everything is paid — nothing left on the November bill list.</p>`
        : `<ul class="bill-list">${unpaid.map((b) =>
          `<li><span><strong>${esc(b.name)}</strong><br><span class="muted">due the ${b.dueDay}${b.dueDay === 1 ? "st" : b.dueDay === 2 ? "nd" : b.dueDay === 3 ? "rd" : "th"}${b.autopay ? " · autopay" : ""}</span></span>
          <strong>${fmt(b.amount)}</strong></li>`).join("")}</ul>
        <p class="card-note">${fmt(unpaid.reduce((s, b) => s + b.amount, 0))} still to go out. <a href="#/bills">See all bills →</a></p>`}
    </section>
    <section class="card">
      <h2>Latest spending</h2>
      <table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${transactionRows(recent)}</tbody></table>
      <p class="card-note"><a href="#/ledger">Open the full ledger →</a></p>
    </section>
  </div>`;
}

// ---- Income -------------------------------------------------------------

export function renderIncome(state) {
  const month = stateMonth(state);
  const total = monthIncome(month);
  const byKind = {};
  for (const item of month.income) byKind[item.kind] = (byKind[item.kind] ?? 0) + item.amount;
  const kindNames = { salary: "Salary", business: "Tom's business", side: "Side work", other: "Other income" };
  return `
  <section class="page-head">
    <h1>Income — ${esc(month.label)}</h1>
    <p class="lede">Every dollar that came into the household this month, and where it came from.
    Maya's teaching salary is the steady base; Tom's electrical work varies with the jobs.</p>
  </section>
  <section class="stats">
    ${statCard("Total income", fmt(total), `${month.income.length} payments`)}
    ${Object.entries(byKind).map(([kind, amount]) =>
      statCard(kindNames[kind] ?? kind, fmt(amount), `${Math.round((amount / total) * 100)}% of the month`)).join("")}
  </section>
  <section class="card">
    <h2>Paydays</h2>
    <table class="tx-table"><thead><tr><th>Date</th><th>Source</th><th>Type</th><th class="num">Amount</th></tr></thead>
    <tbody>${month.income.map((item) => `<tr>
      <td>${shortDate(item.date)}</td><td><strong>${esc(item.source)}</strong></td>
      <td>${esc(kindNames[item.kind] ?? item.kind)}</td><td class="num in">+${fmt(item.amount)}</td></tr>`).join("")}</tbody>
    <tfoot><tr><td colspan="3"><strong>Total for ${esc(month.label)}</strong></td><td class="num in"><strong>+${fmt(total)}</strong></td></tr></tfoot></table>
    <p class="card-note">Tom's business income is paid by clients, so it lands on different days each month.
    The household plans the month on Maya's salary plus a conservative $2,700 from Tom — anything above that goes straight to the roof fund.</p>
    <p><button type="button" class="btn primary" data-add-income="1">Add income</button></p>
  </section>`;
}

// ---- Expenses -----------------------------------------------------------

export function renderExpenses(state) {
  const month = stateMonth(state);
  const byCat = spendingByCategory(month);
  const spent = monthSpending(month);
  const filter = state.expenseFilter;
  const shown = filter === "all" ? byCat : byCat.filter((c) => c.id === filter);
  const filteredTx = filter === "all"
    ? month.transactions.filter((t) => t.kind === "expense")
    : month.transactions.filter((t) => t.kind === "expense" && t.category === filter);
  const top = byCat[0];
  return `
  <section class="page-head">
    <h1>Expenses by category — ${esc(month.label)}</h1>
    <p class="lede">Where the money went. ${top ? `${esc(top.label)} is the biggest slice at ${fmt(top.spent)} — mostly the mortgage, which is fixed.` : ""} Pick a category to see only its spending.</p>
  </section>
  <section class="stats">
    ${statCard("Total spent", fmt(spent), `${month.transactions.filter((t) => t.kind === "expense").length} expenses`)}
    ${statCard("Biggest category", esc(top.label), fmt(top.spent))}
    ${statCard("Average day", fmt(spent / 26), "over 26 days so far")}
    ${statCard("Planned total", fmt(CATEGORIES.reduce((s, c) => s + c.budget, 0)), "across all categories")}
  </section>
  <div class="two-col">
    <section class="card">
      <h2>Spending by category</h2>
      ${donutChart(byCat.map((c) => ({ label: c.label, value: c.spent, colour: c.colour })), "spent")}
      <div class="chip-row" role="group" aria-label="Filter by category">
        <button type="button" class="chip-btn${filter === "all" ? " active" : ""}" data-filter-cat="all">All</button>
        ${byCat.map((c) => `<button type="button" class="chip-btn${filter === c.id ? " active" : ""}" data-filter-cat="${c.id}">${esc(c.label)}</button>`).join("")}
      </div>
    </section>
    <section class="card">
      <h2>Against the plan</h2>
      ${byCat.map((c) => budgetBar(c.label, c.spent, c.budget, c.colour)).join("")}
    </section>
  </div>
  <section class="card">
    <h2>${filter === "all" ? "All expenses" : `${esc(categoryById(filter).label)} expenses`} — ${filteredTx.length} items, ${fmt(filteredTx.reduce((s, t) => s + t.amount, 0))}</h2>
    <table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
    <tbody>${transactionRows([...filteredTx].sort((a, b) => b.date.localeCompare(a.date)))}</tbody></table>
  </section>`;
}

// ---- Monthly budget planner ---------------------------------------------

export function renderPlanner(state) {
  const month = stateMonth(state);
  const income = monthIncome(month);
  const planned = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  const plannedSaving = income - planned;
  const rule = MONEY_RULE;
  return `
  <section class="page-head">
    <h1>Monthly budget planner — ${esc(month.label)}</h1>
    <p class="lede">Set the plan before the month starts, then watch the month follow it.
    Change any number below and the totals update at once; press Save plan to keep it.
    The plan is built on ${esc(month.label)}'s income of ${fmt(income)}.</p>
  </section>
  <section class="stats">
    ${statCard("Income", fmt(income), "what the month is planned on")}
    ${statCard("Planned spending", fmt(planned), "sum of the categories below")}
    ${statCard("Planned saving", fmt(plannedSaving), plannedSaving >= 0 ? `${Math.round((plannedSaving / income) * 100)}% of income` : "over budget — trim a category")}
  </section>
  <section class="card">
    <h2>The plan, category by category</h2>
    <form id="planner-form">
      <div class="planner-grid">
        ${CATEGORIES.map((c) => `<label class="planner-field">
          <span class="planner-label"><span class="dot" style="background:${c.colour}"></span>${esc(c.label)}</span>
          <span class="money-input"><span>$</span><input type="number" min="0" step="1" name="budget-${c.id}" value="${c.budget}" data-budget-input="${c.id}" aria-label="Monthly budget for ${esc(c.label)}"></span>
        </label>`).join("")}
      </div>
      <p class="planner-total">Planned spending: <strong id="planner-total">${fmt(planned)}</strong> ·
      left for savings: <strong id="planner-left">${fmt(plannedSaving)}</strong></p>
      <p><button type="submit" class="btn primary">Save plan</button>
      <button type="button" class="btn" data-reset-plan="1">Reset to the original plan</button>
      <span id="planner-saved" class="saved-note" hidden>Plan saved.</span></p>
    </form>
  </section>
  <section class="card">
    <h2>How the plan is split</h2>
    <p>Needs <strong>${rule.needs}%</strong> · Wants <strong>${rule.wants}%</strong> · Savings <strong>${rule.savings}%</strong> — ${esc(rule.note)}</p>
    <div class="split-bar" role="img" aria-label="Needs ${rule.needs} percent, wants ${rule.wants} percent, savings ${rule.savings} percent">
      <span style="width:${rule.needs}%;background:#1e4636">Needs ${rule.needs}%</span>
      <span style="width:${rule.wants}%;background:#d99a2b">Wants ${rule.wants}%</span>
      <span style="width:${rule.savings}%;background:#2e7d5b">Savings ${rule.savings}%</span>
    </div>
    <p class="card-note">The classic 50 / 30 / 20 rule would put half the income on needs. This household's
    mortgage is heavy, so needs run to ${rule.needs}% — the family keeps wants lean instead of cutting the savings rate.</p>
  </section>`;
}

// ---- Savings goals ------------------------------------------------------

export function renderGoals(state) {
  const month = stateMonth(state);
  const left = monthIncome(month) - monthSpending(month);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">What the leftover money is for. ${fmt(totalSaved)} saved across ${state.goals.length} goals,
    out of ${fmt(totalTarget)} planned. ${fmt(left)} is left over from ${esc(month.label)} so far — add some of it to a goal below.</p>
  </section>
  <section class="stats">
    ${statCard("Saved in all goals", fmt(totalSaved), `${Math.round((totalSaved / totalTarget) * 100)}% of the combined target`)}
    ${statCard("Left this month", fmt(left), "available to move to a goal")}
    ${statCard("Monthly saving", fmt(state.goals.reduce((s, g) => s + g.monthly, 0)), "planned across all goals")}
  </section>
  <div class="goal-grid">
    ${state.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      const remaining = g.target - g.saved;
      const monthsLeft = g.monthly > 0 ? Math.ceil(remaining / g.monthly) : "—";
      return `<article class="card goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="muted">${esc(g.note)}</p>
        <div class="goal-progress" role="img" aria-label="${esc(g.name)}: ${fmt(g.saved)} saved of ${fmt(g.target)}, ${pct} percent">
          <div class="goal-fill" style="width:${Math.min(pct, 100)}%"></div>
        </div>
        <p class="goal-figures"><strong>${fmt(g.saved)}</strong> of ${fmt(g.target)} · <strong>${pct}%</strong></p>
        <p class="muted">${fmt(remaining)} to go · ${fmt(g.monthly)}/month · about ${monthsLeft} months left at this rate</p>
      </article>`;
    }).join("")}
  </div>
  <section class="card">
    <h2>Add to a goal</h2>
    <form id="goal-form" class="inline-form">
      <label>Goal
        <select name="goal" required>${state.goals.map((g) => `<option value="${g.id}">${esc(g.name)} — ${fmt(g.saved)} saved</option>`).join("")}</select>
      </label>
      <label>Amount
        <span class="money-input"><span>$</span><input type="number" name="amount" min="1" step="1" value="100" required></span>
      </label>
      <button type="submit" class="btn primary">Add to goal</button>
      <span id="goal-saved" class="saved-note" hidden>Added.</span>
    </form>
    <p class="card-note">Adding money moves it from this month's leftover into the goal. It updates the
    progress bar above right away, and it is remembered for this visit.</p>
  </section>`;
}

// ---- Bills ---------------------------------------------------------------

export function renderBills(state) {
  const month = stateMonth(state);
  const paidTotal = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const dueTotal = state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  const total = paidTotal + dueTotal;
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  return `
  <section class="page-head">
    <h1>Bills &amp; recurring — ${esc(month.label)}</h1>
    <p class="lede">Everything that goes out on a schedule. ${fmt(paidTotal)} of ${fmt(total)} is already paid;
    ${fmt(dueTotal)} is still due. Tap “Mark paid” when a bill clears — the totals update at once.</p>
  </section>
  <section class="stats">
    ${statCard("All bills", fmt(total), `${state.bills.length} recurring bills`)}
    ${statCard("Paid", fmt(paidTotal), `${state.bills.filter((b) => b.paid).length} of ${state.bills.length} bills`)}
    ${statCard("Still due", fmt(dueTotal), `${state.bills.filter((b) => !b.paid).length} bills left`)}
    ${statCard("Autopay", fmt(state.bills.filter((b) => b.autopay).reduce((s, b) => s + b.amount, 0)), `${state.bills.filter((b) => b.autopay).length} bills on autopay`)}
  </section>
  <section class="card">
    <h2>November's bills, by due date</h2>
    <table class="tx-table"><thead><tr><th>Due</th><th>Bill</th><th>How</th><th class="num">Amount</th><th>Status</th></tr></thead>
    <tbody>${sorted.map((b) => `<tr>
      <td><strong>${b.dueDay}${b.dueDay === 1 ? "st" : b.dueDay === 2 ? "nd" : b.dueDay === 3 ? "rd" : "th"}</strong></td>
      <td><strong>${esc(b.name)}</strong></td>
      <td>${b.autopay ? "Autopay" : "Pay by hand"}</td>
      <td class="num">${fmt(b.amount)}</td>
      <td>${b.paid
        ? `<span class="paid-badge">Paid ✓</span> <button type="button" class="btn small" data-bill-toggle="${b.id}">Undo</button>`
        : `<button type="button" class="btn small primary" data-bill-toggle="${b.id}">Mark paid</button>`}</td>
    </tr>`).join("")}</tbody></table>
    <p class="card-note">The mortgage and health cover leave on the 1st by autopay, before anything else can
    claim the money. Bills the family pays by hand — electricity, water, piano — are checked off here as they clear.</p>
  </section>`;
}

// ---- Ledger --------------------------------------------------------------

export function renderLedger(state) {
  const month = stateMonth(state);
  const query = (state.ledgerSearch ?? "").trim().toLowerCase();
  const catFilter = state.ledgerCategory ?? "all";
  let rows = [...month.transactions].sort((a, b) => b.date.localeCompare(a.date));
  if (catFilter !== "all") rows = rows.filter((t) => t.category === catFilter);
  if (query) rows = rows.filter((t) => `${t.payee} ${t.note ?? ""}`.toLowerCase().includes(query));
  const shownTotal = rows.reduce((s, t) => s + t.amount, 0);
  return `
  <section class="page-head">
    <h1>Transactions ledger — ${esc(month.label)}</h1>
    <p class="lede">Every expense this month, newest first. Search for a shop, filter by category,
    or add, edit and delete entries — the totals and the dashboard follow every change.</p>
  </section>
  <section class="card">
    <div class="ledger-tools">
      <label class="ledger-search">Search
        <input type="search" id="ledger-search" value="${esc(state.ledgerSearch ?? "")}" placeholder="Try “GreenMart” or “pizza”…" autocomplete="off">
      </label>
      <label>Category
        <select id="ledger-category">
          <option value="all">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}"${catFilter === c.id ? " selected" : ""}>${esc(c.label)}</option>`).join("")}
        </select>
      </label>
      <button type="button" class="btn primary" data-add-tx="1">Add transaction</button>
    </div>
    <p class="ledger-count">${rows.length} of ${month.transactions.length} expenses shown · ${fmt(shownTotal)} in view</p>
    ${rows.length === 0
      ? `<p class="card-note">Nothing matches that search. Clear the search or pick another category.</p>`
      : `<table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th>Actions</th></tr></thead>
      <tbody>${transactionRows(rows, { withActions: true })}</tbody></table>`}
  </section>`;
}
