"use client";

import { NumberTile } from "@/components/ui";
import type { PatternToken } from "@/lib/game-types";
import { PatternPiece, patternPieceLabel } from "./pattern-piece";

export interface BridgePlankSlotProps {
  value: PatternToken | null;
  placedValue?: PatternToken | null;
  isSolved?: boolean;
  isWrong?: boolean;
  clueLabel?: string;
  showConnector?: boolean;
  tutorialClue?: string;
  onRemovePlaced?: () => void;
}

export function BridgePlankSlot({
  value,
  placedValue = null,
  isSolved = false,
  isWrong = false,
  clueLabel,
  showConnector = false,
  tutorialClue,
  onRemovePlaced,
}: BridgePlankSlotProps) {
  const piece = value ?? placedValue;
  const canRemove = value === null && piece !== null && !isSolved;
  const variant = piece === null ? "empty" : isSolved && value === null ? "emerald" : "amber";

  return (
    <div data-kiko-clue={tutorialClue} className="relative z-10 flex min-w-0 justify-center">
      {showConnector && clueLabel ? (
        <span
          aria-hidden="true"
          className="font-display absolute -top-4 left-0 -translate-x-1/2 whitespace-nowrap rounded bg-amber-100 px-0.5 text-[10px] leading-tight font-bold text-amber-950"
        >
          {clueLabel}
        </span>
      ) : null}

      <NumberTile
        value={piece === null ? <><span aria-hidden="true">?</span><span className="sr-only">Slot pola kosong</span></> : <PatternPiece value={piece} />}
        variant={variant}
        size="sm"
        onClick={canRemove ? onRemovePlaced : undefined}
        ariaLabel={canRemove ? `Lepas kepingan ${patternPieceLabel(piece)}` : undefined}
        className={`h-[58px]! min-w-0! w-full rounded-[11px]! px-0! ${piece === null
          ? "border-cream bg-cream/30 text-cream shadow-[inset_0_0_12px_rgba(255,255,255,0.4)]"
          : "border-[#7C4312] bg-[linear-gradient(180deg,#F7D494,#DF9F4B)] shadow-[inset_0_2px_0_rgba(255,255,255,0.45),0_3px_0_#7C4312]"} ${isSolved && value === null ? "ring-2 ring-emerald-300" : ""} ${isWrong ? "ring-2 ring-red-700 ring-offset-1" : ""}`}
      />
    </div>
  );
}
