"use client";

import { useState } from "react";
import { TactileButton } from "@/components/ui/tactile-button";
import styles from "./challenge-board.module.css";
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
      <span className="inline-flex items-center gap-1 rounded-lg bg-cream-warm px-2 py-1 text-xs font-bold text-muted">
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
    if (attempt?.index !== index) return "amber";
    return attempt.correct ? "success" : "danger";
  }

  return (
    <div className="grid gap-3">
      <section data-kiko-clue="machine-rule" aria-labelledby="machine-rules" className={styles.machine}>
        <h2 id="machine-rules" className="font-display mb-2 flex items-center justify-center gap-1.5 text-base font-bold text-[var(--gold-top)]">
          <GameAssetIcon token="⚙️" className="size-5" /> Panel Aturan Mesin
        </h2>
        <ul className="grid gap-2 text-sm font-semibold">
          {level.rules.map((rule) => (
            <li
              key={rule.signal}
              className={`${styles.rule} flex flex-wrap items-center justify-between gap-1.5`}
            >
              <span className="flex flex-wrap items-center gap-1">
                <span className="font-display text-xs font-bold text-[var(--gold-top)]"><span aria-hidden="true">IF</span><span className="sr-only">Jika</span></span>
                {rule.traits.map((trait, idx) => (
                  <span key={trait} className="inline-flex items-center gap-1">
                    {idx > 0 ? (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-900 uppercase">
                        {rule.match === "any" ? "atau" : "dan"}
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1 rounded-md bg-cream-warm px-1.5 py-0.5 text-xs font-bold text-[var(--accent-ink)]">
                      <GameAssetIcon token={TRAITS[trait].icon} className="size-3.5" /> {TRAITS[trait].label.toLowerCase()}
                    </span>
                  </span>
                ))}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-cream">
                <span aria-hidden="true" className="inline-flex items-center gap-1">→ <span className="font-display text-[var(--gold-top)]">THEN</span> <GameAssetIcon token={SIGNALS[rule.signal].icon} className="size-4" /></span>
                <span className="sr-only">maka </span><span>{SIGNALS[rule.signal].label}</span>
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-3 mb-1.5 text-center text-xs font-extrabold tracking-wide text-[var(--gold-top)] uppercase">
          {task.direction === "predict" ? "Kartu Masuk ke Mesin" : "Hasil Mesin yang Diminta"}
        </p>
        <div data-kiko-clue="machine-input" className="flex flex-wrap items-center justify-center gap-2">
          {task.direction === "predict" ? <TraitBadges traits={task.card.traits} /> : attempt?.correct ? (
            <TraitBadges traits={task.options[attempt.index].traits} />
          ) : (
            <span className="font-display rounded-xl border-2 border-dashed border-[var(--gold-top)] bg-cream/10 px-3 py-0.5 text-lg">?</span>
          )}
          <span aria-hidden="true" className="font-display text-xl text-[var(--gold-top)]">→</span>
          {task.direction === "reverse" ? <SignalBadges signals={task.result} /> : attempt?.correct ? (
            <SignalBadges signals={task.options[attempt.index]} />
          ) : (
            <span className="font-display rounded-xl border-2 border-dashed border-[var(--gold-top)] bg-cream/10 px-3 py-0.5 text-lg">?</span>
          )}
        </div>
      </section>

      <div role="group" aria-label={task.direction === "predict" ? "Pilih hasil mesin" : "Pilih kartu masuk"} className="grid grid-cols-2 gap-2.5 pb-1">
        {task.direction === "predict"
          ? task.options.map((signals, index) => (
              <TactileButton
                key={signals.join("-") || "none"}
                data-kiko-target={`reaction-${signals.join("-")}`}
                variant={state(index)}
                disabled={attempt?.correct}
                className="min-h-13 min-w-0 px-1.5 py-2"
                onClick={() => pick(index, task.card, signals)}
              >
                <SignalBadges signals={signals} />
              </TactileButton>
            ))
          : task.options.map((card, index) => (
              <TactileButton
                key={card.id}
                variant={state(index)}
                disabled={attempt?.correct}
                className="min-h-13 min-w-0 px-1.5 py-2"
                onClick={() => pick(index, card, task.result)}
              >
                <TraitBadges traits={card.traits} />
              </TactileButton>
            ))}
      </div>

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
