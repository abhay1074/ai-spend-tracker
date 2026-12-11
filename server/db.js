import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const file = process.env.DB_FILE || join(here, "..", "data", "app.db");
if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });

export const db = new DatabaseSync(file);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS uploads (
    id INTEGER PRIMARY KEY, file_name TEXT NOT NULL, is_sample INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY, upload_id INTEGER NOT NULL REFERENCES uploads(id) ON DELETE CASCADE,
    date TEXT NOT NULL, month TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL,
    person TEXT NOT NULL, team TEXT NOT NULL, payment TEXT NOT NULL, personal INTEGER NOT NULL DEFAULT 0
  );
  -- "AI" or "NOT", keyed by the statement text so a fix applies to every matching row
  CREATE TABLE IF NOT EXISTS overrides (description_key TEXT PRIMARY KEY, value TEXT NOT NULL CHECK (value IN ('AI','NOT')));
  CREATE TABLE IF NOT EXISTS tool_limits (tool TEXT PRIMARY KEY, monthly_limit REAL NOT NULL);
  CREATE TABLE IF NOT EXISTS team_budgets (team TEXT PRIMARY KEY, monthly_budget REAL NOT NULL);
`);

export function currentUpload() {
  return db.prepare("SELECT * FROM uploads ORDER BY id DESC LIMIT 1").get() || null;
}

// Replaces the active data set with a new file. Limits, budgets and fixes are kept.
export function saveUpload(fileName, isSample, rows) {
  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM transactions; DELETE FROM uploads;");
    const { lastInsertRowid: id } = db.prepare("INSERT INTO uploads (file_name, is_sample) VALUES (?, ?)").run(fileName, isSample ? 1 : 0);
    const ins = db.prepare(`INSERT INTO transactions (upload_id, date, month, description, amount, person, team, payment, personal)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const t of rows) ins.run(id, t.date, t.month, t.description, t.amount, t.person, t.team, t.payment, t.personal);
    db.exec("COMMIT");
    return id;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
