"use client";

import { useState } from "react";
import type { StoryLevel } from "@/data/logic-levels";
import { LogicFeedback, type LogicGameActions } from "./logic-feedback";
import { StoryPictureText } from "./story-picture";

const STORY_PANELS = "grid grid-cols-3 gap-2.5 rounded-[18px] border-2 border-[#A884C9] bg-[#EBE0FA] p-2 pb-2.5";
const STORY_PAGE = "flex min-h-[76px] min-w-0 flex-col items-center justify-center gap-1 rounded-[16px] border-[2.5px] px-1 py-1.5 text-center text-[11px] leading-tight font-bold shadow-[0_3px_0_#A884C9]";
const EMPTY_PAGE = "border-dashed border-[#A884C9] bg-[#F7F1FF] text-[#5C2DC2]";
const FILLED_PAGE = "border-[#7C52B8] bg-cream text-ink";
const PAGE_NUMBER = "font-display grid size-5 shrink-0 place-items-center rounded-full bg-[#E5D4FA] font-bold text-[#5C2DC2]";

function deterministicShuffle<T>(items: readonly T[], seedInit: number): T[] {
  const arr = [...items];
  let seed = seedInit >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function StoryBoard({ level, onMove, onMistake, onSolve }: LogicGameActions & { level: StoryLevel }) {
  const mode = level.mode ?? (level.missingIndex !== undefined ? "missing" : "order");

  if (mode === "missing" && level.missingIndex !== undefined) {
    return <MissingStoryBoard level={level} onMistake={onMistake} onSolve={onSolve} />;
  }
  if (mode === "cause-effect") {
    return <CauseEffectBoard level={level} onMistake={onMistake} onSolve={onSolve} />;
  }
  if (mode === "odd-one-out" && level.oddIndex !== undefined) {
    return <OddOneOutBoard level={level} onMistake={onMistake} onSolve={onSolve} />;
  }
  if (mode === "multi-valid" && level.validOrders && level.validOrders.length > 0) {
    return <MultiValidBoard level={level} onMove={onMove} onMistake={onMistake} onSolve={onSolve} />;
  }
  if (mode === "merge" && level.branches && level.branches.length > 0) {
    return <MergeStoryBoard level={level} onMove={onMove} onMistake={onMistake} onSolve={onSolve} />;
  }

  return <StandardOrderBoard level={level} onMove={onMove} onMistake={onMistake} onSolve={onSolve} />;
}

function MissingStoryBoard({
  level,
  onMistake,
  onSolve,
}: Pick<LogicGameActions, "onMistake" | "onSolve"> & { level: StoryLevel }) {
  const [filledMissing, setFilledMissing] = useState(false);
  const [wrong, setWrong] = useState(false);

  const missingIndex = level.missingIndex!;
  const answer = level.steps[missingIndex];
  const choices = deterministicShuffle([answer, ...(level.distractors ?? [])], level.id * 31 + missingIndex * 17 + 7);

  function pickMissing(choice: string) {
    if (filledMissing) return;
    if (choice !== answer) {
      setWrong(true);
      onMistake();
      return;
    }
    setFilledMissing(true);
    setWrong(false);
    onSolve();
  }

  return (
    <div className="flex flex-col gap-2.5">
      <ol aria-label="Urutan ceritamu" className={STORY_PANELS}>
        {level.steps.map((step, index) => {
          const isSlot = index === missingIndex;
          const isEmptySlot = isSlot && !filledMissing;
          return (
            <li
              key={`${index}-${step}`}
              className={`${STORY_PAGE} ${isEmptySlot ? EMPTY_PAGE : FILLED_PAGE}`}
            >
              <span
                aria-hidden="true"
                className={PAGE_NUMBER}
              >
                {index + 1}
              </span>
              {isEmptySlot ? "Pilih kejadian yang hilang" : <StoryPictureText text={step} className="size-7" />}
            </li>
          );
        })}
      </ol>

      <div role="group" aria-label="Kartu kejadian" className="grid grid-cols-2 gap-3 pb-1">
        {choices.map((choice) => {
          const isChosenCorrect = filledMissing && choice === answer;
          return (
            <button
              key={choice}
              type="button"
              aria-disabled={filledMissing}
              aria-label={isChosenCorrect ? `${choice}, jawaban benar` : undefined}
              onClick={() => pickMissing(choice)}
              className={`min-h-11 cursor-pointer rounded-[15px] border-[2.5px] px-2.5 py-2.5 text-center text-[13px] leading-snug font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                isChosenCorrect
                  ? "border-emerald-800/30 bg-emerald-50 text-emerald-900 shadow-none"
                  : "border-[#B5925B] bg-linear-to-b from-cream to-[#FFF4DB] text-ink shadow-[0_4px_0_#9D7943] hover:brightness-105 aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:shadow-none"
              }`}
            >
              <StoryPictureText text={choice} />
            </button>
          );
        })}
      </div>

      <LogicFeedback
        wrong={wrong}
        message={
          filledMissing
            ? "Ceritanya sudah lengkap!"
            : wrong
              ? "Kurang tepat, coba cek kejadian sebelum dan sesudahnya."
              : ""
        }
      />
    </div>
  );
}

function CauseEffectBoard({
  level,
  onMistake,
  onSolve,
}: Pick<LogicGameActions, "onMistake" | "onSolve"> & { level: StoryLevel }) {
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(false);

  const cause = level.steps[0];
  const effect = level.steps[1] ?? level.clue ?? "";
  const choices = deterministicShuffle([cause, ...(level.distractors ?? [])], level.id * 43 + 11);

  function pickCause(choice: string) {
    if (solved) return;
    if (choice !== cause) {
      setWrong(true);
      onMistake();
      return;
    }
    setSolved(true);
    setWrong(false);
    onSolve();
  }

  return (
    <div className="flex flex-col gap-2.5">
      {level.clue ? (
        <div className="rounded-xl border border-[#A2CCBD] bg-[#E0F3EC] px-3 py-2 text-xs leading-snug font-bold text-forest">
          {level.clue}
        </div>
      ) : null}

      <div className="grid gap-1.5 rounded-xl border border-[#d8d8ed] bg-[#eeedf7] p-2">
        <div
          className={`flex min-h-8 items-center gap-2 rounded-lg px-2 py-1 text-xs font-bold ${
            solved
              ? "border border-emerald-500/40 bg-emerald-50 text-emerald-950"
              : "border border-dashed border-[#519586] bg-white text-forest"
          }`}
        >
          <span className="rounded bg-[#CBEFE9] px-1.5 py-0.5 text-[10px] font-extrabold text-forest">SEBAB</span>
          {solved ? <StoryPictureText text={cause} className="size-8" inline /> : <span>Pilih kejadian penyebabnya</span>}
        </div>
        <div className="flex min-h-8 items-center gap-2 rounded-lg bg-white/90 px-2 py-1 text-xs font-bold text-ink">
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">AKIBAT</span>
          <StoryPictureText text={effect} className="size-8" inline />
        </div>
      </div>

      <div role="group" aria-label="Pilihan penyebab" className="grid gap-1.5">
        {choices.map((choice) => {
          const isAnswer = solved && choice === cause;
          return (
            <button
              key={choice}
              type="button"
              aria-disabled={solved}
              onClick={() => pickCause(choice)}
              className={`min-h-11 cursor-pointer rounded-[15px] border-[2.5px] px-2.5 py-2.5 text-center text-[13px] leading-snug font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                isAnswer
                  ? "border-emerald-800/30 bg-emerald-50 text-emerald-900 shadow-none"
                  : "border-[#B5925B] bg-linear-to-b from-cream to-[#FFF4DB] text-ink shadow-[0_4px_0_#9D7943] hover:brightness-105 aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:shadow-none"
              }`}
            >
              <StoryPictureText text={choice} className="size-9" inline />
            </button>
          );
        })}
      </div>

      <LogicFeedback
        wrong={wrong}
        message={solved ? "Sebab dan akibatnya cocok!" : wrong ? "Belum cocok dengan petunjuk akibatnya." : ""}
      />
    </div>
  );
}

function OddOneOutBoard({
  level,
  onMistake,
  onSolve,
}: Pick<LogicGameActions, "onMistake" | "onSolve"> & { level: StoryLevel }) {
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(false);
  const oddIndex = level.oddIndex!;

  function pickCard(stepIndex: number) {
    if (solved) return;
    if (stepIndex !== oddIndex) {
      setWrong(true);
      onMistake();
      return;
    }
    setSolved(true);
    setWrong(false);
    onSolve();
  }

  return (
    <div className="flex flex-col gap-2.5">
      <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950">
        Ketuk 1 kejadian yang tidak nyambung dengan cerita ini.
      </p>

      <div role="group" aria-label="Daftar kejadian" className="grid gap-1.5">
        {level.displayOrder.map((stepIndex) => {
          const isOdd = solved && stepIndex === oddIndex;
          return (
            <button
              key={stepIndex}
              type="button"
              aria-disabled={solved}
              onClick={() => pickCard(stepIndex)}
              className={`min-h-11 cursor-pointer rounded-[15px] border-[2.5px] px-2.5 py-2.5 text-center text-[13px] leading-snug font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                isOdd
                  ? "border-rose-400 bg-rose-50 text-rose-900 line-through shadow-none"
                  : "border-[#B5925B] bg-linear-to-b from-cream to-[#FFF4DB] text-ink shadow-[0_4px_0_#9D7943] hover:brightness-105 aria-disabled:cursor-default aria-disabled:border-emerald-800/30 aria-disabled:from-emerald-50 aria-disabled:to-emerald-100 aria-disabled:text-emerald-900 aria-disabled:shadow-none"
              }`}
            >
              <StoryPictureText text={level.steps[stepIndex]} className="size-9" inline />
            </button>
          );
        })}
      </div>

      <LogicFeedback
        wrong={wrong}
        message={
          solved ? "Benar! Kejadian yang tidak relevan sudah disingkirkan." : wrong ? "Kejadian itu masih termasuk dalam cerita." : ""
        }
      />
    </div>
  );
}

function MultiValidBoard({ level, onMove, onMistake, onSolve }: LogicGameActions & { level: StoryLevel }) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const validOrders = level.validOrders!;
  const solved = chosen.length === level.steps.length;

  function pick(stepIndex: number) {
    if (solved || chosen.includes(stepIndex)) return;
    const candidate = [...chosen, stepIndex];
    const stillValid = validOrders.some((order) => candidate.every((val, idx) => order[idx] === val));
    if (!stillValid) {
      setWrong(true);
      onMistake();
      return;
    }
    setChosen(candidate);
    setWrong(false);
    if (candidate.length === level.steps.length) onSolve();
    else onMove();
  }

  return (
    <div className="flex flex-col gap-2.5">
      {level.clue ? (
        <div className="rounded-xl border border-[#A2CCBD] bg-[#E0F3EC] px-3 py-1.5 text-xs font-bold text-forest">
          {level.clue}
        </div>
      ) : null}

      <ol aria-label="Urutan ceritamu" className={STORY_PANELS}>
        {level.steps.map((_, index) => {
          const pickedIndex = chosen[index];
          return (
            <li key={index} className={`${STORY_PAGE} ${pickedIndex === undefined ? EMPTY_PAGE : FILLED_PAGE}`}>
              <span aria-hidden="true" className={PAGE_NUMBER}>
                {index + 1}
              </span>
              {pickedIndex !== undefined ? <StoryPictureText text={level.steps[pickedIndex]} className="size-7" /> : index === chosen.length ? "Pilih kejadian untuk langkah ini" : "Belum diisi"}
            </li>
          );
        })}
      </ol>

      <div role="group" aria-label="Kartu kejadian" className="grid grid-cols-2 gap-3 pb-1">
        {level.displayOrder.map((stepIndex) => {
          const isPlaced = chosen.includes(stepIndex);
          return (
            <button
              key={stepIndex}
              type="button"
              aria-disabled={isPlaced}
              onClick={() => pick(stepIndex)}
              className="min-h-11 cursor-pointer rounded-[15px] border-[2.5px] border-[#B5925B] bg-linear-to-b from-cream to-[#FFF4DB] px-2.5 py-2.5 text-center text-[13px] leading-snug font-extrabold text-ink shadow-[0_4px_0_#9D7943] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest aria-disabled:cursor-default aria-disabled:border-emerald-800/30 aria-disabled:from-emerald-50 aria-disabled:to-emerald-100 aria-disabled:text-emerald-900 aria-disabled:shadow-none"
            >
              <StoryPictureText text={level.steps[stepIndex]} />
            </button>
          );
        })}
      </div>

      <LogicFeedback
        wrong={wrong}
        message={
          solved
            ? "Urutan ceritamu sah dan lengkap!"
            : wrong
              ? "Urutan itu melanggar aturan cerita."
              : chosen.length
                ? `Langkah ${chosen.length} sudah pas.`
                : ""
        }
      />
    </div>
  );
}

function MergeStoryBoard({ level, onMove, onMistake, onSolve }: LogicGameActions & { level: StoryLevel }) {
  const [chosen, setChosen] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const branches = level.branches!;
  const solved = chosen.length === level.steps.length;

  function canPick(stepIndex: number): boolean {
    const stepText = level.steps[stepIndex];
    const placedTexts = new Set(chosen.map((i) => level.steps[i]));

    for (const branch of branches) {
      const pos = branch.steps.indexOf(stepText);
      if (pos !== -1) {
        // Every earlier step in this branch must already be placed
        for (let i = 0; i < pos; i++) {
          if (!placedTexts.has(branch.steps[i])) return false;
        }
        return true;
      }
    }

    // Shared finale step: all branch steps must already be placed
    return branches.every((branch) => branch.steps.every((s) => placedTexts.has(s)));
  }

  function pick(stepIndex: number) {
    if (solved || chosen.includes(stepIndex)) return;
    if (!canPick(stepIndex)) {
      setWrong(true);
      onMistake();
      return;
    }
    const next = [...chosen, stepIndex];
    setChosen(next);
    setWrong(false);
    if (next.length === level.steps.length) onSolve();
    else onMove();
  }

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap gap-1.5 text-xs font-bold">
        {branches.map((b) => (
          <span key={b.actor} className="rounded-lg border border-[#A2CCBD] bg-[#E0F3EC] px-2 py-1 text-forest">
            Tokoh: {b.actor}
          </span>
        ))}
      </div>

      <ol aria-label="Urutan ceritamu" className={STORY_PANELS}>
        {level.steps.map((_, index) => {
          const pickedIndex = chosen[index];
          return (
            <li key={index} className={`${STORY_PAGE} ${pickedIndex === undefined ? EMPTY_PAGE : FILLED_PAGE}`}>
              <span aria-hidden="true" className={PAGE_NUMBER}>
                {index + 1}
              </span>
              {pickedIndex !== undefined ? <StoryPictureText text={level.steps[pickedIndex]} className="size-7" /> : index === chosen.length ? "Pilih kejadian berikutnya" : "Belum diisi"}
            </li>
          );
        })}
      </ol>

      <div role="group" aria-label="Kartu kejadian" className="grid grid-cols-2 gap-3 pb-1">
        {level.displayOrder.map((stepIndex) => {
          const isPlaced = chosen.includes(stepIndex);
          return (
            <button
              key={stepIndex}
              type="button"
              aria-disabled={isPlaced}
              onClick={() => pick(stepIndex)}
              className="min-h-11 cursor-pointer rounded-[15px] border-[2.5px] border-[#B5925B] bg-linear-to-b from-cream to-[#FFF4DB] px-2.5 py-2.5 text-center text-[13px] leading-snug font-extrabold text-ink shadow-[0_4px_0_#9D7943] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest aria-disabled:cursor-default aria-disabled:border-emerald-800/30 aria-disabled:from-emerald-50 aria-disabled:to-emerald-100 aria-disabled:text-emerald-900 aria-disabled:shadow-none"
            >
              <StoryPictureText text={level.steps[stepIndex]} />
            </button>
          );
        })}
      </div>

      <LogicFeedback
        wrong={wrong}
        message={
          solved
            ? "Dua jalur cerita berhasil bertemu!"
            : wrong
              ? "Selesaikan langkah awal tokohnya dulu sebelum pertemuan."
              : chosen.length
                ? `Langkah ${chosen.length} sudah pas.`
                : ""
        }
      />
    </div>
  );
}

function StandardOrderBoard({ level, onMove, onMistake, onSolve }: LogicGameActions & { level: StoryLevel }) {
  const [placed, setPlaced] = useState(0);
  const [wrong, setWrong] = useState(false);
  const solved = placed === level.steps.length;

  function pick(stepIndex: number) {
    if (solved || stepIndex < placed) return;
    if (stepIndex !== placed) {
      setWrong(true);
      onMistake();
      return;
    }

    const next = placed + 1;
    setPlaced(next);
    setWrong(false);
    if (next === level.steps.length) onSolve();
    else onMove();
  }

  return (
    <div className="flex flex-col gap-2.5">
      {level.clue ? (
        <div className="rounded-xl border border-[#A2CCBD] bg-[#E0F3EC] px-3 py-1.5 text-xs font-bold text-forest">
          {level.clue}
        </div>
      ) : null}

      {level.goalOutcome ? (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-950">
          Hasil Akhir: {level.goalOutcome}
        </div>
      ) : null}

      <ol aria-label="Urutan ceritamu" data-kiko-clue="story-slots" className={STORY_PANELS}>
        {level.steps.map((step, index) => (
          <li key={index} className={`${STORY_PAGE} ${index < placed ? FILLED_PAGE : EMPTY_PAGE}`}>
            <span aria-hidden="true" className={PAGE_NUMBER}>
              {index + 1}
            </span>
            {index < placed ? <StoryPictureText text={step} className="size-7" /> : index === placed ? "Pilih kejadian untuk langkah ini" : "Belum diisi"}
          </li>
        ))}
      </ol>

      <div role="group" aria-label="Kartu kejadian" className="grid grid-cols-2 gap-3 pb-1">
        {level.displayOrder.map((stepIndex) => {
          const isPlaced = stepIndex < placed;
          return (
            <button
              key={stepIndex}
              type="button"
              aria-disabled={isPlaced}
              data-kiko-target={`story-${stepIndex}`}
              aria-label={isPlaced ? `${level.steps[stepIndex]}, sudah disusun` : undefined}
              onClick={() => pick(stepIndex)}
              className="min-h-11 cursor-pointer rounded-[15px] border-[2.5px] border-[#B5925B] bg-linear-to-b from-cream to-[#FFF4DB] px-2.5 py-2.5 text-center text-[13px] leading-snug font-extrabold text-ink shadow-[0_4px_0_#9D7943] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest aria-disabled:cursor-default aria-disabled:border-emerald-800/30 aria-disabled:from-emerald-50 aria-disabled:to-emerald-100 aria-disabled:text-emerald-900 aria-disabled:shadow-none"
            >
              <StoryPictureText text={level.steps[stepIndex]} />
            </button>
          );
        })}
      </div>

      <LogicFeedback
        wrong={wrong}
        message={solved ? "Ceritanya sudah urut!" : wrong ? `Coba cari kejadian untuk langkah ${placed + 1}.` : placed ? `Langkah ${placed} sudah pas.` : ""}
      />
    </div>
  );
}
