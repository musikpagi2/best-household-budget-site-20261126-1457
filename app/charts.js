// Hearth & Ledger — hand-rolled SVG charts.
// One clear job: turn numbers into inline SVG. No library, no canvas,
// no network — every chart is a string of SVG the views drop into the
// page. All charts are labelled with real values, not just shapes.

// Escape text that lands inside an SVG label.
export function svgText(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Donut: parts is [{ label, value, colour }]. Returns an SVG string
// with a slice per part and a centre label showing the total.
export function donutChart(parts, totalLabel, size = 220) {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 14;
  const inner = radius - 34;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet" class="chart donut">
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#e5ded0" stroke-width="34"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" class="donut-total">$0</text>
      <text x="${cx}" y="${cy + 20}" text-anchor="middle" class="donut-label">${svgText(totalLabel)}</text>
    </svg>`;
  }
  let angle = -Math.PI / 2;
  const slices = parts.map((part) => {
    const frac = part.value / total;
    const sweep = frac * Math.PI * 2;
    const large = sweep > Math.PI ? 1 : 0;
    const x1 = cx + radius * Math.cos(angle);
    const y1 = cy + radius * Math.sin(angle);
    const x2 = cx + radius * Math.cos(angle + sweep);
    const y2 = cy + radius * Math.sin(angle + sweep);
    angle += sweep;
    // A hair of gap between slices so neighbours stay readable.
    const gap = 0.012;
    const gx1 = cx + radius * Math.cos(angle - sweep + gap);
    const gy1 = cy + radius * Math.sin(angle - sweep + gap);
    const gx2 = cx + radius * Math.cos(angle - gap);
    const gy2 = cy + radius * Math.sin(angle - gap);
    return `<path d="M ${gx1.toFixed(2)} ${gy1.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${gx2.toFixed(2)} ${gy2.toFixed(2)}"
      fill="none" stroke="${part.colour}" stroke-width="34" stroke-linecap="butt">
      <title>${svgText(part.label)}: $${part.value.toFixed(0)} (${(frac * 100).toFixed(1)}%)</title></path>`;
  });
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, total $${total.toFixed(0)}" class="chart donut">
    <circle cx="${cx}" cy="${cy}" r="${inner + 17}" fill="#fffdf8"/>
    ${slices.join("\n    ")}
    <text x="${cx}" y="${cy - 2}" text-anchor="middle" class="donut-total">$${Math.round(total).toLocaleString("en-US")}</text>
    <text x="${cx}" y="${cy + 20}" text-anchor="middle" class="donut-label">${svgText(totalLabel)}</text>
  </svg>`;
}

// Vertical bars: series is [{ label, value }], shown with a value on
// top of each bar and a baseline. maxValue scales the chart.
export function barChart(series, { width = 560, height = 220, money = true } = {}) {
  const max = Math.max(...series.map((s) => s.value), 1);
  const padLeft = 8;
  const padBottom = 30;
  const padTop = 26;
  const plotHeight = height - padTop - padBottom;
  const slot = (width - padLeft * 2) / series.length;
  const barWidth = Math.min(46, slot * 0.6);
  const bars = series.map((item, i) => {
    const h = Math.max(2, (item.value / max) * plotHeight);
    const x = padLeft + slot * i + (slot - barWidth) / 2;
    const y = padTop + (plotHeight - h);
    const label = money ? `$${Math.round(item.value).toLocaleString("en-US")}` : String(Math.round(item.value));
    return `<g>
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth}" height="${h.toFixed(1)}" rx="4" fill="${item.colour ?? "#2e7d5b"}">
        <title>${svgText(item.label)}: ${label}</title></rect>
      <text x="${(x + barWidth / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bar-value">${label}</text>
      <text x="${(x + barWidth / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" class="bar-label">${svgText(item.label)}</text>
    </g>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart: ${series.map((s) => `${s.label} $${Math.round(s.value)}`).join(", ")}" class="chart bars">
    <line x1="${padLeft}" y1="${padTop + plotHeight}" x2="${width - padLeft}" y2="${padTop + plotHeight}" stroke="#d8cfbc" stroke-width="1"/>
    ${bars.join("\n    ")}
  </svg>`;
}

// Horizontal budget bar: spent against the plan for one category.
// Returns a labelled row: name, bar, spent / budget, and the state
// (under, on track, over) as a word, not just a colour.
export function budgetBar(label, spent, budget, colour) {
  const pct = budget > 0 ? Math.min(spent / budget, 1) : 0;
  const over = spent > budget;
  const state = over ? "over budget" : pct >= 0.85 ? "nearly there" : "on track";
  const stateClass = over ? "over" : pct >= 0.85 ? "near" : "ok";
  const overNote = over ? ` · $${Math.round(spent - budget).toLocaleString("en-US")} over` : "";
  return `<div class="budget-row">
    <div class="budget-head"><span class="budget-name">${svgText(label)}</span>
      <span class="budget-figures">$${Math.round(spent).toLocaleString("en-US")} of $${Math.round(budget).toLocaleString("en-US")}</span></div>
    <div class="budget-track" role="img" aria-label="${svgText(label)}: $${Math.round(spent)} spent of $${Math.round(budget)} planned, ${state}">
      <div class="budget-fill ${stateClass}" style="width:${(pct * 100).toFixed(1)}%;background:${colour}"></div>
    </div>
    <div class="budget-state ${stateClass}">${state} · ${Math.round((spent / budget) * 100)}%${overNote}</div>
  </div>`;
}

// A simple 6-point trend line for monthly totals, drawn as an SVG
// polyline with dots and values. points is [{ label, value }].
export function trendLine(points, { width = 560, height = 210 } = {}) {
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1);
  const padX = 40;
  const padTop = 32;
  const padBottom = 34;
  const plotH = height - padTop - padBottom;
  const step = (width - padX * 2) / Math.max(points.length - 1, 1);
  const xy = points.map((p, i) => {
    const x = padX + step * i;
    const y = padTop + plotH * (1 - (p.value - min) / span);
    return { x, y, p };
  });
  const line = xy.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");
  const dots = xy.map((pt) => `<g>
      <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="4.5" fill="#c65d3b" stroke="#fffdf8" stroke-width="2">
        <title>${svgText(pt.p.label)}: $${Math.round(pt.p.value).toLocaleString("en-US")}</title></circle>
      <text x="${pt.x.toFixed(1)}" y="${(pt.y - 10).toFixed(1)}" text-anchor="middle" class="bar-value">$${Math.round(pt.p.value).toLocaleString("en-US")}</text>
      <text x="${pt.x.toFixed(1)}" y="${height - 8}" text-anchor="middle" class="bar-label">${svgText(pt.p.label)}</text>
    </g>`).join("\n    ");
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Trend: ${points.map((p) => `${p.label} $${Math.round(p.value)}`).join(", ")}" class="chart trend">
    <polyline points="${line}" fill="none" stroke="#2e7d5b" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
  </svg>`;
}
