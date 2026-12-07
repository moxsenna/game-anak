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
      className={[
        "flex min-h-16 flex-wrap items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 transition-colors",
        isSolved
          ? "border-emerald-300 bg-emerald-50"
          : isOver
            ? "border-rose-300 bg-rose-50"
            : "border-[#d3dfc5] bg-[#edf1db]",
      ].join(" ")}
    >
      {Array.from({ length: slotCount }).map((_, slotIdx) => {
        const poolIdx = selectedIndices[slotIdx];
        const number = pool[poolIdx];
        const canRemove = poolIdx !== undefined && !isSolved;

        return (
          <Fragment key={slotIdx}>
            {slotIdx > 0 ? <span className="font-bold text-slate-600">+</span> : null}
            <NumberTile
              value={poolIdx === undefined ? <><span aria-hidden="true">?</span><span className="sr-only">Slot angka kosong</span></> : number}
              variant={poolIdx === undefined ? "empty" : isSolved ? "emerald" : "amber"}
              size="sm"
              className="min-h-11"
              onClick={canRemove ? () => onToggleIndex(poolIdx) : undefined}
              ariaLabel={canRemove ? `Lepas angka ${number}` : undefined}
            />
          </Fragment>
        );
      })}

      {showEquationResult && selectedIndices.length > 0 ? (
        <div className="flex items-center gap-1.5 pl-1">
          <span className="font-bold text-slate-600">=</span>
          <span className="font-display rounded-lg border border-current/20 bg-white px-2.5 py-1 text-xl font-semibold">
            {currentSum}
          </span>
        </div>
      ) : null}
    </div>
  );
}
