import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutGrid, CreditCard, Users, ReceiptText, Upload } from "lucide-react";
import { useData } from "../App.jsx";
import { monthName } from "../format.js";
import Logo from "./Logo.jsx";

const NAV = [
  { to: "/overview", label: "Overview", icon: LayoutGrid },
  { to: "/subscriptions", label: "Subscriptions", icon: CreditCard },
  { to: "/teams", label: "Teams & budgets", icon: Users },
  { to: "/transactions", label: "Transactions", icon: ReceiptText },
];

export default function Layout() {
  const { data } = useData();
  const navigate = useNavigate();
  return (
    <div className="shell">
      <aside className="side">
        <Logo />
        <nav>
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => "nav" + (isActive ? " active" : "")}>
              <Icon size={18} strokeWidth={1.8} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          {!data.empty && (
            <div className="file">
              <span className="muted small">Showing</span>
              <span className="file-name">{data.file.name}</span>
              <span className="muted small">{monthName(data.month)}</span>
            </div>
          )}
          <button className="btn ghost full" onClick={() => navigate("/")}>
            <Upload size={16} /> Upload new file
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
