import type { ReactNode } from "react";

export type BadgeTone = "indigo" | "amber" | "emerald" | "slate" | "danger";

export interface BadgePillProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  indigo:
    "bg-[#CBEFE9] text-[var(--primary-dark)] border-[#7CB9A8] shadow-[0_2px_0_#A2CCBD]",
  amber:
    "bg-amber-100 text-[var(--accent-ink)] border-amber-300 shadow-[0_2px_0_#FDE68A]",
  emerald:
    "bg-emerald-100 text-[var(--success-dark)] border-emerald-300 shadow-[0_2px_0_#A7F3D0]",
  slate:
    "bg-cream-warm text-[var(--text)] border-sand shadow-[0_2px_0_#D9BE91]",
  danger:
    "bg-red-100 text-red-900 border-red-300 shadow-[0_2px_0_#FECACA]",
};

export function BadgePill({
  tone = "indigo",
  icon,
  children,
  className = "",
}: BadgePillProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-extrabold tracking-wide",
        TONE_CLASSES[tone],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
    </span>
  );
}
