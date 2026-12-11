"use client";

import type { PatternLevelConfig, PatternToken } from "@/lib/game-types";
import { GameAssetIcon } from "../assets";
import {
  BridgeChoiceTray,
  BridgePlankSlot,
  BridgeScenery,
} from "./pattern-bridge";

export interface PatternBridgeBoardProps {
  mode?: PatternLevelConfig["mode"];
  sequence: (PatternToken | null)[];
  placedValue: PatternToken | null;
  /** Ordered placed values for multi-gap sequences (one entry per `null` in `sequence`). */
  placedValues?: (PatternToken | null)[];
  choices: PatternToken[];
  isSolved: boolean;
  onPlaceChoice: (value: PatternToken) => void;
  onRemovePlaced: () => void;
  /** Called when removing a placed value at a specific gap index (0-based among `null` slots). */
  onRemovePlacedAt?: (gapIndex: number) => void;
  /** Bab 7 (`fix-wrong`): whether the player has tapped the wrong tile to replace. */
  hasFoundWrongTile?: boolean;
  /** Bab 7 (`fix-wrong`): index of the tile currently selected for replacement. */
  selectedWrongIndex?: number | null;
  /** Bab 7 (`fix-wrong`): callback when a bridge tile is tapped. */
  onSelectWrongTile?: (index: number) => void;
  /** Bab 8 (`branch`): clue text explaining which branch to pick. */
  branchClue?: string;
  /** Bab 8 (`branch`): candidate branches. */
  branches?: PatternLevelConfig["branches"];
  /** Bab 8 (`branch`): currently selected branch index. */
  selectedBranchIndex?: number | null;
  /** Bab 8 (`branch`): whether the selected branch is wrong. */
  isBranchWrong?: boolean;
  /** Bab 8 (`branch`): callback when a branch is selected. */
  onSelectBranch?: (index: number) => void;
  trayLabel?: string;
  isWrong?: boolean;
  stepClue?: string;
  mascotIcon?: string;
  goalIcon?: string;
}

/**
 * Illustrated river-crossing bridge stage for "Jembatan Pola".
 */
export function PatternBridgeBoard({
  mode = "fill",
  sequence,
  placedValue,
  placedValues,
  choices,
  isSolved,
  onPlaceChoice,
  onRemovePlaced,
  onRemovePlacedAt,
  hasFoundWrongTile = false,
  selectedWrongIndex = null,
  onSelectWrongTile,
  branchClue,
  branches,
  selectedBranchIndex = null,
  isBranchWrong = false,
  onSelectBranch,
  trayLabel,
  isWrong = false,
  stepClue,
  mascotIcon,
  goalIcon,
}: PatternBridgeBoardProps) {
  const showWrongFeedback = (isWrong || isBranchWrong) && !isSolved;

  const statusMessage = isSolved
    ? "Jembatan tersambung. Kiko bisa menyeberang!"
    : isBranchWrong
      ? "Cabang ini belum sesuai petunjuk. Coba pilih jalur lain!"
      : showWrongFeedback
        ? mode === "fix-wrong" && !hasFoundWrongTile
          ? "Keping ini sudah sesuai pola. Ketuk keping yang merusak pola!"
          : "Kepingnya belum pas. Lihat pola di jembatan, lalu coba lagi."
        : mode === "fix-wrong" && !hasFoundWrongTile
          ? "Langkah 1: Ketuk keping yang salah pada jembatan."
          : mode === "branch" && selectedBranchIndex === null
            ? "Langkah 1: Pilih cabang jalur yang sesuai petunjuk."
            : "";

  const effectiveTrayLabel =
    trayLabel ??
    (mode === "fix-wrong"
      ? hasFoundWrongTile
        ? "Pilih keping pengganti"
        : "Ketuk keping yang salah dulu"
      : mode === "branch" && selectedBranchIndex === null
        ? "Pilih cabang jalur dulu"
        : "Pilih kepingan");

  const activeSequence =
    mode === "branch" && branches && selectedBranchIndex !== null && branches[selectedBranchIndex]
      ? branches[selectedBranchIndex].sequence
      : sequence;

  const isChoiceDisabled =
    isSolved ||
    (mode === "fix-wrong" && !hasFoundWrongTile) ||
    (mode === "branch" && (selectedBranchIndex === null || isBranchWrong));

  let gapCounter = 0;

  return (
    <div className="flex flex-col gap-2.5">
      {mode === "mirror" ? (
        <p className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-center text-xs font-extrabold text-amber-900">
          <GameAssetIcon token="🪞" className="size-4" />
          <span>Pola Cermin: Sisi kanan mencerminkan sisi kiri</span>
        </p>
      ) : null}

      {mode === "dual-trait" ? (
        <p className="flex items-center justify-center gap-1.5 rounded-xl border border-[#A2CCBD] bg-[#E0F3EC] px-3 py-1.5 text-center text-xs font-extrabold text-forest">
          <GameAssetIcon token="🎨" className="size-4" />
          <span>Dua Ciri: Perhatikan perubahan warna dan bentuk</span>
        </p>
      ) : null}

      {mode === "branch" && branches ? (
        <div className="flex flex-col gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 p-2.5">
          {branchClue ? (
            <p className="flex items-center justify-center gap-1.5 text-center text-xs font-extrabold text-emerald-950">
              <GameAssetIcon token="🧭" className="size-4" />
              <span>{branchClue}</span>
            </p>
          ) : null}
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {branches.map((branch, bIdx) => {
              const isSelected = selectedBranchIndex === bIdx;
              return (
                <button
                  key={`branch-${bIdx}`}
                  type="button"
                  disabled={isSolved}
                  onClick={() => onSelectBranch?.(bIdx)}
                  className={[
                    "rounded-xl border-2 px-3 py-2 text-left text-xs font-extrabold transition",
                    isSelected
                      ? isBranchWrong
                        ? "border-red-500 bg-red-50 text-red-900"
                        : "border-emerald-600 bg-emerald-100 text-emerald-950"
                      : "border-amber-300 bg-white text-ink hover:border-amber-500",
                  ].join(" ")}
                >
                  {branch.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <BridgeScenery
        isSolved={isSolved}
        isWrong={showWrongFeedback}
        mascotIcon={mascotIcon}
        goalIcon={goalIcon}
      >
        {activeSequence.map((token, idx) => {
          if (mode === "fix-wrong") {
            const isTargetSelected = hasFoundWrongTile && selectedWrongIndex === idx;
            const displayValue = isTargetSelected ? null : token;
            const slotPlacedValue = isTargetSelected ? placedValue : undefined;

            return (
              <div
                key={`bridge-slot-${idx}`}
                onClick={() => {
                  if (!isSolved && !hasFoundWrongTile) {
                    onSelectWrongTile?.(idx);
                  }
                }}
                role={!isSolved && !hasFoundWrongTile ? "button" : undefined}
                tabIndex={!isSolved && !hasFoundWrongTile ? 0 : undefined}
                onKeyDown={(e) => {
                  if (!isSolved && !hasFoundWrongTile && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onSelectWrongTile?.(idx);
                  }
                }}
                className={!isSolved && !hasFoundWrongTile ? "cursor-pointer rounded-xl transition hover:scale-105" : ""}
              >
                <BridgePlankSlot
                  value={displayValue}
                  placedValue={slotPlacedValue}
                  isSolved={isSolved && isTargetSelected ? true : isSolved}
                  isWrong={isTargetSelected ? showWrongFeedback : false}
                  clueLabel={idx > 0 ? stepClue : undefined}
                  showConnector={idx > 0}
                  onRemovePlaced={isTargetSelected ? onRemovePlaced : undefined}
                />
              </div>
            );
          }

          const isMissingSlot = token === null;
          const currentGapIdx = isMissingSlot ? gapCounter++ : -1;
          const slotPlacedValue = isMissingSlot
            ? placedValues
              ? (placedValues[currentGapIdx] ?? null)
              : placedValue
            : undefined;
          const handleRemove = isMissingSlot
            ? onRemovePlacedAt
              ? () => onRemovePlacedAt(currentGapIdx)
              : onRemovePlaced
            : undefined;

          return (
            <BridgePlankSlot
              key={`bridge-slot-${idx}`}
              value={token}
              tutorialClue={isMissingSlot ? "pattern-gap" : idx < 3 ? "pattern-repeat" : undefined}
              placedValue={slotPlacedValue}
              isSolved={isSolved}
              isWrong={isMissingSlot ? showWrongFeedback : false}
              clueLabel={idx > 0 ? stepClue : undefined}
              showConnector={idx > 0}
              onRemovePlaced={handleRemove}
            />
          );
        })}
      </BridgeScenery>

      <BridgeChoiceTray
        choices={choices}
        placedValue={placedValues ? null : placedValue}
        trayLabel={effectiveTrayLabel}
        isSolved={isChoiceDisabled}
        onPlaceChoice={onPlaceChoice}
      />
      <p
        role="status"
        aria-atomic="true"
        className={`min-h-5 text-center text-sm font-extrabold ${showWrongFeedback ? "text-red-800" : "text-emerald-900"}`}
      >
        {statusMessage}
      </p>
    </div>
  );
}
