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
  blue: "toy-face toy-sky game-gloss",
  coral: "toy-face toy-coral game-gloss",
  amber: "toy-face toy-gold game-gloss",
  emerald: "toy-face toy-green game-gloss",
  empty: "border-[3px] border-dashed border-[#B5925B] bg-cream/75 text-muted shadow-inner",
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
    selected ? "ring-3 ring-forest ring-offset-2" : "",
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
        className={`${sharedClasses} ${variant === "empty" ? "" : "toy-press"} cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900`}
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
