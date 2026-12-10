"use client";

import { Fragment } from "react";
import { NumberTile } from "@/components/ui";

export interface TargetEquationStripProps {
  pool: number[];
  selectedIndices: number[];
  currentSum: number;
  requiredCount?: number;
  isSolved: boolean;
  isOver: boolean;
  showEquationResult?: boolean;
  onToggleIndex: (index: number) => void;
}

export function TargetEquationStrip({
  pool,
  selectedIndices,
  currentSum,
  requiredCount,
  isSolved,
  isOver,
  showEquationResult = true,
  onToggleIndex,
}: TargetEquationStripProps) {
  const slotCount = Math.max(requiredCount ?? 1, selectedIndices.length);

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2 px-1 pt-1 pb-2"
    >
      {Array.from({ length: slotCount }).map((_, slotIdx) => {
        const poolIdx = selectedIndices[slotIdx];
        const number = pool[poolIdx];
        const canRemove = poolIdx !== undefined && !isSolved;

        return (
          <Fragment key={slotIdx}>
            {slotIdx > 0 ? <span className="font-display text-xl font-bold text-cream">+</span> : null}
            <NumberTile
              value={poolIdx === undefined ? <><span aria-hidden="true">?</span><span className="sr-only">Slot angka kosong</span></> : number}
              variant={poolIdx === undefined ? "empty" : isSolved ? "emerald" : isOver ? "coral" : "amber"}
              size="sm"
              className={poolIdx === undefined ? "size-[52px] rounded-2xl border-[2.5px] border-[var(--gold-top)] bg-cream/15! text-[var(--gold-top)]! shadow-none!" : "size-[52px] text-ink"}
              onClick={canRemove ? () => onToggleIndex(poolIdx) : undefined}
              ariaLabel={canRemove ? `Lepas angka ${number}` : undefined}
            />
          </Fragment>
        );
      })}

      {showEquationResult && selectedIndices.length > 0 ? (
        <div className="flex items-center gap-1.5 pl-1">
          <span className="font-bold text-[var(--gold-top)]">=</span>
          <span className="font-display rounded-lg border-2 border-[#78350F] bg-cream px-2.5 py-1 text-xl font-bold text-ink">
            {currentSum}
          </span>
        </div>
      ) : null}
    </div>
  );
}
