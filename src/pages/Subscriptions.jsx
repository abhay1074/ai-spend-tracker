import { useData } from "../App.jsx";
import { api } from "../api.js";
import { inr, pct, change, monthName } from "../format.js";
import { PageHead, ToolAvatar, Progress, Status, EditableAmount } from "../components/ui.jsx";

export default function Subscriptions() {
  const { data, refresh } = useData();
  const subs = data.subscriptions.filter((s) => s.spent > 0);
  const t = data.totals;

  const saveLimit = async (tool, v) => { await api.setLimit(tool, v); await refresh(); };

  return (
    <>
      <PageHead title="Subscriptions" sub={`${subs.length} AI tools paid in ${monthName(data.month)}. Click a limit to change it.`} />

      <div className="sum-strip card">
        <div><span className="muted small">Total limit</span><strong>{inr(t.limit)}</strong></div>
        <div><span className="muted small">Spent</span><strong>{inr(t.spent)}</strong></div>
        <div><span className="muted small">Extra cost</span><strong className="bad-text">{inr(t.extra)}</strong></div>
        <div><span className="muted small">Could save</span><strong className="good-text">{inr(t.couldSave)}</strong></div>
      </div>

      <section className="card flush">
        <table className="table cards">
          <thead>
            <tr>
              <th>Tool</th>
              <th>Billing</th>
              <th className="r">Limit / month</th>
              <th className="r">Spent</th>
              <th className="used-col">Used</th>
              <th className="r">Extra cost</th>
              <th className="r">Could save</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {subs.map((s) => (
              <tr key={s.tool}>
                <td className="cell-main">
                  <div className="tool-cell">
                    <ToolAvatar name={s.tool} />
                    <div>
                      <strong>{s.tool}</strong>
                      <span className="muted small">{s.teams.join(", ")}</span>
                    </div>
                  </div>
                </td>
                <td className="nowrap" data-label="Billing"><span className="muted">{s.billing === "Usage" ? "Pay per use" : "Fixed plan"}</span></td>
                <td className="r" data-label="Limit"><EditableAmount value={s.limit} isDefault={s.isDefaultLimit} label={`Limit for ${s.tool}`} onSave={(v) => saveLimit(s.tool, v)} /></td>
                <td className="r" data-label="Spent">
                  {inr(s.spent)}
                  {s.change != null && Math.abs(s.change) >= 0.05 && <span className={`chg ${s.change > 0 ? "up" : "down"}`}>{change(s.change)}</span>}
                </td>
                <td className="used-col" data-label="Used"><div className="used"><Progress used={s.used} /><span className="small">{pct(s.used)}</span></div></td>
                <td className="r" data-label="Extra cost">{s.extra > 0 ? <span className="bad-text">{inr(s.extra)}</span> : <span className="muted">–</span>}</td>
                <td className="r" data-label="Could save" title={s.saveReason || ""}>
                  {s.couldSave > 0 ? <span className="good-text">{inr(s.couldSave)}</span> : <span className="muted">–</span>}
                  {s.saveReason && <span className="muted small block">{s.saveReason}</span>}
                </td>
                <td className="cell-status"><Status status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
