// Hearth & Ledger — the app shell.
// One clear job: own the state, route between pages, and wire every
// control to the state. Views render HTML; this file makes it work.
// State lives in memory and is saved to localStorage only when the
// browser allows it (try/catch — some hosts block storage).

import { HOUSEHOLD, MONTHS, CATEGORIES, GOALS, BILLS, ORIGINAL_BUDGETS } from "./data.js";
import {
  renderDashboard,
  renderIncome,
  renderExpenses,
  renderPlanner,
  renderGoals,
  renderBills,
  renderLedger,
  fmt,
} from "./views.js";

const STORAGE_KEY = "hearth-and-ledger-v1";

// ---- state ---------------------------------------------------------------

const state = {
  monthId: HOUSEHOLD.currentMonth,
  // A deep copy of the months, so edits never touch the shipped data.
  allMonths: JSON.parse(JSON.stringify(MONTHS)),
  expenseFilter: "all",
  ledgerSearch: "",
  ledgerCategory: "all",
  // Budgets, goals and bills are copied too: the planner and the
  // bills page edit these, and the dashboard reads them back.
  budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
  goals: JSON.parse(JSON.stringify(GOALS)),
  bills: JSON.parse(JSON.stringify(BILLS)),
};

// Keep CATEGORIES' live budgets in sync with the planner's edits, so
// every view that reads CATEGORIES sees the saved plan.
function syncBudgets() {
  for (const c of CATEGORIES) c.budget = state.budgets[c.id];
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      monthId: state.monthId,
      allMonths: state.allMonths,
      budgets: state.budgets,
      goals: state.goals,
      bills: state.bills,
    }));
  } catch {
    // Storage blocked (private mode, a strict host): the site still
    // works — it just forgets edits when the page is closed.
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return;
    if (typeof saved.monthId === "string" && MONTHS.some((m) => m.id === saved.monthId)) {
      state.monthId = saved.monthId;
    }
    if (Array.isArray(saved.allMonths) && saved.allMonths.length === MONTHS.length) {
      state.allMonths = saved.allMonths;
    }
    if (saved.budgets && typeof saved.budgets === "object") {
      for (const c of CATEGORIES) {
        if (typeof saved.budgets[c.id] === "number") state.budgets[c.id] = saved.budgets[c.id];
      }
    }
    if (Array.isArray(saved.goals)) state.goals = saved.goals;
    if (Array.isArray(saved.bills)) state.bills = saved.bills;
  } catch {
    // A corrupt saved copy is ignored; the shipped figures stand.
  }
}

// monthById reads the shipped MONTHS list, so route every lookup
// through this copy-aware helper instead.
function activeMonth() {
  return state.allMonths.find((m) => m.id === state.monthId) ?? state.allMonths[state.allMonths.length - 1];
}

// ---- routing ---------------------------------------------------------------

const ROUTES = {
  "/": renderDashboard,
  "/income": renderIncome,
  "/expenses": renderExpenses,
  "/planner": renderPlanner,
  "/goals": renderGoals,
  "/bills": renderBills,
  "/ledger": renderLedger,
};

const NAV = [
  ["/", "Dashboard"],
  ["/income", "Income"],
  ["/expenses", "Expenses"],
  ["/planner", "Budget planner"],
  ["/goals", "Savings goals"],
  ["/bills", "Bills"],
  ["/ledger", "Ledger"],
];

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, "") || "/";
  return ROUTES[hash] ? hash : "/";
}

function renderNav(route) {
  const nav = document.getElementById("nav-list");
  nav.innerHTML = NAV.map(([path, label]) =>
    `<li><a href="#${path}"${path === route ? ' aria-current="page"' : ""}>${label}</a></li>`).join("");
}

function render() {
  syncBudgets();
  const route = currentRoute();
  renderNav(route);
  const view = document.getElementById("view");
  view.innerHTML = ROUTES[route]({ ...state, allMonths: state.allMonths });
  document.title = `${NAV.find(([p]) => p === route)?.[1] ?? "Dashboard"} — Hearth & Ledger`;
  window.__shotReady = true;
}

// ---- month switcher ---------------------------------------------------------

function renderMonthSwitcher() {
  const select = document.getElementById("month-select");
  select.innerHTML = state.allMonths.map((m) =>
    `<option value="${m.id}"${m.id === state.monthId ? " selected" : ""}>${m.label}</option>`).join("");
}

// ---- transaction dialog -----------------------------------------------------

const dialog = document.getElementById("tx-dialog");
const dialogForm = document.getElementById("tx-form");
let editingId = null;

function openTxDialog(tx) {
  editingId = tx ? tx.id : null;
  document.getElementById("tx-title").textContent = tx ? "Edit transaction" : "Add a transaction";
  dialogForm.elements.date.value = tx?.date ?? state.monthId + "-26";
  dialogForm.elements.payee.value = tx?.payee ?? "";
  dialogForm.elements.category.value = tx?.category ?? "groceries";
  dialogForm.elements.amount.value = tx?.amount ?? "";
  dialogForm.elements.note.value = tx?.note ?? "";
  dialogForm.elements.kind.value = tx?.kind ?? "expense";
  dialog.showModal();
}

function openIncomeDialog() {
  editingId = null;
  document.getElementById("tx-title").textContent = "Add income";
  dialogForm.elements.date.value = state.monthId + "-26";
  dialogForm.elements.payee.value = "";
  dialogForm.elements.category.value = "other";
  dialogForm.elements.amount.value = "";
  dialogForm.elements.note.value = "";
  dialogForm.elements.kind.value = "income";
  dialog.showModal();
}

function submitTxDialog(event) {
  event.preventDefault();
  const form = dialogForm;
  const amount = Math.round(Number(form.elements.amount.value) * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0) {
    form.elements.amount.focus();
    return;
  }
  const month = activeMonth();
  const entry = {
    id: editingId ?? `user-${Date.now()}`,
    date: form.elements.date.value || state.monthId + "-26",
    payee: form.elements.payee.value.trim() || "Untitled",
    category: form.elements.category.value,
    kind: form.elements.kind.value,
    amount,
    note: form.elements.note.value.trim(),
  };
  if (form.elements.kind.value === "income") {
    const incomeItem = { id: entry.id, date: entry.date, source: entry.payee, kind: "other", amount: entry.amount };
    month.income.push(incomeItem);
  } else if (editingId) {
    const i = month.transactions.findIndex((t) => t.id === editingId);
    if (i !== -1) month.transactions[i] = entry;
  } else {
    month.transactions.push(entry);
  }
  dialog.close();
  saveState();
  render();
}

// ---- events -----------------------------------------------------------------

document.getElementById("month-select").addEventListener("change", (event) => {
  state.monthId = event.target.value;
  state.expenseFilter = "all";
  saveState();
  render();
});

window.addEventListener("hashchange", render);

document.getElementById("view").addEventListener("click", (event) => {
  const target = event.target.closest("[data-filter-cat], [data-bill-toggle], [data-add-tx], [data-add-income], [data-edit-tx], [data-delete-tx], [data-reset-plan]");
  if (!target) return;
  const month = activeMonth();

  if (target.hasAttribute("data-filter-cat")) {
    state.expenseFilter = target.dataset.filterCat;
    render();
    return;
  }
  if (target.hasAttribute("data-bill-toggle")) {
    const bill = state.bills.find((b) => b.id === target.dataset.billToggle);
    if (bill) {
      bill.paid = !bill.paid;
      saveState();
      render();
    }
    return;
  }
  if (target.hasAttribute("data-add-tx")) {
    openTxDialog(null);
    return;
  }
  if (target.hasAttribute("data-add-income")) {
    openIncomeDialog();
    return;
  }
  if (target.hasAttribute("data-edit-tx")) {
    const tx = month.transactions.find((t) => t.id === target.dataset.editTx);
    if (tx) openTxDialog(tx);
    return;
  }
  if (target.hasAttribute("data-delete-tx")) {
    const tx = month.transactions.find((t) => t.id === target.dataset.deleteTx);
    if (tx && window.confirm(`Delete “${tx.payee}” (${fmt(tx.amount)})?`)) {
      month.transactions = month.transactions.filter((t) => t.id !== tx.id);
      saveState();
      render();
    }
    return;
  }
  if (target.hasAttribute("data-reset-plan")) {
    for (const c of CATEGORIES) state.budgets[c.id] = ORIGINAL_BUDGETS[c.id];
    saveState();
    render();
  }
});

document.getElementById("view").addEventListener("input", (event) => {
  const target = event.target;
  if (target.id === "ledger-search") {
    state.ledgerSearch = target.value;
    // Re-render, but keep the caret in the search box.
    const caret = target.selectionStart;
    render();
    const box = document.getElementById("ledger-search");
    if (box) {
      box.focus();
      box.setSelectionRange(caret, caret);
    }
    return;
  }
  if (target.id === "ledger-category") {
    state.ledgerCategory = target.value;
    render();
    return;
  }
  if (target.hasAttribute("data-budget-input")) {
    const value = Math.max(0, Number(target.value) || 0);
    state.budgets[target.dataset.budgetInput] = value;
    const income = state.allMonths.find((m) => m.id === state.monthId).income.reduce((s, i) => s + i.amount, 0);
    const planned = Object.values(state.budgets).reduce((s, v) => s + v, 0);
    const totalEl = document.getElementById("planner-total");
    const leftEl = document.getElementById("planner-left");
    if (totalEl) totalEl.textContent = fmt(planned);
    if (leftEl) leftEl.textContent = fmt(income - planned);
  }
});

document.getElementById("view").addEventListener("submit", (event) => {
  event.preventDefault();
  if (event.target.id === "planner-form") {
    syncBudgets();
    saveState();
    const note = document.getElementById("planner-saved");
    if (note) note.hidden = false;
    return;
  }
  if (event.target.id === "goal-form") {
    const form = event.target;
    const goal = state.goals.find((g) => g.id === form.elements.goal.value);
    const amount = Math.round(Number(form.elements.amount.value) * 100) / 100;
    if (goal && Number.isFinite(amount) && amount > 0) {
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      saveState();
      render();
      const note = document.getElementById("goal-saved");
      if (note) note.hidden = false;
    }
  }
});

dialogForm.addEventListener("submit", submitTxDialog);
document.getElementById("tx-cancel").addEventListener("click", () => dialog.close());

// ---- boot -------------------------------------------------------------------

loadState();
renderMonthSwitcher();
render();
