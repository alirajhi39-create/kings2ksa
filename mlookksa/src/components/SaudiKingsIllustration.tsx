import React from "react";

export const SaudiKingsIllustration: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div className={`relative w-full max-w-xl mx-auto drop-shadow-xl ${className}`}>
      <svg
        viewBox="0 0 800 560"
        role="img"
        aria-label="رسم توضيحي لملوك المملكة العربية السعودية الملك خالد والملك فهد والملك عبدالله ومعالم النهضة الحضارية"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto select-none"
      >
        <defs>
          <linearGradient id="saudi-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0fdf4" />
            <stop offset="50%" stopColor="#fffdf7" />
            <stop offset="100%" stopColor="#ecfdf5" />
          </linearGradient>
          <linearGradient id="saudi-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#d4a017" />
          </linearGradient>
          <linearGradient id="saudi-green" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
          <linearGradient id="saudi-deep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#042f2e" />
          </linearGradient>
        </defs>

        {/* Outer Frame with Rounded Corners */}
        <rect width="800" height="560" rx="36" fill="url(#saudi-sky)" stroke="#a7f3d0" strokeWidth="2.5" />

        {/* Top Saudi National Sun Aura */}
        <circle cx="400" cy="110" r="70" fill="#fef08a" opacity="0.45" />

        {/* National Palm Tree & Crossed Swords Emblem */}
        <g transform="translate(365, 45) scale(0.9)">
          {/* Palm Fronds */}
          <path d="M40 5 C30 -15, 10 -10, 0 0 C15 -5, 30 -5, 40 5 Z" fill="#059669" />
          <path d="M40 5 C50 -15, 70 -10, 80 0 C65 -5, 50 -5, 40 5 Z" fill="#059669" />
          <path d="M40 5 C25 -25, 40 -35, 40 -40 C40 -30, 45 -20, 40 5 Z" fill="#047857" />
          <path d="M40 5 C15 0, -5 15, -10 30 C5 15, 25 10, 40 5 Z" fill="#059669" />
          <path d="M40 5 C65 0, 85 15, 90 30 C75 15, 55 10, 40 5 Z" fill="#059669" />
          {/* Trunk */}
          <path d="M37 5 L35 38 L45 38 L43 5 Z" fill="#064e3b" />
          {/* Crossed Swords */}
          <path d="M15 48 Q40 40 65 32 L63 29 Q38 37 13 45 Z" fill="#d4a017" />
          <path d="M65 48 Q40 40 15 32 L17 29 Q42 37 67 45 Z" fill="#d4a017" />
          <circle cx="40" cy="40" r="4" fill="#d4a017" />
        </g>

        {/* Stars of Pride & Glory */}
        <path d="M80 60 L83 67 L90 70 L83 73 L80 80 L77 73 L70 70 L77 67 Z" fill="#d4a017" />
        <path d="M160 40 L162 46 L168 48 L162 50 L160 56 L158 50 L152 48 L158 46 Z" fill="#d4a017" />
        <path d="M720 60 L723 67 L730 70 L723 73 L720 80 L717 73 L710 70 L717 67 Z" fill="#d4a017" />
        <path d="M640 40 L642 46 L648 48 L642 50 L640 56 L638 50 L632 48 L638 46 Z" fill="#d4a017" />

        {/* Three Kings Medallions / Portrait Badges */}
        {/* 1. King Khalid (Right) */}
        <g transform="translate(140, 160)">
          <circle cx="60" cy="60" r="54" fill="#ffffff" stroke="#d4a017" strokeWidth="4" />
          <circle cx="60" cy="60" r="48" fill="#ecfdf5" />
          <circle cx="60" cy="48" r="22" fill="#064e3b" />
          <path d="M30 92 C35 70, 85 70, 90 92 Z" fill="#047857" />
          <rect x="38" y="24" width="44" height="10" rx="3" fill="#d4a017" />
          <rect x="0" y="118" width="120" height="28" rx="8" fill="#064e3b" />
          <text x="60" y="137" textAnchor="middle" fill="#fef3c7" fontSize="13" fontWeight="900" fontFamily="Cairo, sans-serif">
            الملك خالد
          </text>
        </g>

        {/* 2. King Fahd (Center - Elevated) */}
        <g transform="translate(340, 140)">
          <circle cx="60" cy="60" r="58" fill="#ffffff" stroke="#d4a017" strokeWidth="5" />
          <circle cx="60" cy="60" r="52" fill="#fefce8" />
          <circle cx="60" cy="48" r="24" fill="#042f2e" />
          <path d="M28 96 C33 72, 87 72, 92 96 Z" fill="#064e3b" />
          <rect x="36" y="22" width="48" height="12" rx="4" fill="#d4a017" />
          <rect x="-10" y="122" width="140" height="30" rx="9" fill="#042f2e" stroke="#d4a017" strokeWidth="1.5" />
          <text x="60" y="142" textAnchor="middle" fill="#fde047" fontSize="14" fontWeight="900" fontFamily="Cairo, sans-serif">
            الملك فهد
          </text>
        </g>

        {/* 3. King Abdullah (Left) */}
        <g transform="translate(540, 160)">
          <circle cx="60" cy="60" r="54" fill="#ffffff" stroke="#d4a017" strokeWidth="4" />
          <circle cx="60" cy="60" r="48" fill="#ecfdf5" />
          <circle cx="60" cy="48" r="22" fill="#064e3b" />
          <path d="M30 92 C35 70, 85 70, 90 92 Z" fill="#047857" />
          <rect x="38" y="24" width="44" height="10" rx="3" fill="#d4a017" />
          <rect x="0" y="118" width="120" height="28" rx="8" fill="#064e3b" />
          <text x="60" y="137" textAnchor="middle" fill="#fef3c7" fontSize="13" fontWeight="900" fontFamily="Cairo, sans-serif">
            الملك عبدالله
          </text>
        </g>

        {/* Historic Landmarks Representation */}
        {/* Jubail & Yanbu Industrial Infrastructure (Right) */}
        <g transform="translate(70, 360)">
          <rect x="0" y="30" width="120" height="60" rx="8" fill="#047857" opacity="0.85" />
          <rect x="20" y="0" width="25" height="40" rx="4" fill="#064e3b" />
          <rect x="65" y="10" width="30" height="30" rx="4" fill="#064e3b" />
          <circle cx="32" cy="0" r="6" fill="#d4a017" />
          <circle cx="80" cy="10" r="6" fill="#d4a017" />
          <text x="60" y="80" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800" fontFamily="Cairo, sans-serif">
            الجبيل وينبع
          </text>
        </g>

        {/* Holy Mosques & Expansion Architecture (Center) */}
        <g transform="translate(290, 340)">
          <rect x="0" y="35" width="220" height="70" rx="12" fill="#ffffff" stroke="#059669" strokeWidth="2" />
          {/* Arches */}
          <path d="M25 105 V70 A15 15 0 0 1 55 70 V105 Z" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
          <path d="M70 105 V70 A15 15 0 0 1 100 70 V105 Z" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
          <path d="M120 105 V70 A15 15 0 0 1 150 70 V105 Z" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
          <path d="M165 105 V70 A15 15 0 0 1 195 70 V105 Z" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
          {/* Dome & Minarets */}
          <path d="M90 35 Q110 0 130 35 Z" fill="#d4a017" />
          <rect x="10" y="5" width="12" height="40" rx="3" fill="#064e3b" />
          <rect x="198" y="5" width="12" height="40" rx="3" fill="#064e3b" />
          <text x="110" y="55" textAnchor="middle" fill="#064e3b" fontSize="12" fontWeight="900" fontFamily="Cairo, sans-serif">
            توسعة الحرمين الشريفين
          </text>
        </g>

        {/* High-speed Railway & Modern Bridges (Left) */}
        <g transform="translate(610, 360)">
          <rect x="0" y="40" width="130" height="50" rx="8" fill="#0f766e" opacity="0.9" />
          <path d="M0 70 Q65 40 130 70 L130 85 Q65 55 0 85 Z" fill="#d4a017" />
          <circle cx="35" cy="65" r="4" fill="#ffffff" />
          <circle cx="65" cy="60" r="4" fill="#ffffff" />
          <circle cx="95" cy="65" r="4" fill="#ffffff" />
          <text x="65" y="80" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800" fontFamily="Cairo, sans-serif">
            قطار المشاعر والسكك
          </text>
        </g>

        {/* Lower Royal Green Ribbon */}
        <rect x="140" y="500" width="520" height="38" rx="19" fill="#064e3b" stroke="#d4a017" strokeWidth="2" />
        <text
          x="400"
          y="525"
          textAnchor="middle"
          fill="#fef08a"
          fontSize="15"
          fontWeight="900"
          fontFamily="Cairo, sans-serif"
        >
          🇸🇦 ملوك المملكة العربية السعودية: الملك خالد • الملك فهد • الملك عبدالله 🇸🇦
        </text>
      </svg>
    </div>
  );
};
