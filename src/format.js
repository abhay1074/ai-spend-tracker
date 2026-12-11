const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const inr = (n) => "₹" + Math.round(n || 0).toLocaleString("en-IN");
export const short = (n) => (n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` : n >= 1e5 ? `₹${(n / 1e5).toFixed(2)} L` : inr(n));
export const pct = (x) => `${Math.round(x * 100)}%`;
export const change = (x) => (x == null ? null : `${x > 0 ? "+" : ""}${Math.round(x * 100)}%`);
export const monthName = (k) => (k ? `${MONTHS[+k.slice(5, 7) - 1]} ${k.slice(0, 4)}` : "");
export const monthShort = (k) => (k ? MONTHS[+k.slice(5, 7) - 1].slice(0, 3) : "");
export const dayMonth = (iso) => (iso ? `${+iso.slice(8, 10)} ${MONTHS[+iso.slice(5, 7) - 1].slice(0, 3)}` : "");

// A steady colour for each tool's avatar.
export function hue(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

export const STATUS = {
  ok: { label: "On track", cls: "ok" },
  close: { label: "Near limit", cls: "warn" },
  over: { label: "Over limit", cls: "bad" },
  idle: { label: "No charge", cls: "idle" },
};
