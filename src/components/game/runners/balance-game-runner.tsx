"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { GameHud, GameStageCard, LevelStepper, WinModal, WinResultButton } from "@/components/game";
import { BalanceScene } from "@/components/game/boards/balance-scene/balance-scene";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { BALANCE_BEGINNER_LEVELS, BALANCE_LEVELS } from "@/data/levels";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import { useAgeGroup } from "@/hooks/use-age-group";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { useScenePhase } from "@/hooks/use-scene-phase";
import { getSlotSides, NO_MOVE, weigh, type BalanceMove, type Side } from "@/lib/balance-rules";
import { balanceHints } from "@/lib/coach-hints";
import { findNextLevelIndex } from "@/lib/age-group";
import { getPlayableLevelIndex, isFreeLevel } from "@/lib/level-access";

/** Long enough to see which side went down before the block falls off. */
const TIP_MS = 1500;
/** The scale settles and Kiko jumps before the stars appear. */
const SETTLE_MS = 1200;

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
  const [move, setMove] = useState<BalanceMove>(NO_MOVE);
  const scene = useScenePhase(attempt);

  const completed = progress.completed.balance;
  const levels = ageGroup === "5-6" ? BALANCE_BEGINNER_LEVELS : BALANCE_LEVELS;
  const firstUnfinished = findNextLevelIndex(levels.map(({ id }) => id), completed, ageGroup, isPaidUnlocked);
  const currentIndex = getPlayableLevelIndex(levels, firstUnfinished, chosenLevel, isPaidUnlocked);
  const level = levels[currentIndex];
  const nextIndex = currentIndex + 1 < levels.length
    ? currentIndex + 1
    : levels.findIndex(({ id }, index) => index < currentIndex && !completed.includes(id));
  const nextLevel = levels[nextIndex];

  function changeLevel(index: number) {
    audio.playTap();
    attempt.reset();
    scene.reset();
    setAttemptNumber((number) => number + 1);
    setChosenLevel(index);
    setMove(NO_MOVE);
  }

  /** Puts the blocks on the scale and lets it judge once nothing is missing. */
  function tryMove(next: BalanceMove) {
    setChosenLevel(currentIndex);
    setMove(next);
    const { isComplete, isSolved } = weigh(level, next);
    if (!isComplete) {
      audio.playPlace();
    } else if (isSolved) {
      audio.playTone(659.25, 0.18, "triangle", 0.25);
      audio.playTone(987.77, 0.4, "triangle", 0.42);
      const canMoveOn = nextLevel && (isFreeLevel(nextLevel) || isPaidUnlocked);
      scene.win(SETTLE_MS, level.id, canMoveOn ? () => changeLevel(nextIndex) : undefined);
    } else {
      scene.fail(TIP_MS, () => setMove(NO_MOVE));
    }
  }

  function placeChoice(value: number, side?: Side) {
    const sides = getSlotSides(level);
    // Without a pan of its own, such as a guess about the mystery weight, the block always goes to the first place.
    const slots = Array.from({ length: Math.max(1, sides.length) }, (_, index) => move.slots[index] ?? null);
    const dropped = side ? slots.findIndex((item, index) => item === null && sides[index] === side) : -1;
    slots[dropped >= 0 ? dropped : slots.indexOf(null)] = value;
    tryMove({ ...NO_MOVE, slots });
  }

  return (
    <div className="flex flex-1 flex-col px-3.5 pt-3.5 pb-5">
      <main id="game-content" tabIndex={-1} className="flex w-full flex-1 flex-col gap-2.5 outline-none">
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
          scene
          levelId={level.id}
          help={{ hints: () => balanceHints(level), mistakes: attempt.mistakes, attempt: attemptNumber }}
          beginner={level.beginner}
        >
          <BalanceScene
            key={`${level.id}-${attemptNumber}`}
            level={level}
            move={move}
            phase={scene.phase}
            starsEarned={attempt.starsEarned}
            onNext={scene.movesOn ? () => changeLevel(nextIndex) : undefined}
            onTap={audio.playTap}
            onPlace={placeChoice}
            onRemove={(slot) => {
              audio.playRemove();
              setMove({ ...NO_MOVE, slots: move.slots.map((value, index) => index === slot ? null : value) });
            }}
            onMoveBlock={(moved) => tryMove({ ...NO_MOVE, moved })}
            onSwapBlock={(block, value) => tryMove({ ...NO_MOVE, swapped: { ...block, value } })}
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
