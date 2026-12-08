"use client";

import type { ReactNode } from "react";
import { GameAssetIcon } from "../../assets";
import { KikoMascot } from "../../kiko-mascot";

export interface BridgeSceneryProps {
  isSolved: boolean;
  isWrong?: boolean;
  mascotIcon?: string;
  goalIcon?: string;
  children: ReactNode;
}

/**
 * Illustrated sky, grassy cliffs, flowing river, and wooden bridge stage for "Jembatan Pola".
 */
export function BridgeScenery({
  isSolved,
  isWrong = false,
  mascotIcon,
  goalIcon = "🏁",
  children,
}: BridgeSceneryProps) {
  const bridgeFrameTone = isSolved
    ? "border-emerald-600/70 bg-emerald-500/15 shadow-[0_6px_0_rgba(5,150,105,0.28)]"
    : isWrong
      ? "border-rose-500/75 bg-rose-500/10 shadow-[0_6px_0_rgba(225,29,72,0.2)]"
      : "border-amber-800/60 bg-amber-700/20 shadow-[0_6px_0_rgba(146,64,14,0.28)]";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#a9d8d5] bg-[#d8eeea] px-2 pt-2 pb-9 sm:px-3">
      {/* Decorative Sky Elements: Warm Sun & Drifting Clouds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-4 h-8 w-8 rounded-full bg-gradient-to-b from-amber-200 to-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.55)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-10 h-4 w-12 rounded-full bg-white/75 shadow-xs"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 right-16 h-3.5 w-10 rounded-full bg-white/65 shadow-xs"
      />

      {/* Top Characters: Mascot on Left Cliff, Goal Flag on Right Cliff */}
      <div className="relative z-10 mb-2 flex items-center justify-between px-2 text-2xl">
        <div
          aria-hidden="true"
          className={[
            "inline-flex items-center gap-1 motion-safe:transition-transform duration-700 ease-out",
            isSolved
              ? "motion-safe:translate-x-5 motion-safe:animate-bounce"
              : isWrong
                ? "-rotate-6"
                : "",
          ].join(" ")}
        >
          {mascotIcon ? (
            <GameAssetIcon token={mascotIcon} className="size-8" />
          ) : (
            <KikoMascot
              pose={isSolved ? "merayakan" : isWrong ? "kaget" : "berpikir"}
              size={58}
            />
          )}
          {isSolved ? (
            <span className="inline-flex motion-safe:animate-[sparklePulse_1.2s_ease-in-out_infinite]">
              <GameAssetIcon token="✨" className="size-5" />
            </span>
          ) : null}
        </div>

        <div
          aria-hidden="true"
          className={[
            "inline-flex items-center gap-1 transition-transform duration-500",
            isSolved ? "motion-safe:scale-110 motion-safe:animate-bounce" : "",
          ].join(" ")}
        >
          {isSolved ? (
            <span className="inline-flex motion-safe:animate-[sparklePulse_1.1s_ease-in-out_infinite]">
              <GameAssetIcon token="🎉" className="size-5" />
            </span>
          ) : null}
          <GameAssetIcon token={goalIcon} className="size-7" />
        </div>
      </div>

      {/* Wooden Bridge Rails & Deck Behind Plank Slots */}
      <div className="relative z-10">
        {/* Back Wooden Handrail & Rope Posts */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-3 flex items-end justify-between"
        >
          <span className="h-3 w-2.5 rounded-t-md border border-amber-950/40 bg-amber-800" />
          <span className="mb-1 h-1.5 flex-1 bg-gradient-to-b from-amber-600 to-amber-800 opacity-85" />
          <span className="h-3 w-2.5 rounded-t-md border border-amber-950/40 bg-amber-800" />
        </div>

        {/* Main Bridge Deck */}
        <div
          className={[
            "relative grid grid-flow-col auto-cols-fr items-center gap-1 rounded-xl border-2 px-1.5 pt-4 pb-3 transition-colors duration-200 sm:gap-2",
            bridgeFrameTone,
          ].join(" ")}
        >
          {/* Subtle Wooden Plank Striping */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1 top-1/2 h-2 rounded-full bg-[#8c5837]"
          />
          {children}
        </div>
      </div>

      {/* Left & Right Grassy Cliffs + Flowing River SVG */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 44"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 w-full"
      >
        {/* River Base */}
        <rect x="0" y="14" width="360" height="30" fill="#38BDF8" />
        {/* Deep River Wave */}
        <path
          d="M0 22 Q 45 12, 90 22 T 180 22 T 270 22 T 360 22 L 360 44 L 0 44 Z"
          fill="#0284C7"
          opacity="0.45"
        />
        {/* Light Foam Ripple */}
        <path
          d="M16 29 Q 44 25, 72 29 M130 33 Q 165 28, 200 33 M264 28 Q 294 24, 324 28"
          fill="none"
          stroke="#E0F2FE"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.75"
        />

        {/* Left Grassy Cliff */}
        <path d="M0 10 L 58 10 L 44 44 L 0 44 Z" fill="#15803D" />
        <path d="M0 6 L 60 6 L 54 15 L 0 15 Z" fill="#22C55E" />
        <path d="M0 6 L 58 6 L 55 9 L 0 9 Z" fill="#86EFAC" opacity="0.65" />

        {/* Right Grassy Cliff */}
        <path d="M302 10 L 360 10 L 360 44 L 316 44 Z" fill="#15803D" />
        <path d="M300 6 L 360 6 L 360 15 L 306 15 Z" fill="#22C55E" />
        <path
          d="M302 6 L 360 6 L 360 9 L 305 9 Z"
          fill="#86EFAC"
          opacity="0.65"
        />
      </svg>
    </div>
  );
}
