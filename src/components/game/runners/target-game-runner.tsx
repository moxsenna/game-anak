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
import { TargetScene } from "@/components/game/boards/target-scene/target-scene";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { useAgeGroup } from "@/hooks/use-age-group";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { useScenePhase } from "@/hooks/use-scene-phase";
import { solveTarget, targetHints } from "@/lib/coach-hints";
import { findNextLevelIndex } from "@/lib/age-group";
import { getPlayableLevelIndex, isFreeLevel } from "@/lib/level-access";
import type { TargetLevelConfig } from "@/lib/game-types";
import { comboSignature, evaluateTargetSelection } from "@/lib/target-selection";
import { addCard, EMPTY_TOWER, removeCard, type TowerSelection } from "@/lib/target-tower";

/** Long enough to read by how much the tower is off before the card falls. */
const FALL_MS = 1600;
/** Kiko walks to the chest and jumps before the stars appear. */
const OPEN_MS = 1700;
/** One of two combinations, or the first of two chests. */
const HALFWAY_MS = 2000;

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
  const [selection, setSelection] = useState<TowerSelection>(EMPTY_TOWER);
  /** Cards spent on the first of two chests. */
  const [usedCards, setUsedCards] = useState<number[]>([]);
  const [chest, setChest] = useState<1 | 2>(1);
  const [foundCombos, setFoundCombos] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);

  const attempt = useLevelAttempt({ moduleId: "target", progress, totalStars, recordLevelComplete });
  const scene = useScenePhase(attempt);

  const completed = progress.completed.target;
  const firstUnfinished = findNextLevelIndex(levels.map(({ id }) => id), completed, ageGroup, isPaidUnlocked);
  const currentIndex = getPlayableLevelIndex(levels, firstUnfinished, chosenLevel, isPaidUnlocked);
  const level = levels[currentIndex];
  const nextIndex = currentIndex + 1 < levels.length
    ? currentIndex + 1
    : levels.findIndex(({ id }, index) => index < currentIndex && !completed.includes(id));
  const nextLevel = levels[nextIndex];
  const wantedCombos = level.distinctCombos ?? 1;

  function clearBoard() {
    setSelection(EMPTY_TOWER);
    setUsedCards([]);
    setChest(1);
    setNote(null);
  }

  function changeLevel(index: number) {
    audio.playTap();
    attempt.reset();
    scene.reset();
    setAttemptNumber((number) => number + 1);
    setChosenLevel(index);
    clearBoard();
    setFoundCombos([]);
  }

  function celebrate() {
    audio.playTone(659.25, 0.18, "triangle", 0.25);
    audio.playTone(987.77, 0.4, "triangle", 0.42);
  }

  /** Shows the new tower and judges it. A mistake puts the tower back as it was. */
  function tryTower(next: TowerSelection, isRemoving = false) {
    const previous = selection;
    const { isSolved, isWrong } = evaluateTargetSelection(level, next.indices, {
      ...next,
      activeTarget: chest === 2 ? level.secondTarget : level.target,
    });
    setChosenLevel(currentIndex);
    setSelection(next);
    setNote(null);

    if (!isSolved) {
      // With minus cards the tower may pass the right height on its way to the right number of cards.
      const canStillChange = level.allowSubtract && next.indices.length < (level.requiredCount ?? 0);
      if (isWrong && !isRemoving && !canStillChange) scene.fail(FALL_MS, () => setSelection(previous));
      else if (isRemoving) audio.playRemove();
      else audio.playPlace();
      return;
    }

    if (level.secondTarget !== undefined && chest === 1) {
      celebrate();
      const { secondTarget } = level;
      scene.show("solved", HALFWAY_MS, () => {
        setSelection(EMPTY_TOWER);
        setUsedCards(next.indices);
        setChest(2);
        setNote(solveTarget(level, secondTarget, next.indices).length
          ? `Sekarang susun menara setinggi ${secondTarget}!`
          : `Sisanya tidak bisa jadi ${secondTarget}. Ulangi, ya!`);
      });
      return;
    }

    if (wantedCombos > 1) {
      const combo = comboSignature(level.pool, next.indices, next.signs);
      const clear = () => {
        setSelection(EMPTY_TOWER);
        setNote(null);
      };
      if (foundCombos.includes(combo)) {
        audio.playRemove();
        setNote("Kombinasi angka ini sudah ditemukan. Coba kombinasi lain!");
        scene.show("wrong", HALFWAY_MS, clear);
        return;
      }
      const found = [...foundCombos, combo];
      setFoundCombos(found);
      if (found.length < wantedCombos) {
        celebrate();
        setNote(`Bagus! Kombinasi ${found.length} ditemukan. Cari ${wantedCombos - found.length} lagi!`);
        scene.show("solved", HALFWAY_MS, clear);
        return;
      }
    }

    celebrate();
    const canMoveOn = nextLevel && (isFreeLevel(nextLevel) || isPaidUnlocked);
    scene.win(OPEN_MS, level.id, canMoveOn ? () => changeLevel(nextIndex) : undefined);
  }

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
          levels={levels.map((item) => ({
            levelNumber: item.id,
            isFree: isFreeLevel(item),
            isCompleted: completed.includes(item.id),
            stars: progress.starsByModule.target[item.id],
          }))}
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
            changeLevel(index);
          }}
        />

        <GameStageCard
          levelTag={`Level ${level.id} • ${worldTitle}`}
          walkthrough={level.id === 1 ? { mode: "target", attempt: attemptNumber } : undefined}
          title={level.title ?? `Capai Angka ${level.target}!`}
          hint={level.hint}
          world="target"
          scene
          levelId={level.id}
          help={{ hints: () => targetHints(level), mistakes: attempt.mistakes, attempt: attemptNumber }}
          beginner={level.beginner}
        >
          <TargetScene
            key={`${level.id}-${attemptNumber}`}
            level={level}
            selection={selection}
            phase={scene.phase}
            starsEarned={attempt.starsEarned}
            chest={chest}
            usedCards={usedCards}
            foundCombos={foundCombos}
            chestOpens={foundCombos.length === 0 || foundCombos.length >= wantedCombos}
            note={note}
            onNext={scene.movesOn ? () => changeLevel(nextIndex) : undefined}
            onTap={audio.playTap}
            onAdd={(index, sign) => tryTower(addCard(selection, index, sign))}
            onRemove={(index) => tryTower(removeCard(selection, index), true)}
            onFillBlank={(blankValue) => tryTower({ ...selection, blankValue, last: blankValue === null ? null : "blank" }, blankValue === null)}
            onRestart={() => {
              audio.playRemove();
              clearBoard();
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
        isLastLevel={!nextLevel}
        nextLevelLabel={nextLevel ? undefined : "Pilih Dunia Lain"}
        title={nextLevel ? "Hebat! Tepat Sasaran!" : "Semua Level Selesai!"}
        message={nextLevel
          ? `Level ${level.id} selesai! Kamu meraih ${attempt.starsEarned} Bintang.`
          : `Luar biasa! Kamu menamatkan semua ${levels.length} level Target Angka!`}
        onNextLevel={() => {
          if (nextLevel && !isFreeLevel(nextLevel) && !isPaidUnlocked) {
            audio.playTap();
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
