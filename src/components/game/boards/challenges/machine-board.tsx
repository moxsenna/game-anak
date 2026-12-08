"use client";

import { useState } from "react";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { machineResult, sameSignals, type MachineCard, type MachineLevel, type MachineSignal, type MachineTrait } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";

const TRAITS: Record<MachineTrait, { icon: string; label: string }> = {
  daun: { icon: "🍃", label: "daun" }, bintang: { icon: "⭐", label: "bintang" },
  garis: { icon: "▤", label: "garis" }, titik: { icon: "⠿", label: "titik" },
};
const SIGNALS: Record<MachineSignal, { icon: string; label: string }> = {
  lampu: { icon: "💡", label: "lampu menyala" }, bel: { icon: "🔔", label: "bel berbunyi" },
};

function Traits({ traits }: { traits: readonly MachineTrait[] }) {
  return <span>{traits.map((trait) => <span key={trait} className="inline-block px-1"><span aria-hidden="true">{TRAITS[trait].icon} </span>{TRAITS[trait].label}</span>)}</span>;
}

function Signals({ signals }: { signals: readonly MachineSignal[] }) {
  return signals.length === 0 ? "Tidak ada reaksi" : signals.map((signal) => (
    <span key={signal} className="block"><span aria-hidden="true">{SIGNALS[signal].icon} </span>{SIGNALS[signal].label}</span>
  ));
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
      <PuzzleSurface className="p-3">
        <h2 className="font-display text-base font-bold">Aturan mesin</h2>
        <ul className="grid gap-1.5 text-sm font-semibold">
          {level.rules.map((rule) => (
            <li key={rule.signal}>
              Jika ada {rule.traits.map((trait) => `${TRAITS[trait].icon} ${TRAITS[trait].label}`).join(rule.match === "any" ? " atau " : " dan ")}, {SIGNALS[rule.signal].label}.
            </li>
          ))}
        </ul>
      </PuzzleSurface>
      <div className="text-center text-sm font-bold">
        {task.direction === "predict" ? <>Kartu masuk <Traits traits={task.card.traits} /></> : <>Hasil yang diminta <Signals signals={task.result} /></>}
      </div>
      <PuzzleTray label={task.direction === "predict" ? "Pilih hasil mesin" : "Pilih kartu masuk"}>
        {task.direction === "predict" ? task.options.map((signals, index) => (
          <PuzzleChoice key={signals.join("-")} state={state(index)} onPick={attempt?.correct ? undefined : () => pick(index, task.card, signals)}>
            <span><Signals signals={signals} /></span>
          </PuzzleChoice>
        )) : task.options.map((card, index) => (
          <PuzzleChoice key={card.id} state={state(index)} onPick={attempt?.correct ? undefined : () => pick(index, card, task.result)}>
            <Traits traits={card.traits} />
          </PuzzleChoice>
        ))}
      </PuzzleTray>
      <LogicFeedback message={attempt ? attempt.correct ? "Reaksi mesinnya tepat!" : "Coba baca lagi setiap aturan mesin." : ""} wrong={attempt?.correct === false} />
    </div>
  );
}
