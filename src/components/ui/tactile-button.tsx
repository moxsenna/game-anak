"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

export type TactileButtonVariant =
  | "primary"
  | "amber"
  | "success"
  | "danger"
  | "surface";

export type TactileButtonSize = "sm" | "md" | "lg" | "tile" | "icon";

export interface TactileButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: TactileButtonVariant;
  size?: TactileButtonSize;
  fullWidth?: boolean;
  glossy?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<TactileButtonVariant, string> = {
  primary: "toy-sky",
  amber: "toy-gold",
  success: "toy-green",
  danger: "toy-coral",
  surface: "toy-cream",
};

const SIZE_CLASSES: Record<TactileButtonSize, string> = {
  sm: "px-3.5 py-2 text-xs rounded-2xl",
  md: "px-4 py-3 text-base rounded-[20px]",
  lg: "px-6 py-4 text-xl rounded-[22px]",
  tile: "min-w-[70px] h-[64px] px-3.5 text-2xl rounded-[20px]",
  icon: "size-11 shrink-0 rounded-[15px] text-lg",
};

/**
 * Chunky 3D glossy mobile-game button with springy press physics and WCAG-safe contrast.
 */
export function TactileButton({
  variant = "primary",
  size = "md",
  fullWidth = false,
  glossy = true,
  className = "",
  type = "button",
  disabled,
  children,
  ...props
}: TactileButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={[
        "toy-face toy-press font-display inline-flex items-center justify-center gap-2 font-bold select-none cursor-pointer",
        "disabled:opacity-45 disabled:cursor-not-allowed",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest",
        glossy ? "game-gloss" : "",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? "w-full" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
}
