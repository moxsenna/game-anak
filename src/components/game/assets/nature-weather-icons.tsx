import type { ReactNode } from "react";

export const NATURE_WEATHER_ICONS: Record<string, { label: string; svg: () => ReactNode }> = {
  "☀️": {
    label: "Matahari",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="14" fill="#FBBF24" stroke="#D97706" strokeWidth="3" />
        <path
          d="M32 6 V13 M32 51 V58 M6 32 H13 M51 32 H58 M13.6 13.6 L18.5 18.5 M45.5 45.5 L50.4 50.4 M50.4 13.6 L45.5 18.5 M18.5 45.5 L13.6 50.4"
          stroke="#F59E0B"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    ),
  },
  "☁️": {
    label: "Awan",
    svg: () => (
      <path
        d="M18 46 H48 C53.5 46 57 41.5 57 36.5 C57 31.8 53.5 28 49 27.5 C47.5 19.5 40.5 14 32.5 14 C23.5 14 16.5 20.5 16 29 C11.5 29.8 8 33.8 8 38.5 C8 42.8 12.2 46 18 46 Z"
        fill="#E0F2FE"
        stroke="#64748B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    ),
  },
  "🌤️": {
    label: "Cerah berawan",
    svg: () => (
      <g>
        <circle cx="24" cy="24" r="11" fill="#FBBF24" stroke="#D97706" strokeWidth="2.5" />
        <path d="M24 7 V10 M10 24 H13 M13 13 L15 15 M35 13 L33 15" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M22 48 H48 C52.5 48 56 44.5 56 40 C56 35.8 52.8 32.5 48.5 32 C47.2 25.5 41.5 21 35 21 C27.8 21 22 26.5 21.5 33.5 C17.8 34.2 15 37.5 15 41.5 C15 45.2 18.2 48 22 48 Z"
          fill="#FFFFFF"
          stroke="#64748B"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </g>
    ),
  },
  "🌧️": {
    label: "Hujan",
    svg: () => (
      <g>
        <path
          d="M18 38 H47 C52 38 55.5 34.2 55.5 29.5 C55.5 25.2 52.2 21.8 48 21.3 C46.5 14.5 40 10 32.5 10 C24.2 10 17.8 15.8 17.2 23.2 C13 24 10 27.5 10 31.5 C10 35.2 13.5 38 18 38 Z"
          fill="#CBD5E1"
          stroke="#475569"
          strokeWidth="3"
        />
        <path d="M22 44 L19 52 M33 44 L30 52 M44 44 L41 52" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    ),
  },
  "❄️": {
    label: "Salju",
    svg: () => (
      <g stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round">
        <line x1="32" y1="8" x2="32" y2="56" />
        <line x1="11" y1="20" x2="53" y2="44" />
        <line x1="53" y1="20" x2="11" y2="44" />
        <circle cx="32" cy="32" r="5" fill="#BAE6FD" />
      </g>
    ),
  },
  "⚡": {
    label: "Petir",
    svg: () => (
      <polygon
        points="36,6 14,35 30,35 26,58 50,27 34,27"
        fill="#FACC15"
        stroke="#B45309"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    ),
  },
  "🌈": {
    label: "Pelangi",
    svg: () => (
      <g fill="none" strokeLinecap="round">
        <path d="M8 46 A24 24 0 0 1 56 46" stroke="#EF4444" strokeWidth="5" />
        <path d="M13 46 A19 19 0 0 1 51 46" stroke="#F59E0B" strokeWidth="5" />
        <path d="M18 46 A14 14 0 0 1 46 46" stroke="#10B981" strokeWidth="5" />
        <path d="M23 46 A9 9 0 0 1 41 46" stroke="#3B82F6" strokeWidth="5" />
      </g>
    ),
  },
  "🌙": {
    label: "Bulan sabit",
    svg: () => (
      <path
        d="M38 10 C24 12 14 24 16 38 C18 50 30 58 43 54 C33 51 28 41 30 30 C32 20 39 14 48 13 C45 11 41.5 9.5 38 10 Z"
        fill="#FDE047"
        stroke="#B45309"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    ),
  },
  "🌍": {
    label: "Bumi",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="23" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
        <path d="M20 18 Q28 20 26 30 Q22 36 16 33 Q12 24 20 18 Z" fill="#22C55E" />
        <path d="M36 14 Q48 18 46 32 Q42 40 34 38 Q32 26 36 14 Z" fill="#22C55E" />
        <path d="M24 44 Q32 42 36 50 Q28 53 24 44 Z" fill="#22C55E" />
      </g>
    ),
  },
  "🏝️": {
    label: "Pulau",
    svg: () => (
      <g>
        <rect x="6" y="44" width="52" height="10" rx="5" fill="#38BDF8" />
        <path d="M16 46 C20 38 44 38 48 46 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
        <path d="M34 40 Q36 28 30 18" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
        <path d="M30 18 Q20 14 16 20 M30 18 Q40 12 44 20 M30 18 Q24 24 20 28" fill="none" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
      </g>
    ),
  },
  "🌱": {
    label: "Tunas",
    svg: () => (
      <g>
        <path d="M32 52 V28" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
        <path d="M32 32 C20 32 14 24 16 14 C26 14 32 22 32 32 Z" fill="#4ADE80" stroke="#166534" strokeWidth="2.5" />
        <path d="M32 28 C44 28 50 20 48 10 C38 10 32 18 32 28 Z" fill="#22C55E" stroke="#166534" strokeWidth="2.5" />
      </g>
    ),
  },
  "🌳": {
    label: "Pohon",
    svg: () => (
      <g>
        <rect x="27" y="34" width="10" height="22" rx="2" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
        <circle cx="32" cy="24" r="16" fill="#22C55E" stroke="#14532D" strokeWidth="3" />
        <circle cx="21" cy="29" r="10" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
        <circle cx="43" cy="29" r="10" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
      </g>
    ),
  },
  "🌴": {
    label: "Pohon palem",
    svg: () => (
      <g>
        <path d="M30 56 Q34 38 28 20" fill="none" stroke="#92400E" strokeWidth="6" strokeLinecap="round" />
        <path d="M28 20 Q14 14 10 24 M28 20 Q42 12 48 22 M28 20 Q20 28 14 34 M28 20 Q38 26 44 34" fill="none" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
      </g>
    ),
  },
  "🌷": {
    label: "Bunga tulip",
    svg: () => (
      <g>
        <path d="M32 34 V56" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
        <path d="M32 48 Q22 44 20 36 Q28 38 32 46" fill="#22C55E" />
        <path d="M18 14 L25 22 L32 10 L39 22 L46 14 V28 C46 35 40 39 32 39 C24 39 18 35 18 28 Z" fill="#F43F5E" stroke="#881337" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    ),
  },
  "🌸": {
    label: "Bunga sakura",
    svg: () => (
      <g>
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse key={deg} cx="32" cy="18" rx="7" ry="11" fill="#F9A8D4" stroke="#BE185D" strokeWidth="2" transform={`rotate(${deg} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="6" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
      </g>
    ),
  },
  "🌹": {
    label: "Bunga mawar",
    svg: () => (
      <g>
        <path d="M32 36 V56" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="24" r="14" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
        <path d="M25 22 C25 16 39 16 39 24 C39 30 27 30 27 24 C27 20 34 20 34 24" fill="none" stroke="#FFE4E6" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
  },
  "🌻": {
    label: "Bunga matahari",
    svg: () => (
      <g>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse key={deg} cx="32" cy="14" rx="5.5" ry="10" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" transform={`rotate(${deg} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="11" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
      </g>
    ),
  },
  "🌿": {
    label: "Ranting daun",
    svg: () => (
      <g>
        <path d="M16 52 Q30 34 48 14" fill="none" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="26" cy="36" rx="7" ry="4" transform="rotate(-35 26 36)" fill="#4ADE80" stroke="#166534" strokeWidth="2" />
        <ellipse cx="38" cy="24" rx="7" ry="4" transform="rotate(-35 38 24)" fill="#22C55E" stroke="#166534" strokeWidth="2" />
        <ellipse cx="34" cy="40" rx="7" ry="4" transform="rotate(20 34 40)" fill="#22C55E" stroke="#166534" strokeWidth="2" />
      </g>
    ),
  },
  "🍀": {
    label: "Daun semanggi",
    svg: () => (
      <g>
        <path d="M32 36 Q32 48 26 56" fill="none" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="24" cy="22" r="8" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
        <circle cx="40" cy="22" r="8" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
        <circle cx="24" cy="36" r="8" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
        <circle cx="40" cy="36" r="8" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" />
      </g>
    ),
  },
  "🍁": {
    label: "Daun mapel",
    svg: () => (
      <g>
        <path d="M32 54 V40" stroke="#9A3412" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="32,10 38,22 50,18 44,30 54,36 40,42 32,44 24,42 10,36 20,30 14,18 26,22" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    ),
  },
  "🍂": {
    label: "Daun gugur",
    svg: () => (
      <g>
        <path d="M18 48 C16 30 28 16 48 14 C46 34 34 46 18 48 Z" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
        <path d="M12 54 L42 20" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
  },
  "🍃": {
    label: "Daun",
    svg: () => (
      <g>
        <path d="M14 48 C14 26 28 14 50 14 C48 36 34 48 14 48 Z" fill="#4ADE80" stroke="#166534" strokeWidth="3" strokeLinejoin="round" />
        <path d="M14 48 Q30 32 46 18" fill="none" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
  },
};
