import { Link } from "react-router-dom";
import { AlertTriangle, PiggyBank, TrendingUp, CreditCard, ArrowRight, Users } from "lucide-react";
import { useData } from "../App.jsx";
import { inr, short, change, monthName, monthShort } from "../format.js";
import { PageHead, Progress, Status } from "../components/ui.jsx";
import { ToolBars, TrendColumns } from "../components/charts.jsx";

const ALERT_ICON = { over: AlertTriangle, save: PiggyBank, personal: CreditCard, team: Users };

export default function Overview() {
  const { data } = useData();
  const t = data.totals;
  const top = data.subscriptions.filter((s) => s.spent > 0).slice(0, 6);

  return (
    <>
      <PageHead title="Overview" sub={monthName(data.month)} />

      <div className="kpis">
        <Kpi label="AI spend this month" value={inr(t.spent)} note={t.change != null && <span className={t.change > 0 ? "up" : "down"}>{change(t.change)} vs {monthShort(data.prevMonth)}</span>} />
        <Kpi label="Subscriptions" value={t.subscriptions} note={<span className="muted">{inr(t.limit)} total limit</span>} />
        <Kpi label="Extra over limits" value={inr(t.extra)} tone="bad" note={<span className="muted">paid above set limits</span>} />
        <Kpi label="Could save" value={inr(t.couldSave)} tone="good" note={<span className="muted">by removing overlap</span>} />
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <h2>Spend by tool</h2>
            <Link to="/subscriptions" className="see-all">All subscriptions <ArrowRight size={14} /></Link>
          </div>
          <ToolBars items={top} />
        </section>

        <section className="card">
          <div className="card-head"><h2>Needs attention</h2></div>
          {data.alerts.length === 0 ? (
            <p className="muted">Nothing to fix this month.</p>
          ) : (
            <ul className="alerts">
              {data.alerts.slice(0, 5).map((a, i) => {
                const Icon = ALERT_ICON[a.kind];
                return (
                  <li key={i}>
                    <span className={`alert-icon ${a.kind}`}><Icon size={16} /></span>
                    <span className="alert-title">{a.title}</span>
                    <span className="alert-amt">{inr(a.amount)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <div className="grid-2">
        <section className="card trend-card">
          <div className="card-head"><h2>Monthly AI spend</h2><span className="muted small">{short(t.yearly)} a year at this rate</span></div>
          <TrendColumns trend={data.trend} current={data.month} />
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Teams</h2>
            <Link to="/teams" className="see-all">All teams <ArrowRight size={14} /></Link>
          </div>
          <ul className="team-mini">
            {data.teams.slice(0, 4).map((tm) => (
              <li key={tm.team}>
                <div className="tm-row">
                  <strong>{tm.team}</strong>
                  <Status status={tm.status} labels={{ over: "Over budget", close: "Near budget" }} />
                </div>
                <Progress used={tm.used} />
                <span className="muted small">{inr(tm.spent)} of {inr(tm.budget)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

function Kpi({ label, value, note, tone }) {
  return (
    <div className="kpi card">
      <span className="kpi-label">{label}</span>
      <span className={`kpi-value ${tone || ""}`}>{value}</span>
      <span className="kpi-note small">{note}</span>
    </div>
  );
}
