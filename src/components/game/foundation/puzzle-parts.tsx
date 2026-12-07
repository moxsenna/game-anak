import type { ReactNode } from "react";
import styles from "./foundation.module.css";

export type PieceState = "default" | "empty" | "selected" | "correct" | "incorrect";

interface PuzzleChoiceProps {
  children: ReactNode;
  className?: string;
  label?: string;
  state?: PieceState;
  onPick?: () => void;
}

export function PuzzleChoice({ children, className = "", label, state, onPick }: PuzzleChoiceProps) {
  const classes = `${styles.choice} font-display inline-flex items-center justify-center px-2 py-1 text-center font-semibold ${className}`;

  return onPick ? (
    <button type="button" className={classes} data-state={state} aria-label={label} aria-pressed={state === "selected" ? true : state === "default" ? false : undefined} onClick={onPick}>
      {children}
    </button>
  ) : (
    <span className={classes} data-state={state}>
      {children}
    </span>
  );
}

export function PuzzleSurface({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`${styles.surface} ${className}`}>{children}</div>;
}

export function PuzzleTray({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center justify-center gap-2">
      {children}
    </div>
  );
}
