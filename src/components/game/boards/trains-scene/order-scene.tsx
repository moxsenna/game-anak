"use client";

import { useState, type CSSProperties } from "react";
import type { TrainsLevel } from "@/lib/challenge-rules";
import { moveTrain, trainUnits } from "@/lib/trains-rules";
import { Locomotive, SceneChip, SceneFrame, SceneKiko, SceneTextButton, type SceneProps } from "../scene";
import { Carriage, CarriageGhost, OrderSign } from "./train-parts";
import styles from "./trains-scene.module.css";

const RESET_MS = 1500;
const DEPART_MS = 2500;

const TEXTS = {
  next: { left: "Sisa tukar", idle: "Tukar dua gerbong yang bersebelahan.", picked: "Pilih gerbong tepat di sebelahnya untuk ditukar.", out: "Jatah tukar habis." },
  any: { left: "Sisa tukar", idle: "Derek bisa menukar dua gerbong mana saja.", picked: "Derek siap. Pilih gerbong untuk bertukar tempat.", out: "Jatah tukar habis." },
  turn: { left: "Sisa putar", idle: "Pilih ujung rombongan yang mau diputar.", picked: "Pilih ujung satunya. Semua di antaranya ikut berputar.", out: "Jatah putar habis." },
};

/** One move changes the order: neighbours swap, the crane swaps any two, or the turntable reverses a group. */
export function OrderScene({ level, phase, starsEarned, onNext, onMove, onMistake, onSolve }: SceneProps<TrainsLevel>) {
  const move = level.move === "any" || level.move === "turn" ? level.move : "next";
  const text = TEXTS[move];
  const [order, setOrder] = useState(() => level.cars.map(({ id }) => id));
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ from: string; to?: string } | null>(null);
  const [moves, setMoves] = useState(0);
  const [moved, setMoved] = useState<readonly string[]>([]);
  const [message, setMessage] = useState(text.idle);
  const playing = phase === "playing";

  const units = trainUnits(level, order);
  const unitOf = (id: string) => units.find((unit) => unit.includes(id)) ?? [];
  const between = (first: string, second: string) => {
    const [from, to] = [units.indexOf(unitOf(first)), units.indexOf(unitOf(second))].sort((a, b) => a - b);
    return units.slice(from, to + 1).flat();
  };
  const active = drag?.from ?? selected;
  const lifted = active === null ? [] : unitOf(active);
  // The plate of the turntable lies under the carriages that turn, or that are about to.
  const plate = move !== "turn" ? [] : active !== null ? drag?.to ? between(drag.from, drag.to) : lifted : moved;
  const span = (ids: readonly string[]) => ({ "--index": Math.min(...ids.map((id) => order.indexOf(id))), "--span": ids.length }) as CSSProperties;

  function startOver() {
    setOrder(level.cars.map(({ id }) => id));
    setSelected(null);
    setMoves(0);
    setMoved([]);
    setMessage(text.idle);
  }

  function pick(id: string) {
    if (!playing) return;
    if (selected !== null && !lifted.includes(id)) {
      exchange(selected, id);
      return;
    }
    onMove();
    setSelected(selected === null ? id : null);
    setMessage(selected === null ? text.picked : text.idle);
  }

  function exchange(first: string, second: string) {
    if (!playing || unitOf(first).includes(second)) return;
    onMove();
    const next = moveTrain(level, order, first, second);
    if (!next) {
      setMessage("Hanya gerbong yang berdampingan yang bisa ditukar.");
      setSelected(second);
      return;
    }
    setSelected(null);
    setMoved(move === "turn" ? between(first, second) : [...unitOf(first), ...unitOf(second)]);
    setOrder(next);
    setMoves(moves + 1);
    if (next.every((id, position) => id === level.target[position])) {
      setMessage("Tepat! Keretanya berangkat!");
      onSolve(DEPART_MS);
    } else if (moves + 1 === level.moveLimit) {
      setMessage(`${text.out} Keretanya kembali ke susunan awal.`);
      onMistake(RESET_MS, startOver);
    } else {
      setMessage(text.idle);
    }
  }

  return (
    <SceneFrame
      world="trains"
      state={{ phase, starsEarned, onNext }}
      className={styles.scene}
      stage={{ className: styles.stage }}
      drag={{
        ghostClassName: styles.ghost,
        magnet: 34,
        onDragStart: () => setSelected(null),
        onDragPreview: (from, to) => setDrag(from === null ? null : { from, to }),
        onDrop: exchange,
        preview: (id) => <CarriageGhost level={level} id={id} />,
      }}
      controls={<SceneChip icon="🚃">{text.left}: {level.moveLimit - moves}</SceneChip>}
      status={message}
      footer={
        <SceneTextButton
          away={moves === 0 || !playing}
          onClick={() => {
            onMove();
            startOver();
          }}
        >
          Ulangi susunan
        </SceneTextButton>
      }
    >
      <OrderSign level={level} order={order} />

      <div className={styles.yard}>
        <div className={styles.train} data-move={move} data-leaving={phase === "solved" ? "" : undefined} style={{ "--count": order.length } as CSSProperties} role="group" aria-label="Rel gerbongmu">
          {move === "any" ? (
            <span aria-hidden="true" className={styles.crane}>
              <span className={styles.hook} data-busy={lifted.length ? "" : undefined} style={lifted.length ? span(lifted) : undefined} />
            </span>
          ) : null}
          {plate.length ? <span aria-hidden="true" className={styles.plate} style={span(plate)} /> : null}
          <div className={styles.engine}>
            <SceneKiko phase={phase} pose={playing ? "menyapa" : undefined} size={84} className={styles.kiko} />
            <Locomotive className={styles.loco} />
          </div>
          {/* The buttons keep their place in the page, so the focus stays on a carriage while it moves. */}
          {level.cars.map((car) => {
            const { id, label, weight } = car;
            const index = order.indexOf(id);
            // Clue levels do not say which carriages are right, the clues do.
            const isMatched = !level.clues && id === level.target[index];
            const unit = unitOf(id);
            const partner = unit.length > 1 ? unit.filter((other) => other !== id).map((other) => level.cars.find((item) => item.id === other)!.label).join(" dan ") : "";
            return (
              <Carriage
                key={id}
                level={level}
                car={car}
                mark={isMatched ? "✓" : index + 1}
                data-kiko-target={`car-${id}`}
                data-puzzle-drag={playing ? id : undefined}
                data-puzzle-drop={playing ? id : undefined}
                data-dragged={drag && lifted.includes(id) ? "" : undefined}
                data-lifted={selected !== null && lifted.includes(id) ? "" : undefined}
                data-chained={unit.indexOf(id) > 0 ? "" : undefined}
                data-hop={moved.includes(id) ? moves % 2 ? "odd" : "even" : undefined}
                aria-label={`Gerbong ${label}, urutan ${index + 1}${weight === undefined ? "" : `, berat ${weight}`}${partner ? `, dirantai dengan ${partner}` : ""}${isMatched ? ", posisi sudah tepat" : ""}`}
                aria-pressed={selected !== null && lifted.includes(id)}
                aria-disabled={!playing}
                style={{ "--index": index } as CSSProperties}
                onClick={() => pick(id)}
              />
            );
          })}
        </div>
      </div>
    </SceneFrame>
  );
}
