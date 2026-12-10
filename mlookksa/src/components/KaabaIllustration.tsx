import React from "react";

export const KaabaIllustration: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div className={`relative w-full max-w-xl mx-auto drop-shadow-xl ${className}`}>
      <svg
        viewBox="0 0 800 560"
        role="img"
        aria-label="رسم توضيحي للكعبة المشرفة والمسجد الحرام بمكة المكرمة وضيوف الرحمن"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto select-none"
      >
        <defs>
          <linearGradient id="hajj-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffdf7" />
            <stop offset="55%" stopColor="#fff4d4" />
            <stop offset="100%" stopColor="#e6f6f3" />
          </linearGradient>
          <linearGradient id="hajj-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffe082" />
            <stop offset="100%" stopColor="#c99312" />
          </linearGradient>
          <linearGradient id="hajj-green" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2ca58d" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>
          <linearGradient id="hajj-deep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#136f63" />
            <stop offset="100%" stopColor="#0b4f3f" />
          </linearGradient>
          <linearGradient id="kaaba-black" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#262930" />
            <stop offset="100%" stopColor="#111317" />
          </linearGradient>
          <radialGradient id="mataf-glow" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#d1fae5" stopOpacity="0.45" />
          </radialGradient>
        </defs>

        {/* Background Card */}
        <rect width="800" height="560" rx="40" fill="url(#hajj-sky)" stroke="#d1fae5" strokeWidth="2" />

        {/* Crescent / Moon Aura */}
        <circle cx="660" cy="115" r="56" fill="#fde68a" opacity="0.45" />
        <path d="M652 72 A42 42 0 1 0 652 156 A46 46 0 0 1 652 72 Z" fill="url(#hajj-gold)" />

        {/* Twinkling Golden Stars */}
        <path d="M70 56 L72.7 62.3 L79 65 L72.7 67.7 L70 74 L67.3 67.7 L61 65 L67.3 62.3 Z" fill="#d4a017" />
        <path d="M145 34.35 L147.295 39.705 L152.65 42 L147.295 44.295 L145 49.65 L142.705 44.295 L137.35 42 L142.705 39.705 Z" fill="#d4a017" />
        <path d="M235 75.7 L236.89 80.11 L241.3 82 L236.89 83.89 L235 88.3 L233.11 83.89 L228.7 82 L233.11 80.11 Z" fill="#d4a017" />
        <path d="M335 35 L337.7 41.3 L344 44 L337.7 46.7 L335 53 L332.3 46.7 L326 44 L332.3 41.3 Z" fill="#d4a017" />
        <path d="M465 43.9 L467.43 49.57 L473.1 52 L467.43 54.43 L465 60.1 L462.57 54.43 L456.9 52 L462.57 49.57 Z" fill="#d4a017" />
        <path d="M575 34.8 L577.16 39.84 L582.2 42 L577.16 44.16 L575 49.2 L572.84 44.16 L567.8 42 L572.84 39.84 Z" fill="#d4a017" />
        <path d="M665 59.45 L667.565 65.435 L673.55 68 L667.565 70.565 L665 76.55 L662.435 70.565 L656.45 68 L662.435 65.435 Z" fill="#d4a017" />
        <path d="M735 44.35 L737.295 49.705 L742.65 52 L737.295 54.295 L735 59.65 L732.705 54.295 L727.35 52 L732.705 49.705 Z" fill="#d4a017" />
        <path d="M65 169.15 L66.755 173.245 L70.85 175 L66.755 176.755 L65 180.85 L63.245 176.755 L59.15 175 L63.245 173.245 Z" fill="#d4a017" />
        <path d="M740 178.25 L742.025 182.975 L746.75 185 L742.025 187.025 L740 191.75 L737.975 187.025 L733.25 185 L737.975 182.975 Z" fill="#d4a017" />

        {/* Mountain Silhouettes */}
        <path d="M0 370 Q130 295 265 355 T545 345 T800 365 L800 440 L0 440 Z" fill="#cbd5e1" opacity="0.35" />
        <path d="M60 390 Q200 320 340 380 T670 360 T800 390 L800 450 L0 450 Z" fill="#99f6e4" opacity="0.35" />

        {/* Left Minaret */}
        <g>
          <rect x="115" y="148" width="40" height="245" rx="8" fill="url(#hajj-green)" />
          <rect x="111" y="218" width="48" height="12" rx="4" fill="url(#hajj-gold)" />
          <rect x="111" y="292" width="48" height="12" rx="4" fill="url(#hajj-gold)" />
          <path d="M113 152 Q135 102 157 152 Z" fill="url(#hajj-deep)" />
          <line x1="135" y1="92" x2="135" y2="112" stroke="#b8860b" strokeWidth="3.5" />
          <circle cx="135" cy="88" r="5" fill="#d4a017" />
          <rect x="128" y="172" width="14" height="28" rx="7" fill="#fef3c7" />
          <rect x="128" y="246" width="14" height="28" rx="7" fill="#fef3c7" />
        </g>

        {/* Right Minaret */}
        <g>
          <rect x="645" y="148" width="40" height="245" rx="8" fill="url(#hajj-green)" />
          <rect x="641" y="218" width="48" height="12" rx="4" fill="url(#hajj-gold)" />
          <rect x="641" y="292" width="48" height="12" rx="4" fill="url(#hajj-gold)" />
          <path d="M643 152 Q665 102 687 152 Z" fill="url(#hajj-deep)" />
          <line x1="665" y1="92" x2="665" y2="112" stroke="#b8860b" strokeWidth="3.5" />
          <circle cx="665" cy="88" r="5" fill="#d4a017" />
          <rect x="658" y="172" width="14" height="28" rx="7" fill="#fef3c7" />
          <rect x="658" y="246" width="14" height="28" rx="7" fill="#fef3c7" />
        </g>

        {/* Colonnade & Portico Arches */}
        <rect x="165" y="328" width="470" height="72" rx="12" fill="#ffffff" stroke="#a7f3d0" strokeWidth="2" />
        <g>
          <path d="M179 398 V362 A16 16 0 0 1 211 362 V398 Z" fill="#ecfdf5" stroke="#0f766e" strokeWidth="2" />
          <path d="M181 328 A14 14 0 0 1 209 328 Z" fill="url(#hajj-gold)" />
        </g>
        <g>
          <path d="M234 398 V362 A16 16 0 0 1 266 362 V398 Z" fill="#ecfdf5" stroke="#0f766e" strokeWidth="2" />
          <path d="M236 328 A14 14 0 0 1 264 328 Z" fill="url(#hajj-gold)" />
        </g>
        <g>
          <path d="M289 398 V362 A16 16 0 0 1 321 362 V398 Z" fill="#ecfdf5" stroke="#0f766e" strokeWidth="2" />
          <path d="M291 328 A14 14 0 0 1 319 328 Z" fill="url(#hajj-gold)" />
        </g>
        <g>
          <path d="M479 398 V362 A16 16 0 0 1 511 362 V398 Z" fill="#ecfdf5" stroke="#0f766e" strokeWidth="2" />
          <path d="M481 328 A14 14 0 0 1 509 328 Z" fill="url(#hajj-gold)" />
        </g>
        <g>
          <path d="M534 398 V362 A16 16 0 0 1 566 362 V398 Z" fill="#ecfdf5" stroke="#0f766e" strokeWidth="2" />
          <path d="M536 328 A14 14 0 0 1 564 328 Z" fill="url(#hajj-gold)" />
        </g>
        <g>
          <path d="M589 398 V362 A16 16 0 0 1 621 362 V398 Z" fill="#ecfdf5" stroke="#0f766e" strokeWidth="2" />
          <path d="M591 328 A14 14 0 0 1 619 328 Z" fill="url(#hajj-gold)" />
        </g>

        {/* Mataf Circular Courtyard */}
        <ellipse cx="400" cy="458" rx="320" ry="74" fill="url(#mataf-glow)" />
        <ellipse cx="400" cy="458" rx="285" ry="58" fill="none" stroke="#0f766e" strokeOpacity="0.22" strokeWidth="3" strokeDasharray="10 8" />
        <ellipse cx="400" cy="458" rx="225" ry="42" fill="none" stroke="#d4a017" strokeOpacity="0.38" strokeWidth="2.5" strokeDasharray="8 6" />
        <ellipse cx="400" cy="442" rx="115" ry="22" fill="#0b4f3f" opacity="0.16" />

        {/* Holy Kaaba Body */}
        <rect x="306" y="214" width="188" height="218" rx="8" fill="url(#kaaba-black)" />
        <rect x="306" y="214" width="44" height="218" rx="6" fill="#000000" opacity="0.26" />

        {/* Kiswah Golden Belt (Hizam) */}
        <rect x="306" y="256" width="188" height="28" fill="url(#hajj-gold)" />
        <line x1="306" y1="262" x2="494" y2="262" stroke="#78350f" strokeWidth="1.5" opacity="0.5" />
        <line x1="306" y1="278" x2="494" y2="278" stroke="#78350f" strokeWidth="1.5" opacity="0.5" />
        <rect x="318" y="261" width="28" height="18" rx="5" fill="#fef3c7" opacity="0.45" />
        <rect x="362" y="261" width="28" height="18" rx="5" fill="#fef3c7" opacity="0.45" />
        <rect x="410" y="261" width="28" height="18" rx="5" fill="#fef3c7" opacity="0.45" />
        <rect x="454" y="261" width="28" height="18" rx="5" fill="#fef3c7" opacity="0.45" />

        {/* Kiswah Calligraphy Panels */}
        <rect x="326" y="314" width="24" height="32" rx="6" fill="url(#hajj-gold)" opacity="0.9" />
        <rect x="376" y="314" width="24" height="32" rx="6" fill="url(#hajj-gold)" opacity="0.9" />

        {/* Kaaba Golden Door (Bab Al-Kaaba) */}
        <rect x="426" y="306" width="44" height="78" rx="5" fill="url(#hajj-gold)" />
        <rect x="432" y="314" width="32" height="64" rx="3" fill="#fef08a" opacity="0.55" />
        <line x1="448" y1="314" x2="448" y2="378" stroke="#92400e" strokeWidth="2" />

        {/* The Black Stone (Al-Hajar Al-Aswad) */}
        <circle cx="490" cy="382" r="8" fill="#374151" stroke="#fbbf24" strokeWidth="3" />

        {/* Maqam Ibrahim */}
        <g>
          <rect x="525" y="404" width="20" height="32" rx="4" fill="url(#hajj-gold)" />
          <path d="M522 406 Q535 388 548 406 Z" fill="#b8860b" />
          <rect x="529" y="410" width="12" height="14" rx="3" fill="#fef9c3" />
        </g>

        {/* Pilgrims around Kaaba */}
        <g><circle cx="185" cy="441" r="6.5" fill="#d97706" opacity="0.85" /><path d="M175 464 Q185 446 195 464 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>
        <g><circle cx="222" cy="461" r="6.5" fill="#d97706" opacity="0.85" /><path d="M212 484 Q222 466 232 484 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>
        <g><circle cx="268" cy="477" r="6.5" fill="#d97706" opacity="0.85" /><path d="M258 500 Q268 482 278 500 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>
        <g><circle cx="325" cy="487" r="6.5" fill="#d97706" opacity="0.85" /><path d="M315 510 Q325 492 335 510 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>
        <g><circle cx="385" cy="491" r="6.5" fill="#d97706" opacity="0.85" /><path d="M375 514 Q385 496 395 514 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>
        <g><circle cx="448" cy="487" r="6.5" fill="#d97706" opacity="0.85" /><path d="M438 510 Q448 492 458 510 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>
        <g><circle cx="508" cy="477" r="6.5" fill="#d97706" opacity="0.85" /><path d="M498 500 Q508 482 518 500 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>
        <g><circle cx="562" cy="463" r="6.5" fill="#d97706" opacity="0.85" /><path d="M552 486 Q562 468 572 486 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>
        <g><circle cx="608" cy="443" r="6.5" fill="#d97706" opacity="0.85" /><path d="M598 466 Q608 448 618 466 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>
        <g><circle cx="248" cy="431" r="6.5" fill="#d97706" opacity="0.85" /><path d="M238 454 Q248 436 258 454 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>
        <g><circle cx="552" cy="429" r="6.5" fill="#d97706" opacity="0.85" /><path d="M542 452 Q552 434 562 452 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" /></g>

        {/* Lower Quranic Ribbon Banner */}
        <rect x="180" y="516" width="440" height="32" rx="16" fill="#0b4f3f" stroke="#d4a017" strokeWidth="1.5" />
        <text
          x="400"
          y="537"
          textAnchor="middle"
          fill="#fef3c7"
          fontSize="15"
          fontWeight="800"
          fontFamily="Amiri, Cairo, serif"
        >
          ﴿وَلِلَّهِ عَلَى النَّاسِ حِجُّ الْبَيْتِ مَنِ اسْتَطَاعَ إِلَيْهِ سَبِيلًا﴾
        </text>
      </svg>
    </div>
  );
};
