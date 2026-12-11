# AI Spend Tracker

Upload a card statement or expense bill and see every AI tool a company pays for: spend vs limit, extra cost over limits, what could be saved, and a budget per team.

**Live:** https://ai-spend-tracker-6l3c.onrender.com (free plan: first visit after a quiet spell takes ~50 s)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/abhay1074/ai-spend-tracker)

## Stack

| Part | Tech |
|---|---|
| Frontend | React 19 + Vite, React Router, lucide icons, Inter font |
| Backend | Node.js 22 + Express |
| Database | SQLite (built into Node, file at `data/app.db`) |
| File reading | CSV (built-in parser) and Excel `.xlsx` (exceljs) |

## Run it

Needs Node.js 22 or newer.

```
npm install
npm run dev
```

Open http://localhost:5173. The API runs on port 3001.

For one server (production): `npm run build` then `npm start`, and open http://localhost:3001.

Check the numbers: `npm test` (loads the sample and checks totals, limits and the AIRTEL fix).

## Pages

- **Home**: upload a CSV or Excel file, or try the sample company.
- **Overview**: AI spend this month, subscriptions, extra over limits, could save, spend by tool vs limit, things that need attention, monthly trend, teams.
- **Subscriptions**: each tool with its limit, spent, % used, extra cost, could save and status. Click a limit to change it.
- **Teams & budgets**: a card per department with budget, spent, left or over, and its tools. Click a budget to change it.
- **Transactions**: every row, with a fix button when a match is wrong.

## How the numbers work

- **Month shown**: the latest month in the file. "Last month" is the one before it.
- **Suggested limit** (per tool) and **suggested budget** (per team): last month + 10%, rounded up. Set your own and it is saved.
- **Extra cost**: spent above the limit.
- **Could save**: when a team pays for two coding assistants or two chat assistants, the smaller ones could be cut.
- **Personal card**: a Payment value with "reimbursement", "claim" or "personal".

## File format

The first row must be column names. Needs a **Date**, **Description** (or Narration, Merchant…) and **Amount** (or Debit) column. **Cardholder/Employee**, **Team/Department** and **Payment** are optional. Dates like `2026-11-03`, `03/11/2026` or `03 Nov 2026`.

## API

| Method | Path | What it does |
|---|---|---|
| GET | `/api/dashboard` | All numbers for the dashboard |
| GET | `/api/transactions` | Every row with its match |
| POST | `/api/upload` | Upload a file (raw body, `X-File-Name` header) |
| POST | `/api/sample` | Load the sample company |
| PUT | `/api/limits/:tool` | `{ limit }` |
| PUT | `/api/budgets/:team` | `{ budget }` |
| PUT | `/api/transactions/:id/override` | `{ value: "AI" \| "NOT" \| null }` |
| DELETE | `/api/data` | Clear everything |

## Add an AI vendor

Add a line to `server/vendors.js`: `["Jasper", "Productivity AI", "Seat", /JASPER/]`. The first match wins.

## Deploy on Render

`render.yaml` sets it up: build `npm ci --include=dev && npm run build`, start `npm start`, Node 22. Click the button above, or in Render choose New → Blueprint and pick this repo. On the free plan the app sleeps when idle (first visit takes ~30–50 s) and uploaded data resets when it restarts.

Prototype for a Volopay growth assignment; not an official Volopay product. The sample company is made up.
