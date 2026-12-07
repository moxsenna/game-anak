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
  primary:
    "bg-gradient-to-b from-indigo-500 to-[var(--primary)] border-2 border-[var(--primary-dark)] text-white shadow-[0_6px_0_var(--primary-dark),0_10px_18px_rgba(55,48,163,0.28)] active:shadow-[0_2px_0_var(--primary-dark)]",
  amber:
    "bg-gradient-to-b from-amber-300 via-amber-400 to-[var(--accent)] border-2 border-[var(--accent-deep)] text-[var(--accent-ink)] shadow-[0_6px_0_var(--accent-deep),0_10px_16px_rgba(180,83,9,0.22)] active:shadow-[0_2px_0_var(--accent-deep)]",
  success:
    "bg-gradient-to-b from-emerald-500 to-[var(--success)] border-2 border-[var(--success-dark)] text-white shadow-[0_6px_0_var(--success-dark),0_10px_18px_rgba(6,95,70,0.26)] active:shadow-[0_2px_0_var(--success-dark)]",
  danger:
    "bg-gradient-to-b from-red-400 to-[var(--danger)] border-2 border-[var(--danger-dark)] text-white shadow-[0_6px_0_var(--danger-dark)] active:shadow-[0_2px_0_var(--danger-dark)]",
  surface:
    "bg-gradient-to-b from-white to-slate-100 border-2 border-slate-300 text-[var(--text)] shadow-[0_4px_0_#94A3B8] active:shadow-[0_1px_0_#94A3B8]",
};

const SIZE_CLASSES: Record<TactileButtonSize, string> = {
  sm: "px-3.5 py-2 text-xs rounded-2xl",
  md: "px-4 py-3 text-base rounded-[20px]",
  lg: "px-6 py-4 text-xl rounded-[22px]",
  tile: "min-w-[70px] h-[64px] px-3.5 text-2xl rounded-[20px]",
  icon: "h-11 w-11 rounded-full text-lg",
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
        "font-display inline-flex items-center justify-center gap-2 font-bold select-none transition-all duration-100",
        "cursor-pointer hover:-translate-y-0.5 active:translate-y-[4px]",
        "disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:translate-y-0",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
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
