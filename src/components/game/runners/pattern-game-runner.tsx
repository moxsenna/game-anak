"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  GameHud,
  GameStageCard,
  LevelStepper,
  WinModal,
  WinResultButton,
} from "@/components/game";
import { BRIDGE_STEP_MS, BridgeScene } from "@/components/game/boards/pattern-bridge";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import { PATTERN_LEVELS } from "@/data/levels/pattern";
import { usePlayingAge } from "@/hooks/use-age-group";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useScenePhase } from "@/hooks/use-scene-phase";
import { useWorldLevels } from "@/hooks/use-world-levels";
import type { AgeGroup } from "@/lib/age-group";
import { patternHints } from "@/lib/coach-hints";
import type { PatternToken } from "@/lib/game-types";
import { tuning } from "@/lib/tuning/pattern";

/** A wrong piece needs this long to fall. */
const FALL_MS = 950;
/** One note per plank, always going up. */
const STEP_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export function PatternGameRunner({ worldTitle }: { worldTitle: string }) {
  const age = usePlayingAge();
  // Another age is another puzzle, so the board starts over.
  return <PatternGame key={age} age={age} worldTitle={worldTitle} />;
}

function PatternGame({ age, worldTitle }: { age: AgeGroup; worldTitle: string }) {
  const router = useRouter();
  const audio = useGameAudio();
  const world = useWorldLevels({ world: "pattern", levels: PATTERN_LEVELS, tuning, age });
  const { access, tracking, level, currentIndex, nextIndex, nextLevel, setLockedLevelIndex } = world;

  const [attemptNumber, setAttemptNumber] = useState(0);
  const [placedValues, setPlacedValues] = useState<(PatternToken | null)[]>([]);
  const [foundWrongTile, setFoundWrongTile] = useState(false);
  const [wrongTile, setWrongTile] = useState<number | null>(null);
  const [selectedBranchIndex, setSelectedBranchIndex] = useState<number | null>(null);
  const attempt = useLevelAttempt({ moduleId: "pattern", age, ...tracking });
  const scene = useScenePhase(attempt);

  const mode = level.mode ?? "fill";

  const selectedBranch = mode === "branch" && selectedBranchIndex !== null ? level.branches?.[selectedBranchIndex] : undefined;
  const sequence = selectedBranch?.sequence ?? level.sequence;
  const gapCount = mode === "fix-wrong" ? 1 : Math.max(1, sequence.filter((token) => token === null).length);
  const answers = level.answers?.length === gapCount ? level.answers : [level.answer];
  const placed = Array.from({ length: gapCount }, (_, gap) => placedValues[gap] ?? null);

  const goToLevel = (index: number) => {
    attempt.reset();
    setAttemptNumber((number) => number + 1);
    world.choose(index);
    setPlacedValues([]);
    setFoundWrongTile(false);
    setWrongTile(null);
    setSelectedBranchIndex(null);
    scene.reset();
  };

  const goToNextLevel = () => {
    if (!nextLevel) return router.push("/play#worlds-heading");
    if (!world.canMoveOn) {
      attempt.closeWin();
      setLockedLevelIndex(nextIndex);
      return;
    }
    goToLevel(nextIndex);
  };

  const cross = () => {
    sequence.forEach((_, index) => audio.playTone(STEP_NOTES[index % STEP_NOTES.length], 0.14, "triangle", (index * BRIDGE_STEP_MS) / 1000));
    scene.win(sequence.length * BRIDGE_STEP_MS, level.id, world.canMoveOn ? goToNextLevel : undefined);
  };

  const pickTile = (index: number) => {
    world.stay();
    if (index === level.wrongIndex) {
      audio.playTap();
      setFoundWrongTile(true);
      return;
    }
    setWrongTile(index);
    scene.fail(FALL_MS, () => setWrongTile(null));
  };

  const pickBranch = (index: number) => {
    const picked = level.branches?.[index];
    if (!picked || index === selectedBranchIndex) return;
    world.stay();
    setSelectedBranchIndex(index);
    setPlacedValues([]);
    if (picked.answer === level.answer && JSON.stringify(picked.sequence) === JSON.stringify(level.sequence)) {
      audio.playTap();
    } else {
      scene.fail(FALL_MS, () => setSelectedBranchIndex(null));
    }
  };

  const place = (value: PatternToken, gap = Math.max(0, placed.indexOf(null))) => {
    world.stay();
    const next = placed.map((item, index) => index === gap ? value : item);
    setPlacedValues(next);
    if (next.includes(null)) {
      audio.playPlace();
    } else if (next.every((item, index) => item === answers[index])) {
      cross();
    } else {
      // Only the wrong pieces fall, so a correct one is never lost.
      scene.fail(FALL_MS, () => setPlacedValues(next.map((item, index) => item === answers[index] ? item : null)));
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
              stars={tracking.totalStars}
              isMuted={audio.isMuted}
              onToggleMute={audio.toggleMute}
            />
          )}
          onOpenMap={audio.playTap}
          levels={world.steps}
          currentLevel={level.id}
          isPaidUnlocked={access.isPaidUnlocked}
          onSelectLevel={(levelNumber, isLocked) => {
            const index = world.indexOf(levelNumber);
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
          age={age}
          help={{ hints: () => patternHints(level), mistakes: attempt.mistakes, attempt: attemptNumber }}
        >
          <BridgeScene
            key={`${level.id}-${attemptNumber}`}
            level={level}
            sequence={sequence}
            placed={placed}
            answers={answers}
            phase={scene.phase}
            foundWrongTile={foundWrongTile}
            wrongTile={wrongTile}
            branch={selectedBranchIndex}
            starsEarned={attempt.starsEarned}
            onNext={scene.movesOn ? () => {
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
        isLastLevel={!nextLevel}
        nextLevelLabel={nextLevel ? undefined : "Pilih Dunia Lain"}
        title={
          nextLevel ? "Hebat! Jembatan Tersambung!" : "Semua Level Selesai!"
        }
        message={
          nextLevel
            ? `Level ${level.id} selesai! Kamu meraih ${attempt.starsEarned} Bintang.`
            : `Luar biasa! Kamu menamatkan semua ${PATTERN_LEVELS.length} level Jembatan Pola!`
        }
        onNextLevel={() => {
          audio.playTap();
          goToNextLevel();
        }}
        onReplay={() => {
          audio.playTap();
          goToLevel(currentIndex);
        }}
      />
      <PaidUnlockFlow
        open={world.lockedLevelIndex !== null}
        authenticated={access.authenticated}
        accessUnavailable={access.isUnavailable}
        levelLabel={world.lockedLabel}
        onRefreshEntitlements={access.refresh}
        onUnlocked={() => {
          if (world.lockedLevelIndex !== null) goToLevel(world.lockedLevelIndex);
        }}
        onClose={() => setLockedLevelIndex(null)}
      />
    </div>
  );
}
