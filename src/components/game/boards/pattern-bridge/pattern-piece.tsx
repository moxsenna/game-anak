import type { PatternToken } from "@/lib/game-types";
import { GameAssetIcon, getGameAssetLabel, lookupGameAsset } from "../../assets";

export function patternPieceLabel(value: PatternToken) {
  return getGameAssetLabel(value);
}

export function PatternPiece({ value }: { value: PatternToken }) {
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
