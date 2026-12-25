"use client";

import { useRouter } from "next/navigation";
import { useState, type ComponentType } from "react";
import type { SceneActions, SceneProps } from "@/components/game/boards/scene";
import { GameHud } from "@/components/game/game-hud";
import { GameStageCard } from "@/components/game/game-stage-card";
import { LevelStepper } from "@/components/game/level-stepper";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { WinModal, WinResultButton } from "@/components/game/win-modal";
import { usePlayingAge } from "@/hooks/use-age-group";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useScenePhase } from "@/hooks/use-scene-phase";
import { useWorldLevels } from "@/hooks/use-world-levels";
import type { AgeGroup } from "@/lib/age-group";
import type { CoachHints } from "@/lib/coach-hints";
import { isChallengeWorld, type GameModuleId } from "@/lib/game-types";
import type { LevelTuning } from "@/lib/level-tuning";

export interface LogicWorld<Level> {
  id: GameModuleId;
  levels: readonly Level[];
  tuning: LevelTuning<Level>;
  Scene: ComponentType<SceneProps<Level>>;
  hints: (level: Level) => CoachHints;
  winTitle?: string | ((level: Level) => string);
}

type PlayableLevel = { id: number; title: string; hint: string; free?: boolean };

/** Plays a world whose scene keeps its own board. Each world has its own page and entry in `game/worlds/`. */
export function LogicGameRunner<Level extends PlayableLevel>(props: { world: LogicWorld<Level>; worldTitle: string }) {
  const age = usePlayingAge();
  // Another age is another puzzle, so the board starts over.
  return <LogicGame key={age} age={age} {...props} />;
}

function LogicGame<Level extends PlayableLevel>({ age, world: definition, worldTitle }: { age: AgeGroup; world: LogicWorld<Level>; worldTitle: string }) {
  const { id: mode, Scene, winTitle = "Tantangan Selesai!" } = definition;
  const router = useRouter();
  const audio = useGameAudio();
  const world = useWorldLevels({ world: mode, levels: definition.levels, tuning: definition.tuning, age });
  const { access, tracking, level, currentIndex, nextIndex, nextLevel, setLockedLevelIndex } = world;
  const attempt = useLevelAttempt({ moduleId: mode, age, ...tracking });
  const scene = useScenePhase(attempt);
  const [attemptNumber, setAttemptNumber] = useState(0);
  const hubHref = isChallengeWorld(mode) ? "/play?dunia=tantangan" : "/play";

  function changeLevel(index: number) {
    audio.playTap();
    attempt.reset();
    scene.reset();
    world.choose(index);
    setAttemptNumber((previous) => previous + 1);
  }

  const actions: SceneActions = {
    onMove() {
      world.stay();
      audio.playTap();
    },
    onMistake(duration = 900, recover = () => {}) {
      world.stay();
      scene.fail(duration, recover);
    },
    onSolve(duration = 900) {
      world.stay();
      scene.win(duration, level.id, world.canMoveOn ? () => changeLevel(nextIndex) : undefined);
    },
  };

  return (
    <div className="flex flex-1 flex-col px-3.5 pt-3.5 pb-5">
      <main id="game-content" tabIndex={-1} className="flex w-full flex-1 flex-col gap-2.5 outline-none">
        <LevelStepper
          renderHud={(levelControl) => (
            <GameHud backHref={hubHref} levelControl={levelControl} stars={tracking.totalStars} isMuted={audio.isMuted} onToggleMute={audio.toggleMute} />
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
          walkthrough={level.id === 1 ? { mode, attempt: attemptNumber } : undefined}
          title={level.title}
          hint={level.hint}
          world={mode}
          levelId={level.id}
          age={age}
          help={{ hints: () => definition.hints(level), mistakes: attempt.mistakes, attempt: attemptNumber }}
          scene
        >
          <Scene
            key={`${level.id}-${attemptNumber}`}
            level={level}
            phase={scene.phase}
            starsEarned={attempt.starsEarned}
            onNext={scene.movesOn ? () => changeLevel(nextIndex) : undefined}
            {...actions}
          />
          {attempt.canReopenWin ? <WinResultButton onClick={attempt.openWin} /> : null}
        </GameStageCard>
      </main>

      <WinModal
        open={attempt.showWin}
        onClose={attempt.closeWin}
        starsEarned={attempt.starsEarned}
        rewards={attempt.rewards}
        nextLevelLabel={nextLevel ? `Lanjut ke Level ${nextLevel.id}` : "Pilih Dunia Lain"}
        title={nextLevel ? (typeof winTitle === "function" ? winTitle(level) : winTitle) : "Semua Level Selesai!"}
        message={`Level ${level.id} selesai. Kamu meraih ${attempt.starsEarned} bintang.`}
        onNextLevel={() => {
          if (nextLevel) {
            if (!world.canMoveOn) {
              attempt.closeWin();
              setLockedLevelIndex(nextIndex);
              return;
            }
            changeLevel(nextIndex);
          } else {
            audio.playTap();
            router.push(`${hubHref}#worlds-heading`);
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
