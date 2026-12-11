import ExcelJS from "exceljs";

function parseCSV(text) {
  const rows = [];
  let row = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
    } else if (c === '"') q = true;
    else if (c === "," || c === ";" || c === "\t") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(f); rows.push(row); row = []; f = "";
    } else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.some((x) => String(x).trim() !== ""));
}

async function parseXLSX(buffer) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const ws = wb.worksheets[0];
  if (!ws) return [];
  const rows = [];
  ws.eachRow({ includeEmpty: false }, (r) => {
    const out = [];
    for (let i = 1; i <= ws.columnCount; i++) {
      let v = r.getCell(i).value;
      if (v instanceof Date) v = v.toISOString().slice(0, 10);
      else if (v && typeof v === "object") v = v.result ?? v.text ?? "";
      out.push(v == null ? "" : String(v));
    }
    rows.push(out);
  });
  return rows;
}

const SHORT = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const yr = (s) => (+s < 100 ? 2000 + +s : +s);
function parseDate(s) {
  s = String(s).trim();
  let m;
  if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/))) return [+m[1], +m[2], +m[3]];
  if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/))) return [yr(m[3]), +m[2], +m[1]];
  if ((m = s.match(/^(\d{1,2})[-\s]([A-Za-z]{3})[A-Za-z]*[-\s,]+(\d{2,4})/))) {
    const mo = SHORT[m[2].toLowerCase()];
    if (mo) return [yr(m[3]), mo, +m[1]];
  }
  return null;
}

const findCol = (h, re, not) => h.findIndex((x) => re.test(x) && !(not && not.test(x)));
const pad = (n) => String(n).padStart(2, "0");

// Turns an uploaded file into clean transaction rows. Throws a readable error.
export async function parseFile(buffer, fileName) {
  const isExcel = /\.xlsx$/i.test(fileName);
  const rows = isExcel ? await parseXLSX(buffer) : parseCSV(buffer.toString("utf8").replace(/^﻿/, ""));
  if (rows.length < 2) throw new Error("That file has no rows.");

  const h = rows[0].map((x) => String(x).trim().toLowerCase());
  const c = {
    date: findCol(h, /date/),
    desc: findCol(h, /desc|narration|merchant|details|particular|vendor|payee/),
    amt: findCol(h, /amount|debit|inr|value|spend/, /credit/),
    who: findCol(h, /cardholder|card holder|employee|holder|spender|user|name/),
    team: findCol(h, /team|dept|department|cost cent/),
    pay: findCol(h, /payment|method|source|type/),
  };
  const missing = ["date", "desc", "amt"].filter((k) => c[k] < 0);
  if (missing.length) {
    const names = { date: "Date", desc: "Description", amt: "Amount" };
    throw new Error(`Couldn't find ${missing.length > 1 ? "these columns" : "this column"}: ${missing.map((k) => names[k]).join(", ")}. The first row should have column names.`);
  }

  const tx = [];
  for (const r of rows.slice(1)) {
    const d = parseDate(r[c.date] || "");
    const amount = parseFloat(String(r[c.amt] || "").replace(/[^0-9.\-]/g, ""));
    if (!d || !(amount > 0)) continue;
    const pay = c.pay >= 0 ? String(r[c.pay] || "").trim() : "";
    tx.push({
      date: `${d[0]}-${pad(d[1])}-${pad(d[2])}`,
      month: `${d[0]}-${pad(d[1])}`,
      description: String(r[c.desc] || "").trim(),
      amount,
      person: (c.who >= 0 && String(r[c.who] || "").trim()) || "Unknown",
      team: (c.team >= 0 && String(r[c.team] || "").trim()) || "Unassigned",
      payment: pay || "Card",
      personal: /reimb|claim|personal|out of pocket/i.test(pay) ? 1 : 0,
    });
  }
  if (!tx.length) throw new Error("No rows with a readable date and a positive amount.");
  return tx;
}
