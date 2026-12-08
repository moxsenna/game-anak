import type { ReactNode } from "react";

export const ANIMAL_ICONS: Record<string, { label: string; svg: () => ReactNode }> = {
  "🦌": {
    label: "Rusa Kiko",
    svg: () => (
      <g>
        <path d="M22 18 L16 8 M18 12 L13 13 M42 18 L48 8 M46 12 L51 13" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="17" cy="24" rx="6" ry="4" transform="rotate(-25 17 24)" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
        <ellipse cx="47" cy="24" rx="6" ry="4" transform="rotate(25 47 24)" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
        <circle cx="32" cy="34" r="16" fill="#F59E0B" stroke="#78350F" strokeWidth="3" />
        <ellipse cx="32" cy="40" rx="8" ry="6" fill="#FEF3C7" />
        <circle cx="26" cy="31" r="2.5" fill="#1E293B" />
        <circle cx="38" cy="31" r="2.5" fill="#1E293B" />
        <ellipse cx="32" cy="38" rx="3.2" ry="2.2" fill="#451A03" />
      </g>
    ),
  },
  "🦉": {
    label: "Burung Hantu",
    svg: () => (
      <g>
        <path d="M16 14 L24 20 L40 20 L48 14 L46 28 C48 44 40 52 32 52 C24 52 16 44 18 28 Z" fill="#92400E" stroke="#451A03" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="25" cy="30" r="7" fill="#FFFFFF" stroke="#451A03" strokeWidth="2.5" />
        <circle cx="39" cy="30" r="7" fill="#FFFFFF" stroke="#451A03" strokeWidth="2.5" />
        <circle cx="25" cy="30" r="3" fill="#1E293B" />
        <circle cx="39" cy="30" r="3" fill="#1E293B" />
        <polygon points="32,33 28,39 36,39" fill="#FBBF24" stroke="#78350F" strokeWidth="2" strokeLinejoin="round" />
      </g>
    ),
  },
  "🐱": {
    label: "Kucing",
    svg: () => (
      <g>
        <polygon points="14,28 16,12 28,20" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="50,28 48,12 36,20" fill="#FB923C" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
        <ellipse cx="32" cy="36" rx="18" ry="15" fill="#FDBA74" stroke="#7C2D12" strokeWidth="3" />
        <circle cx="25" cy="33" r="2.5" fill="#1E293B" />
        <circle cx="39" cy="33" r="2.5" fill="#1E293B" />
        <polygon points="32,37 29,40 35,40" fill="#F43F5E" />
        <path d="M10 35 H20 M10 40 H20 M44 35 H54 M44 40 H54" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" />
      </g>
    ),
  },
  "🐰": {
    label: "Kelinci",
    svg: () => (
      <g>
        <ellipse cx="23" cy="18" rx="5.5" ry="12" transform="rotate(-10 23 18)" fill="#F8FAFC" stroke="#475569" strokeWidth="2.5" />
        <ellipse cx="41" cy="18" rx="5.5" ry="12" transform="rotate(10 41 18)" fill="#F8FAFC" stroke="#475569" strokeWidth="2.5" />
        <ellipse cx="23" cy="18" rx="2.5" ry="7" transform="rotate(-10 23 18)" fill="#FDA4AF" />
        <ellipse cx="41" cy="18" rx="2.5" ry="7" transform="rotate(10 41 18)" fill="#FDA4AF" />
        <ellipse cx="32" cy="39" rx="17" ry="14" fill="#FFFFFF" stroke="#475569" strokeWidth="3" />
        <circle cx="26" cy="36" r="2.5" fill="#1E293B" />
        <circle cx="38" cy="36" r="2.5" fill="#1E293B" />
        <ellipse cx="32" cy="40" rx="3" ry="2" fill="#F43F5E" />
      </g>
    ),
  },
  "🐻": {
    label: "Beruang",
    svg: () => (
      <g>
        <circle cx="17" cy="19" r="7" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
        <circle cx="47" cy="19" r="7" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
        <circle cx="32" cy="34" r="18" fill="#B45309" stroke="#451A03" strokeWidth="3" />
        <ellipse cx="32" cy="39" rx="8" ry="6" fill="#FDE68A" />
        <circle cx="25" cy="30" r="2.5" fill="#1E293B" />
        <circle cx="39" cy="30" r="2.5" fill="#1E293B" />
        <ellipse cx="32" cy="37" rx="3.5" ry="2.2" fill="#451A03" />
      </g>
    ),
  },
  "🦊": {
    label: "Rubah",
    svg: () => (
      <g>
        <polygon points="14,30 16,11 29,21" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="50,30 48,11 35,21" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M13 34 C13 24 22 20 32 20 C42 20 51 24 51 34 C51 44 40 51 32 51 C24 51 13 44 13 34 Z" fill="#F97316" stroke="#7C2D12" strokeWidth="3" />
        <path d="M14 36 Q23 36 32 50 Q41 36 50 36 Q43 49 32 51 Q21 49 14 36 Z" fill="#FFFFFF" />
        <circle cx="25" cy="32" r="2.5" fill="#1E293B" />
        <circle cx="39" cy="32" r="2.5" fill="#1E293B" />
        <circle cx="32" cy="43" r="3" fill="#1E293B" />
      </g>
    ),
  },
  "🐶": {
    label: "Anjing",
    svg: () => (
      <g>
        <ellipse cx="14" cy="32" rx="6" ry="12" transform="rotate(15 14 32)" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
        <ellipse cx="50" cy="32" rx="6" ry="12" transform="rotate(-15 50 32)" fill="#92400E" stroke="#451A03" strokeWidth="2.5" />
        <circle cx="32" cy="33" r="17" fill="#FBBF24" stroke="#78350F" strokeWidth="3" />
        <ellipse cx="32" cy="39" rx="8" ry="6" fill="#FEF3C7" />
        <circle cx="26" cy="30" r="2.5" fill="#1E293B" />
        <circle cx="38" cy="30" r="2.5" fill="#1E293B" />
        <ellipse cx="32" cy="36" rx="3.5" ry="2.5" fill="#1E293B" />
      </g>
    ),
  },
  "🐼": {
    label: "Panda",
    svg: () => (
      <g>
        <circle cx="17" cy="18" r="7" fill="#1E293B" />
        <circle cx="47" cy="18" r="7" fill="#1E293B" />
        <circle cx="32" cy="34" r="18" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
        <ellipse cx="24" cy="32" rx="5" ry="6" transform="rotate(-15 24 32)" fill="#1E293B" />
        <ellipse cx="40" cy="32" rx="5" ry="6" transform="rotate(15 40 32)" fill="#1E293B" />
        <circle cx="24" cy="31" r="2" fill="#FFFFFF" />
        <circle cx="40" cy="31" r="2" fill="#FFFFFF" />
        <ellipse cx="32" cy="40" rx="3.5" ry="2.2" fill="#1E293B" />
      </g>
    ),
  },
  "🦁": {
    label: "Singa",
    svg: () => (
      <g>
        <circle cx="32" cy="32" r="22" fill="#EA580C" stroke="#7C2D12" strokeWidth="3" />
        <circle cx="32" cy="33" r="14" fill="#FBBF24" stroke="#78350F" strokeWidth="2.5" />
        <circle cx="26" cy="30" r="2.3" fill="#1E293B" />
        <circle cx="38" cy="30" r="2.3" fill="#1E293B" />
        <polygon points="32,34 28,38 36,38" fill="#78350F" />
      </g>
    ),
  },
  "🐘": {
    label: "Gajah",
    svg: () => (
      <g>
        <ellipse cx="14" cy="32" rx="9" ry="14" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
        <ellipse cx="50" cy="32" rx="9" ry="14" fill="#94A3B8" stroke="#334155" strokeWidth="2.5" />
        <circle cx="32" cy="31" r="15" fill="#CBD5E1" stroke="#334155" strokeWidth="3" />
        <path d="M30 36 V48 C30 53 38 53 38 48" fill="none" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
        <circle cx="26" cy="27" r="2.3" fill="#1E293B" />
        <circle cx="38" cy="27" r="2.3" fill="#1E293B" />
      </g>
    ),
  },
  "🦒": {
    label: "Jerapah",
    svg: () => (
      <g>
        <line x1="25" y1="16" x2="23" y2="9" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        <line x1="39" y1="16" x2="41" y2="9" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        <circle cx="23" cy="9" r="2.5" fill="#78350F" />
        <circle cx="41" cy="9" r="2.5" fill="#78350F" />
        <ellipse cx="32" cy="34" rx="14" ry="18" fill="#FDE047" stroke="#854D0E" strokeWidth="3" />
        <circle cx="25" cy="22" r="3" fill="#B45309" />
        <circle cx="39" cy="26" r="2.5" fill="#B45309" />
        <ellipse cx="32" cy="43" rx="10" ry="7" fill="#FEF3C7" />
        <circle cx="27" cy="31" r="2.3" fill="#1E293B" />
        <circle cx="37" cy="31" r="2.3" fill="#1E293B" />
      </g>
    ),
  },
  "🦓": {
    label: "Zebra",
    svg: () => (
      <g>
        <ellipse cx="32" cy="34" rx="16" ry="18" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
        <path d="M22 20 L28 28 M42 20 L36 28 M18 30 L26 33 M46 30 L38 33" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="26" cy="32" r="2.3" fill="#1E293B" />
        <circle cx="38" cy="32" r="2.3" fill="#1E293B" />
        <ellipse cx="32" cy="44" rx="8" ry="5" fill="#CBD5E1" />
      </g>
    ),
  },
  "🐙": {
    label: "Gurita",
    svg: () => (
      <g>
        <circle cx="32" cy="26" r="16" fill="#F43F5E" stroke="#881337" strokeWidth="3" />
        <path d="M18 38 C14 48 18 54 22 50 M26 40 C24 50 28 56 30 50 M38 40 C40 50 36 56 34 50 M46 38 C50 48 46 54 42 50" fill="none" stroke="#F43F5E" strokeWidth="5" strokeLinecap="round" />
        <circle cx="26" cy="25" r="2.5" fill="#FFFFFF" />
        <circle cx="38" cy="25" r="2.5" fill="#FFFFFF" />
        <circle cx="26" cy="25" r="1.2" fill="#1E293B" />
        <circle cx="38" cy="25" r="1.2" fill="#1E293B" />
      </g>
    ),
  },
  "🦀": {
    label: "Kepiting",
    svg: () => (
      <g>
        <path d="M16 26 C10 18 14 10 20 14 M48 26 C54 18 50 10 44 14" fill="none" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="32" cy="36" rx="18" ry="12" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
        <path d="M14 38 L8 46 M18 44 L12 52 M50 38 L56 46 M46 44 L52 52" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
        <circle cx="26" cy="31" r="2.5" fill="#1E293B" />
        <circle cx="38" cy="31" r="2.5" fill="#1E293B" />
      </g>
    ),
  },
  "🐟": {
    label: "Ikan",
    svg: () => (
      <g>
        <polygon points="44,32 56,20 56,44" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2.5" strokeLinejoin="round" />
        <ellipse cx="28" cy="32" rx="18" ry="13" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="3" />
        <circle cx="20" cy="29" r="2.5" fill="#1E293B" />
        <path d="M30 25 Q34 32 30 39" fill="none" stroke="#0369A1" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
  },
  "🐳": {
    label: "Paus",
    svg: () => (
      <g>
        <path d="M12 36 C12 20 26 16 38 20 C46 22 48 32 52 28 C54 26 56 32 54 38 C50 46 38 48 26 48 C16 48 12 42 12 36 Z" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="3" />
        <path d="M30 16 Q26 10 22 12 M30 16 Q34 10 38 12" fill="none" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" />
        <circle cx="22" cy="32" r="2.5" fill="#1E293B" />
      </g>
    ),
  },
  "🐬": {
    label: "Lumba-lumba",
    svg: () => (
      <g>
        <path d="M14 42 C18 22 36 14 48 22 C44 26 46 34 52 40 C44 40 38 36 32 38 C26 40 20 46 14 42 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="40" cy="25" r="2.2" fill="#1E293B" />
      </g>
    ),
  },
  "🐢": {
    label: "Kura-kura",
    svg: () => (
      <g>
        <circle cx="50" cy="34" r="6" fill="#4ADE80" stroke="#14532D" strokeWidth="2.5" />
        <circle cx="52" cy="32" r="1.5" fill="#1E293B" />
        <path d="M14 38 C14 22 24 16 34 16 C42 16 46 26 46 38 Z" fill="#16A34A" stroke="#14532D" strokeWidth="3" />
        <rect x="18" y="38" width="6" height="8" rx="2" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
        <rect x="36" y="38" width="6" height="8" rx="2" fill="#4ADE80" stroke="#14532D" strokeWidth="2" />
      </g>
    ),
  },
  "🦋": {
    label: "Kupu-kupu",
    svg: () => (
      <g>
        <ellipse cx="20" cy="24" rx="11" ry="12" fill="#A855F7" stroke="#581C87" strokeWidth="2.5" />
        <ellipse cx="44" cy="24" rx="11" ry="12" fill="#A855F7" stroke="#581C87" strokeWidth="2.5" />
        <ellipse cx="22" cy="40" rx="8" ry="9" fill="#EC4899" stroke="#831843" strokeWidth="2.5" />
        <ellipse cx="42" cy="40" rx="8" ry="9" fill="#EC4899" stroke="#831843" strokeWidth="2.5" />
        <rect x="29" y="18" width="6" height="28" rx="3" fill="#1E293B" />
        <path d="M30 18 L24 10 M34 18 L40 10" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
  },
  "🐝": {
    label: "Lebah",
    svg: () => (
      <g>
        <ellipse cx="25" cy="18" rx="7" ry="9" fill="#E0F2FE" stroke="#64748B" strokeWidth="2" />
        <ellipse cx="39" cy="18" rx="7" ry="9" fill="#E0F2FE" stroke="#64748B" strokeWidth="2" />
        <ellipse cx="32" cy="36" rx="16" ry="12" fill="#FACC15" stroke="#713F12" strokeWidth="3" />
        <line x1="27" y1="25" x2="27" y2="47" stroke="#1E293B" strokeWidth="4" />
        <line x1="36" y1="25" x2="36" y2="47" stroke="#1E293B" strokeWidth="4" />
        <circle cx="21" cy="34" r="2" fill="#1E293B" />
      </g>
    ),
  },
  "🐞": {
    label: "Kepik",
    svg: () => (
      <g>
        <circle cx="32" cy="18" r="8" fill="#1E293B" />
        <circle cx="32" cy="36" r="16" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
        <line x1="32" y1="20" x2="32" y2="52" stroke="#1E293B" strokeWidth="3" />
        <circle cx="24" cy="31" r="3" fill="#1E293B" />
        <circle cx="40" cy="31" r="3" fill="#1E293B" />
        <circle cx="25" cy="42" r="2.5" fill="#1E293B" />
        <circle cx="39" cy="42" r="2.5" fill="#1E293B" />
      </g>
    ),
  },
  "🐛": {
    label: "Ulat",
    svg: () => (
      <g>
        <circle cx="16" cy="40" r="8" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
        <circle cx="27" cy="38" r="8" fill="#4ADE80" stroke="#14532D" strokeWidth="2.5" />
        <circle cx="38" cy="35" r="8" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
        <circle cx="48" cy="30" r="9" fill="#4ADE80" stroke="#14532D" strokeWidth="2.5" />
        <circle cx="50" cy="28" r="2" fill="#1E293B" />
        <path d="M46 21 L44 14 M51 21 L54 14" stroke="#14532D" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
  },
  "🐚": {
    label: "Kerang",
    svg: () => (
      <g>
        <path d="M12 40 C12 22 22 14 32 14 C42 14 52 22 52 40 L40 50 H24 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="3" strokeLinejoin="round" />
        <path d="M32 14 V50 M22 18 L27 50 M42 18 L37 50" stroke="#D97706" strokeWidth="2" />
      </g>
    ),
  },
  "🐾": {
    label: "Jejak kaki",
    svg: () => (
      <g fill="#78350F">
        <ellipse cx="32" cy="40" rx="11" ry="9" />
        <circle cx="18" cy="26" r="4.5" />
        <circle cx="27" cy="19" r="4.5" />
        <circle cx="37" cy="19" r="4.5" />
        <circle cx="46" cy="26" r="4.5" />
      </g>
    ),
  },
};
