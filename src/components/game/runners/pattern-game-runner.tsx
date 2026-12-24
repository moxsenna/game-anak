"use client";

import { useState } from "react";
import {
  GameHud,
  GameStageCard,
  LevelStepper,
  WinModal,
  WinResultButton,
} from "@/components/game";
import { PatternBridgeBoard } from "@/components/game/boards";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import { useAgeGroup } from "@/hooks/use-age-group";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { patternHints } from "@/lib/coach-hints";
import { findNextLevelIndex } from "@/lib/age-group";
import { getPlayableLevelIndex, isFreeLevel } from "@/lib/level-access";
import type {
  LevelStepItem,
  PatternLevelConfig,
  PatternToken,
} from "@/lib/game-types";

export interface PatternGameRunnerProps {
  levels: PatternLevelConfig[];
  worldTitle: string;
}

export function PatternGameRunner({ levels, worldTitle }: PatternGameRunnerProps) {
  const audio = useGameAudio();
  const ageGroup = useAgeGroup();
  const { authenticated, isPaidUnlocked, isUnavailable, refresh } = useEntitlements();
  const [lockedLevelIndex, setLockedLevelIndex] = useState<number | null>(null);
  const { progress, totalStars, recordLevelComplete } = useLocalProgress();

  const [chosenLevel, setChosenLevel] = useState<number | null>(null);
  const [attemptNumber, setAttemptNumber] = useState(0);
  const [placedValues, setPlacedValues] = useState<(PatternToken | null)[]>([]);
  const [foundWrongTile, setFoundWrongTile] = useState(false);
  const [wrongTileMistake, setWrongTileMistake] = useState(false);
  const [selectedBranchIndex, setSelectedBranchIndex] = useState<number | null>(null);
  const attempt = useLevelAttempt({ moduleId: "pattern", progress, totalStars, recordLevelComplete });

  const nextUnfinished = findNextLevelIndex(levels.map(({ id }) => id), progress.completed.pattern, ageGroup, isPaidUnlocked);
  const currentIdx = getPlayableLevelIndex(levels, nextUnfinished, chosenLevel, isPaidUnlocked);
  const level = levels[currentIdx];
  const mode = level.mode ?? "fill";

  const selectedBranch =
    mode === "branch" && level.branches && selectedBranchIndex !== null
      ? (level.branches[selectedBranchIndex] ?? null)
      : null;
  const isBranchCorrect =
    selectedBranch !== null &&
    selectedBranch.answer === level.answer &&
    JSON.stringify(selectedBranch.sequence) === JSON.stringify(level.sequence);
  const isBranchWrong = selectedBranch !== null && !isBranchCorrect;

  const activeSequence =
    mode === "branch" && selectedBranch ? selectedBranch.sequence : level.sequence;

  const gapCount =
    mode === "fix-wrong"
      ? 1
      : Math.max(1, activeSequence.filter((token) => token === null).length);
  const isMultiGap = mode !== "fix-wrong" && gapCount > 1;
  const expectedAnswers: PatternToken[] =
    mode === "branch" && selectedBranch
      ? [selectedBranch.answer]
      : level.answers && level.answers.length === gapCount
        ? level.answers
        : [level.answer];

  const slotValues = Array.from({ length: gapCount }, (_, idx) => placedValues[idx] ?? null);
  const allFilled = slotValues.every((value) => value !== null);

  const isSolved =
    mode === "fix-wrong"
      ? foundWrongTile && slotValues[0] === level.answer
      : mode === "branch"
        ? isBranchCorrect && slotValues[0] === level.answer
        : allFilled && slotValues.every((value, idx) => value === expectedAnswers[idx]);

  const isWrong =
    mode === "fix-wrong"
      ? wrongTileMistake || (foundWrongTile && slotValues[0] !== null && !isSolved)
      : mode === "branch"
        ? isBranchWrong || (isBranchCorrect && slotValues[0] !== null && !isSolved)
        : allFilled && !isSolved;

  const isLastLevel = currentIdx === levels.length - 1 && nextUnfinished < 0;

  const steps: LevelStepItem[] = levels.map((lvl) => ({
    levelNumber: lvl.id,
    isFree: isFreeLevel(lvl),
    isCompleted: progress.completed.pattern.includes(lvl.id),
    stars: progress.starsByModule.pattern[lvl.id],
  }));

  const goToLevel = (idx: number) => {
    attempt.reset();
    setAttemptNumber((number) => number + 1);
    setChosenLevel(idx);
    setPlacedValues([]);
    setFoundWrongTile(false);
    setWrongTileMistake(false);
    setSelectedBranchIndex(null);
  };

  const handleSelectWrongTile = (idx: number) => {
    if (isSolved || foundWrongTile) return;
    setChosenLevel(currentIdx);
    if (idx === level.wrongIndex) {
      audio.playTap();
      setFoundWrongTile(true);
      setWrongTileMistake(false);
    } else {
      setWrongTileMistake(true);
      attempt.recordMistake();
    }
  };

  const handleSelectBranch = (bIdx: number) => {
    if (isSolved) return;
    setChosenLevel(currentIdx);
    setSelectedBranchIndex(bIdx);
    setPlacedValues([]);
    const picked = level.branches?.[bIdx];
    const ok =
      picked !== undefined &&
      picked.answer === level.answer &&
      JSON.stringify(picked.sequence) === JSON.stringify(level.sequence);
    if (ok) {
      audio.playTap();
    } else {
      attempt.recordMistake();
    }
  };

  const handlePlaceChoice = (value: PatternToken) => {
    if (isSolved) return;
    if (mode === "fix-wrong" && !foundWrongTile) return;
    if (mode === "branch" && !isBranchCorrect) return;
    setChosenLevel(currentIdx);

    if (!isMultiGap) {
      setPlacedValues([value]);
      if (value === expectedAnswers[0]) {
        attempt.finish(360, level.id);
      } else {
        attempt.recordMistake();
      }
      return;
    }

    const emptyIdx = slotValues.findIndex((item) => item === null);
    const targetIdx = emptyIdx >= 0 ? emptyIdx : gapCount - 1;
    const next = [...slotValues];
    next[targetIdx] = value;
    setPlacedValues(next);

    if (next.every((item) => item !== null)) {
      if (next.every((item, idx) => item === expectedAnswers[idx])) {
        attempt.finish(360, level.id);
      } else {
        attempt.recordMistake();
      }
    }
  };

  const handleRemovePlacedAt = (gapIdx: number) => {
    if (isSolved) return;
    audio.playRemove();
    const next = [...slotValues];
    next[gapIdx] = null;
    setPlacedValues(next);
  };

  return (
    <div className="flex flex-1 flex-col px-3.5 pt-3.5 pb-5">
      <main id="game-content" tabIndex={-1} className="flex w-full flex-col gap-2.5">
        <LevelStepper
          renderHud={(levelControl) => (
            <GameHud
              levelControl={levelControl}
              stars={totalStars}
              isMuted={audio.isMuted}
              onToggleMute={audio.toggleMute}
            />
          )}
          onOpenMap={audio.playTap}
          levels={steps}
          currentLevel={level.id}
          isPaidUnlocked={isPaidUnlocked}
          onSelectLevel={(levelNumber, isLocked) => {
            const index = levels.findIndex((item) => item.id === levelNumber);
            if (index < 0) return;
            if (isLocked) {
              audio.playTap();
              setLockedLevelIndex(index);
              return;
            }
            audio.playTap();
            goToLevel(index);
          }}
        />

        <GameStageCard
          levelTag={`Level ${level.id} • ${worldTitle}`}
          walkthrough={level.id === 1 ? { mode: "pattern", attempt: attemptNumber } : undefined}
          title={level.title ?? "Sambung Jembatan!"}
          hint={level.hint}
          world="pattern"
          levelId={level.id}
          help={{ hints: () => patternHints(level), mistakes: attempt.mistakes, attempt: attemptNumber }}
        >
          <PatternBridgeBoard
            mode={mode}
            sequence={level.sequence}
            placedValue={isMultiGap ? null : (slotValues[0] ?? null)}
            placedValues={isMultiGap ? slotValues : undefined}
            choices={level.choices}
            isSolved={isSolved}
            isWrong={isWrong}
            stepClue={level.stepClue}
            goalIcon={level.goalIcon}
            hasFoundWrongTile={foundWrongTile}
            selectedWrongIndex={foundWrongTile ? (level.wrongIndex ?? null) : null}
            onSelectWrongTile={handleSelectWrongTile}
            branchClue={level.branchClue}
            branches={level.branches}
            selectedBranchIndex={selectedBranchIndex}
            isBranchWrong={isBranchWrong}
            onSelectBranch={handleSelectBranch}
            onPlaceChoice={handlePlaceChoice}
            onRemovePlaced={() => handleRemovePlacedAt(0)}
            onRemovePlacedAt={isMultiGap ? handleRemovePlacedAt : undefined}
          />
          {attempt.canReopenWin ? <WinResultButton onClick={attempt.openWin} /> : null}
        </GameStageCard>
      </main>

      <WinModal
        open={attempt.showWin}
        onClose={attempt.closeWin}
        starsEarned={attempt.starsEarned}
        rewards={attempt.rewards}
        isLastLevel={isLastLevel}
        title={
          isLastLevel ? "Semua Level Selesai!" : "Hebat! Jembatan Tersambung!"
        }
        message={
          isLastLevel
            ? `Luar biasa! Kamu menamatkan semua ${levels.length} level Jembatan Pola!`
            : `Level ${level.id} selesai! Kamu meraih ${attempt.starsEarned} Bintang.`
        }
        onNextLevel={() => {
          audio.playTap();
          const nextIdx = currentIdx + 1 < levels.length ? currentIdx + 1 : Math.max(0, nextUnfinished);
          if (!isFreeLevel(levels[nextIdx]) && !isPaidUnlocked) {
            attempt.closeWin();
            setLockedLevelIndex(nextIdx);
            return;
          }
          goToLevel(nextIdx);
        }}
        onReplay={() => {
          audio.playTap();
          goToLevel(currentIdx);
        }}
      />
      <PaidUnlockFlow
        open={lockedLevelIndex !== null}
        authenticated={authenticated}
        accessUnavailable={isUnavailable}
        levelLabel={lockedLevelIndex === null ? undefined : `Level ${levels[lockedLevelIndex].id}`}
        onRefreshEntitlements={refresh}
        onUnlocked={() => {
          if (lockedLevelIndex !== null) goToLevel(lockedLevelIndex);
        }}
        onClose={() => setLockedLevelIndex(null)}
      />
    </div>
  );
}
