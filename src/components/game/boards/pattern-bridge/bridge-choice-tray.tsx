"use client";

import { TactileButton } from "@/components/ui";
import type { PatternToken } from "@/lib/game-types";
import { PatternPiece, patternPieceLabel } from "./pattern-piece";

export interface BridgeChoiceTrayProps {
  choices: PatternToken[];
  placedValue: PatternToken | null;
  trayLabel?: string;
  isSolved: boolean;
  onPlaceChoice: (value: PatternToken) => void;
}

/**
 * Tactile choice tray holding candidate bridge pieces for "Jembatan Pola".
 */
export function BridgeChoiceTray({
  choices,
  placedValue,
  trayLabel = "Pilih kepingan",
  isSolved,
  onPlaceChoice,
}: BridgeChoiceTrayProps) {
  return (
    <div className="text-center">
      <p className="mb-3 text-sm font-extrabold">
        {trayLabel}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {choices.map((choice) => {
          const isSelected = placedValue === choice;
          return (
            <TactileButton
              key={String(choice)}
              data-kiko-target={`piece-${choice}`}
              variant="surface"
              size="tile"
              className="min-h-12 min-w-14! rounded-[18px]!"
              aria-label={patternPieceLabel(choice)}
              aria-disabled={isSolved || isSelected}
              aria-pressed={isSelected}
              onClick={() => {
                if (!isSolved && !isSelected) onPlaceChoice(choice);
              }}
            >
              <PatternPiece value={choice} />
            </TactileButton>
          );
        })}
      </div>
    </div>
  );
}
