import { useData } from "../App.jsx";
import { api } from "../api.js";
import { inr, monthName } from "../format.js";
import { PageHead, ToolAvatar, Progress, Status, EditableAmount } from "../components/ui.jsx";

export default function Teams() {
  const { data, refresh } = useData();
  const saveBudget = async (team, v) => { await api.setBudget(team, v); await refresh(); };

  return (
    <>
      <PageHead title="Teams & budgets" sub={`Monthly AI budget per department, ${monthName(data.month)}. Click a budget to change it.`} />
      <div className="team-grid">
        {data.teams.map((t) => (
          <section key={t.team} className="card team-card">
            <div className="tm-row">
              <h2>{t.team}</h2>
              <Status status={t.status} labels={{ over: "Over budget", close: "Near budget" }} />
            </div>

            <div className="team-nums">
              <span className="team-spent">{inr(t.spent)}</span>
              <span className="muted">of <EditableAmount value={t.budget} isDefault={t.isDefaultBudget} label={`Budget for ${t.team}`} onSave={(v) => saveBudget(t.team, v)} /></span>
            </div>
            <Progress used={t.used} />
            <p className="small team-left">
              {t.over > 0 ? <span className="bad-text">{inr(t.over)} over budget</span> : <span className="muted">{inr(t.left)} left</span>}
              <span className="muted"> · {t.people} {t.people === 1 ? "person" : "people"}</span>
            </p>

            <ul className="team-tools">
              {t.tools.map((x) => (
                <li key={x.tool}>
                  <ToolAvatar name={x.tool} size={24} />
                  <span>{x.tool}</span>
                  <span className="muted">{inr(x.amount)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
