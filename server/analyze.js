import { db, currentUpload } from "./db.js";
import { classify, norm } from "./vendors.js";

const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
const roundUp = (n, step) => Math.max(step, Math.ceil(n / step) * step);
const statusOf = (used) => (used > 1 ? "over" : used >= 0.9 ? "close" : "ok");
// Only these categories count as overlap: two coding or two chat assistants do the same job.
const OVERLAP = ["Coding assistant", "Chat assistant"];

function loadAll() {
  const upload = currentUpload();
  if (!upload) return null;
  const overrides = Object.fromEntries(db.prepare("SELECT description_key, value FROM overrides").all().map((r) => [r.description_key, r.value]));
  const rows = db.prepare("SELECT * FROM transactions WHERE upload_id = ? ORDER BY date DESC, id DESC").all(upload.id);
  const tx = rows.map((t) => {
    const override = overrides[norm(t.description)] || null;
    return { ...t, personal: !!t.personal, override, ai: classify(t.description, override) };
  });
  const months = [...new Set(tx.map((t) => t.month))].sort();
  const limits = Object.fromEntries(db.prepare("SELECT tool, monthly_limit FROM tool_limits").all().map((r) => [r.tool, r.monthly_limit]));
  const budgets = Object.fromEntries(db.prepare("SELECT team, monthly_budget FROM team_budgets").all().map((r) => [r.team, r.monthly_budget]));
  return { upload, tx, months, limits, budgets, cur: months.at(-1), prev: months.at(-2) || null };
}

function subscriptions(d) {
  const ai = d.tx.filter((t) => t.ai);
  const byTool = new Map();
  for (const t of ai) {
    if (!byTool.has(t.ai.tool)) byTool.set(t.ai.tool, { ...t.ai, rows: [] });
    byTool.get(t.ai.tool).rows.push(t);
  }
  const aiMonths = d.months.filter((m) => ai.some((t) => t.month === m));
  const subs = [...byTool.values()].map((s) => {
    const curRows = s.rows.filter((t) => t.month === d.cur);
    const spent = sum(curRows, (t) => t.amount);
    const lastMonth = d.prev ? sum(s.rows.filter((t) => t.month === d.prev), (t) => t.amount) : 0;
    const isDefault = d.limits[s.tool] == null;
    const limit = isDefault ? roundUp((lastMonth || spent) * 1.1, 1000) : d.limits[s.tool];
    const used = limit ? spent / limit : 0;
    const latest = s.rows[0];
    return {
      tool: s.tool, category: s.category, billing: s.billing,
      spent, lastMonth, change: lastMonth ? spent / lastMonth - 1 : null,
      avg: sum(s.rows, (t) => t.amount) / Math.max(1, aiMonths.length),
      limit, isDefaultLimit: isDefault, used,
      extra: Math.max(0, spent - limit), left: Math.max(0, limit - spent),
      status: spent ? statusOf(used) : "idle",
      teams: [...new Set(curRows.map((t) => t.team))],
      people: [...new Set(curRows.map((t) => t.person))],
      personalSpend: sum(curRows.filter((t) => t.personal), (t) => t.amount),
      nextCharge: latest ? nextDate(latest.date) : null,
      couldSave: 0, saveReason: null,
    };
  });

  // Overlap: keep the biggest tool in each category, the rest could be cut.
  for (const cat of OVERLAP) {
    const group = subs.filter((s) => s.category === cat && s.spent > 0).sort((a, b) => b.spent - a.spent);
    for (const s of group.slice(1)) {
      s.couldSave = s.spent;
      s.saveReason = `Same job as ${group[0].tool}`;
    }
  }
  return subs.sort((a, b) => b.spent - a.spent);
}

function nextDate(iso) {
  const [y, m, day] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m, Math.min(day, 28)));
  return dt.toISOString().slice(0, 10);
}

function teams(d) {
  const ai = d.tx.filter((t) => t.ai);
  const names = [...new Set(ai.filter((t) => t.month === d.cur).map((t) => t.team))];
  return names.map((team) => {
    const rows = ai.filter((t) => t.team === team);
    const curRows = rows.filter((t) => t.month === d.cur);
    const spent = sum(curRows, (t) => t.amount);
    const lastMonth = d.prev ? sum(rows.filter((t) => t.month === d.prev), (t) => t.amount) : 0;
    const isDefault = d.budgets[team] == null;
    const budget = isDefault ? roundUp((lastMonth || spent) * 1.1, 5000) : d.budgets[team];
    const used = budget ? spent / budget : 0;
    const toolSpend = {};
    for (const t of curRows) toolSpend[t.ai.tool] = (toolSpend[t.ai.tool] || 0) + t.amount;
    return {
      team, spent, lastMonth, budget, isDefaultBudget: isDefault, used, status: statusOf(used),
      left: Math.max(0, budget - spent), over: Math.max(0, spent - budget),
      tools: Object.entries(toolSpend).sort((a, b) => b[1] - a[1]).map(([tool, amount]) => ({ tool, amount })),
      people: [...new Set(curRows.map((t) => t.person))].length,
    };
  }).sort((a, b) => b.spent - a.spent);
}

export function getDashboard() {
  const d = loadAll();
  if (!d) return { empty: true };
  const subs = subscriptions(d);
  const tm = teams(d);
  const ai = d.tx.filter((t) => t.ai);
  const total = sum(ai.filter((t) => t.month === d.cur), (t) => t.amount);
  const lastMonth = d.prev ? sum(ai.filter((t) => t.month === d.prev), (t) => t.amount) : 0;
  const active = subs.filter((s) => s.spent > 0);

  const alerts = [];
  for (const s of active.filter((s) => s.extra > 0)) alerts.push({ kind: "over", title: `${s.tool} is over its limit`, amount: s.extra });
  for (const s of active.filter((s) => s.couldSave > 0)) alerts.push({ kind: "save", title: `${s.tool} does the same job as ${s.saveReason.replace("Same job as ", "")}`, amount: s.couldSave });
  const personal = sum(ai.filter((t) => t.month === d.cur && t.personal), (t) => t.amount);
  if (personal) alerts.push({ kind: "personal", title: "AI tools paid on personal cards", amount: personal });
  for (const t of tm.filter((t) => t.over > 0)) alerts.push({ kind: "team", title: `${t.team} is over budget`, amount: t.over });

  return {
    empty: false,
    file: { name: d.upload.file_name, isSample: !!d.upload.is_sample, rows: d.tx.length },
    month: d.cur, prevMonth: d.prev,
    totals: {
      spent: total, lastMonth, change: lastMonth ? total / lastMonth - 1 : null,
      yearly: total * 12,
      subscriptions: active.length,
      limit: sum(active, (s) => s.limit),
      extra: sum(active, (s) => s.extra),
      couldSave: sum(active, (s) => s.couldSave),
      personal,
    },
    trend: d.months.slice(-6).map((m) => ({ month: m, amount: sum(ai.filter((t) => t.month === m), (t) => t.amount) })),
    subscriptions: subs,
    teams: tm,
    alerts: alerts.sort((a, b) => b.amount - a.amount),
  };
}

export function getTransactions() {
  const d = loadAll();
  if (!d) return [];
  return d.tx.map((t) => ({
    id: t.id, date: t.date, description: t.description, amount: t.amount, person: t.person, team: t.team,
    payment: t.payment, personal: t.personal, tool: t.ai?.tool || null, override: t.override,
  }));
}
