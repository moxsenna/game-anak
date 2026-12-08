import type { ReactNode } from "react";
import { KikoMascot, type KikoPose } from "./kiko-mascot";

export interface GameStageCardProps {
  levelTag: string;
  title: string;
  headingAs?: "h1" | "h2";
  hint?: string;
  tagTone?: "indigo" | "amber" | "emerald";
  mascotPose?: KikoPose;
  children: ReactNode;
  tray?: ReactNode;
}

const STAGE_TONES = {
  indigo: "border-[#d9dbf2] bg-[#f8f8fd] text-indigo-900",
  amber: "border-[#e7d6b1] bg-[#fff9e9] text-[#704622]",
  emerald: "border-[#d0dec2] bg-[#fcfcf0] text-[#164e43]",
};

export function GameStageCard({
  levelTag,
  title,
  headingAs: Heading = "h1",
  hint,
  tagTone = "indigo",
  mascotPose,
  children,
  tray,
}: GameStageCardProps) {
  return (
    <section className={`rounded-3xl border px-3 py-3.5 sm:px-5 ${STAGE_TONES[tagTone]}`}>
      <header className="flex items-center gap-2.5 px-0.5">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-extrabold">{levelTag}</p>
          <Heading className="mt-0.5 text-[clamp(1.4rem,6vw,1.9rem)] leading-tight font-semibold text-balance">
            {title}
          </Heading>
          {hint ? <p className="mt-1 text-sm leading-snug font-bold text-[var(--text)]">{hint}</p> : null}
        </div>
        {mascotPose ? (
          <KikoMascot pose={mascotPose} size={60} className="size-12 shrink-0 object-contain sm:size-15" />
        ) : null}
      </header>

      <div className="mt-3">{children}</div>

      {tray ? <div className="mt-3 border-t border-current/20 pt-3 text-center">{tray}</div> : null}
    </section>
  );
}
