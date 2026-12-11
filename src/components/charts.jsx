import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { inr, short, monthName, monthShort } from "../format.js";
import { ToolAvatar } from "./ui.jsx";

// One floating tooltip, shown on hover and on keyboard focus.
function useTip() {
  const [tip, setTip] = useState(null);
  const at = (x, y, body) => setTip({ x, y, body });
  const bind = (body) => ({
    onPointerMove: (e) => at(e.clientX, e.clientY, body),
    onPointerLeave: () => setTip(null),
    onFocus: (e) => { const r = e.currentTarget.getBoundingClientRect(); at(r.left + r.width / 2, r.top, body); },
    onBlur: () => setTip(null),
  });
  const node = tip && (
    <div className="tip" role="tooltip" style={{ left: tip.x, top: tip.y }}>
      {tip.body}
    </div>
  );
  return { bind, node };
}

const TipRow = ({ k, v, tone }) => (
  <div className="tip-row"><span className="tip-k">{k}</span><span className={tone || ""}>{v}</span></div>
);

// Horizontal bars: spent up to the limit in the accent, anything above the limit in red.
export function ToolBars({ items }) {
  const { bind, node } = useTip();
  const max = Math.max(...items.map((s) => Math.max(s.spent, s.limit)), 1);
  const x = (v) => `${(v / max) * 100}%`;
  return (
    <>
      <ul className="tool-bars">
        {items.map((s) => {
          const within = Math.min(s.spent, s.limit);
          return (
            <li
              key={s.tool} tabIndex={0}
              aria-label={`${s.tool}: spent ${inr(s.spent)} of a ${inr(s.limit)} limit${s.extra ? `, ${inr(s.extra)} over` : ""}`}
              {...bind(
                <>
                  <strong className="tip-v">{inr(s.spent)}</strong>
                  <span className="tip-name">{s.tool}</span>
                  <TipRow k="Limit" v={inr(s.limit)} />
                  {s.extra > 0 ? <TipRow k="Over limit" v={inr(s.extra)} tone="bad-text" /> : <TipRow k="Left" v={inr(s.left)} />}
                </>
              )}
            >
              <ToolAvatar name={s.tool} size={28} />
              <span className="tb-name">
                {s.tool}
                {s.extra > 0 && <AlertTriangle size={13} className="tb-warn" aria-label="Over limit" />}
              </span>
              <div className="tb-track">
                <div className="tb-seg" style={{ width: x(within) }} data-end={s.extra === 0 || undefined} />
                {s.extra > 0 && <div className="tb-seg over" style={{ left: `calc(${x(within)} + 2px)`, width: `calc(${x(s.extra)} - 2px)` }} />}
                <div className="tb-limit" style={{ left: x(s.limit) }} />
              </div>
              <span className="tb-amt">{inr(s.spent)}</span>
            </li>
          );
        })}
      </ul>
      <p className="legend">
        <i className="lg-sw" /> Spent <i className="lg-sw over" /> Over limit <i className="lg-limit" /> Limit
      </p>
      {node}
    </>
  );
}

// Monthly columns, current month in the accent. Toggle to a plain table.
export function TrendColumns({ trend, current }) {
  const { bind, node } = useTip();
  const [asTable, setAsTable] = useState(false);
  const max = Math.max(...trend.map((m) => m.amount), 1);
  return (
    <>
      <button className="btn sm view-toggle" onClick={() => setAsTable((v) => !v)}>{asTable ? "Chart" : "Table"}</button>
      {asTable ? (
        <table className="table mini">
          <thead><tr><th>Month</th><th className="r">AI spend</th><th className="r">Change</th></tr></thead>
          <tbody>
            {trend.map((m, i) => {
              const p = trend[i - 1]?.amount;
              return (
                <tr key={m.month}>
                  <td>{monthName(m.month)}</td>
                  <td className="r">{inr(m.amount)}</td>
                  <td className="r muted">{p ? `${m.amount >= p ? "+" : ""}${Math.round((m.amount / p - 1) * 100)}%` : "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className="trend">
          {trend.map((m, i) => {
            const p = trend[i - 1]?.amount;
            return (
              <div
                key={m.month} className="trend-col" tabIndex={0}
                aria-label={`${monthName(m.month)}: ${inr(m.amount)}`}
                {...bind(
                  <>
                    <strong className="tip-v">{inr(m.amount)}</strong>
                    <span className="tip-name">{monthName(m.month)}</span>
                    {p ? <TipRow k={`vs ${monthShort(trend[i - 1].month)}`} v={`${m.amount >= p ? "+" : ""}${Math.round((m.amount / p - 1) * 100)}%`} /> : null}
                  </>
                )}
              >
                <span className="trend-amt">{short(m.amount)}</span>
                <div className="trend-bar" style={{ height: `${(m.amount / max) * 140}px` }} data-cur={m.month === current || undefined} />
                <span className="trend-x">{monthShort(m.month)}</span>
              </div>
            );
          })}
        </div>
      )}
      {node}
    </>
  );
}
