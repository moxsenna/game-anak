"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { GameHud, GameStageCard, LevelStepper, WinModal, WinResultButton } from "@/components/game";
import { BalanceScene } from "@/components/game/boards/balance-scene/balance-scene";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { BALANCE_LEVELS } from "@/data/levels/balance";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import { usePlayingAge } from "@/hooks/use-age-group";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useScenePhase } from "@/hooks/use-scene-phase";
import { useWorldLevels } from "@/hooks/use-world-levels";
import type { AgeGroup } from "@/lib/age-group";
import { getSlotSides, NO_MOVE, weigh, type BalanceMove, type Side } from "@/lib/balance-rules";
import { balanceHints } from "@/lib/coach-hints";
import { tuning } from "@/lib/tuning/balance";

/** Long enough to see which side went down before the block falls off. */
const TIP_MS = 1500;
/** The scale settles and Kiko jumps before the stars appear. */
const SETTLE_MS = 1200;

export function BalanceGameRunner({ worldTitle }: { worldTitle: string }) {
  const age = usePlayingAge();
  // Another age is another puzzle, so the board starts over.
  return <BalanceGame key={age} age={age} worldTitle={worldTitle} />;
}

function BalanceGame({ age, worldTitle }: { age: AgeGroup; worldTitle: string }) {
  const router = useRouter();
  const audio = useGameAudio();
  const world = useWorldLevels({ world: "balance", levels: BALANCE_LEVELS, tuning, age });
  const { access, tracking, level, currentIndex, nextIndex, nextLevel, setLockedLevelIndex } = world;
  const attempt = useLevelAttempt({ moduleId: "balance", age, ...tracking });
  const [attemptNumber, setAttemptNumber] = useState(0);
  const [move, setMove] = useState<BalanceMove>(NO_MOVE);
  const scene = useScenePhase(attempt);

  function changeLevel(index: number) {
    audio.playTap();
    attempt.reset();
    scene.reset();
    setAttemptNumber((number) => number + 1);
    world.choose(index);
    setMove(NO_MOVE);
  }

  /** Puts the blocks on the scale and lets it judge once nothing is missing. */
  function tryMove(next: BalanceMove) {
    world.stay();
    setMove(next);
    const { isComplete, isSolved } = weigh(level, next);
    if (!isComplete) {
      audio.playPlace();
    } else if (isSolved) {
      audio.playTone(659.25, 0.18, "triangle", 0.25);
      audio.playTone(987.77, 0.4, "triangle", 0.42);
      scene.win(SETTLE_MS, level.id, world.canMoveOn ? () => changeLevel(nextIndex) : undefined);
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
            <GameHud levelControl={levelControl} stars={tracking.totalStars} isMuted={audio.isMuted} onToggleMute={audio.toggleMute} />
          )}
          onOpenMap={audio.playTap}
          levels={world.steps}
          currentLevel={level.id}
          isPaidUnlocked={access.isPaidUnlocked}
          onSelectLevel={(id, isLocked) => {
            const index = world.indexOf(id);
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
          age={age}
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
          if (nextLevel && !world.canMoveOn) {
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
        open={world.lockedLevelIndex !== null}
        authenticated={access.authenticated}
        accessUnavailable={access.isUnavailable}
        levelLabel={world.lockedLabel}
        onRefreshEntitlements={access.refresh}
        onUnlocked={() => {
          if (world.lockedLevelIndex !== null) changeLevel(world.lockedLevelIndex);
        }}
        onClose={() => setLockedLevelIndex(null)}
      />
    </div>
  );
}
