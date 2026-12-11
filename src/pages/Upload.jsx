import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileUp, ShieldCheck, Sparkles, Wallet, ArrowRight, PlayCircle } from "lucide-react";
import { api } from "../api.js";
import { useData } from "../App.jsx";
import Logo from "../components/Logo.jsx";
import Illustration from "../components/Illustration.jsx";

export default function Upload() {
  const { data, refresh } = useData();
  const navigate = useNavigate();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");

  const run = async (fn) => {
    setBusy(true);
    setError("");
    try {
      await fn();
      await refresh();
      navigate("/overview");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const onFile = (file) => file && run(() => api.upload(file));

  return (
    <div className="home">
      <header className="home-top">
        <Logo />
        {!data.empty && (
          <button className="btn ghost" onClick={() => navigate("/overview")}>
            Back to dashboard <ArrowRight size={16} />
          </button>
        )}
      </header>

      <section className="home-hero">
        <div className="home-copy">
          <h1>See every AI tool your company pays for</h1>
          <p className="lead">Upload a card statement or expense bill. Get subscriptions, limits and team budgets in one dashboard.</p>

          <div
            className={"drop" + (drag ? " drag" : "") + (busy ? " busy" : "")}
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files[0]); }}
            role="button" tabIndex={0}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
          >
            <span className="drop-icon"><FileUp size={22} /></span>
            <strong>{busy ? "Reading your file…" : "Upload expenses"}</strong>
            <span className="muted small">Drag a CSV or Excel file here, or click to choose</span>
            <input ref={input} type="file" accept=".csv,.xlsx" hidden onChange={(e) => { onFile(e.target.files[0]); e.target.value = ""; }} />
          </div>

          {error && <p className="error">{error}</p>}

          <div className="or"><span>or</span></div>

          <button className="sample-btn" disabled={busy} onClick={() => run(api.sample)}>
            <span className="sample-icon"><PlayCircle size={22} /></span>
            <span className="sample-text">
              <strong>Try with sample data</strong>
              <span>A made-up 120-person startup, 3 months of spend</span>
            </span>
            <ArrowRight size={18} className="sample-arrow" />
          </button>
        </div>
        <Illustration />
      </section>

      <section className="home-points">
        <div><Sparkles size={20} /><strong>Finds AI tools</strong><span className="muted">Cursor, ChatGPT, Claude, APIs and more</span></div>
        <div><Wallet size={20} /><strong>Limits and budgets</strong><span className="muted">See extra cost and what you could save</span></div>
        <div><ShieldCheck size={20} /><strong>Private</strong><span className="muted">Your file stays on this server</span></div>
      </section>
    </div>
  );
}
