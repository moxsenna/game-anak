"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  GameHud,
  GameStageCard,
  LevelStepper,
  PaidUnlockFlow,
  WinModal,
  WinResultButton,
} from "@/components/game";
import { TargetNumberBoard } from "@/components/game/boards";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { useAgeGroup } from "@/hooks/use-age-group";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { targetHints } from "@/lib/coach-hints";
import { findNextLevelIndex } from "@/lib/age-group";
import { getPlayableLevelIndex, isFreeLevel } from "@/lib/level-access";
import type { LevelStepItem, TargetLevelConfig } from "@/lib/game-types";
import { comboSignature, evaluateTargetSelection } from "@/lib/target-selection";

export interface TargetGameRunnerProps {
  levels: TargetLevelConfig[];
  /** Replaces `levels` for ages 5–6. */
  beginnerLevels: TargetLevelConfig[];
  worldTitle: string;
}

export function TargetGameRunner({ levels: regularLevels, beginnerLevels, worldTitle }: TargetGameRunnerProps) {
  const ageGroup = useAgeGroup();
  const levels = ageGroup === "5-6" ? beginnerLevels : regularLevels;
  const router = useRouter();
  const audio = useGameAudio();
  const { progress, totalStars, recordLevelComplete } = useLocalProgress();
  const { authenticated, isPaidUnlocked, isUnavailable, refresh } = useEntitlements();

  const [chosenLevel, setChosenLevel] = useState<number | null>(null);
  const [attemptNumber, setAttemptNumber] = useState(0);
  const [lockedLevelIndex, setLockedLevelIndex] = useState<number | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [signs, setSigns] = useState<Record<number, 1 | -1>>({});
  const [blankValue, setBlankValue] = useState<number | null>(null);
  const [targetPhase, setTargetPhase] = useState<1 | 2>(1);
  const [consumedIndices, setConsumedIndices] = useState<number[]>([]);
  const [foundCombos, setFoundCombos] = useState<string[]>([]);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [bonusAchieved, setBonusAchieved] = useState(false);

  const attempt = useLevelAttempt({ moduleId: "target", progress, totalStars, recordLevelComplete });

  const nextUnfinished = findNextLevelIndex(levels.map(({ id }) => id), progress.completed.target, ageGroup, isPaidUnlocked);
  const currentIdx = getPlayableLevelIndex(levels, nextUnfinished, chosenLevel, isPaidUnlocked);
  const level = levels[currentIdx];

  const activeTarget =
    level.secondTarget !== undefined && targetPhase === 2 ? level.secondTarget : level.target;

  const evalResult = evaluateTargetSelection(level, selectedIndices, {
    signs,
    blankValue,
    activeTarget,
  });

  // Level is fully solved when:
  // - For Bab 6 (secondTarget): phase 2 is solved
  // - For Bab 7 (distinctCombos > 1): foundCombos.length >= distinctCombos
  // - Otherwise: evalResult.isSolved
  const isFullySolved =
    level.secondTarget !== undefined
      ? targetPhase === 2 && evalResult.isSolved
      : level.distinctCombos !== undefined && level.distinctCombos > 1
        ? foundCombos.length >= level.distinctCombos
        : evalResult.isSolved;

  const isLastLevel = currentIdx === levels.length - 1 && nextUnfinished < 0;

  const steps: LevelStepItem[] = levels.map((lvl) => ({
    levelNumber: lvl.id,
    isFree: isFreeLevel(lvl),
    isCompleted: progress.completed.target.includes(lvl.id),
    stars: progress.starsByModule.target[lvl.id],
  }));

  const resetBoardState = () => {
    setSelectedIndices([]);
    setSigns({});
    setBlankValue(null);
    setTargetPhase(1);
    setConsumedIndices([]);
    setFoundCombos([]);
    setStatusNote(null);
    setBonusAchieved(false);
  };

  const goToLevel = (idx: number) => {
    attempt.reset();
    setAttemptNumber((number) => number + 1);
    setChosenLevel(idx);
    resetBoardState();
  };

  const handleEvaluation = (
    nextIndices: number[],
    nextSigns: Record<number, 1 | -1>,
    nextBlank: number | null,
    isRemoving: boolean,
  ) => {
    const result = evaluateTargetSelection(level, nextIndices, {
      signs: nextSigns,
      blankValue: nextBlank,
      activeTarget,
    });

    if (result.isSolved) {
      // Bab 6: two targets from one pool
      if (level.secondTarget !== undefined && targetPhase === 1) {
        audio.playTap();
        setConsumedIndices((prev) => [...prev, ...nextIndices]);
        setSelectedIndices([]);
        setSigns({});
        setTargetPhase(2);
        setStatusNote(`Target 1 tercapai! Sekarang capai Target 2: ${level.secondTarget}.`);
        return;
      }

      // Bab 7: distinct combinations
      if (level.distinctCombos !== undefined && level.distinctCombos > 1) {
        const sig = comboSignature(level.pool, nextIndices, nextSigns);
        if (foundCombos.includes(sig)) {
          setSelectedIndices([]);
          setSigns({});
          setStatusNote("Kombinasi angka ini sudah ditemukan. Coba kombinasi lain!");
          audio.playTap();
          return;
        }
        const updatedCombos = [...foundCombos, sig];
        setFoundCombos(updatedCombos);
        if (updatedCombos.length < level.distinctCombos) {
          audio.playTap();
          setSelectedIndices([]);
          setSigns({});
          setStatusNote(
            `Bagus! Kombinasi ${updatedCombos.length} ditemukan. Cari ${level.distinctCombos - updatedCombos.length} lagi!`,
          );
          return;
        }
      }

      // Bab 8: bonus check
      if (level.bonusMinCards !== undefined && nextIndices.length <= level.bonusMinCards) {
        setBonusAchieved(true);
      }

      setStatusNote(null);
      attempt.finish(320, level.id);
    } else if (!isRemoving && result.isWrong) {
      attempt.recordMistake();
    } else {
      setStatusNote(null);
      audio.playTap();
    }
  };

  const handleToggleIndex = (idx: number) => {
    if (isFullySolved || consumedIndices.includes(idx)) return;

    setChosenLevel(currentIdx);
    const isRemoving = selectedIndices.includes(idx);
    const nextIndices = isRemoving
      ? selectedIndices.filter((item) => item !== idx)
      : [...selectedIndices, idx];

    const nextSigns = { ...signs };
    if (isRemoving) {
      delete nextSigns[idx];
    }

    setSelectedIndices(nextIndices);
    setSigns(nextSigns);
    handleEvaluation(nextIndices, nextSigns, blankValue, isRemoving);
  };

  const handleToggleSign = (idx: number) => {
    if (isFullySolved) return;
    const currentSign = signs[idx] ?? 1;
    const nextSigns: Record<number, 1 | -1> = { ...signs, [idx]: currentSign === 1 ? -1 : 1 };
    setSigns(nextSigns);
    handleEvaluation(selectedIndices, nextSigns, blankValue, false);
  };

  const handleSelectBlank = (val: number | null) => {
    if (isFullySolved) return;
    setBlankValue(val);
    handleEvaluation(selectedIndices, signs, val, val === null);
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
          walkthrough={level.id === 1 ? { mode: "target", attempt: attemptNumber } : undefined}
          title={level.title ?? `Capai Angka ${level.target}!`}
          hint={level.hint}
          world="target"
          levelId={level.id}
          help={{ hints: () => targetHints(level), mistakes: attempt.mistakes, attempt: attemptNumber }}
          beginner={level.beginner}
          mascotPose={isFullySolved ? "merayakan" : evalResult.isWrong ? "kaget" : "berpikir"}
        >
          {statusNote && (
            <div role="status" className="mb-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-center text-xs font-bold text-sky-800">
              {statusNote}
            </div>
          )}
          <TargetNumberBoard
            showDots={level.beginner}
            target={level.target}
            pool={level.pool}
            selectedIndices={selectedIndices}
            levelComplete={isFullySolved}
            requiredCount={level.requiredCount}
            fixedCards={level.fixedCards}
            allowSubtract={level.allowSubtract}
            signs={signs}
            onToggleSign={handleToggleSign}
            blankCard={level.blankCard}
            blankChoices={level.blankChoices}
            blankValue={blankValue}
            onSelectBlank={handleSelectBlank}
            secondTarget={level.secondTarget}
            targetPhase={targetPhase}
            consumedIndices={consumedIndices}
            distinctCombos={level.distinctCombos}
            foundCombos={foundCombos}
            bonusMinCards={level.bonusMinCards}
            onToggleIndex={handleToggleIndex}
            onReset={() => {
              if (isFullySolved) return;
              audio.playRemove();
              setSelectedIndices([]);
              setSigns({});
              setBlankValue(null);
              setTargetPhase(1);
              setConsumedIndices([]);
              setStatusNote(null);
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
        isLastLevel={isLastLevel}
        nextLevelLabel={isLastLevel ? "Pilih Dunia Lain" : undefined}
        title={isLastLevel ? "Semua Level Selesai!" : "Hebat! Tepat Sasaran!"}
        message={
          isLastLevel
            ? `Luar biasa! Kamu menamatkan semua ${levels.length} level Target Angka!`
            : `Level ${level.id} selesai! Kamu meraih ${attempt.starsEarned} Bintang.${
                bonusAchieved ? " Bonus Strategi Hemat tercapai!" : ""
              }`
        }
        onNextLevel={() => {
          audio.playTap();
          if (isLastLevel) {
            router.push("/play#worlds-heading");
            return;
          }
          const nextIdx = currentIdx + 1 < levels.length ? currentIdx + 1 : Math.max(0, nextUnfinished);
          const nextLvl = levels[nextIdx];
          if (nextLvl && !isFreeLevel(nextLvl) && !isPaidUnlocked) {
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
