import type { CSSProperties } from "react";
import { WORLD_PRESENTATION } from "@/lib/world-presentation";
import { isChallengeWorld } from "@/data/challenge-worlds";
import { GameLink } from "./game-link";
import { GameAssetIcon } from "./assets";
import { WorldIcon } from "./world-icon";
import type { GameModuleId } from "@/lib/game-types";

export interface ModuleCardProps {
  module: {
    id: GameModuleId;
    href: string;
    title: string;
    subtitle: string;
  };
  totalLevels: number;
  completedLevels: number;
  remainingFreeLevels?: number;
  stars?: number;
  featured?: boolean;
  onPlay?: () => void;
}

export function ModuleCard({ module, totalLevels, completedLevels, remainingFreeLevels, stars = 0, featured = false, onPlay }: ModuleCardProps) {
  const progressLabel = remainingFreeLevels === undefined
    ? `${completedLevels}/${totalLevels} level selesai`
    : remainingFreeLevels > 0 ? `${remainingFreeLevels} level gratis tersisa` : "Ulangi level gratis";

  const canContinue = featured && completedLevels > 0 && completedLevels < totalLevels && remainingFreeLevels !== 0;
  const status = remainingFreeLevels === undefined ? "★ Penuh"
    : canContinue ? "Lanjut!"
      : remainingFreeLevels > 0 ? `${remainingFreeLevels} Gratis` : "Ulangi";
  const presentation = WORLD_PRESENTATION[module.id];
  const completion = totalLevels > 0 ? Math.min(100, completedLevels / totalLevels * 100) : 0;

  return (
    <GameLink
      href={module.href}
      onNavigate={onPlay}
      style={{ "--world-art": presentation.art, "--world-edge": presentation.border } as CSSProperties}
      className="flex min-w-0 flex-col overflow-hidden rounded-[22px] border-[2.5px] border-[var(--world-edge)] bg-cream shadow-[0_5px_0_var(--world-edge),0_8px_14px_rgba(43,31,22,0.12)] motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-[3px] active:shadow-[0_1px_0_var(--world-edge)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
    >
      <div aria-hidden="true" className="relative grid h-[82px] shrink-0 place-items-center border-b-2 border-ink/10 bg-[var(--world-art)]">
        {isChallengeWorld(module.id) ? (
          <GameAssetIcon token={presentation.icon} className="size-11 object-contain drop-shadow-[0_3px_0_rgba(0,0,0,0.16)]" />
        ) : (
          <WorldIcon world={module.id} className="size-16 object-contain drop-shadow-[0_4px_4px_rgba(0,0,0,0.15)]" />
        )}
        <span className={`absolute top-1.5 right-1.5 rounded-full border-[1.5px] px-[7px] py-0.5 font-sans text-[10px] leading-tight font-black ${canContinue ? "border-[var(--gold-outline)] bg-[var(--gold-top)] text-[var(--accent-ink)]" : "border-ink/20 bg-cream/95 text-forest"}`}>
          {status}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 px-3 pt-2.5 pb-3">
        <h3 className="text-sm leading-[1.15] font-bold text-ink">{module.title}</h3>
        <p className="text-xs leading-[1.35] font-bold text-muted">{module.subtitle}</p>
        <div aria-hidden="true" className="mt-auto flex items-center gap-1.5 pt-2">
          <div className="h-2 flex-1 overflow-hidden rounded-full border-[1.5px] border-[#C8B084] bg-[#EADCC2]">
            <div className="h-full rounded-full bg-linear-to-r from-[#34D399] to-[#10B981]" style={{ width: `${completion}%`, minWidth: completion > 0 ? "8%" : undefined }} />
          </div>
          <span className="font-display text-[11px] leading-[1.3] font-bold text-green-800"><GameAssetIcon token="⭐" className="inline-block size-3 align-middle" /> {stars}</span>
        </div>
        <span className="sr-only">{progressLabel} · {stars} bintang</span>
      </div>
    </GameLink>
  );
}
