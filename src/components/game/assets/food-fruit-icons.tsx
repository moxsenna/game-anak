import type { ReactNode } from "react";

export const FOOD_FRUIT_ICONS: Record<string, { label: string; svg: () => ReactNode }> = {
  "🍎": {
    label: "Apel",
    svg: () => (
      <g>
        <path d="M32 16 V10" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M32 14 C38 8 46 10 44 16 C40 18 35 16 32 14 Z" fill="#22C55E" />
        <path d="M32 18 C22 14 12 22 14 36 C16 48 24 54 32 51 C40 54 48 48 50 36 C52 22 42 14 32 18 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
        <path d="M21 26 C20 30 20 34 22 38" fill="none" stroke="#FCA5A5" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  "🍊": {
    label: "Jeruk",
    svg: () => (
      <g>
        <circle cx="32" cy="35" r="19" fill="#F97316" stroke="#9A3412" strokeWidth="3" />
        <path d="M32 16 C36 9 44 10 42 16 C38 18 35 18 32 16 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
      </g>
    ),
  },
  "🍋": {
    label: "Lemon",
    svg: () => (
      <g>
        <path d="M14 40 C10 34 16 20 30 16 C42 12 52 18 50 28 C48 40 36 48 22 46 C18 46 16 43 14 40 Z" fill="#FACC15" stroke="#854D0E" strokeWidth="3" />
      </g>
    ),
  },
  "🍉": {
    label: "Semangka",
    svg: () => (
      <g>
        <path d="M10 24 C10 42 20 52 32 52 C44 52 54 42 54 24 Z" fill="#16A34A" stroke="#14532D" strokeWidth="3" strokeLinejoin="round" />
        <path d="M14 24 C14 38 22 46 32 46 C42 46 50 38 50 24 Z" fill="#F43F5E" />
        <circle cx="24" cy="31" r="2" fill="#1E293B" />
        <circle cx="32" cy="35" r="2" fill="#1E293B" />
        <circle cx="40" cy="31" r="2" fill="#1E293B" />
      </g>
    ),
  },
  "🍇": {
    label: "Anggur",
    svg: () => (
      <g>
        <path d="M32 12 V18" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="25" cy="24" r="7" fill="#9333EA" stroke="#581C87" strokeWidth="2.5" />
        <circle cx="39" cy="24" r="7" fill="#9333EA" stroke="#581C87" strokeWidth="2.5" />
        <circle cx="21" cy="35" r="7" fill="#A855F7" stroke="#581C87" strokeWidth="2.5" />
        <circle cx="32" cy="35" r="7" fill="#A855F7" stroke="#581C87" strokeWidth="2.5" />
        <circle cx="43" cy="35" r="7" fill="#A855F7" stroke="#581C87" strokeWidth="2.5" />
        <circle cx="32" cy="46" r="7" fill="#7E22CE" stroke="#581C87" strokeWidth="2.5" />
      </g>
    ),
  },
  "🍌": {
    label: "Pisang",
    svg: () => (
      <path d="M14 44 C24 52 44 46 50 22 C52 16 48 12 45 16 C40 34 26 40 16 38 C12 37 11 41 14 44 Z" fill="#FDE047" stroke="#854D0E" strokeWidth="3" strokeLinejoin="round" />
    ),
  },
  "🍍": {
    label: "Nanas",
    svg: () => (
      <g>
        <path d="M26 22 L20 10 L30 16 L32 8 L36 16 L44 10 L38 22 Z" fill="#16A34A" stroke="#14532D" strokeWidth="2.5" strokeLinejoin="round" />
        <ellipse cx="32" cy="39" rx="14" ry="16" fill="#F59E0B" stroke="#78350F" strokeWidth="3" />
        <path d="M22 30 L42 46 M42 30 L22 46" stroke="#B45309" strokeWidth="2" />
      </g>
    ),
  },
  "🍒": {
    label: "Ceri",
    svg: () => (
      <g>
        <path d="M22 38 Q26 20 34 12 M42 38 Q38 20 34 12" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        <circle cx="21" cy="42" r="9" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
        <circle cx="43" cy="42" r="9" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
      </g>
    ),
  },
  "🍓": {
    label: "Stroberi",
    svg: () => (
      <g>
        <path d="M22 18 L28 12 L32 16 L36 12 L42 18 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
        <path d="M16 24 C16 18 48 18 48 24 C48 40 38 54 32 54 C26 54 16 40 16 24 Z" fill="#F43F5E" stroke="#881337" strokeWidth="3" />
        <circle cx="26" cy="30" r="1.5" fill="#FEF08A" />
        <circle cx="38" cy="30" r="1.5" fill="#FEF08A" />
        <circle cx="32" cy="39" r="1.5" fill="#FEF08A" />
      </g>
    ),
  },
  "🥭": {
    label: "Mangga",
    svg: () => (
      <g>
        <path d="M34 14 C40 10 46 12 44 18 C39 18 36 16 34 14 Z" fill="#22C55E" />
        <path d="M22 20 C34 14 48 20 46 34 C44 48 30 54 20 48 C14 44 14 26 22 20 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="3" />
      </g>
    ),
  },
  "🥕": {
    label: "Wortel",
    svg: () => (
      <g>
        <path d="M40 18 L48 10 M42 22 L52 18 M36 16 L40 8" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M14 50 L36 18 L46 28 Z" fill="#F97316" stroke="#9A3412" strokeWidth="3" strokeLinejoin="round" />
      </g>
    ),
  },
  "🍩": {
    label: "Donat",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="21" fill="#F59E0B" stroke="#78350F" strokeWidth="3" />
        <path d="M13 30 C16 18 48 18 51 30 C46 34 40 30 34 33 C28 36 20 30 13 30 Z" fill="#F472B6" />
        <circle cx="32" cy="32" r="7" fill="#FFFFFF" stroke="#78350F" strokeWidth="2.5" />
      </g>
    ),
  },
  "🍪": {
    label: "Kue kering",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="21" fill="#D97706" stroke="#78350F" strokeWidth="3" />
        <circle cx="24" cy="24" r="3" fill="#451A03" />
        <circle cx="39" cy="23" r="2.5" fill="#451A03" />
        <circle cx="26" cy="39" r="3" fill="#451A03" />
        <circle cx="40" cy="38" r="3" fill="#451A03" />
        <circle cx="32" cy="31" r="2.2" fill="#451A03" />
      </g>
    ),
  },
  "🧁": {
    label: "Cupcake",
    svg: () => (
      <g>
        <polygon points="18,34 46,34 42,54 22,54" fill="#F59E0B" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
        <path d="M14 34 C14 22 24 18 32 18 C40 18 50 22 50 34 Z" fill="#F472B6" stroke="#9D174D" strokeWidth="3" />
        <circle cx="32" cy="14" r="4" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
      </g>
    ),
  },
  "🍰": {
    label: "Potongan kue",
    svg: () => (
      <g>
        <polygon points="12,30 50,18 50,48 12,48" fill="#FEF3C7" stroke="#92400E" strokeWidth="3" strokeLinejoin="round" />
        <path d="M12 30 L50 18 L50 24 L12 36 Z" fill="#F472B6" />
        <circle cx="28" cy="20" r="4" fill="#EF4444" />
      </g>
    ),
  },
  "🎂": {
    label: "Kue ulang tahun",
    svg: () => (
      <g>
        <rect x="12" y="30" width="40" height="22" rx="4" fill="#FDE68A" stroke="#92400E" strokeWidth="3" />
        <rect x="12" y="30" width="40" height="9" rx="3" fill="#F472B6" />
        <line x1="24" y1="18" x2="24" y2="30" stroke="#3B82F6" strokeWidth="3" />
        <line x1="40" y1="18" x2="40" y2="30" stroke="#3B82F6" strokeWidth="3" />
        <circle cx="24" cy="14" r="3" fill="#FACC15" />
        <circle cx="40" cy="14" r="3" fill="#FACC15" />
      </g>
    ),
  },
  "🥧": {
    label: "Pai",
    svg: () => (
      <g>
        <polygon points="14,36 50,36 44,50 20,50" fill="#D97706" stroke="#78350F" strokeWidth="3" strokeLinejoin="round" />
        <path d="M12 36 C12 24 22 20 32 20 C42 20 52 24 52 36 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="3" />
      </g>
    ),
  },
  "🧃": {
    label: "Jus kotak",
    svg: () => (
      <g>
        <path d="M36 16 L44 8" stroke="#F43F5E" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="18" y="16" width="28" height="38" rx="4" fill="#FB923C" stroke="#9A3412" strokeWidth="3" />
        <circle cx="32" cy="36" r="7" fill="#FACC15" />
      </g>
    ),
  },
};
