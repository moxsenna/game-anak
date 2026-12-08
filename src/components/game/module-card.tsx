import { GameLink } from "./game-link";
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
  onPlay?: () => void;
}

const ART_BACKGROUND: Record<GameModuleId, string> = {
  target: "bg-[#dce9b7]",
  balance: "bg-[#f4e1c6]",
  pattern: "bg-[#cae9e5]",
  maze: "bg-[#d9e6b5]",
  sorting: "bg-[#f2dfb7]",
  story: "bg-[#e8e0f3]",
  detective: "bg-[#e8e0f3]",
  shapes: "bg-[#cae9e5]",
  machine: "bg-[#f4e1c6]",
  trains: "bg-[#e8e0f3]",
  rainbow: "bg-[#d9e6b5]",
  stars: "bg-[#f2dfb7]",
};

export function ModuleCard({ module, totalLevels, completedLevels, remainingFreeLevels, onPlay }: ModuleCardProps) {
  const progressLabel = remainingFreeLevels === undefined
    ? completedLevels > 0 ? `${completedLevels}/${totalLevels} level selesai` : null
    : remainingFreeLevels > 0 ? `${remainingFreeLevels} level gratis tersisa` : "Ulangi level gratis";

  return (
    <GameLink
      href={module.href}
      onNavigate={onPlay}
      className="group flex min-h-22 items-center gap-3 rounded-2xl border border-[#d0dec2] bg-[#fcfcf0] p-2.5 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164e43]"
    >
      <div aria-hidden="true" className={`relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl ${ART_BACKGROUND[module.id]}`}>
        <WorldIcon world={module.id} className="size-14 object-contain" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg leading-tight font-semibold text-[#164e43]">{module.title}</h3>
        <p className="text-xs leading-snug font-bold text-[#38594d]">{module.subtitle}</p>
        {progressLabel ? (
          <p className="mt-0.5 text-xs font-extrabold text-[#4c6141]">{progressLabel}</p>
        ) : null}
      </div>
      <span aria-hidden="true" className="pr-1 text-lg font-bold text-[#23634f] transition-transform group-hover:translate-x-0.5">→</span>
    </GameLink>
  );
}
