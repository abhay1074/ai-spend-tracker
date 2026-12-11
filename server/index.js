import express from "express";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { db, saveUpload } from "./db.js";
import { parseFile } from "./parse.js";
import { getDashboard, getTransactions } from "./analyze.js";
import { norm } from "./vendors.js";

const here = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const wrap = (fn) => async (req, res) => {
  try { await fn(req, res); } catch (e) { res.status(400).json({ error: e.message || "Something went wrong." }); }
};

app.get("/api/dashboard", wrap((req, res) => res.json(getDashboard())));
app.get("/api/transactions", wrap((req, res) => res.json(getTransactions())));

// Upload: raw file bytes in the body, file name in a header.
app.post("/api/upload", express.raw({ type: "*/*", limit: "5mb" }), wrap(async (req, res) => {
  const name = decodeURIComponent(req.get("x-file-name") || "upload.csv");
  if (!/\.(csv|xlsx)$/i.test(name)) throw new Error("Upload a .csv or .xlsx file.");
  if (!req.body?.length) throw new Error("The file is empty.");
  const rows = await parseFile(req.body, name);
  saveUpload(name, false, rows);
  res.json({ ok: true, rows: rows.length });
}));

app.post("/api/sample", wrap(async (req, res) => {
  const rows = await parseFile(readFileSync(join(here, "sample.csv")), "sample.csv");
  saveUpload("Sample company (made up)", true, rows);
  res.json({ ok: true, rows: rows.length });
}));

app.put("/api/limits/:tool", wrap((req, res) => {
  const v = Number(req.body.limit);
  if (!(v >= 0)) throw new Error("Enter a limit of 0 or more.");
  db.prepare("INSERT INTO tool_limits (tool, monthly_limit) VALUES (?, ?) ON CONFLICT(tool) DO UPDATE SET monthly_limit = excluded.monthly_limit").run(req.params.tool, v);
  res.json({ ok: true });
}));

app.put("/api/budgets/:team", wrap((req, res) => {
  const v = Number(req.body.budget);
  if (!(v >= 0)) throw new Error("Enter a budget of 0 or more.");
  db.prepare("INSERT INTO team_budgets (team, monthly_budget) VALUES (?, ?) ON CONFLICT(team) DO UPDATE SET monthly_budget = excluded.monthly_budget").run(req.params.team, v);
  res.json({ ok: true });
}));

// Mark a transaction as AI / not AI. value: "AI", "NOT" or null to clear.
app.put("/api/transactions/:id/override", wrap((req, res) => {
  const t = db.prepare("SELECT description FROM transactions WHERE id = ?").get(Number(req.params.id));
  if (!t) throw new Error("Transaction not found.");
  const key = norm(t.description), v = req.body.value;
  if (v === "AI" || v === "NOT") db.prepare("INSERT INTO overrides VALUES (?, ?) ON CONFLICT(description_key) DO UPDATE SET value = excluded.value").run(key, v);
  else db.prepare("DELETE FROM overrides WHERE description_key = ?").run(key);
  res.json({ ok: true });
}));

app.delete("/api/data", wrap((req, res) => {
  db.exec("DELETE FROM transactions; DELETE FROM uploads; DELETE FROM overrides; DELETE FROM tool_limits; DELETE FROM team_budgets;");
  res.json({ ok: true });
}));

// In production, serve the built React app.
const dist = join(here, "..", "dist");
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(join(dist, "index.html")));
}

// --port=NNNN wins over PORT, so the dev script can pin the API to 3001.
const argPort = process.argv.find((a) => a.startsWith("--port="));
const port = Number(argPort?.slice(7)) || Number(process.env.PORT) || 3001;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
