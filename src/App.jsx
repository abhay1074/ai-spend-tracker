import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { api } from "./api.js";
import Layout from "./components/Layout.jsx";
import Upload from "./pages/Upload.jsx";
import Overview from "./pages/Overview.jsx";
import Subscriptions from "./pages/Subscriptions.jsx";
import Teams from "./pages/Teams.jsx";
import Transactions from "./pages/Transactions.jsx";

const DataContext = createContext(null);
export const useData = () => useContext(DataContext);

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setData(await api.dashboard());
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, []);

  // On first load the API may still be starting, so retry a few times.
  useEffect(() => {
    let stop = false;
    (async () => {
      for (let i = 0; i < 6 && !stop; i++) {
        try { setData(await api.dashboard()); setError(""); return; }
        catch (e) { if (i === 5) setError(e.message); await new Promise((r) => setTimeout(r, 700)); }
      }
    })();
    return () => { stop = true; };
  }, []);

  if (!data) {
    return (
      <div className="loading">
        {error ? <div>{error} <button className="btn sm" onClick={refresh}>Try again</button></div> : "Loading…"}
      </div>
    );
  }

  const needsData = (el) => (data.empty ? <Navigate to="/" replace /> : el);

  return (
    <DataContext.Provider value={{ data, refresh }}>
      <Routes>
        <Route path="/" element={<Upload />} />
        <Route element={<Layout />}>
          <Route path="/overview" element={needsData(<Overview />)} />
          <Route path="/subscriptions" element={needsData(<Subscriptions />)} />
          <Route path="/teams" element={needsData(<Teams />)} />
          <Route path="/transactions" element={needsData(<Transactions />)} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </DataContext.Provider>
  );
}
