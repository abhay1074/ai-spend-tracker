// Hero picture for the upload page: a bill turning into a small dashboard.
export default function Illustration() {
  return (
    <svg viewBox="0 0 440 360" className="hero-art" role="img" aria-label="A bill turning into a dashboard of AI tools">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EEF2FF" />
          <stop offset="1" stopColor="#F5F3FF" />
        </linearGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#4F46E5" floodOpacity=".12" />
        </filter>
      </defs>
      <circle cx="230" cy="180" r="170" fill="url(#bg)" />

      {/* bill */}
      <g filter="url(#sh)" transform="rotate(-6 120 170)">
        <path d="M60 70h120v190l-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8z" fill="#fff" />
        <rect x="76" y="90" width="60" height="8" rx="4" fill="#C7D2FE" />
        {[118, 140, 162, 184, 206].map((y, i) => (
          <g key={y}>
            <rect x="76" y={y} width={[70, 54, 62, 48, 66][i]} height="6" rx="3" fill="#E5E7EB" />
            <rect x="150" y={y} width="16" height="6" rx="3" fill={i === 1 || i === 3 ? "#A5B4FC" : "#E5E7EB"} />
          </g>
        ))}
        <rect x="76" y="230" width="90" height="2" fill="#E5E7EB" />
      </g>

      {/* arrow */}
      <path d="M196 172c18-14 34-14 48 0" stroke="#A5B4FC" strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="2 8" />
      <path d="M240 162l6 10-11 2" stroke="#A5B4FC" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      {/* dashboard card */}
      <g filter="url(#sh)">
        <rect x="236" y="60" width="176" height="220" rx="16" fill="#fff" />
        <rect x="254" y="80" width="56" height="7" rx="3.5" fill="#E5E7EB" />
        <rect x="254" y="96" width="90" height="14" rx="5" fill="#1F2937" />
        {[
          { y: 132, w: 120, c: "#4F46E5" },
          { y: 158, w: 86, c: "#818CF8" },
          { y: 184, w: 104, c: "#EF4444" },
          { y: 210, w: 54, c: "#A5B4FC" },
        ].map((b) => (
          <g key={b.y}>
            <circle cx="262" cy={b.y + 5} r="8" fill="#EEF2FF" />
            <rect x="276" y={b.y} width="118" height="10" rx="5" fill="#F3F4F6" />
            <rect x="276" y={b.y} width={b.w * 0.98} height="10" rx="5" fill={b.c} />
          </g>
        ))}
        <rect x="254" y="242" width="64" height="22" rx="11" fill="#DCFCE7" />
        <rect x="264" y="250" width="44" height="6" rx="3" fill="#16A34A" />
        <rect x="326" y="242" width="68" height="22" rx="11" fill="#FEE2E2" />
        <rect x="336" y="250" width="48" height="6" rx="3" fill="#DC2626" />
      </g>

      {/* floating card chip */}
      <g filter="url(#sh)" transform="translate(300 286)">
        <rect width="110" height="44" rx="10" fill="#4F46E5" />
        <rect x="12" y="12" width="18" height="13" rx="3" fill="#FDE68A" />
        <rect x="12" y="31" width="50" height="5" rx="2.5" fill="#C7D2FE" />
        <rect x="74" y="31" width="24" height="5" rx="2.5" fill="#C7D2FE" />
      </g>
    </svg>
  );
}
