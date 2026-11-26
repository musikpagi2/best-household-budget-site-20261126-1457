// Hearth & Ledger — the household's own figures.
// One clear job: hold every number the site shows. Nothing here is
// fetched; the site runs entirely from this file. All people, places
// and amounts are invented for this demo household.

export const HOUSEHOLD = {
  name: "The Alder Household",
  tagline: "Maya & Tom Alder, with June (9) and Leo (6), and Biscuit the dog",
  home: "14 Willow Lane, Aldergrove",
  currency: "USD",
  // The month the site opens on. The month switcher moves between the
  // three months below; every view reads from the active month.
  currentMonth: "2026-11",
};

// Spending categories. budget is the monthly plan for the category;
// colour is used by the charts and the category chips.
export const CATEGORIES = [
  { id: "groceries", label: "Groceries", colour: "#2e7d5b", budget: 680 },
  { id: "housing", label: "Housing", colour: "#1e4636", budget: 1480 },
  { id: "utilities", label: "Utilities", colour: "#3f7fbf", budget: 360 },
  { id: "transport", label: "Transport", colour: "#8a6d3b", budget: 320 },
  { id: "dining", label: "Dining out", colour: "#c65d3b", budget: 180 },
  { id: "health", label: "Health", colour: "#7a4a8a", budget: 480 },
  { id: "kids", label: "Kids & school", colour: "#d99a2b", budget: 260 },
  { id: "fun", label: "Fun & leisure", colour: "#4a9a8f", budget: 150 },
  { id: "clothing", label: "Clothing", colour: "#9a5b7a", budget: 120 },
  { id: "home", label: "Home & garden", colour: "#6b8e4e", budget: 140 },
  { id: "pets", label: "Pets", colour: "#b07845", budget: 90 },
  { id: "subscriptions", label: "Subscriptions", colour: "#5b6b8a", budget: 60 },
  { id: "other", label: "Other", colour: "#8a8a7a", budget: 100 },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

// The plan as shipped, snapshotted before anything edits it, so
// "Reset to the original plan" can always restore it.
export const ORIGINAL_BUDGETS = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget]));

// A transaction: one line of money in or out.
// amount is always positive; kind says which way it moves.
export const MONTHS = [
  {
    id: "2026-09",
    label: "September 2026",
    income: [
      { id: "sep-i1", date: "2026-09-01", source: "Maya — Riverside Elementary salary", kind: "salary", amount: 3420 },
      { id: "sep-i2", date: "2026-09-15", source: "Tom — Alder Electric, client work", kind: "business", amount: 2760 },
      { id: "sep-i3", date: "2026-09-08", source: "Maya — after-school tutoring", kind: "side", amount: 220 },
      { id: "sep-i4", date: "2026-09-22", source: "Sold Leo's old bike on the neighbourhood board", kind: "other", amount: 85 },
    ],
    transactions: [
      { id: "sep-t01", date: "2026-09-01", payee: "First National Bank — mortgage", category: "housing", kind: "expense", amount: 1480, note: "Monthly mortgage, autopay" },
      { id: "sep-t02", date: "2026-09-01", payee: "Northgate Health Plan", category: "health", kind: "expense", amount: 412, note: "Family health cover" },
      { id: "sep-t03", date: "2026-09-02", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 186.40, note: "Weekly shop" },
      { id: "sep-t04", date: "2026-09-03", payee: "Aldergrove Family Gym", category: "health", kind: "expense", amount: 58, note: "Family membership" },
      { id: "sep-t05", date: "2026-09-04", payee: "Sunoco — petrol", category: "transport", kind: "expense", amount: 52.30, note: "Tom's van" },
      { id: "sep-t06", date: "2026-09-05", payee: "SafeDrive Insurance", category: "transport", kind: "expense", amount: 148, note: "Car insurance, monthly" },
      { id: "sep-t07", date: "2026-09-06", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 142.75, note: "Weekly shop" },
      { id: "sep-t08", date: "2026-09-07", payee: "The Corner Bakery", category: "dining", kind: "expense", amount: 24.50, note: "Saturday breakfast out" },
      { id: "sep-t09", date: "2026-09-08", payee: "City Power & Light", category: "utilities", kind: "expense", amount: 138.20, note: "Electricity, August usage" },
      { id: "sep-t10", date: "2026-09-09", payee: "June's piano teacher — Mrs. Okafor", category: "kids", kind: "expense", amount: 120, note: "Four lessons" },
      { id: "sep-t11", date: "2026-09-10", payee: "Bookworms — school books", category: "kids", kind: "expense", amount: 46.80, note: "June's reading list" },
      { id: "sep-t12", date: "2026-09-12", payee: "City Water Works", category: "utilities", kind: "expense", amount: 61.45, note: "Water bill" },
      { id: "sep-t13", date: "2026-09-13", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 168.90, note: "Weekly shop" },
      { id: "sep-t14", date: "2026-09-14", payee: "Riverside Cinema", category: "fun", kind: "expense", amount: 38, note: "Family film night" },
      { id: "sep-t15", date: "2026-09-15", payee: "Northlink Fibre", category: "utilities", kind: "expense", amount: 79, note: "Internet, 300 Mbps" },
      { id: "sep-t16", date: "2026-09-16", payee: "PetCare Vet Clinic", category: "pets", kind: "expense", amount: 64, note: "Biscuit's annual check-up" },
      { id: "sep-t17", date: "2026-09-18", payee: "MobilePlus — two lines", category: "utilities", kind: "expense", amount: 96, note: "Maya & Tom" },
      { id: "sep-t18", date: "2026-09-19", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 154.20, note: "Weekly shop" },
      { id: "sep-t19", date: "2026-09-20", payee: "Luigi's Pizzeria", category: "dining", kind: "expense", amount: 47.60, note: "Friday pizza night" },
      { id: "sep-t20", date: "2026-09-21", payee: "Sunoco — petrol", category: "transport", kind: "expense", amount: 48.75, note: "Family car" },
      { id: "sep-t21", date: "2026-09-22", payee: "StreamBundle (films + music)", category: "subscriptions", kind: "expense", amount: 24, note: "Monthly bundle" },
      { id: "sep-t22", date: "2026-09-24", payee: "Garden Centre — autumn bulbs", category: "home", kind: "expense", amount: 42.30, note: "Front garden" },
      { id: "sep-t23", date: "2026-09-26", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 131.55, note: "Weekly shop" },
      { id: "sep-t24", date: "2026-09-27", payee: "Leo's new trainers — SportsZone", category: "clothing", kind: "expense", amount: 54.99, note: "Leo outgrew the old pair" },
      { id: "sep-t25", date: "2026-09-28", payee: "Biscuit's kibble — PetStop", category: "pets", kind: "expense", amount: 38.50, note: "Monthly food" },
      { id: "sep-t26", date: "2026-09-29", payee: "The Noodle House", category: "dining", kind: "expense", amount: 36.20, note: "Takeaway Tuesday" },
    ],
  },
  {
    id: "2026-10",
    label: "October 2026",
    income: [
      { id: "oct-i1", date: "2026-10-01", source: "Maya — Riverside Elementary salary", kind: "salary", amount: 3420 },
      { id: "oct-i2", date: "2026-10-15", source: "Tom — Alder Electric, client work", kind: "business", amount: 2915 },
      { id: "oct-i3", date: "2026-10-06", source: "Maya — after-school tutoring", kind: "side", amount: 260 },
      { id: "oct-i4", date: "2026-10-19", source: "Tom — weekend wiring job, the Hendersons", kind: "business", amount: 310 },
    ],
    transactions: [
      { id: "oct-t01", date: "2026-10-01", payee: "First National Bank — mortgage", category: "housing", kind: "expense", amount: 1480, note: "Monthly mortgage, autopay" },
      { id: "oct-t02", date: "2026-10-01", payee: "Northgate Health Plan", category: "health", kind: "expense", amount: 412, note: "Family health cover" },
      { id: "oct-t03", date: "2026-10-02", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 174.60, note: "Weekly shop" },
      { id: "oct-t04", date: "2026-10-03", payee: "Aldergrove Family Gym", category: "health", kind: "expense", amount: 58, note: "Family membership" },
      { id: "oct-t05", date: "2026-10-04", payee: "Sunoco — petrol", category: "transport", kind: "expense", amount: 55.10, note: "Tom's van" },
      { id: "oct-t06", date: "2026-10-05", payee: "SafeDrive Insurance", category: "transport", kind: "expense", amount: 148, note: "Car insurance, monthly" },
      { id: "oct-t07", date: "2026-10-07", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 158.35, note: "Weekly shop" },
      { id: "oct-t08", date: "2026-10-08", payee: "City Power & Light", category: "utilities", kind: "expense", amount: 121.80, note: "Electricity, September usage" },
      { id: "oct-t09", date: "2026-10-09", payee: "June's piano teacher — Mrs. Okafor", category: "kids", kind: "expense", amount: 120, note: "Four lessons" },
      { id: "oct-t10", date: "2026-10-10", payee: "Pumpkin Patch Farm", category: "fun", kind: "expense", amount: 42, note: "Halloween pumpkins + hay ride" },
      { id: "oct-t11", date: "2026-10-11", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 196.45, note: "Weekly shop, stocked the pantry" },
      { id: "oct-t12", date: "2026-10-12", payee: "City Water Works", category: "utilities", kind: "expense", amount: 58.90, note: "Water bill" },
      { id: "oct-t13", date: "2026-10-13", payee: "Maya's winter coat — Thread & Co", category: "clothing", kind: "expense", amount: 89.50, note: "Sale price, down from $140" },
      { id: "oct-t14", date: "2026-10-15", payee: "Northlink Fibre", category: "utilities", kind: "expense", amount: 79, note: "Internet, 300 Mbps" },
      { id: "oct-t15", date: "2026-10-16", payee: "Dentist — Dr. Patel, Leo's check-up", category: "health", kind: "expense", amount: 65, note: "Six-month check, no filling" },
      { id: "oct-t16", date: "2026-10-17", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 149.80, note: "Weekly shop" },
      { id: "oct-t17", date: "2026-10-18", payee: "MobilePlus — two lines", category: "utilities", kind: "expense", amount: 96, note: "Maya & Tom" },
      { id: "oct-t18", date: "2026-10-19", payee: "Hardware Store — draught excluders", category: "home", kind: "expense", amount: 36.75, note: "Getting the house winter-ready" },
      { id: "oct-t19", date: "2026-10-21", payee: "Luigi's Pizzeria", category: "dining", kind: "expense", amount: 51.40, note: "Friday pizza night" },
      { id: "oct-t20", date: "2026-10-22", payee: "StreamBundle (films + music)", category: "subscriptions", kind: "expense", amount: 24, note: "Monthly bundle" },
      { id: "oct-t21", date: "2026-10-23", payee: "Sunoco — petrol", category: "transport", kind: "expense", amount: 49.60, note: "Family car" },
      { id: "oct-t22", date: "2026-10-24", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 162.15, note: "Weekly shop" },
      { id: "oct-t23", date: "2026-10-25", payee: "June's birthday cake — The Corner Bakery", category: "kids", kind: "expense", amount: 38, note: "June turns 9" },
      { id: "oct-t24", date: "2026-10-26", payee: "Biscuit's kibble — PetStop", category: "pets", kind: "expense", amount: 38.50, note: "Monthly food" },
      { id: "oct-t25", date: "2026-10-28", payee: "The Noodle House", category: "dining", kind: "expense", amount: 33.80, note: "Takeaway Tuesday" },
      { id: "oct-t26", date: "2026-10-30", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 143.90, note: "Weekly shop" },
      { id: "oct-t27", date: "2026-10-31", payee: "Halloween sweets — GreenMart", category: "fun", kind: "expense", amount: 27.40, note: "Trick-or-treat stash" },
    ],
  },
  {
    id: "2026-11",
    label: "November 2026",
    income: [
      { id: "nov-i1", date: "2026-11-01", source: "Maya — Riverside Elementary salary", kind: "salary", amount: 3420 },
      { id: "nov-i2", date: "2026-11-15", source: "Tom — Alder Electric, client work", kind: "business", amount: 2940 },
      { id: "nov-i3", date: "2026-11-10", source: "Maya — after-school tutoring", kind: "side", amount: 240 },
      { id: "nov-i4", date: "2026-11-18", source: "Tom — rewiring job, the Patels", kind: "business", amount: 420 },
    ],
    transactions: [
      { id: "nov-t01", date: "2026-11-01", payee: "First National Bank — mortgage", category: "housing", kind: "expense", amount: 1480, note: "Monthly mortgage, autopay" },
      { id: "nov-t02", date: "2026-11-01", payee: "Northgate Health Plan", category: "health", kind: "expense", amount: 412, note: "Family health cover" },
      { id: "nov-t03", date: "2026-11-02", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 171.25, note: "Weekly shop" },
      { id: "nov-t04", date: "2026-11-03", payee: "Aldergrove Family Gym", category: "health", kind: "expense", amount: 58, note: "Family membership" },
      { id: "nov-t05", date: "2026-11-04", payee: "Sunoco — petrol", category: "transport", kind: "expense", amount: 54.20, note: "Tom's van" },
      { id: "nov-t06", date: "2026-11-05", payee: "SafeDrive Insurance", category: "transport", kind: "expense", amount: 148, note: "Car insurance, monthly" },
      { id: "nov-t07", date: "2026-11-06", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 159.80, note: "Weekly shop" },
      { id: "nov-t08", date: "2026-11-08", payee: "City Power & Light", category: "utilities", kind: "expense", amount: 132.40, note: "Electricity, October usage" },
      { id: "nov-t09", date: "2026-11-09", payee: "June's piano teacher — Mrs. Okafor", category: "kids", kind: "expense", amount: 120, note: "Four lessons" },
      { id: "nov-t10", date: "2026-11-10", payee: "Pharmacy — Leo's cough syrup", category: "health", kind: "expense", amount: 18.60, note: "Over the counter" },
      { id: "nov-t11", date: "2026-11-11", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 147.55, note: "Weekly shop" },
      { id: "nov-t12", date: "2026-11-12", payee: "City Water Works", category: "utilities", kind: "expense", amount: 64.10, note: "Water bill" },
      { id: "nov-t13", date: "2026-11-13", payee: "The Corner Bakery", category: "dining", kind: "expense", amount: 28.75, note: "Saturday breakfast out" },
      { id: "nov-t14", date: "2026-11-14", payee: "Riverside Cinema", category: "fun", kind: "expense", amount: 41, note: "Family film night" },
      { id: "nov-t15", date: "2026-11-15", payee: "Northlink Fibre", category: "utilities", kind: "expense", amount: 79, note: "Internet, 300 Mbps" },
      { id: "nov-t16", date: "2026-11-16", payee: "Hardware Store — gutter cleaning", category: "home", kind: "expense", amount: 85, note: "Before the winter rain" },
      { id: "nov-t17", date: "2026-11-17", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 163.40, note: "Weekly shop" },
      { id: "nov-t18", date: "2026-11-18", payee: "MobilePlus — two lines", category: "utilities", kind: "expense", amount: 96, note: "Maya & Tom" },
      { id: "nov-t19", date: "2026-11-19", payee: "Biscuit's kibble — PetStop", category: "pets", kind: "expense", amount: 38.50, note: "Monthly food" },
      { id: "nov-t20", date: "2026-11-20", payee: "Luigi's Pizzeria", category: "dining", kind: "expense", amount: 49.90, note: "Friday pizza night" },
      { id: "nov-t21", date: "2026-11-21", payee: "Sunoco — petrol", category: "transport", kind: "expense", amount: 51.45, note: "Family car" },
      { id: "nov-t22", date: "2026-11-22", payee: "StreamBundle (films + music)", category: "subscriptions", kind: "expense", amount: 24, note: "Monthly bundle" },
      { id: "nov-t23", date: "2026-11-23", payee: "GreenMart supermarket", category: "groceries", kind: "expense", amount: 138.70, note: "Weekly shop" },
      { id: "nov-t24", date: "2026-11-24", payee: "June's school trip — science museum", category: "kids", kind: "expense", amount: 22, note: "Coach + entry" },
      { id: "nov-t25", date: "2026-11-25", payee: "The Noodle House", category: "dining", kind: "expense", amount: 34.60, note: "Takeaway Tuesday" },
      { id: "nov-t26", date: "2026-11-26", payee: "Tom's work boots — TradeDepot", category: "clothing", kind: "expense", amount: 76.40, note: "Steel-toe, replaced" },
    ],
  },
];

export function monthById(id) {
  return MONTHS.find((m) => m.id === id) ?? MONTHS[MONTHS.length - 1];
}

// Savings goals: what the household is setting money aside for.
export const GOALS = [
  { id: "emergency", name: "Emergency fund", note: "Six months of essentials, for the unexpected", target: 12000, saved: 8450, monthly: 400 },
  { id: "roof", name: "New roof", note: "The south slope leaks every winter — due spring 2027", target: 9500, saved: 3200, monthly: 350 },
  { id: "holiday", name: "Summer holiday", note: "A week by the coast with the kids", target: 2800, saved: 1150, monthly: 200 },
  { id: "car", name: "Next family car", note: "The estate is 11 years old; saving for its replacement", target: 6000, saved: 2050, monthly: 250 },
];

// Bills that repeat every month. paidThisMonth is the demo state for
// November; marking a bill paid is a working control on the Bills page.
export const BILLS = [
  { id: "mortgage", name: "Mortgage — First National Bank", amount: 1480, dueDay: 1, autopay: true, paid: true },
  { id: "health-ins", name: "Health cover — Northgate", amount: 412, dueDay: 1, autopay: true, paid: true },
  { id: "gym", name: "Family gym — Aldergrove", amount: 58, dueDay: 3, autopay: true, paid: true },
  { id: "car-ins", name: "Car insurance — SafeDrive", amount: 148, dueDay: 5, autopay: true, paid: true },
  { id: "electric", name: "Electricity — City Power & Light", amount: 132.40, dueDay: 8, autopay: false, paid: true },
  { id: "piano", name: "Piano lessons — Mrs. Okafor", amount: 120, dueDay: 10, autopay: false, paid: true },
  { id: "water", name: "Water — City Water Works", amount: 64.10, dueDay: 12, autopay: false, paid: true },
  { id: "internet", name: "Internet — Northlink Fibre", amount: 79, dueDay: 15, autopay: true, paid: true },
  { id: "mobile", name: "Mobile — MobilePlus, two lines", amount: 96, dueDay: 18, autopay: true, paid: true },
  { id: "streaming", name: "Streaming bundle — StreamBundle", amount: 24, dueDay: 22, autopay: true, paid: false },
  { id: "pet-ins", name: "Pet insurance — Biscuit", amount: 38, dueDay: 22, autopay: false, paid: false },
];

// How the household splits a typical month, in plain words — the
// "50 / 30 / 20" style rule, tuned to this family's real numbers.
export const MONEY_RULE = {
  needs: 62,
  wants: 17,
  savings: 21,
  note: "Needs cover the mortgage, bills, groceries and transport; wants are dining out, films and fun; savings go to the goals above.",
};
