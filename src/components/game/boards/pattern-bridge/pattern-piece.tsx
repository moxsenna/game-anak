import type { PatternToken } from "@/lib/game-types";
import { GameAssetIcon, getGameAssetLabel, lookupGameAsset } from "../../assets";

const TRAIT_COLORS: Record<string, { name: string; fill: string; edge: string }> = {
  "🔴": { name: "merah", fill: "#F0493C", edge: "#8F1D14" },
  "🔵": { name: "biru", fill: "#2F8DEB", edge: "#134A86" },
  "🟢": { name: "hijau", fill: "#35B34A", edge: "#14602A" },
  "🟡": { name: "kuning", fill: "#FFCF33", edge: "#946200" },
};

const TRAIT_SHAPES: Record<string, { name: string; path: string }> = {
  "▲": { name: "Segitiga", path: "M32 9 57 54H7Z" },
  "●": { name: "Lingkaran", path: "M32 8a24 24 0 1 1-.1 0Z" },
  "■": { name: "Persegi", path: "M11 11H53V53H11Z" },
  "★": { name: "Bintang", path: "M32 6 39.6 23.5 58.6 25.3 44.4 38 48.5 56.7 32 47 15.5 56.7 19.6 38 5.4 25.3 24.4 23.5Z" },
};

/** Two-trait tiles are written as a colour followed by a shape, such as "🔴▲". */
function readTraits(value: PatternToken) {
  const [color, shape] = Array.from(String(value));
  return TRAIT_COLORS[color] && TRAIT_SHAPES[shape] ? { color: TRAIT_COLORS[color], shape: TRAIT_SHAPES[shape] } : undefined;
}

export function patternPieceLabel(value: PatternToken) {
  const traits = readTraits(value);
  return traits ? `${traits.shape.name} ${traits.color.name}` : getGameAssetLabel(value);
}

export function PatternPiece({ value }: { value: PatternToken }) {
  const traits = readTraits(value);
  if (traits) {
    return (
      <>
        <svg viewBox="0 0 64 64" aria-hidden="true" className="block size-[1.15em]">
          <path d={traits.shape.path} fill={traits.color.fill} stroke={traits.color.edge} strokeWidth="4" strokeLinejoin="round" />
        </svg>
        <span className="sr-only">{patternPieceLabel(value)}</span>
      </>
    );
  }

  if (typeof value === "number" || !lookupGameAsset(value)) {
    return value;
  }

  return (
    <>
      <GameAssetIcon token={value} className="block size-[1.15em]" />
      <span className="sr-only">{getGameAssetLabel(value)}</span>
    </>
  );
}
