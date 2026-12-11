export default function KingsArt({ className = "", bare = false }: { className?: string; bare?: boolean }) {
  const stars = [[70, 60, 8], [150, 40, 6], [250, 75, 6], [560, 40, 7], [660, 70, 8], [735, 45, 6], [60, 170, 5], [745, 180, 6]];
  const kings = [
    { x: 175, name: "خالد", years: "١٣٩٥–١٤٠٢هـ" },
    { x: 400, name: "فهد", years: "١٤٠٢–١٤٢٦هـ" },
    { x: 625, name: "عبدالله", years: "١٤٢٦–١٤٣٦هـ" },
  ];
  return (
    <svg viewBox="0 0 800 560" className={className} role="img" aria-label="رسم توضيحي لملوك المملكة العربية السعودية: الملك خالد والملك فهد والملك عبدالله" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="k-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fffdf7" /><stop offset="60%" stopColor="#fff4d4" /><stop offset="100%" stopColor="#e6f6f3" /></linearGradient>
        <linearGradient id="k-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffe082" /><stop offset="100%" stopColor="#c99312" /></linearGradient>
        <linearGradient id="k-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1f9d55" /><stop offset="100%" stopColor="#0b4f3f" /></linearGradient>
        <linearGradient id="k-flag" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#006c35" /><stop offset="100%" stopColor="#0a8a48" /></linearGradient>
        <radialGradient id="k-medal" cx="50%" cy="40%" r="60%"><stop offset="0%" stopColor="#ffffff" /><stop offset="100%" stopColor="#e6f6f3" /></radialGradient>
      </defs>
      <rect width="800" height="560" rx="40" fill="url(#k-sky)" />
      {stars.map(([x, y, r], i) => (
        <path key={i} d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} fill="#d4a017">
          <animate attributeName="opacity" values="0.35;1;0.35" dur="2.6s" begin={`${(i % 4) * 0.5}s`} repeatCount="indefinite" />
        </path>
      ))}

      {/* waving flag banner */}
      <g>
        <path d="M230 40 Q315 20 400 40 T570 40 L570 120 Q485 100 400 120 T230 120 Z" fill="url(#k-flag)">
          <animate attributeName="d" dur="5s" repeatCount="indefinite" values="M230 40 Q315 20 400 40 T570 40 L570 120 Q485 100 400 120 T230 120 Z;M230 40 Q315 58 400 40 T570 40 L570 120 Q485 138 400 120 T230 120 Z;M230 40 Q315 20 400 40 T570 40 L570 120 Q485 100 400 120 T230 120 Z" />
        </path>
        <text x="400" y="80" textAnchor="middle" fontFamily="Amiri, serif" fontSize="22" fontWeight="700" fill="#fff">لا إله إلا الله محمد رسول الله</text>
        <path d="M330 98 L470 98" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <path d="M470 98 l-10 -5 v10 z" fill="#fff" />
      </g>

      {/* Riyadh skyline */}
      <g opacity="0.55">
        <path d="M0 400 L60 400 L60 360 L90 360 L90 385 L130 385 L130 340 L150 340 L150 400 L800 400 L800 450 L0 450 Z" fill="#99f6e4" />
        {/* Kingdom-tower-like silhouette */}
        <path d="M690 400 L700 250 Q720 215 740 250 L750 400 Z" fill="#5eead4" />
        <path d="M705 270 Q720 240 735 270 Z" fill="#fffdf7" />
        <rect x="600" y="330" width="40" height="70" fill="#5eead4" />
        <rect x="560" y="355" width="30" height="45" fill="#99f6e4" />
      </g>
      <path d="M0 410 Q200 380 400 405 T800 400 L800 470 L0 470 Z" fill="#a7f3d0" opacity="0.5" />

      {/* emblem: palm + crossed swords */}
      <g transform={bare ? "translate(400 368) scale(0.62)" : "translate(400 300)"}>
        <circle r="70" fill="#fff" stroke="url(#k-gold)" strokeWidth="6" />
        <g stroke="#0b4f3f" strokeWidth="7" strokeLinecap="round">
          <path d="M-42 38 Q0 0 42 -38" fill="none" />
          <path d="M42 38 Q0 0 -42 -38" fill="none" />
        </g>
        <path d="M-48 42 l12 -4 -6 12z M48 42 l-12 -4 6 12z" fill="#d4a017" />
        <rect x="-4" y="-30" width="8" height="58" rx="4" fill="#8b5a2b" />
        {[-60, -30, 0, 30, 60, 90, 120, 150, 180, 210, 240].map((a) => (
          <path key={a} d="M0 -30 Q18 -42 34 -34" stroke="#1f9d55" strokeWidth="7" fill="none" strokeLinecap="round" transform={`rotate(${a} 0 -30)`} />
        ))}
      </g>

      {/* three king medallions */}
      {!bare && kings.map((k, i) => (
        <g key={k.name} transform={`translate(${k.x} ${i === 1 ? 200 : 215})`}>
          {i !== 1 && (
            <>
              <circle r="56" fill="url(#k-medal)" stroke="url(#k-gold)" strokeWidth="6" />
              <text y="-8" textAnchor="middle" fontSize="44">👑</text>
              <text y="26" textAnchor="middle" fontFamily="Cairo, sans-serif" fontSize="22" fontWeight="900" fill="#0b4f3f">{k.name}</text>
              <rect x="-62" y="62" width="124" height="28" rx="14" fill="url(#k-green)" />
              <text y="82" textAnchor="middle" fontFamily="Cairo, sans-serif" fontSize="14" fontWeight="800" fill="#fff">{k.years}</text>
            </>
          )}
        </g>
      ))}
      {/* middle king above emblem */}
      <g transform="translate(400 172)" display={bare ? "none" : undefined}>
        <rect x="-70" y="-24" width="140" height="44" rx="22" fill="url(#k-green)" stroke="url(#k-gold)" strokeWidth="4" />
        <text y="7" textAnchor="middle" fontFamily="Cairo, sans-serif" fontSize="20" fontWeight="900" fill="#fff">👑 فهد • ١٤٠٢–١٤٢٦</text>
      </g>

      {/* timeline */}
      <g>
        <line x1="120" y1="440" x2="680" y2="440" stroke="#0f766e" strokeWidth="5" strokeDasharray="2 10" strokeLinecap="round" />
        {[[175, "خالد"], [400, "فهد"], [625, "عبدالله"]].map(([x, n]) => (
          <g key={String(n)}>
            <circle cx={Number(x)} cy="440" r="12" fill="url(#k-gold)" stroke="#fff" strokeWidth="3" />
          </g>
        ))}
        <path d="M680 440 l-14 -8 v16 z" fill="#0f766e" />
      </g>
      <text x="400" y="520" textAnchor="middle" fontFamily="Amiri, serif" fontSize="28" fontWeight="700" fill="#0b4f3f">ملوك المملكة العربية السعودية</text>
    </svg>
  );
}
