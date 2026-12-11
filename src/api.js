async function call(path, options = {}) {
  const res = await fetch(path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

const json = (method, body) => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export const api = {
  dashboard: () => call("/api/dashboard"),
  transactions: () => call("/api/transactions"),
  upload: (file) => call("/api/upload", { method: "POST", headers: { "X-File-Name": encodeURIComponent(file.name) }, body: file }),
  sample: () => call("/api/sample", { method: "POST" }),
  setLimit: (tool, limit) => call(`/api/limits/${encodeURIComponent(tool)}`, json("PUT", { limit })),
  setBudget: (team, budget) => call(`/api/budgets/${encodeURIComponent(team)}`, json("PUT", { budget })),
  setOverride: (id, value) => call(`/api/transactions/${id}/override`, json("PUT", { value })),
};
