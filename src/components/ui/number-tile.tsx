"use client";

import type { ReactNode } from "react";

export type NumberTileVariant =
  | "blue"
  | "coral"
  | "amber"
  | "emerald"
  | "empty";

export type NumberTileSize = "sm" | "md" | "lg";

export interface NumberTileProps {
  value?: ReactNode;
  variant?: NumberTileVariant;
  size?: NumberTileSize;
  onClick?: () => void;
  title?: string;
  ariaLabel?: string;
  selected?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<NumberTileVariant, string> = {
  blue: "game-gloss bg-gradient-to-b from-sky-400 to-blue-600 border-2 border-blue-700 text-white shadow-[0_5px_0_#1D4ED8]",
  coral:
    "game-gloss bg-gradient-to-b from-rose-400 to-rose-600 border-2 border-rose-700 text-white shadow-[0_5px_0_#9F1239]",
  amber:
    "game-gloss bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-amber-700 text-[var(--accent-ink)] shadow-[0_5px_0_#B45309]",
  emerald:
    "game-gloss bg-gradient-to-b from-emerald-400 to-emerald-600 border-2 border-emerald-800 text-white shadow-[0_5px_0_#065F46]",
  empty:
    "bg-white/75 border-[3px] border-dashed border-slate-400 text-slate-400 shadow-inner",
};

const SIZE_CLASSES: Record<NumberTileSize, string> = {
  sm: "min-w-[42px] h-[42px] px-2 text-base rounded-xl",
  md: "min-w-[50px] h-[50px] px-2.5 text-xl rounded-2xl",
  lg: "min-w-[58px] h-[58px] px-3 text-2xl rounded-[18px]",
};

/**
 * Glossy toy-block tile used for numbers, symbols, and drop slots across game boards.
 */
export function NumberTile({
  value,
  variant = "blue",
  size = "md",
  onClick,
  title,
  ariaLabel,
  selected = false,
  className = "",
}: NumberTileProps) {
  const sharedClasses = [
    "font-display inline-flex items-center justify-center font-bold select-none",
    "motion-safe:animate-[popIn_0.24s_cubic-bezier(0.34,1.56,0.64,1)]",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    selected ? "ring-3 ring-[var(--primary)] ring-offset-2" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={title}
        aria-label={ariaLabel}
        className={`${sharedClasses} cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900`}
      >
        <span className="relative z-10">{value ?? "?"}</span>
      </button>
    );
  }

  return (
    <div title={title} aria-label={ariaLabel} className={sharedClasses}>
      <span className="relative z-10">{value ?? "?"}</span>
    </div>
  );
}
