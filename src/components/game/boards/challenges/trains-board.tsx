"use client";

import { useState } from "react";
import { PuzzleChoice, PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { GameAssetIcon } from "@/components/game/assets";
import { TactileButton } from "@/components/ui/tactile-button";
import { swapNeighbors, type TrainsLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import { PuzzleDragArea } from "./puzzle-drag-area";
import styles from "./challenge-board.module.css";

const CAR_COLORS = [styles.piece4, styles.piece2, styles.piece1, styles.piece3, styles.piece5];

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
      className={styles.trainBoard}
      onDrop={(from, to) => exchangeCars(order.indexOf(from), order.indexOf(to))}
      preview={(id) => {
        const icon = cars.get(id)?.icon;
        return icon ? <GameAssetIcon token={icon} className="size-7" /> : undefined;
      }}
    >
      <section data-kiko-clue="train-order" aria-labelledby="train-target" className={styles.trainTarget}>
        <h2 id="train-target" className="font-display text-base font-bold text-forest">Urutan Tujuan</h2>
        <div className={styles.trainScroll} tabIndex={0} role="region" aria-label="Rel urutan tujuan">
        <ol className={styles.trainTrack}>
          <li aria-hidden="true" className="inline-flex items-center">
            <GameAssetIcon token="🚂" className="size-7" />
          </li>
          {level.target.map((id, idx) => (
            <li
              key={id}
              className={`${styles.trainCar} ${CAR_COLORS[idx % CAR_COLORS.length]} flex flex-col items-center justify-center`}
            >
              <GameAssetIcon token={cars.get(id)!.icon} className="size-7" />
              <span className="font-display text-xs font-bold">{idx + 1}</span>
              <span className="sr-only">{cars.get(id)!.label}</span>
            </li>
          ))}
        </ol>
        </div>
      </section>

      <p className="text-center text-xs font-bold text-[var(--muted)]">
        Seret atau ketuk dua gerbong yang bersebelahan untuk menukar tempatnya.
      </p>

      <PuzzleTray label="Gerbongmu">
        <div className={styles.trainScroll} tabIndex={0} role="region" aria-label="Rel gerbongmu">
          <div className={styles.trainTrack}>
          <span aria-hidden="true" className="inline-flex shrink-0 items-center">
            <GameAssetIcon token="🚂" className="size-11" />
          </span>
          {order.map((id, index) => {
            const isMatched = id === level.target[index];
            const isSelected = selected === index;
            const color = CAR_COLORS[level.target.indexOf(id) % CAR_COLORS.length];
            return (
              <button
                type="button"
                key={id}
                data-kiko-target={`car-${id}`}
                aria-label={`Gerbong ${cars.get(id)!.label}${isMatched ? ", posisi sudah tepat" : ""}`}
                className={`${styles.trainCar} ${color} font-display grid shrink-0 cursor-pointer place-content-center place-items-center gap-0.5 font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest disabled:cursor-default`}
                aria-pressed={isSelected}
                data-puzzle-drag={solved || exhausted ? undefined : id}
                data-puzzle-drop={solved || exhausted ? undefined : id}
                disabled={solved || exhausted}
                onClick={() => selectCar(index)}
              >
                <GameAssetIcon token={cars.get(id)!.icon} className="size-7" />
                <span aria-hidden="true" className="text-[11px] leading-none">
                  {isMatched ? <GameAssetIcon token="✓" className="size-3" /> : index + 1}
                </span>
              </button>
            );
          })}
          </div>
        </div>
      </PuzzleTray>

      <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-bold">
        <span className="rounded-full bg-white/90 px-3 py-1.5 border border-sand">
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
