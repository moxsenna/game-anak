"use client";

import { TactileButton } from "@/components/ui/tactile-button";

export const DIRECTIONS = [
  { label: "Ke atas", symbol: "↑", key: "ArrowUp", dx: 0, dy: -1 },
  { label: "Ke kiri", symbol: "←", key: "ArrowLeft", dx: -1, dy: 0 },
  { label: "Ke bawah", symbol: "↓", key: "ArrowDown", dx: 0, dy: 1 },
  { label: "Ke kanan", symbol: "→", key: "ArrowRight", dx: 1, dy: 0 },
] as const;

export type Direction = (typeof DIRECTIONS)[number];

export function DirectionPad({ onMove, disabled = false }: { onMove: (direction: Direction) => void; disabled?: boolean }) {
  return (
    <div
      role="group"
      aria-label="Arah gerak Kiko"
      className="mx-auto grid w-full max-w-[156px] grid-cols-3 gap-1.5 pb-1"
      onKeyDown={(event) => {
        const direction = DIRECTIONS.find(({ key }) => event.key === key);
        if (direction) {
          event.preventDefault();
          if (!disabled) {
            event.currentTarget.querySelector<HTMLButtonElement>(`[data-kiko-target="${direction.key}"]`)?.click();
          }
        }
      }}
    >
      {DIRECTIONS.map((direction) => (
        <TactileButton
          key={direction.key}
          data-kiko-target={direction.key}
          variant="primary"
          size="md"
          className={`min-h-12 rounded-[15px]! px-1! py-1! text-2xl! aria-disabled:opacity-60 ${direction.key === "ArrowUp" ? "col-start-2 row-start-1" : "row-start-2"}`}
          aria-label={direction.label}
          aria-disabled={disabled}
          onClick={() => {
            if (!disabled) onMove(direction);
          }}
        >
          <span aria-hidden="true">{direction.symbol}</span>
        </TactileButton>
      ))}
    </div>
  );
}
