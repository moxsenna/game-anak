"use client";

import Link from "next/link";
import { useState } from "react";
import { GameStageCard } from "@/components/game/game-stage-card";
import { WinModal } from "@/components/game/win-modal";
import { CHALLENGE_WORLDS, isChallengeWorld } from "@/data/challenge-worlds";
import { CHALLENGE_WORLD_IDS, type ChallengeWorldId, type CoreGameModuleId, type GameModuleId } from "@/lib/game-types";
import { ChapterLevelGrid, ChapterPicker, LEVELS_PER_CHAPTER } from "./chapter-picker";
import { MazeExample, SortingExample, StoryExample } from "./logic-scenes";
import { BalanceExample, BridgeExample, TargetExample } from "./number-scenes";
import { PUZZLE_EXAMPLES } from "./puzzle-examples";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "./puzzle-parts";
import { SceneAssets, ScenePreview } from "./scene-gallery";
import styles from "./foundation.module.css";

const MODES = {
  balance: { title: "Timbangan Ajaib" },
  target: { title: "Target Angka" },
  pattern: { title: "Jembatan Pola" },
  maze: { title: "Jejak Kiko" },
  sorting: { title: "Gudang Bentuk" },
  story: { title: "Urutan Cerita" },
} as const satisfies Record<CoreGameModuleId, { title: string }>;

function PuzzlePreview({ mode, index }: { mode: CoreGameModuleId; index: number }) {
  switch (mode) {
    case "balance":
      return <BalanceExample puzzle={{ kind: mode, ...PUZZLE_EXAMPLES[mode][index].puzzle }} />;
    case "target":
      return <TargetExample puzzle={{ kind: mode, ...PUZZLE_EXAMPLES[mode][index].puzzle }} />;
    case "pattern":
      return <BridgeExample puzzle={{ kind: mode, ...PUZZLE_EXAMPLES[mode][index].puzzle }} />;
    case "maze":
      return <MazeExample puzzle={{ kind: mode, ...PUZZLE_EXAMPLES[mode][index].puzzle }} />;
    case "sorting":
      return <SortingExample puzzle={{ kind: mode, ...PUZZLE_EXAMPLES[mode][index].puzzle }} />;
    case "story":
      return <StoryExample puzzle={{ kind: mode, ...PUZZLE_EXAMPLES[mode][index].puzzle }} />;
  }
}

function ChapterPreview({ mode }: { mode: CoreGameModuleId }) {
  const [chapter, setChapter] = useState(0);
  const [previewVersion, setPreviewVersion] = useState(0);
  const [chosenLevel, setChosenLevel] = useState<number>();
  const [win, setWin] = useState(false);
  const example = PUZZLE_EXAMPLES[mode][chapter];
  const chapterStart = chapter * LEVELS_PER_CHAPTER + 1;

  return (
    <>
      <PuzzleSurface className="grid gap-2.5 p-3">
        <ChapterPicker count={PUZZLE_EXAMPLES[mode].length} selected={chapter} onSelect={(index) => {
          setChapter(index);
          setChosenLevel(undefined);
        }} />
      </PuzzleSurface>

      <GameStageCard
        headingAs="h2"
        title={example.title}
        hint={example.prompt}
        world={mode}
        levelTag={`${MODES[mode].title} · Bab ${chapter + 1}`}
      >
        <PuzzlePreview key={`${mode}-${chapter}-${previewVersion}`} mode={mode} index={chapter} />
        <button type="button" className="mt-2 min-h-11 cursor-pointer text-sm font-bold underline underline-offset-4" onClick={() => setPreviewVersion((version) => version + 1)}>
          Reset contoh
        </button>
      </GameStageCard>

      <details className="rounded-2xl bg-[var(--puzzle-paper)] px-3 py-2 text-[var(--puzzle-ink)]">
        <summary className="flex min-h-11 cursor-pointer items-center font-bold">Contoh pemilih level</summary>
        <ChapterLevelGrid chapter={chapter} selected={chosenLevel ?? chapterStart + 3} completed={[chapterStart, chapterStart + 1, chapterStart + 2]} onSelect={setChosenLevel} />
        <p role="status" className="mt-2 text-sm font-bold">Level {chosenLevel ?? chapterStart + 3} dipilih.</p>
      </details>

      <details className="rounded-2xl bg-[var(--puzzle-paper)] px-3 py-2 text-[var(--puzzle-ink)]">
        <summary className="flex min-h-11 cursor-pointer items-center font-bold">Status dan dialog</summary>
        <PuzzleTray label="Contoh status keping">
          <PuzzleChoice state="empty">Kosong</PuzzleChoice>
          <PuzzleChoice state="selected">Terpilih</PuzzleChoice>
          <PuzzleChoice state="correct">Benar</PuzzleChoice>
          <PuzzleChoice state="incorrect">Coba lagi</PuzzleChoice>
        </PuzzleTray>
        <button type="button" className="mt-2 min-h-11 cursor-pointer text-sm font-bold underline underline-offset-4" onClick={() => setWin(true)}>Buka contoh kemenangan</button>
      </details>

      <WinModal
        open={win}
        onClose={() => setWin(false)}
        title="Level selesai!"
        message="Kamu meraih 3 bintang."
        starsEarned={3}
        nextLevelLabel="Tutup contoh"
        onNextLevel={() => setWin(false)}
      />
    </>
  );
}

function ChallengePreview({ mode }: { mode: ChallengeWorldId }) {
  const [index, setIndex] = useState(0);
  const [version, setVersion] = useState(0);
  const [solved, setSolved] = useState(false);
  const world = CHALLENGE_WORLDS[mode];
  const level = world.levels[index];

  function selectLevel(next: number) {
    setIndex(next);
    setVersion((previous) => previous + 1);
    setSolved(false);
  }

  return (
    <>
      <PuzzleTray label="Pilih level pratinjau">
        {world.levels.map((item, itemIndex) => (
          <PuzzleChoice key={item.id} state={itemIndex === index ? "selected" : "default"} onPick={() => selectLevel(itemIndex)}>Level {item.id}</PuzzleChoice>
        ))}
      </PuzzleTray>
      <GameStageCard headingAs="h2" title={level.title} hint={level.hint} world={mode} scene levelTag={`Level ${level.id} • ${world.title}`}>
        <ScenePreview key={`${index}-${version}`} level={level} onSolved={() => setSolved(true)} />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <PuzzleChoice onPick={() => selectLevel(index)}>Ulangi level</PuzzleChoice>
          <Link href={`/play/${mode}`} className="flex min-h-11 items-center text-sm font-bold underline underline-offset-4">Buka mode permainan</Link>
        </div>
      </GameStageCard>
      <WinModal
        open={solved} onClose={() => setSolved(false)} title="Level selesai!" message="Tantangan pratinjau berhasil diselesaikan."
        starsEarned={3}
        nextLevelLabel={index + 1 < world.levels.length ? "Level berikutnya" : "Tutup"}
        onNextLevel={() => index + 1 < world.levels.length ? selectLevel(index + 1) : setSolved(false)}
      />
    </>
  );
}

export function ComponentGallery() {
  const [mode, setMode] = useState<GameModuleId>("balance");

  return (
    <main className={`${styles.gallery} mx-auto grid w-full max-w-2xl gap-4 px-3 py-4 sm:px-5 sm:py-8`}>
      <header className="grid gap-1 rounded-2xl bg-[var(--puzzle-paper)] px-3 py-3 text-[var(--puzzle-ink)]">
        <Link href="/preview" className="flex min-h-11 w-fit items-center text-sm font-bold underline underline-offset-4">Kembali ke Pratinjau</Link>
        <h1 className="text-3xl font-semibold">Galeri Komponen</h1>
        <p className="text-sm font-bold">Pilih permainan untuk mencoba contoh bab atau langsung membuka level.</p>
      </header>
      <PuzzleSurface className="grid gap-2 p-3">
        <label htmlFor="gallery-mode" className="text-sm font-extrabold">Mode permainan</label>
        <select id="gallery-mode" className={`${styles.choice} w-full px-2 text-base font-bold`} value={mode} onChange={(event) => setMode(event.currentTarget.value as GameModuleId)}>
          <optgroup label="Pratinjau bab">
            {Object.entries(MODES).map(([id, item]) => <option key={id} value={id}>{item.title}</option>)}
          </optgroup>
          <optgroup label="Pratinjau level">
            {CHALLENGE_WORLD_IDS.map((id) => <option key={id} value={id}>{CHALLENGE_WORLDS[id].title}</option>)}
          </optgroup>
        </select>
      </PuzzleSurface>
      <details className="rounded-2xl bg-[var(--puzzle-paper)] px-3 py-2 text-[var(--puzzle-ink)]">
        <summary className="flex min-h-11 cursor-pointer items-center font-bold">Aset adegan bersama</summary>
        <SceneAssets />
      </details>
      {isChallengeWorld(mode) ? <ChallengePreview key={mode} mode={mode} /> : <ChapterPreview key={mode} mode={mode} />}
    </main>
  );
}
