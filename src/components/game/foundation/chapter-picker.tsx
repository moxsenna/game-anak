import { GameAssetIcon } from "@/components/game/assets";
import { LEVELS_PER_CHAPTER } from "@/lib/progress-badges";
import { PuzzleChoice } from "./puzzle-parts";

export { LEVELS_PER_CHAPTER };

export function ChapterPicker({ count, selected, onSelect }: { count: number; selected: number; onSelect: (index: number) => void }) {
  return (
    <div role="group" aria-label="Pilih bab" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {Array.from({ length: count }, (_, index) => {
        const first = index * LEVELS_PER_CHAPTER + 1;
        return (
          <PuzzleChoice
            key={index}
            className="flex-col leading-tight"
            state={index === selected ? "selected" : "default"}
            onPick={() => onSelect(index)}
          >
            <span>Bab {index + 1}</span>
            <span className="text-xs font-normal">Level {first}–{first + LEVELS_PER_CHAPTER - 1}</span>
          </PuzzleChoice>
        );
      })}
    </div>
  );
}

export function ChapterLevelGrid({
  chapter,
  selected,
  completed,
  onSelect,
}: {
  chapter: number;
  selected: number;
  completed: readonly number[];
  onSelect: (level: number) => void;
}) {
  return (
    <div role="group" aria-label={`Level Bab ${chapter + 1}`} className="grid grid-cols-5 gap-1.5">
      {Array.from({ length: LEVELS_PER_CHAPTER }, (_, index) => {
        const level = chapter * LEVELS_PER_CHAPTER + index + 1;
        const done = completed.includes(level);
        return (
          <PuzzleChoice
            key={level}
            className="min-w-0! px-1 py-1"
            label={`Level ${level}${done ? ", selesai" : ""}`}
            state={level === selected ? "selected" : done ? "correct" : "default"}
            onPick={() => onSelect(level)}
          >
            {level}{done ? <span aria-hidden="true" className="ml-0.5 inline-flex items-center"><GameAssetIcon token="✓" className="size-3" /></span> : null}
          </PuzzleChoice>
        );
      })}
    </div>
  );
}
