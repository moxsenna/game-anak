import { GameLink } from "./game-link";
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
  onPlay?: () => void;
}

const ART_BACKGROUND: Record<GameModuleId, string> = {
  target: "bg-[#dce9b7]",
  balance: "bg-[#f4e1c6]",
  pattern: "bg-[#cae9e5]",
  maze: "bg-[#d9e6b5]",
  sorting: "bg-[#f2dfb7]",
  story: "bg-[#e8e0f3]",
};

function WorldArt({ id }: { id: GameModuleId }) {
  switch (id) {
    case "target":
      return (
        <>
          <span className="absolute h-9 w-7 -translate-x-2 -rotate-18 rounded-md bg-[#619773]" />
          <span className="font-display relative grid h-9 w-8 translate-x-1 rotate-12 place-items-center rounded-md border border-[#bc7f32] bg-[#ffdd93] text-lg font-semibold text-[#663b17]">10</span>
        </>
      );
    case "balance":
      return (
        <>
          <span className="absolute bottom-3 h-7 w-1.5 rounded-full bg-[#a46743]" />
          <span className="absolute bottom-3 h-1.5 w-7 rounded-full bg-[#835835]" />
          <span className="relative flex w-12 -rotate-12 justify-between border-b-4 border-[#835835]">
            <span className="h-3 w-4 rounded-t-sm bg-[#69877f]" />
            <span className="h-3 w-4 rounded-t-sm bg-[#c98140]" />
          </span>
        </>
      );
    case "pattern":
      return (
        <>
          <span className="absolute inset-x-0 bottom-0 h-5 bg-[#69b8bc]" />
          <span className="absolute top-[45%] h-1 w-12 rounded-full bg-[#835835]" />
          <span className="relative mt-2 flex gap-0.5">
            <span className="size-3 rounded-sm bg-[#a96d42]" />
            <span className="size-3 rounded-sm border border-dashed border-[#835835] bg-[#f1f0ce]" />
            <span className="size-3 rounded-sm bg-[#a96d42]" />
          </span>
        </>
      );
    case "maze":
      return (
        <>
          <span className="absolute top-5 left-3 h-7 w-5 rounded-bl-sm border-b-4 border-l-4 border-[#f5edcf]" />
          <span className="absolute right-4 bottom-5 h-7 w-4 rounded-tr-sm border-t-4 border-r-4 border-[#f5edcf]" />
          <span className="absolute top-2 right-3 h-5 w-0.5 bg-[#594832] before:absolute before:left-full before:h-3 before:w-4 before:bg-[#ad4837] before:[clip-path:polygon(0_0,100%_46%,0_100%)]" />
        </>
      );
    case "sorting":
      return (
        <span className="relative mt-2 h-6 w-10 rounded-b-lg border-b-4 border-[#875633] bg-[#bb8a52]">
          <span className="absolute -top-2 left-1.5 size-3 rounded-full bg-[#2e5b9b]" />
          <span className="absolute -top-3 right-1.5 size-3 rotate-12 rounded-sm bg-[#b44738]" />
        </span>
      );
    case "story":
      return (
        <span className="relative flex h-8 items-center gap-0.5 rounded-md border-b-3 border-[#706096] bg-[#a494c8] p-1">
          <span className="h-full w-4 rounded-l-sm bg-[#fdf8df]" />
          <span className="h-full w-4 rounded-r-sm bg-[#f5eac9]" />
        </span>
      );
  }
}

export function ModuleCard({ module, totalLevels, completedLevels, onPlay }: ModuleCardProps) {
  return (
    <GameLink
      href={module.href}
      onNavigate={onPlay}
      className="group flex min-h-22 items-center gap-3 rounded-2xl border border-[#d0dec2] bg-[#fcfcf0] p-2.5 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164e43]"
    >
      <div aria-hidden="true" className={`relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl ${ART_BACKGROUND[module.id]}`}>
        <WorldArt id={module.id} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg leading-tight font-semibold text-[#164e43]">{module.title}</h3>
        <p className="text-xs leading-snug font-bold text-[#38594d]">{module.subtitle}</p>
        {completedLevels > 0 ? (
          <p className="mt-0.5 text-xs font-extrabold text-[#4c6141]">{completedLevels}/{totalLevels} level selesai</p>
        ) : null}
      </div>
      <span aria-hidden="true" className="pr-1 text-lg font-bold text-[#23634f] transition-transform group-hover:translate-x-0.5">→</span>
    </GameLink>
  );
}
