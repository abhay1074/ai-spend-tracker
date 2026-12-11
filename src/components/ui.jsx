import { useState } from "react";
import { Pencil } from "lucide-react";
import { hue, inr, STATUS } from "../format.js";

export function ToolAvatar({ name, size = 32 }) {
  const h = hue(name);
  return (
    <span className="avatar" style={{ width: size, height: size, background: `hsl(${h} 70% 95%)`, color: `hsl(${h} 55% 38%)` }}>
      {name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase()}
    </span>
  );
}

export function Status({ status, labels }) {
  const s = STATUS[status];
  return <span className={`pill ${s.cls}`}>{labels?.[status] || s.label}</span>;
}

// Bar showing how much of a limit is used. Turns amber near the limit, red over it.
export function Progress({ used }) {
  const cls = used > 1 ? "bad" : used >= 0.9 ? "warn" : "ok";
  return (
    <div className="bar">
      <div className={`bar-fill ${cls}`} style={{ width: `${Math.min(100, used * 100)}%` }} />
    </div>
  );
}

// A rupee amount that turns into an input on click.
export function EditableAmount({ value, isDefault, onSave, label }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const commit = async () => {
    setEditing(false);
    const n = Number(draft);
    if (n >= 0 && n !== value) await onSave(n);
  };
  if (editing) {
    return (
      <input
        className="amount-input"
        type="number" min="0" step="1000" autoFocus aria-label={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") { setDraft(String(value)); setEditing(false); } }}
      />
    );
  }
  return (
    <button className="amount-edit" onClick={() => { setDraft(String(value)); setEditing(true); }} title={isDefault ? "Suggested. Click to set your own." : "Click to change"} aria-label={`${label}: ${inr(value)}. Click to change`}>
      {inr(value)}
      {isDefault && <span className="tag">suggested</span>}
      <Pencil size={13} className="pen" />
    </button>
  );
}

export function PageHead({ title, sub, children }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p className="muted">{sub}</p>}
      </div>
      {children}
    </header>
  );
}
