"use client";

import { useState } from "react";
import type { StoryLevel } from "@/data/logic-levels";
import { LogicFeedback, type LogicGameActions } from "./logic-feedback";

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
      <ol aria-label="Urutan ceritamu" className="grid gap-1 rounded-xl border border-[#d8d8ed] bg-[#eeedf7] p-1.5">
        {level.steps.map((step, index) => {
          const isSlot = index === missingIndex;
          const isEmptySlot = isSlot && !filledMissing;
          return (
            <li
              key={`${index}-${step}`}
              className={`flex min-h-7 items-center gap-2 rounded-lg pr-2 pl-1.5 text-xs leading-tight font-bold ${
                isEmptySlot
                  ? "border border-dashed border-indigo-400 bg-indigo-50/90 text-indigo-900"
                  : isSlot && filledMissing
                    ? "border border-emerald-500/40 bg-emerald-50 text-emerald-950"
                    : "bg-white/80"
              }`}
            >
              <span
                aria-hidden="true"
                className={`font-display grid size-5 shrink-0 place-items-center rounded-full font-semibold ${
                  isEmptySlot ? "bg-indigo-200 text-indigo-950" : "bg-[#e0def1] text-indigo-950"
                }`}
              >
                {isEmptySlot ? "?" : index + 1}
              </span>
              {isEmptySlot ? "Pilih kejadian yang hilang" : step}
            </li>
          );
        })}
      </ol>

      <div role="group" aria-label="Kartu kejadian" className="grid gap-1.5">
        {choices.map((choice) => {
          const isChosenCorrect = filledMissing && choice === answer;
          return (
            <button
              key={choice}
              type="button"
              aria-disabled={filledMissing}
              aria-label={isChosenCorrect ? `${choice}, jawaban benar` : undefined}
              onClick={() => pickMissing(choice)}
              className={`min-h-11 cursor-pointer rounded-xl border px-3 py-1.5 text-left text-sm leading-tight font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-900 ${
                isChosenCorrect
                  ? "border-emerald-800/30 bg-emerald-50 text-emerald-900 shadow-none"
                  : "border-[#af9dcf] bg-[#faf7ff] text-[#423369] shadow-[0_2px_0_#d5c8ea] hover:bg-white aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:shadow-none"
              }`}
            >
              {choice}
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
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs leading-snug font-bold text-indigo-950">
          {level.clue}
        </div>
      ) : null}

      <div className="grid gap-1.5 rounded-xl border border-[#d8d8ed] bg-[#eeedf7] p-2">
        <div
          className={`flex min-h-8 items-center gap-2 rounded-lg px-2 py-1 text-xs font-bold ${
            solved
              ? "border border-emerald-500/40 bg-emerald-50 text-emerald-950"
              : "border border-dashed border-indigo-400 bg-white text-indigo-900"
          }`}
        >
          <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-extrabold text-indigo-900">SEBAB</span>
          <span>{solved ? cause : "Pilih kejadian penyebabnya"}</span>
        </div>
        <div className="flex min-h-8 items-center gap-2 rounded-lg bg-white/90 px-2 py-1 text-xs font-bold text-slate-900">
          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">AKIBAT</span>
          <span>{effect}</span>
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
              className={`min-h-11 cursor-pointer rounded-xl border px-3 py-1.5 text-left text-sm leading-tight font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-900 ${
                isAnswer
                  ? "border-emerald-800/30 bg-emerald-50 text-emerald-900 shadow-none"
                  : "border-[#af9dcf] bg-[#faf7ff] text-[#423369] shadow-[0_2px_0_#d5c8ea] hover:bg-white aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:shadow-none"
              }`}
            >
              {choice}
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
              className={`min-h-11 cursor-pointer rounded-xl border px-3 py-1.5 text-left text-sm leading-tight font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-900 ${
                isOdd
                  ? "border-rose-400 bg-rose-50 text-rose-900 line-through shadow-none"
                  : "border-[#af9dcf] bg-[#faf7ff] text-[#423369] shadow-[0_2px_0_#d5c8ea] hover:bg-white aria-disabled:cursor-default aria-disabled:border-emerald-800/30 aria-disabled:bg-emerald-50 aria-disabled:text-emerald-900 aria-disabled:shadow-none"
              }`}
            >
              {level.steps[stepIndex]}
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
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-950">
          {level.clue}
        </div>
      ) : null}

      <ol aria-label="Urutan ceritamu" className="grid gap-1 rounded-xl border border-[#d8d8ed] bg-[#eeedf7] p-1.5">
        {level.steps.map((_, index) => {
          const pickedIndex = chosen[index];
          return (
            <li key={index} className="flex min-h-7 items-center gap-2 rounded-lg bg-white/80 pr-2 pl-1.5 text-xs leading-tight font-bold">
              <span aria-hidden="true" className="font-display grid size-5 shrink-0 place-items-center rounded-full bg-[#e0def1] font-semibold text-indigo-950">
                {index + 1}
              </span>
              {pickedIndex !== undefined ? level.steps[pickedIndex] : index === chosen.length ? "Pilih kejadian untuk langkah ini" : "Belum diisi"}
            </li>
          );
        })}
      </ol>

      <div role="group" aria-label="Kartu kejadian" className="grid gap-1.5">
        {level.displayOrder.map((stepIndex) => {
          const isPlaced = chosen.includes(stepIndex);
          return (
            <button
              key={stepIndex}
              type="button"
              aria-disabled={isPlaced}
              onClick={() => pick(stepIndex)}
              className="min-h-11 cursor-pointer rounded-xl border border-[#af9dcf] bg-[#faf7ff] px-3 py-1.5 text-left text-sm leading-tight font-extrabold text-[#423369] shadow-[0_2px_0_#d5c8ea] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-900 aria-disabled:cursor-default aria-disabled:border-emerald-800/30 aria-disabled:bg-emerald-50 aria-disabled:text-emerald-900 aria-disabled:shadow-none"
            >
              {level.steps[stepIndex]}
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
          <span key={b.actor} className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-indigo-950">
            Tokoh: {b.actor}
          </span>
        ))}
      </div>

      <ol aria-label="Urutan ceritamu" className="grid gap-1 rounded-xl border border-[#d8d8ed] bg-[#eeedf7] p-1.5">
        {level.steps.map((_, index) => {
          const pickedIndex = chosen[index];
          return (
            <li key={index} className="flex min-h-7 items-center gap-2 rounded-lg bg-white/80 pr-2 pl-1.5 text-xs leading-tight font-bold">
              <span aria-hidden="true" className="font-display grid size-5 shrink-0 place-items-center rounded-full bg-[#e0def1] font-semibold text-indigo-950">
                {index + 1}
              </span>
              {pickedIndex !== undefined ? level.steps[pickedIndex] : index === chosen.length ? "Pilih kejadian berikutnya" : "Belum diisi"}
            </li>
          );
        })}
      </ol>

      <div role="group" aria-label="Kartu kejadian" className="grid gap-1.5">
        {level.displayOrder.map((stepIndex) => {
          const isPlaced = chosen.includes(stepIndex);
          return (
            <button
              key={stepIndex}
              type="button"
              aria-disabled={isPlaced}
              onClick={() => pick(stepIndex)}
              className="min-h-11 cursor-pointer rounded-xl border border-[#af9dcf] bg-[#faf7ff] px-3 py-1.5 text-left text-sm leading-tight font-extrabold text-[#423369] shadow-[0_2px_0_#d5c8ea] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-900 aria-disabled:cursor-default aria-disabled:border-emerald-800/30 aria-disabled:bg-emerald-50 aria-disabled:text-emerald-900 aria-disabled:shadow-none"
            >
              {level.steps[stepIndex]}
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
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-950">
          {level.clue}
        </div>
      ) : null}

      {level.goalOutcome ? (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-950">
          Hasil Akhir: {level.goalOutcome}
        </div>
      ) : null}

      <ol aria-label="Urutan ceritamu" className="grid gap-1 rounded-xl border border-[#d8d8ed] bg-[#eeedf7] p-1.5">
        {level.steps.map((step, index) => (
          <li key={step} className="flex min-h-7 items-center gap-2 rounded-lg bg-white/80 pr-2 pl-1.5 text-xs leading-tight font-bold">
            <span aria-hidden="true" className="font-display grid size-5 shrink-0 place-items-center rounded-full bg-[#e0def1] font-semibold text-indigo-950">
              {index + 1}
            </span>
            {index < placed ? step : index === placed ? "Pilih kejadian untuk langkah ini" : "Belum diisi"}
          </li>
        ))}
      </ol>

      <div role="group" aria-label="Kartu kejadian" className="grid gap-1.5">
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
              className="min-h-11 cursor-pointer rounded-xl border border-[#af9dcf] bg-[#faf7ff] px-3 py-1.5 text-left text-sm leading-tight font-extrabold text-[#423369] shadow-[0_2px_0_#d5c8ea] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-900 aria-disabled:cursor-default aria-disabled:border-emerald-800/30 aria-disabled:bg-emerald-50 aria-disabled:text-emerald-900 aria-disabled:shadow-none"
            >
              {level.steps[stepIndex]}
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
