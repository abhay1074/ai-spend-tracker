// Checks the numbers on the sample file. Run: npm test
process.env.DB_FILE = ":memory:";
const { readFileSync } = await import("node:fs");
const { parseFile } = await import("./parse.js");
const { saveUpload, db } = await import("./db.js");
const { getDashboard } = await import("./analyze.js");
const assert = (await import("node:assert/strict")).default;

const rows = await parseFile(readFileSync(new URL("./sample.csv", import.meta.url)), "sample.csv");
saveUpload("sample", true, rows);
let d = getDashboard();
assert.equal(d.month, "2026-11");
assert.equal(d.totals.spent, 176348);
assert.equal(d.totals.lastMonth, 141048);
assert.equal(d.totals.subscriptions, 12);
assert.equal(d.totals.personal, 7648);
assert.ok(!d.subscriptions.some((s) => /AIRTEL|AIR INDIA/i.test(s.tool)), "look-alike merchants must not match");

const cursor = d.subscriptions.find((s) => s.tool === "Cursor");
assert.equal(cursor.limit, 51000); // last month 46,200 + 10%, rounded up
assert.equal(cursor.extra, 10800);

// Marking AIRTEL as AI adds exactly its amount, clearing it restores the total.
const airtel = db.prepare("SELECT id, amount FROM transactions WHERE description LIKE 'AIRTEL%' AND month = '2026-11'").get();
db.prepare("INSERT INTO overrides VALUES ('AIRTEL BROADBAND', 'AI')").run();
assert.equal(getDashboard().totals.spent, 176348 + airtel.amount);
db.exec("DELETE FROM overrides");
assert.equal(getDashboard().totals.spent, 176348);

console.log("All checks passed:", { spent: d.totals.spent, extra: d.totals.extra, couldSave: d.totals.couldSave, teams: d.teams.length });
