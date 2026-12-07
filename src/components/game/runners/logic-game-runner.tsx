"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MazeBoard } from "@/components/game/boards/logic/maze-board";
import { SortingBoard } from "@/components/game/boards/logic/sorting-board";
import { StoryBoard } from "@/components/game/boards/logic/story-board";
import { GameHud } from "@/components/game/game-hud";
import { GameStageCard } from "@/components/game/game-stage-card";
import { LevelStepper } from "@/components/game/level-stepper";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { WinModal, WinResultButton } from "@/components/game/win-modal";
import { LOGIC_WORLDS, type LogicWorldId } from "@/data/logic-levels";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { getPlayableLevelIndex, isFreeLevel } from "@/lib/level-access";

const WIN_TITLE: Record<LogicWorldId, string> = {
  maze: "Kiko Sampai!",
  sorting: "Semua Kartu Terpilah!",
  story: "Ceritanya Sudah Urut!",
};

export function LogicGameRunner({ mode }: { mode: LogicWorldId }) {
  const router = useRouter();
  const audio = useGameAudio();
  const { authenticated, isPaidUnlocked, refresh } = useEntitlements();
  const progress = useLocalProgress();
  const attempt = useLevelAttempt();
  const [chosenLevel, setChosenLevel] = useState<number | null>(null);
  const [attemptNumber, setAttemptNumber] = useState(0);
  const [showUnlockFlow, setShowUnlockFlow] = useState(false);

  const world = LOGIC_WORLDS[mode];
  const completed = progress.progress.completed[mode];
  const firstUnfinished = world.levels.findIndex((level) => !completed.includes(level.id));
  const currentIndex = getPlayableLevelIndex(world.levels, firstUnfinished, chosenLevel, isPaidUnlocked);
  const level = world.levels[currentIndex];
  const nextIndex = currentIndex + 1 < world.levels.length
    ? currentIndex + 1
    : world.levels.findIndex((item, index) => index < currentIndex && !completed.includes(item.id));
  const nextLevel = world.levels[nextIndex];

  function changeLevel(index: number) {
    audio.playTap();
    attempt.reset();
    setChosenLevel(index);
    setAttemptNumber((previous) => previous + 1);
  }

  const actions = {
    onMove() {
      setChosenLevel(currentIndex);
      audio.playTap();
    },
    onMistake() {
      setChosenLevel(currentIndex);
      attempt.recordMistake();
    },
    onSolve() {
      setChosenLevel(currentIndex);
      progress.recordLevelComplete(mode, level.id, attempt.finish(360));
    },
  };

  const boardKey = `${level.id}-${attemptNumber}`;
  const board = "rows" in level
    ? <MazeBoard key={boardKey} level={level} {...actions} />
    : "cards" in level
      ? <SortingBoard key={boardKey} level={level} {...actions} />
      : <StoryBoard key={boardKey} level={level} {...actions} />;

  return (
    <div className="flex flex-1 flex-col items-center px-3 py-3 sm:px-4 sm:py-8">
      <main className="flex w-full max-w-md flex-col gap-2.5">
        <GameHud stars={progress.totalStars} isMuted={audio.isMuted} onToggleMute={audio.toggleMute} />
        <LevelStepper
          levels={world.levels.map((item) => ({
            levelNumber: item.id,
            isFree: isFreeLevel(item),
            isCompleted: completed.includes(item.id),
            stars: progress.progress.starsByModule[mode][item.id],
          }))}
          currentLevel={level.id}
          isPaidUnlocked={isPaidUnlocked}
          onSelectLevel={(id, isLocked) => {
            if (isLocked) {
              audio.playTap();
              setShowUnlockFlow(true);
              return;
            }
            changeLevel(world.levels.findIndex((item) => item.id === id));
          }}
        />
        <GameStageCard
          levelTag={`Level ${level.id} • ${world.title}`}
          title={level.title}
          hint={level.hint}
          tagTone={world.tone}
        >
          {board}
          {attempt.canReopenWin ? <WinResultButton onClick={attempt.openWin} /> : null}
        </GameStageCard>
      </main>

      <WinModal
        open={attempt.showWin}
        onClose={attempt.closeWin}
        starsEarned={attempt.starsEarned}
        nextLevelLabel={nextLevel ? `Lanjut ke Level ${nextLevel.id}` : "Pilih Dunia Lain"}
        title={nextLevel ? WIN_TITLE[mode] : "Semua Level Selesai!"}
        message={`Level ${level.id} selesai. Kamu meraih ${attempt.starsEarned} bintang.`}
        onNextLevel={() => {
          if (nextLevel) {
            if (!isFreeLevel(nextLevel) && !isPaidUnlocked) {
              attempt.closeWin();
              setShowUnlockFlow(true);
              return;
            }
            changeLevel(nextIndex);
          } else {
            audio.playTap();
            router.push("/play#worlds-heading");
          }
        }}
        onReplay={() => changeLevel(currentIndex)}
      />

      <PaidUnlockFlow
        open={showUnlockFlow}
        authenticated={authenticated}
        onRefreshEntitlements={refresh}
        onClose={() => setShowUnlockFlow(false)}
      />
    </div>
  );
}
