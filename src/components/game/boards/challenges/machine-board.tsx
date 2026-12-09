"use client";

import { useState } from "react";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { GameAssetIcon } from "@/components/game/assets";
import { machineResult, sameSignals, type MachineCard, type MachineLevel, type MachineSignal, type MachineTrait } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";

const TRAITS: Record<MachineTrait, { icon: string; label: string }> = {
  daun: { icon: "🍃", label: "Daun" },
  bintang: { icon: "⭐", label: "Bintang" },
  garis: { icon: "▤", label: "Garis" },
  titik: { icon: "⠿", label: "Titik" },
};
const SIGNALS: Record<MachineSignal, { icon: string; label: string }> = {
  lampu: { icon: "💡", label: "Lampu menyala" },
  bel: { icon: "🔔", label: "Bel berbunyi" },
};

function TraitBadges({ traits }: { traits: readonly MachineTrait[] }) {
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
      {traits.map((trait) => (
        <span
          key={trait}
          className="inline-flex items-center gap-1 rounded-lg border border-amber-700/20 bg-white px-2 py-0.5 text-xs font-extrabold text-amber-950 shadow-2xs"
        >
          <GameAssetIcon token={TRAITS[trait].icon} className="size-4" />
          <span>{TRAITS[trait].label}</span>
        </span>
      ))}
    </span>
  );
}

function SignalBadges({ signals }: { signals: readonly MachineSignal[] }) {
  if (signals.length === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">
        <GameAssetIcon token="🔕" className="size-4" /> Tidak ada reaksi
      </span>
    );
  }
  return (
    <span className="inline-flex flex-col items-center gap-1">
      {signals.map((signal) => (
        <span key={signal} className="inline-flex items-center gap-1 text-xs font-extrabold">
          <GameAssetIcon token={SIGNALS[signal].icon} className="size-4" />
          <span>{SIGNALS[signal].label}</span>
        </span>
      ))}
    </span>
  );
}

export function MachineBoard({ level, onMove, onMistake, onSolve }: { level: MachineLevel } & LogicGameActions) {
  const [attempt, setAttempt] = useState<{ index: number; correct: boolean }>();
  const { task } = level;

  function pick(index: number, card: MachineCard, expected: readonly MachineSignal[]) {
    const correct = sameSignals(machineResult(level.rules, card), expected);
    onMove();
    setAttempt({ index, correct });
    if (correct) onSolve();
    else onMistake();
  }

  function state(index: number) {
    if (attempt?.index !== index) return "default";
    return attempt.correct ? "correct" : "incorrect";
  }

  return (
    <div className="grid gap-3">
      <PuzzleSurface className="p-3.5">
        <h2 className="font-display mb-2 flex items-center gap-1.5 text-base font-bold">
          <GameAssetIcon token="⚙️" className="size-5" /> Panel Aturan Mesin
        </h2>
        <ul className="grid gap-2 text-sm font-semibold">
          {level.rules.map((rule) => (
            <li
              key={rule.signal}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-900/10 bg-white px-2.5 py-2"
            >
              <span className="flex flex-wrap items-center gap-1">
                <span>Jika</span>
                {rule.traits.map((trait, idx) => (
                  <span key={trait} className="inline-flex items-center gap-1">
                    {idx > 0 ? (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-900 uppercase">
                        {rule.match === "any" ? "atau" : "dan"}
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-bold">
                      <GameAssetIcon token={TRAITS[trait].icon} className="size-3.5" /> {TRAITS[trait].label.toLowerCase()}
                    </span>
                  </span>
                ))}
              </span>
              <span className="inline-flex items-center gap-1 font-extrabold text-emerald-900">
                <span aria-hidden="true" className="inline-flex items-center gap-1">➔ <GameAssetIcon token={SIGNALS[rule.signal].icon} className="size-4" /></span>
                <span>{SIGNALS[rule.signal].label}</span>
              </span>
            </li>
          ))}
        </ul>
      </PuzzleSurface>

      <div className="rounded-2xl border-2 border-amber-700/20 bg-amber-50/90 p-3 text-center">
        <p className="mb-1.5 text-xs font-extrabold tracking-wide text-amber-900 uppercase">
          {task.direction === "predict" ? "Kartu Masuk ke Mesin" : "Hasil Mesin yang Diminta"}
        </p>
        {task.direction === "predict" ? (
          <TraitBadges traits={task.card.traits} />
        ) : (
          <SignalBadges signals={task.result} />
        )}
      </div>

      <PuzzleTray label={task.direction === "predict" ? "Pilih hasil mesin" : "Pilih kartu masuk"}>
        {task.direction === "predict"
          ? task.options.map((signals, index) => (
              <PuzzleChoice
                key={signals.join("-") || "none"}
                tutorialTarget={`reaction-${signals.join("-")}`}
                state={state(index)}
                className="min-h-13 px-3 py-2"
                onPick={attempt?.correct ? undefined : () => pick(index, task.card, signals)}
              >
                <SignalBadges signals={signals} />
              </PuzzleChoice>
            ))
          : task.options.map((card, index) => (
              <PuzzleChoice
                key={card.id}
                state={state(index)}
                className="min-h-13 px-3 py-2"
                onPick={attempt?.correct ? undefined : () => pick(index, card, task.result)}
              >
                <TraitBadges traits={card.traits} />
              </PuzzleChoice>
            ))}
      </PuzzleTray>

      <LogicFeedback
        message={
          attempt
            ? attempt.correct
              ? "Reaksi mesinnya tepat!"
              : "Coba cek lagi satu per satu aturan di panel mesin."
            : ""
        }
        wrong={attempt?.correct === false}
      />
    </div>
  );
}
