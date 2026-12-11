import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useData } from "../App.jsx";
import { api } from "../api.js";
import { inr, dayMonth } from "../format.js";
import { PageHead } from "../components/ui.jsx";

export default function Transactions() {
  const { data, refresh } = useData();
  const [rows, setRows] = useState([]);
  const [onlyAI, setOnlyAI] = useState(true);
  const [q, setQ] = useState("");

  const load = () => api.transactions().then(setRows);
  useEffect(() => { load(); }, [data]);

  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    return rows.filter((r) => (!onlyAI || r.tool) && (!k || `${r.description} ${r.person} ${r.team}`.toLowerCase().includes(k)));
  }, [rows, onlyAI, q]);

  const fix = async (r) => {
    // Clearing a fix goes back to automatic matching; otherwise flip the result.
    await api.setOverride(r.id, r.override ? null : r.tool ? "NOT" : "AI");
    await refresh();
  };

  return (
    <>
      <PageHead title="Transactions" sub="Wrong match? Fix it and every number updates." />

      <div className="toolbar">
        <div className="search">
          <Search size={16} />
          <input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search transactions" />
        </div>
        <div className="seg" role="group" aria-label="Filter">
          <button className={onlyAI ? "on" : ""} onClick={() => setOnlyAI(true)}>AI only</button>
          <button className={!onlyAI ? "on" : ""} onClick={() => setOnlyAI(false)}>All</button>
        </div>
        <span className="muted small">{shown.length} rows</span>
      </div>

      <section className="card flush">
        <table className="table cards">
          <thead>
            <tr><th>Date</th><th>Description</th><th>Person</th><th>Paid with</th><th className="r">Amount</th><th>Matched as</th><th></th></tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id}>
                <td className="muted nowrap cell-date">{dayMonth(r.date)}</td>
                <td className="cell-main"><strong className="desc">{r.description}</strong></td>
                <td data-label="Person"><span>{r.person}</span><span className="muted small block">{r.team}</span></td>
                <td data-label="Paid with">{r.personal ? <span className="pill warn">Personal card</span> : <span className="muted">{r.payment}</span>}</td>
                <td className="r" data-label="Amount">{inr(r.amount)}</td>
                <td data-label="Matched as">{r.tool ? <span className="pill ai">{r.tool}</span> : <span className="muted">Not AI</span>}</td>
                <td className="r cell-action">
                  <button className="btn sm" onClick={() => fix(r)}>
                    {r.override ? "Undo" : r.tool ? "Not AI" : "Mark as AI"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
