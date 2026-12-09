"use client";

import { useState } from "react";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { GameAssetIcon } from "@/components/game/assets";
import { TactileButton } from "@/components/ui/tactile-button";
import { swapNeighbors, type TrainsLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import { PuzzleDragArea } from "./puzzle-drag-area";
import styles from "./challenge-board.module.css";

export function TrainsBoard({ level, onMove, onMistake, onSolve }: { level: TrainsLevel } & LogicGameActions) {
  const [order, setOrder] = useState(() => level.cars.map(({ id }) => id));
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [message, setMessage] = useState("");
  const solved = order.every((id, index) => id === level.target[index]);
  const exhausted = moves === level.moveLimit && !solved;
  const cars = new Map(level.cars.map((car) => [car.id, car]));

  function selectCar(index: number) {
    if (selected === null || index === selected) {
      onMove();
      setSelected(selected === null ? index : null);
      setMessage(selected === null ? "Pilih gerbong tepat di sebelahnya untuk ditukar." : "");
      return;
    }

    exchangeCars(selected, index);
  }

  function exchangeCars(first: number, second: number) {
    if (first === second) return;
    onMove();
    const next = swapNeighbors(order, first, second);
    if (!next) {
      setMessage("Hanya gerbong yang berdampingan yang bisa ditukar.");
      setSelected(second);
      return;
    }

    setSelected(null);
    setOrder(next);
    setMoves(moves + 1);
    if (next.every((id, position) => id === level.target[position])) {
      setMessage("Urutan gerbong sudah tepat!");
      onSolve();
    } else if (moves + 1 === level.moveLimit) {
      setMessage("Jatah tukar habis. Yuk ulangi susunan dari awal!");
      onMistake();
    } else {
      setMessage("");
    }
  }

  function restart() {
    setOrder(level.cars.map(({ id }) => id));
    setSelected(null);
    setMoves(0);
    setMessage("");
    onMove();
  }

  return (
    <PuzzleDragArea
      onDrop={(from, to) => exchangeCars(order.indexOf(from), order.indexOf(to))}
      preview={(id) => {
        const icon = cars.get(id)?.icon;
        return icon ? <GameAssetIcon token={icon} className="size-7" /> : undefined;
      }}
    >
      <PuzzleSurface className="grid gap-2 p-3 text-center">
        <h2 className="font-display text-base font-bold">Urutan Tujuan</h2>
        <ol className={styles.trainTrack}>
          <li aria-hidden="true" className="inline-flex items-center">
            <GameAssetIcon token="🚂" className="size-7" />
          </li>
          {level.target.map((id, idx) => (
            <li
              key={id}
              className="flex flex-col items-center rounded-xl border border-emerald-900/15 bg-white px-2 py-1 shadow-2xs"
            >
              <GameAssetIcon token={cars.get(id)!.icon} className="size-7" />
              <span className="text-[10px] font-extrabold text-[var(--muted)]">{idx + 1}</span>
              <span className="sr-only">{cars.get(id)!.label}</span>
            </li>
          ))}
        </ol>
      </PuzzleSurface>

      <p className="text-center text-xs font-bold text-[var(--muted)]">
        Seret atau ketuk dua gerbong yang bersebelahan untuk menukar tempatnya.
      </p>

      <PuzzleTray label="Gerbongmu">
        <div className={styles.trainTrack}>
          <span aria-hidden="true" className="inline-flex items-center">
            <GameAssetIcon token="🚂" className="size-7" />
          </span>
          {order.map((id, index) => {
            const isMatched = id === level.target[index];
            const isSelected = selected === index;
            return (
              <PuzzleChoice
                key={id}
                tutorialTarget={`car-${id}`}
                label={`Gerbong ${cars.get(id)!.label}${isMatched ? ", posisi sudah tepat" : ""}`}
                className="flex-col gap-0.5 px-2.5 py-1.5 text-2xl"
                state={isSelected ? "selected" : isMatched ? "correct" : "default"}
                dragId={solved || exhausted ? undefined : id}
                dropId={solved || exhausted ? undefined : id}
                onPick={solved || exhausted ? undefined : () => selectCar(index)}
              >
                <span aria-hidden="true" className="inline-flex items-center">
                  <GameAssetIcon token={cars.get(id)!.icon} className="size-7" />
                </span>
                <span className="inline-flex items-center text-[10px] font-extrabold leading-none">
                  {isMatched ? <GameAssetIcon token="✓" className="size-3 text-emerald-700" /> : index + 1}
                </span>
                <span className="sr-only">{cars.get(id)!.label}</span>
              </PuzzleChoice>
            );
          })}
        </div>
      </PuzzleTray>

      <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-bold">
        <span className="rounded-full bg-white/90 px-3 py-1.5 border border-slate-200">
          Sisa tukar: <strong>{level.moveLimit - moves}</strong>
        </span>
        {exhausted ? (
          <TactileButton size="sm" onClick={restart}>
            Ulangi Susunan ↻
          </TactileButton>
        ) : moves > 0 && !solved ? (
          <PuzzleChoice className="px-3 text-xs" onPick={restart}>
            Ulangi susunan
          </PuzzleChoice>
        ) : null}
      </div>
      <LogicFeedback message={message} wrong={exhausted} />
    </PuzzleDragArea>
  );
}
