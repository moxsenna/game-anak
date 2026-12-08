"use client";

import { useState } from "react";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { swapNeighbors, type TrainsLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import { PuzzleDragArea } from "./puzzle-drag-area";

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
      setMessage(selected === null ? "Pilih gerbong di sebelahnya." : "");
      return;
    }

    exchangeCars(selected, index);
  }

  function exchangeCars(first: number, second: number) {
    if (first === second) return;
    onMove();
    const next = swapNeighbors(order, first, second);
    if (!next) {
      setMessage("Gerbong yang ditukar harus berdampingan.");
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
      setMessage("Jatah tukar habis. Coba lagi dengan urutan langkah yang berbeda.");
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
    <PuzzleDragArea onDrop={(from, to) => exchangeCars(order.indexOf(from), order.indexOf(to))} preview={(id) => cars.get(id)?.icon}>
      <PuzzleSurface className="grid gap-2 p-3 text-center">
        <h2 className="font-display text-base font-bold">Urutan tujuan</h2>
        <ol className="flex flex-wrap justify-center gap-2">
          {level.target.map((id) => <li key={id} className="text-2xl"><span aria-hidden="true">{cars.get(id)!.icon}</span><span className="sr-only">{cars.get(id)!.label}</span></li>)}
        </ol>
      </PuzzleSurface>
      <p className="text-center text-sm font-semibold">Seret ke gerbong di sebelahnya, atau ketuk kedua gerbong.</p>
      <PuzzleTray label="Gerbongmu">
        {order.map((id, index) => (
          <PuzzleChoice key={id} label={`Gerbong ${cars.get(id)!.label}`} className="text-2xl" state={selected === index ? "selected" : "default"}
            dragId={id} dropId={id} onPick={solved || exhausted ? undefined : () => selectCar(index)}>
            <span aria-hidden="true">{cars.get(id)!.icon}</span><span className="sr-only">{cars.get(id)!.label}</span>
          </PuzzleChoice>
        ))}
      </PuzzleTray>
      <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-bold">
        <p>Jatah tukar tersisa {level.moveLimit - moves}</p>
        {moves > 0 && !solved ? <PuzzleChoice onPick={restart}>Ulangi susunan</PuzzleChoice> : null}
      </div>
      <LogicFeedback message={message} wrong={exhausted} />
    </PuzzleDragArea>
  );
}
