"use client";

export interface TargetVaultStageProps {
  target: number;
  currentSum: number;
  selectedCount: number;
  requiredCount?: number;
  isSolved: boolean;
  isOver: boolean;
  isWrong: boolean;
}

export function TargetVaultStage({
  target,
  currentSum,
  selectedCount,
  requiredCount,
  isSolved,
  isOver,
  isWrong,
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
    <p
      role="status"
      aria-atomic="true"
      className={`min-h-5 text-center text-sm font-extrabold ${isWrong ? "text-red-800" : "text-emerald-900"}`}
    >
      <span className={!isWrong && !isSolved ? "sr-only" : undefined}>{message}</span>
    </p>
  );
}
