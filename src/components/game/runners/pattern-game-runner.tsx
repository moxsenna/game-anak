"use client";

import { useEffect, useRef, useState } from "react";
import {
  GameHud,
  GameStageCard,
  LevelStepper,
  WinModal,
  WinResultButton,
} from "@/components/game";
import { BRIDGE_STEP_MS, BridgeScene, type BridgePhase } from "@/components/game/boards/pattern-bridge";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import { useAgeGroup } from "@/hooks/use-age-group";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { patternHints } from "@/lib/coach-hints";
import { findNextLevelIndex } from "@/lib/age-group";
import { getPlayableLevelIndex, isFreeLevel } from "@/lib/level-access";
import type { LevelRewards } from "@/lib/progress-badges";
import type {
  LevelStepItem,
  PatternLevelConfig,
  PatternToken,
} from "@/lib/game-types";

/** A wrong piece needs this long to fall. Nothing can be placed meanwhile, so guessing is slower than thinking. */
const FALL_MS = 950;
/** Kiko celebrates at the goal, then the next level starts by itself. */
const CELEBRATE_MS = 1900;
const REWARD_DIALOG_MS = 900;
/** One note per plank, always going up. */
const STEP_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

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
  const [wrongTile, setWrongTile] = useState<number | null>(null);
  const [selectedBranchIndex, setSelectedBranchIndex] = useState<number | null>(null);
  const [phase, setPhase] = useState<BridgePhase>("playing");
  const [movesOn, setMovesOn] = useState(false);
  const sceneTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(sceneTimer.current), []);
  const attempt = useLevelAttempt({ moduleId: "pattern", progress, totalStars, recordLevelComplete });

  const nextUnfinished = findNextLevelIndex(levels.map(({ id }) => id), progress.completed.pattern, ageGroup, isPaidUnlocked);
  const currentIdx = getPlayableLevelIndex(levels, nextUnfinished, chosenLevel, isPaidUnlocked);
  const level = levels[currentIdx];
  const mode = level.mode ?? "fill";

  const selectedBranch = mode === "branch" && selectedBranchIndex !== null ? level.branches?.[selectedBranchIndex] : undefined;
  const sequence = selectedBranch?.sequence ?? level.sequence;
  const gapCount = mode === "fix-wrong" ? 1 : Math.max(1, sequence.filter((token) => token === null).length);
  const answers = level.answers?.length === gapCount ? level.answers : [level.answer];
  const placed = Array.from({ length: gapCount }, (_, gap) => placedValues[gap] ?? null);

  const isLastLevel = currentIdx === levels.length - 1 && nextUnfinished < 0;

  const steps: LevelStepItem[] = levels.map((lvl) => ({
    levelNumber: lvl.id,
    isFree: isFreeLevel(lvl),
    isCompleted: progress.completed.pattern.includes(lvl.id),
    stars: progress.starsByModule.pattern[lvl.id],
  }));

  const goToLevel = (idx: number) => {
    clearTimeout(sceneTimer.current);
    attempt.reset();
    setAttemptNumber((number) => number + 1);
    setChosenLevel(idx);
    setPlacedValues([]);
    setFoundWrongTile(false);
    setWrongTile(null);
    setSelectedBranchIndex(null);
    setPhase("playing");
    setMovesOn(false);
  };

  const goToNextLevel = () => {
    const nextIdx = currentIdx + 1 < levels.length ? currentIdx + 1 : Math.max(0, nextUnfinished);
    if (!isFreeLevel(levels[nextIdx]) && !isPaidUnlocked) {
      attempt.closeWin();
      setLockedLevelIndex(nextIdx);
      return;
    }
    goToLevel(nextIdx);
  };

  const failThen = (recover: () => void) => {
    attempt.recordMistake();
    setPhase("wrong");
    sceneTimer.current = setTimeout(() => {
      recover();
      setPhase("playing");
    }, FALL_MS);
  };

  const cross = () => {
    const arrive = (rewards?: LevelRewards) => {
      const next = levels[currentIdx + 1];
      const hasNews = Boolean(rewards && (rewards.stickers.length || rewards.presents.length || rewards.finishedChapter));
      const needsDialog = hasNews || !next || (!isFreeLevel(next) && !isPaidUnlocked);
      setPhase("arrived");
      setMovesOn(!needsDialog);
      sceneTimer.current = setTimeout(needsDialog ? attempt.openWin : goToNextLevel, needsDialog ? REWARD_DIALOG_MS : CELEBRATE_MS);
    };
    setPhase("crossing");
    sequence.forEach((_, index) => audio.playTone(STEP_NOTES[index % STEP_NOTES.length], 0.14, "triangle", (index * BRIDGE_STEP_MS) / 1000));
    attempt.finish(sequence.length * BRIDGE_STEP_MS, level.id, arrive);
  };

  const pickTile = (index: number) => {
    setChosenLevel(currentIdx);
    if (index === level.wrongIndex) {
      audio.playTap();
      setFoundWrongTile(true);
      return;
    }
    setWrongTile(index);
    failThen(() => setWrongTile(null));
  };

  const pickBranch = (index: number) => {
    const picked = level.branches?.[index];
    if (!picked || index === selectedBranchIndex) return;
    setChosenLevel(currentIdx);
    setSelectedBranchIndex(index);
    setPlacedValues([]);
    if (picked.answer === level.answer && JSON.stringify(picked.sequence) === JSON.stringify(level.sequence)) {
      audio.playTap();
    } else {
      failThen(() => setSelectedBranchIndex(null));
    }
  };

  const place = (value: PatternToken, gap = Math.max(0, placed.indexOf(null))) => {
    setChosenLevel(currentIdx);
    const next = placed.map((item, index) => index === gap ? value : item);
    setPlacedValues(next);
    if (next.includes(null)) {
      audio.playPlace();
    } else if (next.every((item, index) => item === answers[index])) {
      cross();
    } else {
      // Only the wrong pieces fall, so a correct one is never lost.
      failThen(() => setPlacedValues(next.map((item, index) => item === answers[index] ? item : null)));
    }
  };

  const remove = (gap: number) => {
    audio.playRemove();
    setPlacedValues(placed.map((item, index) => index === gap ? null : item));
  };

  return (
    <div className="flex flex-1 flex-col px-3.5 pt-3.5 pb-5">
      <main id="game-content" tabIndex={-1} className="flex w-full flex-1 flex-col gap-2.5 outline-none">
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
          scene
          levelId={level.id}
          help={{ hints: () => patternHints(level), mistakes: attempt.mistakes, attempt: attemptNumber }}
        >
          <BridgeScene
            key={`${level.id}-${attemptNumber}`}
            level={level}
            sequence={sequence}
            placed={placed}
            answers={answers}
            phase={phase}
            foundWrongTile={foundWrongTile}
            wrongTile={wrongTile}
            branch={selectedBranchIndex}
            starsEarned={attempt.starsEarned}
            onNext={movesOn ? () => {
              audio.playTap();
              goToNextLevel();
            } : undefined}
            onPlace={place}
            onRemove={remove}
            onPickTile={pickTile}
            onPickBranch={pickBranch}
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
          goToNextLevel();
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
