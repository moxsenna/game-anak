"use client";

import type { ReactNode } from "react";
import { GameAssetIcon } from "../../assets";

export interface TargetVaultStageProps {
  target: number;
  currentSum: number;
  selectedCount: number;
  requiredCount?: number;
  isSolved: boolean;
  isOver: boolean;
  isWrong: boolean;
  children: ReactNode;
}

export function TargetVaultStage({
  target,
  currentSum,
  selectedCount,
  requiredCount,
  isSolved,
  isOver,
  isWrong,
  children,
}: TargetVaultStageProps) {
  let message = selectedCount ? `Jumlahmu ${currentSum}.` : "";

  if (isSolved) {
    message = `Tepat ${target}! Peti terbuka.`;
  } else if (isOver) {
    message = `Kelebihan ${currentSum - target}. Lepas satu kartu.`;
  } else if (isWrong) {
    message = `Coba kombinasi ${requiredCount} kartu yang lain.`;
  }

  return (
    <div className="rounded-[20px] border-2 border-[#0B3027] bg-linear-to-b from-[#274C43] to-[#17332C] px-2.5 pt-3.5 pb-2 text-center text-cream">
      <div data-kiko-clue="number-goal" className="font-display mb-3 inline-flex items-center gap-2 rounded-full border-[3px] border-[#78350F] bg-linear-to-b from-[var(--gold-top)] to-[#F59E0B] px-4 py-[5px] text-lg font-bold uppercase text-[#451A03] shadow-[0_4px_0_#78350F]">
        <GameAssetIcon token="🔐" className="size-5" />
        Target {target}
      </div>
      {children}
      <p role="status" aria-atomic="true" className={`mt-1.5 text-sm font-extrabold ${isWrong || isOver ? "text-[#FFAE97]" : "text-[#A6F0B4]"}`}>
        <span className={!isWrong && !isSolved && !isOver ? "sr-only" : undefined}>{message}</span>
      </p>
    </div>
  );
}
