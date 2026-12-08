import type { ReactNode } from "react";

export const OBJECT_VEHICLE_ICONS: Record<string, { label: string; svg: () => ReactNode }> = {
  "🚗": {
    label: "Mobil merah",
    svg: () => (
      <g>
        <path d="M14 34 L20 20 H44 L50 34 H54 V44 H10 V34 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" strokeLinejoin="round" />
        <rect x="22" y="23" width="20" height="9" rx="2" fill="#BAE6FD" />
        <circle cx="20" cy="45" r="6" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
        <circle cx="44" cy="45" r="6" fill="#1E293B" stroke="#94A3B8" strokeWidth="2" />
      </g>
    ),
  },
  "🚌": {
    label: "Bus",
    svg: () => (
      <g>
        <rect x="10" y="16" width="44" height="28" rx="5" fill="#FACC15" stroke="#854D0E" strokeWidth="3" />
        <rect x="15" y="21" width="10" height="10" rx="2" fill="#BAE6FD" />
        <rect x="28" y="21" width="10" height="10" rx="2" fill="#BAE6FD" />
        <rect x="41" y="21" width="8" height="10" rx="2" fill="#BAE6FD" />
        <circle cx="20" cy="46" r="5.5" fill="#1E293B" />
        <circle cx="44" cy="46" r="5.5" fill="#1E293B" />
      </g>
    ),
  },
  "🚕": {
    label: "Taksi",
    svg: () => (
      <g>
        <rect x="26" y="14" width="12" height="6" rx="2" fill="#1E293B" />
        <path d="M14 34 L20 20 H44 L50 34 H54 V44 H10 V34 Z" fill="#FBBF24" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
        <rect x="22" y="23" width="20" height="9" rx="2" fill="#E0F2FE" />
        <circle cx="20" cy="45" r="6" fill="#1E293B" />
        <circle cx="44" cy="45" r="6" fill="#1E293B" />
      </g>
    ),
  },
  "🚲": {
    label: "Sepeda",
    svg: () => (
      <g>
        <circle cx="17" cy="42" r="10" fill="none" stroke="#334155" strokeWidth="3.5" />
        <circle cx="47" cy="42" r="10" fill="none" stroke="#334155" strokeWidth="3.5" />
        <path d="M17 42 L29 26 H41 L47 42 M29 26 L33 42 H17 M25 22 H32" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
  },
  "🚂": {
    label: "Lokomotif",
    svg: () => (
      <g>
        <rect x="14" y="16" width="10" height="12" fill="#334155" />
        <rect x="10" y="24" width="38" height="20" rx="4" fill="#DC2626" stroke="#7F1D1D" strokeWidth="3" />
        <rect x="34" y="16" width="16" height="28" rx="3" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3" />
        <rect x="38" y="21" width="8" height="8" rx="1.5" fill="#E0F2FE" />
        <circle cx="19" cy="46" r="5" fill="#1E293B" />
        <circle cx="32" cy="46" r="5" fill="#1E293B" />
        <circle cx="44" cy="46" r="5" fill="#1E293B" />
      </g>
    ),
  },
  "🚉": {
    label: "Stasiun",
    svg: () => (
      <g>
        <polygon points="10,26 32,12 54,26" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" strokeLinejoin="round" />
        <rect x="14" y="26" width="36" height="26" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
        <circle cx="32" cy="36" r="6" fill="#FDE047" stroke="#334155" strokeWidth="2.5" />
      </g>
    ),
  },
  "🚀": {
    label: "Roket",
    svg: () => (
      <g>
        <path d="M32 8 C42 18 44 34 38 44 H26 C20 34 22 18 32 8 Z" fill="#F8FAFC" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="24,34 14,44 24,44" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
        <polygon points="40,34 50,44 40,44" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
        <circle cx="32" cy="25" r="5" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
        <polygon points="28,44 32,56 36,44" fill="#F97316" />
      </g>
    ),
  },
  "🛸": {
    label: "Piring terbang",
    svg: () => (
      <g>
        <path d="M22 28 C22 18 42 18 42 28 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
        <ellipse cx="32" cy="33" rx="22" ry="8" fill="#94A3B8" stroke="#334155" strokeWidth="3" />
        <circle cx="20" cy="33" r="2.5" fill="#FDE047" />
        <circle cx="32" cy="35" r="2.5" fill="#FDE047" />
        <circle cx="44" cy="33" r="2.5" fill="#FDE047" />
      </g>
    ),
  },
  "🚦": {
    label: "Lampu lalu lintas",
    svg: () => (
      <g>
        <rect x="22" y="10" width="20" height="44" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="3" />
        <circle cx="32" cy="20" r="4.5" fill="#EF4444" />
        <circle cx="32" cy="32" r="4.5" fill="#FACC15" />
        <circle cx="32" cy="44" r="4.5" fill="#22C55E" />
      </g>
    ),
  },
  "⚽": {
    label: "Bola sepak",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
        <polygon points="32,22 40,28 37,38 27,38 24,28" fill="#1E293B" />
      </g>
    ),
  },
  "🏀": {
    label: "Bola basket",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="22" fill="#F97316" stroke="#7C2D12" strokeWidth="3" />
        <path d="M10 32 H54 M32 10 V54 M16 17 Q28 32 16 47 M48 17 Q36 32 48 47" fill="none" stroke="#7C2D12" strokeWidth="2.5" />
      </g>
    ),
  },
  "🎾": {
    label: "Bola tenis",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="22" fill="#A3E635" stroke="#3F6212" strokeWidth="3" />
        <path d="M14 20 Q28 32 14 44 M50 20 Q36 32 50 44" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  "⚾": {
    label: "Bola bisbol",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke="#475569" strokeWidth="3" />
        <path d="M16 18 Q26 32 16 46 M48 18 Q38 32 48 46" fill="none" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="3 3" />
      </g>
    ),
  },
  "🏐": {
    label: "Bola voli",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="22" fill="#FEF08A" stroke="#854D0E" strokeWidth="3" />
        <path d="M12 28 Q32 22 52 28 M24 12 Q28 32 22 52 M40 12 Q36 32 42 52" fill="none" stroke="#0284C7" strokeWidth="2.5" />
      </g>
    ),
  },
  "🎵": {
    label: "Not musik",
    svg: () => (
      <g>
        <path d="M26 44 V14 L46 10 V20 L26 24" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="21" cy="44" r="7" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.5" />
      </g>
    ),
  },
  "🎶": {
    label: "Nada musik",
    svg: () => (
      <g fill="#EC4899" stroke="#831843" strokeWidth="2.5">
        <path d="M20 44 V16 L46 12 V40" fill="none" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="16" cy="45" r="6" />
        <circle cx="42" cy="41" r="6" />
      </g>
    ),
  },
  "🎸": {
    label: "Gitar",
    svg: () => (
      <g>
        <line x1="34" y1="30" x2="50" y2="12" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="24" cy="40" rx="12" ry="11" fill="#F97316" stroke="#7C2D12" strokeWidth="3" />
        <circle cx="24" cy="40" r="4" fill="#451A03" />
      </g>
    ),
  },
  "🥁": {
    label: "Drum",
    svg: () => (
      <g>
        <rect x="14" y="24" width="36" height="26" rx="4" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
        <ellipse cx="32" cy="24" rx="18" ry="6" fill="#FEF3C7" stroke="#7F1D1D" strokeWidth="3" />
        <line x1="16" y1="12" x2="28" y2="22" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        <line x1="48" y1="12" x2="36" y2="22" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  "🎼": {
    label: "Partitur",
    svg: () => (
      <g>
        <path d="M10 20 H54 M10 30 H54 M10 40 H54" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="36" r="5" fill="#1E293B" />
        <line x1="29" y1="36" x2="29" y2="14" stroke="#1E293B" strokeWidth="3" />
        <circle cx="42" cy="26" r="5" fill="#1E293B" />
        <line x1="47" y1="26" x2="47" y2="10" stroke="#1E293B" strokeWidth="3" />
      </g>
    ),
  },
  "🏰": {
    label: "Kastil",
    svg: () => (
      <g>
        <rect x="12" y="26" width="12" height="28" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
        <rect x="40" y="26" width="12" height="28" fill="#CBD5E1" stroke="#334155" strokeWidth="2.5" />
        <rect x="24" y="30" width="16" height="24" fill="#E2E8F0" stroke="#334155" strokeWidth="2.5" />
        <polygon points="10,26 18,14 26,26" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
        <polygon points="38,26 46,14 54,26" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
        <path d="M27 54 V42 C27 38 37 38 37 42 V54 Z" fill="#78350F" />
      </g>
    ),
  },
  "🏡": {
    label: "Rumah taman",
    svg: () => (
      <g>
        <rect x="14" y="30" width="36" height="24" fill="#FEF3C7" stroke="#334155" strokeWidth="3" />
        <polygon points="10,30 32,12 54,30" fill="#16A34A" stroke="#14532D" strokeWidth="3" strokeLinejoin="round" />
        <rect x="27" y="38" width="10" height="16" fill="#92400E" />
      </g>
    ),
  },
  "🏟️": {
    label: "Stadion",
    svg: () => (
      <g>
        <ellipse cx="32" cy="36" rx="24" ry="14" fill="#CBD5E1" stroke="#334155" strokeWidth="3" />
        <ellipse cx="32" cy="36" rx="16" ry="8" fill="#22C55E" />
      </g>
    ),
  },
  "🎪": {
    label: "Tenda sirkus",
    svg: () => (
      <g>
        <polygon points="10,30 32,10 54,30" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" strokeLinejoin="round" />
        <rect x="14" y="30" width="36" height="24" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="3" />
        <rect x="26" y="30" width="12" height="24" fill="#EF4444" />
      </g>
    ),
  },
  "🎈": {
    label: "Balon",
    svg: () => (
      <g>
        <path d="M32 42 Q28 50 34 56" fill="none" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="32" cy="24" rx="15" ry="18" fill="#F43F5E" stroke="#881337" strokeWidth="3" />
        <path d="M24 16 C22 20 22 24 24 28" fill="none" stroke="#FDA4AF" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
  },
  "👑": {
    label: "Mahkota",
    svg: () => (
      <path d="M10 46 L14 20 L24 30 L32 14 L40 30 L50 20 L54 46 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="3" strokeLinejoin="round" />
    ),
  },
  "🥇": {
    label: "Medali emas",
    svg: () => (
      <g>
        <polygon points="22,8 30,8 34,26 26,26" fill="#EF4444" />
        <polygon points="34,8 42,8 38,26 30,26" fill="#3B82F6" />
        <circle cx="32" cy="38" r="16" fill="#FBBF24" stroke="#92400E" strokeWidth="3" />
        <text x="32" y="44" textAnchor="middle" fill="#78350F" fontSize="16" fontWeight="bold" fontFamily="sans-serif">1</text>
      </g>
    ),
  },
  "📕": {
    label: "Buku merah",
    svg: () => (
      <g>
        <rect x="16" y="10" width="32" height="44" rx="4" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
        <rect x="20" y="10" width="6" height="44" fill="#B91C1C" />
        <rect x="30" y="20" width="12" height="8" rx="1.5" fill="#FEF3C7" />
      </g>
    ),
  },
  "🔭": {
    label: "Teleskop",
    svg: () => (
      <g>
        <line x1="30" y1="32" x2="18" y2="54" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="30" y1="32" x2="42" y2="54" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="14,34 46,16 52,26 20,42" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="3" strokeLinejoin="round" />
      </g>
    ),
  },
  "🧺": {
    label: "Keranjang",
    svg: () => (
      <g>
        <path d="M18 28 C18 14 46 14 46 28" fill="none" stroke="#92400E" strokeWidth="4" />
        <polygon points="12,28 52,28 46,50 18,50" fill="#F59E0B" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
        <line x1="15" y1="38" x2="49" y2="38" stroke="#92400E" strokeWidth="2.5" />
      </g>
    ),
  },
  "❤️": {
    label: "Hati merah",
    svg: () => (
      <path d="M32 52 C14 40 10 28 14 19 C18 12 28 12 32 20 C36 12 46 12 50 19 C54 28 50 40 32 52 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" strokeLinejoin="round" />
    ),
  },
  "💙": {
    label: "Hati biru",
    svg: () => (
      <path d="M32 52 C14 40 10 28 14 19 C18 12 28 12 32 20 C36 12 46 12 50 19 C54 28 50 40 32 52 Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="3" strokeLinejoin="round" />
    ),
  },
  "🔴": {
    label: "Lingkaran merah",
    svg: () => <circle cx="32" cy="32" r="20" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />,
  },
  "🔵": {
    label: "Lingkaran biru",
    svg: () => <circle cx="32" cy="32" r="20" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3" />,
  },
  "🟢": {
    label: "Lingkaran hijau",
    svg: () => <circle cx="32" cy="32" r="20" fill="#22C55E" stroke="#14532D" strokeWidth="3" />,
  },
  "🟡": {
    label: "Lingkaran kuning",
    svg: () => <circle cx="32" cy="32" r="20" fill="#FACC15" stroke="#854D0E" strokeWidth="3" />,
  },
  "🟣": {
    label: "Lingkaran ungu",
    svg: () => <circle cx="32" cy="32" r="20" fill="#9333EA" stroke="#581C87" strokeWidth="3" />,
  },
  "🔺": {
    label: "Segitiga merah",
    svg: () => <polygon points="32,10 54,52 10,52" fill="#DC2626" stroke="#7F1D1D" strokeWidth="3" strokeLinejoin="round" />,
  },
  "🔷": {
    label: "Belah ketupat biru",
    svg: () => <polygon points="32,8 56,32 32,56 8,32" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="3" strokeLinejoin="round" />,
  },
  "🔶": {
    label: "Belah ketupat oranye",
    svg: () => <polygon points="32,8 56,32 32,56 8,32" fill="#F97316" stroke="#9A3412" strokeWidth="3" strokeLinejoin="round" />,
  },
  "🔹": {
    label: "Belah ketupat biru kecil",
    svg: () => <polygon points="32,16 48,32 32,48 16,32" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" strokeLinejoin="round" />,
  },
  "🟥": {
    label: "Persegi merah",
    svg: () => <rect x="12" y="12" width="40" height="40" rx="6" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />,
  },
  "🟦": {
    label: "Persegi biru",
    svg: () => <rect x="12" y="12" width="40" height="40" rx="6" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="3" />,
  },
  "🟨": {
    label: "Persegi kuning",
    svg: () => <rect x="12" y="12" width="40" height="40" rx="6" fill="#FACC15" stroke="#854D0E" strokeWidth="3" />,
  },
  "🟩": {
    label: "Persegi hijau",
    svg: () => <rect x="12" y="12" width="40" height="40" rx="6" fill="#22C55E" stroke="#14532D" strokeWidth="3" />,
  },
  "🟪": {
    label: "Persegi ungu",
    svg: () => <rect x="12" y="12" width="40" height="40" rx="6" fill="#9333EA" stroke="#581C87" strokeWidth="3" />,
  },
};
