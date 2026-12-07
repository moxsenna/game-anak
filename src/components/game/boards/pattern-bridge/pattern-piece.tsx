import type { PatternToken } from "@/lib/game-types";

const SHAPES: Record<string, { label: string; style: string }> = {
  "🔺": { label: "Segitiga merah", style: "bg-[#a03528] [clip-path:polygon(50%_0,100%_100%,0_100%)]" },
  "🔵": { label: "Lingkaran biru", style: "rounded-full bg-[#194891]" },
  "🟩": { label: "Persegi hijau", style: "rounded-xs bg-[#23634f]" },
  "⭐": { label: "Bintang", style: "bg-[#704610] [clip-path:polygon(50%_0,65%_32%,100%_38%,75%_63%,83%_100%,50%_82%,17%_100%,25%_63%,0_38%,35%_32%)]" },
};

export function patternPieceLabel(value: PatternToken) {
  return SHAPES[value]?.label ?? String(value);
}

export function PatternPiece({ value }: { value: PatternToken }) {
  const shape = SHAPES[value];
  if (!shape) return value;

  return (
    <>
      <span aria-hidden="true" className={`block size-[0.85em] ${shape.style}`} />
      <span className="sr-only">{shape.label}</span>
    </>
  );
}
