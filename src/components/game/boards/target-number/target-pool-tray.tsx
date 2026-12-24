"use client";

import { TactileButton } from "@/components/ui";
import { CountDots } from "../../count-dots";

export interface TargetPoolTrayProps {
  pool: number[];
  selectedIndices: number[];
  trayLabel?: string;
  isSolved: boolean;
  onToggleIndex: (index: number) => void;
  onReset: () => void;
  showDots?: boolean;
}

/**
 * Tactile pool of number cards with selection state and quick reset action.
 */
export function TargetPoolTray({
  pool,
  selectedIndices,
  trayLabel,
  isSolved,
  onToggleIndex,
  onReset,
  showDots = false,
}: TargetPoolTrayProps) {
  return (
    <div className="text-center">
      {trayLabel ? <p className="mb-2 text-sm font-bold">{trayLabel}</p> : null}
      <div className="flex flex-wrap justify-center gap-2.5">
        {pool.map((num, idx) => {
          const isSelected = selectedIndices.includes(idx);
          return (
            <TactileButton
              key={`pool-${idx}-${num}`}
              data-kiko-target={`card-${idx}`}
              variant="amber"
              size="tile"
              className={`${showDots ? "h-16!" : "h-13!"} min-w-11! flex-[1_1_44px] px-2! aria-pressed:ring-2 aria-pressed:ring-forest aria-pressed:ring-offset-2`}
              aria-disabled={isSolved}
              onClick={() => {
                if (!isSolved) onToggleIndex(idx);
              }}
              aria-pressed={isSelected}
              aria-label={
                isSelected ? `Lepas kartu angka ${num}` : `Pilih kartu angka ${num}`
              }
            >
              {showDots ? <span className="grid justify-items-center gap-1 leading-none">{num}<CountDots value={num} /></span> : num}
            </TactileButton>
          );
        })}
      </div>
      {selectedIndices.length > 0 && !isSolved ? (
        <button
          type="button"
          onClick={onReset}
          className="mt-2 min-h-11 cursor-pointer px-3 text-sm font-extrabold text-emerald-900 underline underline-offset-4"
        >
          Kosongkan pilihan
        </button>
      ) : null}
    </div>
  );
}
