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

export function BridgeScenery({
  isSolved,
  isWrong = false,
  mascotIcon,
  goalIcon = "🏁",
  children,
}: BridgeSceneryProps) {
  return (
    <div className="relative isolate min-h-[184px] overflow-hidden rounded-[20px] border-2 border-[#80B9BE] bg-[linear-gradient(180deg,#BEEBFF_0%,#DDF6FF_44%,#4EC2F5_44%,#2595D6_100%)]">
      <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 320 184" preserveAspectRatio="none">
        <path d="M25 142 Q55 135 85 142 T145 142 T205 142 T265 142" stroke="#9BE3FF" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
        <path d="M55 162 Q85 156 115 162 T175 162 T235 162 T295 162" stroke="#B7EEFF" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.6" />
        <path d="M0 90 Q34 86 42 184 L0 184 Z" fill="#57C466" stroke="#2D7A39" strokeWidth="2.5" />
        <path d="M320 90 Q286 86 278 184 L320 184 Z" fill="#57C466" stroke="#2D7A39" strokeWidth="2.5" />
        <rect x="34" y="102" width="14" height="82" rx="4" fill="#7C4312" stroke="#4E2707" strokeWidth="2.5" />
        <rect x="272" y="102" width="14" height="82" rx="4" fill="#7C4312" stroke="#4E2707" strokeWidth="2.5" />
        <rect x="14" y="24" width="14" height="82" rx="4" fill="#A46224" stroke="#4E2707" strokeWidth="2.5" />
        <rect x="292" y="24" width="14" height="82" rx="4" fill="#A46224" stroke="#4E2707" strokeWidth="2.5" />
        <path d="M21 36 Q160 66 299 36" stroke="#D9A05B" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <path d="M21 36 Q160 66 299 36" stroke="#6E3B0E" strokeWidth="1.5" fill="none" strokeDasharray="5 4" />
        <line x1="78" y1="47" x2="78" y2="70" stroke="#8C531E" strokeWidth="2.5" />
        <line x1="160" y1="52" x2="160" y2="70" stroke="#8C531E" strokeWidth="2.5" />
        <line x1="242" y1="47" x2="242" y2="70" stroke="#8C531E" strokeWidth="2.5" />
      </svg>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-[10%] top-0.5 flex items-center justify-between">
        <span className="grid size-9 place-items-center">
          {mascotIcon ? <GameAssetIcon token={mascotIcon} className="size-7" />
            : <KikoMascot pose={isSolved ? "merayakan" : isWrong ? "kaget" : "menyapa"} size={36} />}
        </span>
        <GameAssetIcon token={goalIcon} className="size-7" />
      </div>
      <div className="relative mx-2 mt-[66px] mb-10 grid grid-flow-col auto-cols-fr items-center gap-1 rounded-[14px] border-[2.5px] border-[#4E2707] bg-linear-to-b from-[#A46224] to-[#7C4312] px-1.5 py-2 shadow-[0_6px_0_#4E2707,0_10px_16px_rgba(15,65,105,0.35)] sm:mx-3 sm:gap-1.5">
        {children}
      </div>
    </div>
  );
}
