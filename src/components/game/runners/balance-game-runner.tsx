"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { GameHud, GameStageCard, LevelStepper, WinModal, WinResultButton } from "@/components/game";
import { BalanceScaleBoard } from "@/components/game/boards";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { BALANCE_BEGINNER_LEVELS, BALANCE_LEVELS } from "@/data/levels";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import { useAgeGroup } from "@/hooks/use-age-group";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { balanceHints } from "@/lib/coach-hints";
import { findNextLevelIndex } from "@/lib/age-group";
import { getPlayableLevelIndex, isFreeLevel } from "@/lib/level-access";

export function BalanceGameRunner({ worldTitle }: { worldTitle: string }) {
  const router = useRouter();
  const audio = useGameAudio();
  const ageGroup = useAgeGroup();
  const { authenticated, isPaidUnlocked, isUnavailable, refresh } = useEntitlements();
  const [lockedLevelIndex, setLockedLevelIndex] = useState<number | null>(null);
  const { progress, totalStars, recordLevelComplete } = useLocalProgress();
  const attempt = useLevelAttempt({ moduleId: "balance", progress, totalStars, recordLevelComplete });
  const [chosenLevel, setChosenLevel] = useState<number | null>(null);
  const [attemptNumber, setAttemptNumber] = useState(0);
  const [placedValue, setPlacedValue] = useState<number | null>(null);
  const [placedValues, setPlacedValues] = useState<(number | null)[]>([null, null]);
  const [movedBlock, setMovedBlock] = useState<{ from: "left" | "right"; index: number } | null>(null);
  const [removedBlock, setRemovedBlock] = useState<{ side: "left" | "right"; index: number } | null>(null);
  const [eitherAction, setEitherAction] = useState<"move" | "replace">("move");

  const completed = progress.completed.balance;
  const levels = ageGroup === "5-6" ? BALANCE_BEGINNER_LEVELS : BALANCE_LEVELS;
  const firstUnfinished = findNextLevelIndex(levels.map(({ id }) => id), completed, ageGroup, isPaidUnlocked);
  const currentIndex = getPlayableLevelIndex(levels, firstUnfinished, chosenLevel, isPaidUnlocked);
  const level = levels[currentIndex];
  const mode = level.mode ?? "fill";
  const slotCount = level.slotCount ?? 1;
  const slotSide = level.slotSide ?? "right";

  const leftSum = level.left.reduce((sum, value) => sum + value, 0);
  const rightSum = level.rightFixed.reduce((sum, value) => sum + value, 0);

  // Determine whether the current state solves the level
  const isSolved = (() => {
    if (mode === "mystery") {
      return placedValue !== null && placedValue === level.mysteryValue;
    }
    if (mode === "two-scales") {
      const mystery = level.mysteryValue ?? 0;
      const target =
        slotSide === "left"
          ? rightSum - (leftSum + mystery)
          : leftSum + mystery - rightSum;
      return placedValue !== null && placedValue === target;
    }
    if (mode === "move" || (mode === "either" && eitherAction === "move" && movedBlock !== null)) {
      if (!movedBlock) return false;
      const val =
        movedBlock.from === "left"
          ? level.left[movedBlock.index]
          : level.rightFixed[movedBlock.index];
      const newLeft = movedBlock.from === "left" ? leftSum - val : leftSum + val;
      const newRight = movedBlock.from === "right" ? rightSum - val : rightSum + val;
      return newLeft === newRight;
    }
    if (mode === "replace" || (mode === "either" && eitherAction === "replace" && removedBlock !== null)) {
      if (!removedBlock || placedValue === null) return false;
      const oldVal =
        removedBlock.side === "left"
          ? level.left[removedBlock.index]
          : level.rightFixed[removedBlock.index];
      const newLeft = removedBlock.side === "left" ? leftSum - oldVal + placedValue : leftSum;
      const newRight = removedBlock.side === "right" ? rightSum - oldVal + placedValue : rightSum;
      return newLeft === newRight;
    }
    if (slotCount === 2) {
      if (placedValues[0] === null || placedValues[1] === null) return false;
      const newLeft =
        leftSum +
        (slotSide === "left"
          ? placedValues[0] + placedValues[1]
          : slotSide === "both"
            ? placedValues[0]
            : 0);
      const newRight =
        rightSum +
        (slotSide === "right"
          ? placedValues[0] + placedValues[1]
          : slotSide === "both"
            ? placedValues[1]
            : 0);
      return newLeft === newRight;
    }
    const answer = slotSide === "left" ? rightSum - leftSum : leftSum - rightSum;
    return placedValue === answer;
  })();

  const hasWrongAttempt =
    !isSolved &&
    (placedValue !== null ||
      movedBlock !== null ||
      (slotCount === 2 && placedValues[0] !== null && placedValues[1] !== null));

  const nextIndex = currentIndex + 1 < levels.length
    ? currentIndex + 1
    : levels.findIndex(({ id }, index) => index < currentIndex && !completed.includes(id));
  const nextLevel = levels[nextIndex];

  function resetBoardState() {
    setPlacedValue(null);
    setPlacedValues([null, null]);
    setMovedBlock(null);
    setRemovedBlock(null);
    setEitherAction("move");
  }

  function changeLevel(index: number) {
    audio.playTap();
    attempt.reset();
    setAttemptNumber((number) => number + 1);
    setChosenLevel(index);
    resetBoardState();
  }

  function completeCurrentLevel() {
    attempt.finish(420, level.id);
  }

  function placeChoice(value: number) {
    if (isSolved) return;
    setChosenLevel(currentIndex);

    if (mode === "fill" && slotCount === 2) {
      const emptyIdx = placedValues[0] === null ? 0 : placedValues[1] === null ? 1 : -1;
      if (emptyIdx === -1) return;
      const nextSlots = [...placedValues];
      nextSlots[emptyIdx] = value;
      setPlacedValues(nextSlots);

      if (nextSlots[0] !== null && nextSlots[1] !== null) {
        const newLeft =
          leftSum +
          (slotSide === "left"
            ? nextSlots[0] + nextSlots[1]
            : slotSide === "both"
              ? nextSlots[0]
              : 0);
        const newRight =
          rightSum +
          (slotSide === "right"
            ? nextSlots[0] + nextSlots[1]
            : slotSide === "both"
              ? nextSlots[1]
              : 0);
        if (newLeft === newRight) {
          completeCurrentLevel();
        } else {
          attempt.recordMistake();
        }
      }
      return;
    }

    setPlacedValue(value);

    if (mode === "mystery") {
      if (value === level.mysteryValue) {
        completeCurrentLevel();
      } else {
        attempt.recordMistake();
      }
      return;
    }

    if (mode === "two-scales") {
      const mystery = level.mysteryValue ?? 0;
      const target =
        slotSide === "left"
          ? rightSum - (leftSum + mystery)
          : leftSum + mystery - rightSum;
      if (value === target) {
        completeCurrentLevel();
      } else {
        attempt.recordMistake();
      }
      return;
    }

    if (mode === "replace" || (mode === "either" && eitherAction === "replace")) {
      if (!removedBlock) return;
      const oldVal =
        removedBlock.side === "left"
          ? level.left[removedBlock.index]
          : level.rightFixed[removedBlock.index];
      const newLeft = removedBlock.side === "left" ? leftSum - oldVal + value : leftSum;
      const newRight = removedBlock.side === "right" ? rightSum - oldVal + value : rightSum;
      if (newLeft === newRight) {
        completeCurrentLevel();
      } else {
        attempt.recordMistake();
      }
      return;
    }

    const answer = slotSide === "left" ? rightSum - leftSum : leftSum - rightSum;
    if (value === answer) {
      completeCurrentLevel();
    } else {
      attempt.recordMistake();
    }
  }

  function handleMoveBlock(from: "left" | "right", index: number) {
    if (isSolved || movedBlock !== null) return;
    setChosenLevel(currentIndex);
    setMovedBlock({ from, index });
    const val = from === "left" ? level.left[index] : level.rightFixed[index];
    const newLeft = from === "left" ? leftSum - val : leftSum + val;
    const newRight = from === "right" ? rightSum - val : rightSum + val;
    if (newLeft === newRight) {
      completeCurrentLevel();
    } else {
      attempt.recordMistake();
    }
  }

  function handleSelectReplaceable(side: "left" | "right", index: number) {
    if (isSolved) return;
    audio.playTap();
    setChosenLevel(currentIndex);
    setRemovedBlock({ side, index });
    setPlacedValue(null);
  }

  const effectiveBoardMode =
    mode === "either" ? eitherAction : mode;

  return (
    <div className="flex flex-1 flex-col px-3.5 pt-3.5 pb-5">
      <main id="game-content" tabIndex={-1} className="flex w-full flex-col gap-2.5">
        <LevelStepper
          renderHud={(levelControl) => (
            <GameHud levelControl={levelControl} stars={totalStars} isMuted={audio.isMuted} onToggleMute={audio.toggleMute} />
          )}
          onOpenMap={audio.playTap}
          levels={levels.map(({ id, free }) => ({
            levelNumber: id,
            isFree: free,
            isCompleted: completed.includes(id),
            stars: progress.starsByModule.balance[id],
          }))}
          currentLevel={level.id}
          isPaidUnlocked={isPaidUnlocked}
          onSelectLevel={(id, isLocked) => {
            const index = levels.findIndex((item) => item.id === id);
            if (index < 0) return;
            if (isLocked) {
              audio.playTap();
              setLockedLevelIndex(index);
              return;
            }
            changeLevel(index);
          }}
        />
        <GameStageCard
          levelTag={`Level ${level.id} • ${worldTitle}`}
          walkthrough={level.id === 1 ? { mode: "balance", attempt: attemptNumber } : undefined}
          title={level.title ?? "Seimbangkan Timbangan!"}
          hint={level.hint}
          world="balance"
          levelId={level.id}
          help={{ hints: () => balanceHints(level), mistakes: attempt.mistakes, attempt: attemptNumber }}
          beginner={level.beginner}
          mascotPose={isSolved ? "merayakan" : hasWrongAttempt ? "kaget" : "berpikir"}
        >
          {mode === "either" ? (
            <div className="mb-2.5 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (isSolved) return;
                  audio.playTap();
                  setEitherAction("move");
                  setRemovedBlock(null);
                  setPlacedValue(null);
                }}
                className={[
                  "rounded-full border-2 px-3 py-1 text-xs font-extrabold transition",
                  eitherAction === "move"
                    ? "border-forest bg-[#1E6B56] text-white"
                    : "border-sand bg-white text-ink hover:border-[#7CB9A8]",
                ].join(" ")}
              >
                Pindah Balok
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isSolved) return;
                  audio.playTap();
                  setEitherAction("replace");
                  setMovedBlock(null);
                }}
                className={[
                  "rounded-full border-2 px-3 py-1 text-xs font-extrabold transition",
                  eitherAction === "replace"
                    ? "border-forest bg-[#1E6B56] text-white"
                    : "border-sand bg-white text-ink hover:border-[#7CB9A8]",
                ].join(" ")}
              >
                Ganti Balok
              </button>
            </div>
          ) : null}

          <BalanceScaleBoard
            showDots={level.beginner}
            leftBlocks={level.left}
            rightFixedBlocks={level.rightFixed}
            placedValue={placedValue}
            placedValues={placedValues}
            choices={effectiveBoardMode === "move" ? [] : level.choices}
            showSums={level.showSums}
            slotSide={slotSide}
            slotCount={slotCount}
            mode={effectiveBoardMode}
            movedBlock={movedBlock}
            onMoveBlock={handleMoveBlock}
            onResetMove={() => {
              if (isSolved) return;
              audio.playRemove();
              setMovedBlock(null);
            }}
            replaceableSide={level.replaceableSide}
            removedBlock={removedBlock}
            onSelectReplaceable={handleSelectReplaceable}
            mysteryValue={level.mysteryValue}
            mysteryLabel={level.mysteryLabel}
            clueScale={level.clueScale}
            isSolvedOverride={isSolved}
            onPlaceChoice={placeChoice}
            onRemovePlaced={() => {
              if (isSolved) return;
              audio.playRemove();
              setPlacedValue(null);
            }}
            onRemovePlacedAt={(idx) => {
              if (isSolved) return;
              audio.playRemove();
              setPlacedValues((prev) => {
                const next = [...prev];
                next[idx] = null;
                return next;
              });
            }}
          />
          {attempt.canReopenWin ? <WinResultButton onClick={attempt.openWin} /> : null}
        </GameStageCard>
      </main>

      <WinModal
        open={attempt.showWin}
        onClose={attempt.closeWin}
        starsEarned={attempt.starsEarned}
        rewards={attempt.rewards}
        title={nextLevel ? "Hebat! Timbangan Seimbang!" : "Semua Level Selesai!"}
        message={`Level ${level.id} selesai. Kamu meraih ${attempt.starsEarned} bintang.`}
        nextLevelLabel={nextLevel ? `Lanjut ke Level ${nextLevel.id}` : "Pilih Dunia Lain"}
        onNextLevel={() => {
          if (nextLevel && !isFreeLevel(nextLevel) && !isPaidUnlocked) {
            attempt.closeWin();
            setLockedLevelIndex(nextIndex);
            return;
          }
          if (nextLevel) {
            changeLevel(nextIndex);
          } else {
            audio.playTap();
            router.push("/play#worlds-heading");
          }
        }}
        onReplay={() => changeLevel(currentIndex)}
      />
      <PaidUnlockFlow
        open={lockedLevelIndex !== null}
        authenticated={authenticated}
        accessUnavailable={isUnavailable}
        levelLabel={lockedLevelIndex === null ? undefined : `Level ${levels[lockedLevelIndex].id}`}
        onRefreshEntitlements={refresh}
        onUnlocked={() => {
          if (lockedLevelIndex !== null) changeLevel(lockedLevelIndex);
        }}
        onClose={() => setLockedLevelIndex(null)}
      />
    </div>
  );
}
