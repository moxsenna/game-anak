import type { ReactNode } from "react";

export const UI_ICONS: Record<string, { label: string; svg: () => ReactNode }> = {
  "🏠": {
    label: "Beranda",
    svg: () => (
      <g>
        <path d="M10 30 L32 10 L54 30 V52 C54 54.2 52.2 56 50 56 H14 C11.8 56 10 54.2 10 52 Z" fill="#FEF3C7" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
        <path d="M6 31 L32 8 L58 31" fill="none" stroke="#EA580C" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="25" y="34" width="14" height="22" rx="3" fill="#92400E" stroke="#334155" strokeWidth="2.5" />
        <circle cx="35" cy="46" r="2" fill="#FCD34D" />
      </g>
    ),
  },
  "⭐": {
    label: "Bintang",
    svg: () => (
      <g>
        <path
          d="M32 6 L39.8 22.2 L57.6 24.6 L44.6 37.1 L47.8 54.8 L32 46.3 L16.2 54.8 L19.4 37.1 L6.4 24.6 L24.2 22.2 Z"
          fill="#FBBF24"
          stroke="#B45309"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M24 23 L32 11 L36 21" fill="none" stroke="#FEF3C7" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
  },
  "★": {
    label: "Bintang penuh",
    svg: () => (
      <path
        d="M32 6 L39.8 22.2 L57.6 24.6 L44.6 37.1 L47.8 54.8 L32 46.3 L16.2 54.8 L19.4 37.1 L6.4 24.6 L24.2 22.2 Z"
        fill="currentColor"
      />
    ),
  },
  "☆": {
    label: "Bintang kosong",
    svg: () => (
      <path
        d="M32 8 L39 22.8 L55.4 25 L43.4 36.5 L46.4 52.8 L32 45 L17.6 52.8 L20.6 36.5 L8.6 25 L25 22.8 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    ),
  },
  "🌟": {
    label: "Bintang berkilau",
    svg: () => (
      <g>
        <path
          d="M32 8 L39 23 L55 25 L43 36.5 L46 53 L32 45 L18 53 L21 36.5 L9 25 L25 23 Z"
          fill="#FACC15"
          stroke="#B45309"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M12 10 V18 M8 14 H16 M52 10 V18 M48 14 H56 M54 46 V54 M50 50 H58" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  "✨": {
    label: "Kilau",
    svg: () => (
      <g>
        <path d="M32 6 Q34 26 54 28 Q34 30 32 50 Q30 30 10 28 Q30 26 32 6 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M50 10 Q51 17 58 18 Q51 19 50 26 Q49 19 42 18 Q49 17 50 10 Z" fill="#FDE047" />
        <path d="M14 42 Q15 48 21 49 Q15 50 14 56 Q13 50 7 49 Q13 48 14 42 Z" fill="#FDE047" />
      </g>
    ),
  },
  "📲": {
    label: "Simpan ke HP",
    svg: () => (
      <g>
        <rect x="17" y="6" width="30" height="52" rx="6" fill="#E2E8F0" stroke="#334155" strokeWidth="3" />
        <rect x="21" y="13" width="22" height="35" rx="2" fill="#38BDF8" />
        <circle cx="32" cy="53" r="2.2" fill="#475569" />
        <path d="M32 20 V36 M25 30 L32 37 L39 30" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
  },
  "🔇": {
    label: "Suara mati",
    svg: () => (
      <g>
        <path d="M12 24 H22 L35 13 V51 L22 40 H12 Z" fill="#94A3B8" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
        <path d="M43 24 L55 36 M55 24 L43 36" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
      </g>
    ),
  },
  "🔊": {
    label: "Suara aktif",
    svg: () => (
      <g>
        <path d="M10 24 H20 L33 13 V51 L20 40 H10 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
        <path d="M41 24 C45 28 45 36 41 40" fill="none" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M48 18 C55 25 55 39 48 46" fill="none" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    ),
  },
  "🔒": {
    label: "Terkunci",
    svg: () => (
      <g>
        <path d="M21 28 V20 C21 13.4 25.9 9 32 9 C38.1 9 43 13.4 43 20 V28" fill="none" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
        <rect x="15" y="27" width="34" height="27" rx="6" fill="#FBBF24" stroke="#78350F" strokeWidth="3" />
        <circle cx="32" cy="39" r="3.5" fill="#78350F" />
        <path d="M32 42 V47" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  "✓": {
    label: "Centang",
    svg: () => (
      <path d="M14 34 L26 46 L50 18" fill="none" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  "✕": {
    label: "Tutup",
    svg: () => (
      <path d="M18 18 L46 46 M46 18 L18 46" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    ),
  },
  "▶": {
    label: "Lanjut",
    svg: () => (
      <path d="M18 12 L50 32 L18 52 Z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    ),
  },
  "🎉": {
    label: "Perayaan",
    svg: () => (
      <g>
        <path d="M12 52 L24 22 L42 40 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
        <path d="M18 37 L30 46" stroke="#EF4444" strokeWidth="3" />
        <path d="M34 18 C39 11 45 11 49 16" fill="none" stroke="#3B82F6" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M44 30 C50 26 55 29 56 35" fill="none" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="30" cy="11" r="3" fill="#EC4899" />
        <circle cx="53" cy="21" r="3" fill="#FBBF24" />
        <circle cx="48" cy="46" r="3" fill="#8B5CF6" />
      </g>
    ),
  },
  "🔎": {
    label: "Kaca pembesar",
    svg: () => (
      <g>
        <line x1="39" y1="39" x2="54" y2="54" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
        <circle cx="27" cy="27" r="16" fill="#BAE6FD" stroke="#334155" strokeWidth="3.5" />
        <path d="M19 21 C21 17 25 15 29 15" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  "🧩": {
    label: "Keping puzzle",
    svg: () => (
      <path
        d="M14 16 H26 C26 11 34 11 34 16 H46 V28 C51 28 51 36 46 36 V48 H34 C34 43 26 43 26 48 H14 V36 C19 36 19 28 14 28 Z"
        fill="#10B981"
        stroke="#064E3B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    ),
  },
  "⚙️": {
    label: "Roda gigi",
    svg: () => (
      <g>
        <path
          d="M27 8 H37 L39 14 C41.5 14.8 43.8 16 45.8 17.6 L51.5 15 L56.5 23.6 L51.5 27.6 C52 29.7 52 31.9 51.5 34 L56.5 38 L51.5 46.6 L45.8 44 C43.8 45.6 41.5 46.8 39 47.6 L37 54 H27 L25 47.6 C22.5 46.8 20.2 45.6 18.2 44 L12.5 46.6 L7.5 38 L12.5 34 C12 31.9 12 29.7 12.5 27.6 L7.5 23.6 L12.5 15 L18.2 17.6 C20.2 16 22.5 14.8 25 14 Z"
          fill="#94A3B8"
          stroke="#334155"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="31" r="9" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
      </g>
    ),
  },
  "🚃": {
    label: "Gerbong kereta",
    svg: () => (
      <g>
        <rect x="8" y="18" width="48" height="26" rx="5" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="3" />
        <rect x="14" y="24" width="10" height="10" rx="2" fill="#E0F2FE" />
        <rect x="27" y="24" width="10" height="10" rx="2" fill="#E0F2FE" />
        <rect x="40" y="24" width="10" height="10" rx="2" fill="#E0F2FE" />
        <circle cx="18" cy="48" r="5" fill="#334155" />
        <circle cx="46" cy="48" r="5" fill="#334155" />
        <line x1="6" y1="54" x2="58" y2="54" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  "🗺️": {
    label: "Peta",
    svg: () => (
      <g>
        <polygon points="8,14 24,10 40,16 56,12 56,50 40,54 24,48 8,52" fill="#FEF3C7" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
        <line x1="24" y1="10" x2="24" y2="48" stroke="#D97706" strokeWidth="2.5" />
        <line x1="40" y1="16" x2="40" y2="54" stroke="#D97706" strokeWidth="2.5" />
        <path d="M16 34 Q28 24 38 36 T50 28" fill="none" stroke="#EF4444" strokeWidth="3" strokeDasharray="4 4" strokeLinecap="round" />
        <circle cx="48" cy="26" r="4" fill="#EF4444" />
      </g>
    ),
  },
  "📡": {
    label: "Antena sinyal",
    svg: () => (
      <g>
        <path d="M16 48 L32 32 L42 54 H12 Z" fill="#94A3B8" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
        <path d="M14 20 C14 35 29 50 44 50" fill="none" fillRule="evenodd" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        <path d="M36 18 C43 18 48 23 48 30" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <path d="M38 10 C49 10 56 17 56 28" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <circle cx="34" cy="28" r="3" fill="#EF4444" />
      </g>
    ),
  },
  "⚖️": {
    label: "Timbangan",
    svg: () => (
      <g>
        <line x1="32" y1="12" x2="32" y2="52" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
        <rect x="20" y="50" width="24" height="6" rx="3" fill="#92400E" />
        <line x1="12" y1="20" x2="52" y2="20" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
        <path d="M12 20 L6 36 H18 Z" fill="none" stroke="#64748B" strokeWidth="2.5" />
        <path d="M6 36 C6 41 18 41 18 36 Z" fill="#FBBF24" stroke="#78350F" strokeWidth="2.5" />
        <path d="M52 20 L46 36 H58 Z" fill="none" stroke="#64748B" strokeWidth="2.5" />
        <path d="M46 36 C46 41 58 41 58 36 Z" fill="#FBBF24" stroke="#78350F" strokeWidth="2.5" />
      </g>
    ),
  },
  "🌉": {
    label: "Jembatan",
    svg: () => (
      <g>
        <rect x="6" y="42" width="52" height="10" rx="2" fill="#38BDF8" />
        <path d="M6 38 H58" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
        <path d="M14 18 V44 M50 18 V44" stroke="#EA580C" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M6 28 Q14 18 32 34 Q50 18 58 28" fill="none" stroke="#F97316" strokeWidth="3" />
      </g>
    ),
  },
  "🎯": {
    label: "Target",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="24" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
        <circle cx="32" cy="32" r="16" fill="#FFFFFF" />
        <circle cx="32" cy="32" r="8" fill="#EF4444" />
        <circle cx="32" cy="32" r="3" fill="#FBBF24" />
      </g>
    ),
  },
  "🔢": {
    label: "Angka",
    svg: () => (
      <g>
        <rect x="8" y="8" width="22" height="22" rx="5" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.5" />
        <rect x="34" y="8" width="22" height="22" rx="5" fill="#10B981" stroke="#064E3B" strokeWidth="2.5" />
        <rect x="8" y="34" width="22" height="22" rx="5" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
        <rect x="34" y="34" width="22" height="22" rx="5" fill="#EC4899" stroke="#831843" strokeWidth="2.5" />
        <text x="19" y="24" textAnchor="middle" fill="#FFF" fontSize="14" fontWeight="bold" fontFamily="sans-serif">1</text>
        <text x="45" y="24" textAnchor="middle" fill="#FFF" fontSize="14" fontWeight="bold" fontFamily="sans-serif">2</text>
        <text x="19" y="50" textAnchor="middle" fill="#FFF" fontSize="14" fontWeight="bold" fontFamily="sans-serif">3</text>
        <text x="45" y="50" textAnchor="middle" fill="#FFF" fontSize="14" fontWeight="bold" fontFamily="sans-serif">4</text>
      </g>
    ),
  },
  "🏆": {
    label: "Piala",
    svg: () => (
      <g>
        <path d="M16 12 H48 V26 C48 35 41 42 32 42 C23 42 16 35 16 26 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="3" />
        <path d="M16 16 H10 C8 24 11 29 16 29" fill="none" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M48 16 H54 C56 24 53 29 48 29" fill="none" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="28" y="42" width="8" height="8" fill="#D97706" />
        <rect x="20" y="50" width="24" height="6" rx="2" fill="#92400E" />
      </g>
    ),
  },
  "🎨": {
    label: "Palet cat",
    svg: () => (
      <g>
        <path d="M32 10 C17 10 8 20 8 33 C8 45 18 54 30 54 C36 54 38 50 38 46 C38 43 40 41 43 41 H48 C53 41 56 36 56 30 C56 18 45 10 32 10 Z" fill="#FDE68A" stroke="#78350F" strokeWidth="3" />
        <circle cx="20" cy="28" r="4" fill="#EF4444" />
        <circle cx="29" cy="20" r="4" fill="#3B82F6" />
        <circle cx="42" cy="22" r="4" fill="#10B981" />
        <circle cx="21" cy="40" r="4" fill="#A855F7" />
        <circle cx="46" cy="33" r="3.5" fill="#FFF" stroke="#78350F" strokeWidth="2" />
      </g>
    ),
  },
  "🧭": {
    label: "Kompas",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="24" fill="#F8FAFC" stroke="#334155" strokeWidth="3.5" />
        <circle cx="32" cy="32" r="19" fill="#E0F2FE" />
        <polygon points="32,14 38,32 32,29 26,32" fill="#EF4444" />
        <polygon points="32,50 38,32 32,35 26,32" fill="#3B82F6" />
        <circle cx="32" cy="32" r="3" fill="#1E293B" />
      </g>
    ),
  },
  "🪞": {
    label: "Cermin",
    svg: () => (
      <g>
        <ellipse cx="32" cy="28" rx="16" ry="20" fill="#BAE6FD" stroke="#92400E" strokeWidth="4" />
        <path d="M23 20 L31 12 M22 30 L38 14" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <rect x="29" y="48" width="6" height="8" rx="2" fill="#92400E" />
        <rect x="20" y="54" width="24" height="4" rx="2" fill="#78350F" />
      </g>
    ),
  },
  "💡": {
    label: "Lampu",
    svg: () => (
      <g>
        <path d="M22 38 C16 33 14 24 18 17 C22 10 32 8 39 11 C47 14 50 24 46 32 C44 35 42 37 41 40 H23 Z" fill="#FDE047" stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
        <rect x="24" y="42" width="16" height="6" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
        <rect x="26" y="49" width="12" height="5" rx="2" fill="#64748B" />
      </g>
    ),
  },
  "🔔": {
    label: "Bel",
    svg: () => (
      <g>
        <path d="M16 42 L20 24 C21 16 26 12 32 12 C38 12 43 16 44 24 L48 42 H16 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="3" strokeLinejoin="round" />
        <path d="M12 42 H52" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="49" r="5" fill="#D97706" stroke="#92400E" strokeWidth="2.5" />
      </g>
    ),
  },
  "🔕": {
    label: "Bel mati",
    svg: () => (
      <g>
        <path d="M16 42 L20 24 C21 16 26 12 32 12 C38 12 43 16 44 24 L48 42 H16 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="3" strokeLinejoin="round" />
        <path d="M12 42 H52" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="49" r="5" fill="#94A3B8" />
        <line x1="12" y1="12" x2="52" y2="52" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" />
      </g>
    ),
  },
  "🏁": {
    label: "Bendera finis",
    svg: () => (
      <g>
        <line x1="14" y1="10" x2="14" y2="56" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        <rect x="16" y="12" width="38" height="24" rx="2" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
        <rect x="16" y="12" width="9.5" height="8" fill="#1E293B" />
        <rect x="35" y="12" width="9.5" height="8" fill="#1E293B" />
        <rect x="25.5" y="20" width="9.5" height="8" fill="#1E293B" />
        <rect x="44.5" y="20" width="9.5" height="8" fill="#1E293B" />
        <rect x="16" y="28" width="9.5" height="8" fill="#1E293B" />
        <rect x="35" y="28" width="9.5" height="8" fill="#1E293B" />
      </g>
    ),
  },
  "⚑": {
    label: "Bendera",
    svg: () => (
      <g>
        <line x1="16" y1="10" x2="16" y2="56" stroke="#7F1D1D" strokeWidth="4" strokeLinecap="round" />
        <path d="M18 12 H52 L44 24 L52 36 H18 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    ),
  },
  "🎁": {
    label: "Kotak hadiah",
    svg: () => (
      <g>
        <rect x="12" y="24" width="40" height="32" rx="4" fill="#F43F5E" stroke="#881337" strokeWidth="3" />
        <rect x="9" y="18" width="46" height="9" rx="3" fill="#FB7185" stroke="#881337" strokeWidth="3" />
        <rect x="28" y="18" width="8" height="38" fill="#FDE047" />
        <path d="M32 18 C24 8 14 14 22 18 Z" fill="#FDE047" stroke="#881337" strokeWidth="2.5" />
        <path d="M32 18 C40 8 50 14 42 18 Z" fill="#FDE047" stroke="#881337" strokeWidth="2.5" />
      </g>
    ),
  },
  "📦": {
    label: "Kardus",
    svg: () => (
      <g>
        <polygon points="32,8 54,19 32,30 10,19" fill="#FCD34D" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="10,19 32,30 32,54 10,43" fill="#F59E0B" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="54,19 32,30 32,54 54,43" fill="#D97706" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
      </g>
    ),
  },
  "💎": {
    label: "Berlian",
    svg: () => (
      <g>
        <polygon points="18,12 46,12 56,26 32,54 8,26" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="3" strokeLinejoin="round" />
        <polyline points="8,26 56,26" fill="none" stroke="#E0F2FE" strokeWidth="2.5" />
        <polyline points="18,12 24,26 32,54 40,26 46,12" fill="none" stroke="#BAE6FD" strokeWidth="2.5" />
      </g>
    ),
  },
  "🧸": {
    label: "Boneka beruang",
    svg: () => (
      <g>
        <circle cx="19" cy="17" r="7" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
        <circle cx="45" cy="17" r="7" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
        <ellipse cx="32" cy="44" rx="14" ry="13" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
        <circle cx="32" cy="25" r="13" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" />
        <ellipse cx="32" cy="28" rx="6" ry="4.5" fill="#FDE68A" />
        <circle cx="27" cy="22" r="2" fill="#1E293B" />
        <circle cx="37" cy="22" r="2" fill="#1E293B" />
        <circle cx="32" cy="27" r="2.2" fill="#451A03" />
      </g>
    ),
  },
  "🔮": {
    label: "Bola kristal",
    svg: () => (
      <g>
        <circle cx="32" cy="28" r="20" fill="#A855F7" stroke="#4C1D95" strokeWidth="3" />
        <path d="M21 20 C24 14 31 12 36 14" fill="none" stroke="#F3E8FF" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="18" y="46" width="28" height="9" rx="3" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
      </g>
    ),
  },
  "▤": {
    label: "Garis",
    svg: () => (
      <g>
        <rect x="10" y="12" width="44" height="40" rx="6" fill="#E0E7FF" stroke="#3730A3" strokeWidth="3" />
        <line x1="18" y1="22" x2="46" y2="22" stroke="#3730A3" strokeWidth="4" strokeLinecap="round" />
        <line x1="18" y1="32" x2="46" y2="32" stroke="#3730A3" strokeWidth="4" strokeLinecap="round" />
        <line x1="18" y1="42" x2="46" y2="42" stroke="#3730A3" strokeWidth="4" strokeLinecap="round" />
      </g>
    ),
  },
  "⠿": {
    label: "Titik",
    svg: () => (
      <g fill="#1E293B">
        <circle cx="22" cy="20" r="4.5" />
        <circle cx="42" cy="20" r="4.5" />
        <circle cx="22" cy="32" r="4.5" />
        <circle cx="42" cy="32" r="4.5" />
        <circle cx="22" cy="44" r="4.5" />
        <circle cx="42" cy="44" r="4.5" />
      </g>
    ),
  },
  "●": {
    label: "Bulat",
    svg: () => <circle cx="32" cy="32" r="18" fill="currentColor" />,
  },
  "▲": {
    label: "Segitiga",
    svg: () => <polygon points="32,12 52,50 12,50" fill="currentColor" />,
  },
  "■": {
    label: "Persegi",
    svg: () => <rect x="14" y="14" width="36" height="36" rx="4" fill="currentColor" />,
  },
  "○": {
    label: "Lingkaran kosong",
    svg: () => <circle cx="32" cy="32" r="17" fill="none" stroke="currentColor" strokeWidth="5" />,
  },
};
