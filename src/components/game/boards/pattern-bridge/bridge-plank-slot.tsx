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
  onRemovePlaced?: () => void;
}

export function BridgePlankSlot({
  value,
  placedValue = null,
  isSolved = false,
  isWrong = false,
  clueLabel,
  showConnector = false,
  onRemovePlaced,
}: BridgePlankSlotProps) {
  const piece = value ?? placedValue;
  const canRemove = value === null && piece !== null && !isSolved;
  const variant = piece === null ? "empty" : isSolved && value === null ? "emerald" : "amber";

  return (
    <div className="relative z-10 flex min-w-0 justify-center">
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
        className={`min-w-0! h-11! w-full max-w-13 px-0! ${isWrong ? "ring-2 ring-red-700 ring-offset-1" : ""}`}
      />
    </div>
  );
}
