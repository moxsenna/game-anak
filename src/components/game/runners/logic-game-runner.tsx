"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChallengeBoard } from "@/components/game/boards/challenges/challenge-board";
import { MazeBoard } from "@/components/game/boards/logic/maze-board";
import { SortingBoard } from "@/components/game/boards/logic/sorting-board";
import { StoryBoard } from "@/components/game/boards/logic/story-board";
import { GameHud } from "@/components/game/game-hud";
import { GameStageCard } from "@/components/game/game-stage-card";
import type { KikoPose } from "@/components/game/kiko-mascot";
import { LevelStepper } from "@/components/game/level-stepper";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { WinModal, WinResultButton } from "@/components/game/win-modal";
import { LOGIC_WORLDS, type LogicWorldId } from "@/data/logic-levels";
import { CHALLENGE_WORLDS, isChallengeWorld } from "@/data/challenge-worlds";
import { useAgeGroup } from "@/hooks/use-age-group";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { challengeHints, mazeHints, sortingHints, storyHints } from "@/lib/coach-hints";
import { findNextLevelIndex } from "@/lib/age-group";
import { getPlayableLevelIndex, isFreeLevel } from "@/lib/level-access";
import type { ChallengeWorldId } from "@/lib/game-types";

const WORLDS = { ...LOGIC_WORLDS, ...CHALLENGE_WORLDS };
const WIN_TITLE: Partial<Record<keyof typeof WORLDS, string>> = {
  maze: "Kiko Sampai!",
  sorting: "Semua Kartu Terpilah!",
  story: "Ceritanya Sudah Urut!",
  rainbow: "Peta Berhasil Diwarnai!",
};

export function LogicGameRunner({ mode, worldTitle }: { mode: LogicWorldId | ChallengeWorldId; worldTitle: string }) {
  const router = useRouter();
  const audio = useGameAudio();
  const ageGroup = useAgeGroup();
  const { authenticated, isPaidUnlocked, isUnavailable, refresh } = useEntitlements();
  const progress = useLocalProgress();
  const attempt = useLevelAttempt({ moduleId: mode, ...progress });
  const [chosenLevel, setChosenLevel] = useState<number | null>(null);
  const [attemptNumber, setAttemptNumber] = useState(0);
  const [lockedLevelIndex, setLockedLevelIndex] = useState<number | null>(null);
  const [reaction, setReaction] = useState<"idle" | "wrong" | "solved">("idle");

  const world = WORLDS[mode];
  const hubHref = isChallengeWorld(mode) ? "/play?dunia=tantangan" : "/play";
  const completed = progress.progress.completed[mode];
  const firstUnfinished = findNextLevelIndex(world.levels.map(({ id }) => id), completed, ageGroup, isPaidUnlocked);
  const currentIndex = getPlayableLevelIndex(world.levels, firstUnfinished, chosenLevel, isPaidUnlocked);
  const level = world.levels[currentIndex];
  const winTitle = "cards" in level && level.mode === "fix-wrong" ? "Gudang Sudah Rapi!" : WIN_TITLE[mode] ?? "Tantangan Selesai!";
  const nextIndex = currentIndex + 1 < world.levels.length
    ? currentIndex + 1
    : world.levels.findIndex((item, index) => index < currentIndex && !completed.includes(item.id));
  const nextLevel = world.levels[nextIndex];

  function changeLevel(index: number) {
    audio.playTap();
    attempt.reset();
    setChosenLevel(index);
    setAttemptNumber((previous) => previous + 1);
    setReaction("idle");
  }

  const actions = {
    onMove() {
      setChosenLevel(currentIndex);
      setReaction("idle");
      audio.playTap();
    },
    onMistake() {
      setChosenLevel(currentIndex);
      setReaction("wrong");
      attempt.recordMistake();
    },
    onSolve() {
      setChosenLevel(currentIndex);
      setReaction("solved");
      attempt.finish(360, level.id);
    },
  };

  const mascotPose: KikoPose =
    reaction === "solved" ? "merayakan" : reaction === "wrong" ? "kaget" : "berpikir";

  const boardKey = `${level.id}-${attemptNumber}`;
  const board = "kind" in level ? <ChallengeBoard key={boardKey} level={level} {...actions} />
    : "rows" in level ? <MazeBoard key={boardKey} level={level} {...actions} />
    : "cards" in level ? <SortingBoard key={boardKey} level={level} {...actions} />
    : <StoryBoard key={boardKey} level={level} {...actions} />;

  const hints = () => "kind" in level ? challengeHints(level)
    : "rows" in level ? mazeHints(level)
      : "cards" in level ? sortingHints(level) : storyHints(level);

  return (
    <div className="flex flex-1 flex-col px-3.5 pt-3.5 pb-5">
      <main id="game-content" tabIndex={-1} className="flex w-full flex-col gap-2.5">
        <LevelStepper
          renderHud={(levelControl) => (
            <GameHud backHref={hubHref} levelControl={levelControl} stars={progress.totalStars} isMuted={audio.isMuted} onToggleMute={audio.toggleMute} />
          )}
          onOpenMap={audio.playTap}
          levels={world.levels.map((item) => ({
            levelNumber: item.id,
            isFree: isFreeLevel(item),
            isCompleted: completed.includes(item.id),
            stars: progress.progress.starsByModule[mode][item.id],
          }))}
          currentLevel={level.id}
          isPaidUnlocked={isPaidUnlocked}
          onSelectLevel={(id, isLocked) => {
            const index = world.levels.findIndex((item) => item.id === id);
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
          help={{ hints, mistakes: attempt.mistakes, attempt: attemptNumber }}
          mascotPose={mascotPose}
        >
          {board}
          {attempt.canReopenWin ? <WinResultButton onClick={attempt.openWin} /> : null}
        </GameStageCard>
      </main>

      <WinModal
        open={attempt.showWin}
        onClose={attempt.closeWin}
        starsEarned={attempt.starsEarned}
        rewards={attempt.rewards}
        nextLevelLabel={nextLevel ? `Lanjut ke Level ${nextLevel.id}` : "Pilih Dunia Lain"}
        title={nextLevel ? winTitle : "Semua Level Selesai!"}
        message={`Level ${level.id} selesai. Kamu meraih ${attempt.starsEarned} bintang.`}
        onNextLevel={() => {
          if (nextLevel) {
            if (!isFreeLevel(nextLevel) && !isPaidUnlocked) {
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
        open={lockedLevelIndex !== null}
        authenticated={authenticated}
        accessUnavailable={isUnavailable}
        levelLabel={lockedLevelIndex === null ? undefined : `Level ${world.levels[lockedLevelIndex].id}`}
        onRefreshEntitlements={refresh}
        onUnlocked={() => {
          if (lockedLevelIndex !== null) changeLevel(lockedLevelIndex);
        }}
        onClose={() => setLockedLevelIndex(null)}
      />
    </div>
  );
}
