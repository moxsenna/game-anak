import type { ComponentProps } from "react";
import { GameAssetIcon } from "@/components/game/assets";
import type { TrainCar, TrainClue, TrainsLevel } from "@/lib/challenge-rules";
import { describeClue, matchesClue } from "@/lib/trains-rules";
import { Locomotive, SceneSign, toneAt, toneClass } from "../scene";
import styles from "./trains-scene.module.css";

/**
 * With a picture of the order, the colour belongs to the number on the sign.
 * With clues the colour says nothing, otherwise it would give the answer away.
 */
export function carTone(level: TrainsLevel, id: string) {
  return toneClass(toneAt(level.clues ? level.cars.findIndex((car) => car.id === id) : level.target.indexOf(id)));
}

/** A carriage on the rails. The scene adds the position and what a tap does. */
export function Carriage({ level, car, mark, className = "", ...props }: ComponentProps<"button"> & {
  level: TrainsLevel;
  car: TrainCar;
  /** Under the picture. The weight takes this place when there is one. */
  mark?: number | "✓";
}) {
  return (
    <button type="button" {...props} className={`${styles.car} ${carTone(level, car.id)} ${className}`}>
      <CarriageFace car={car} mark={mark} />
    </button>
  );
}

function CarriageFace({ car, mark }: { car: TrainCar; mark?: number | "✓" }) {
  return (
    <>
      <GameAssetIcon token={car.icon} className={styles.icon} />
      {car.weight !== undefined ? <span aria-hidden="true" className={styles.weight}>{car.weight}</span>
        : mark !== undefined ? <span aria-hidden="true" className={styles.mark}>{mark === "✓" ? <GameAssetIcon token="✓" className="size-4" /> : mark}</span> : null}
    </>
  );
}

/** What hangs under the finger while a carriage is dragged. */
export function CarriageGhost({ level, id }: { level: TrainsLevel; id: string }) {
  return <span className={`${styles.car} ${carTone(level, id)}`}><CarriageFace car={level.cars.find((car) => car.id === id)!} /></span>;
}

const CLUE_WORDS = { first: "paling depan", last: "paling belakang", before: "di depan", next: "tepat di depan" };

function Clue({ level, clue }: { level: TrainsLevel; clue: TrainClue }) {
  if (!("car" in clue)) return <span>{describeClue(level, clue)}</span>;
  const picture = (id: string) => <GameAssetIcon token={level.cars.find((car) => car.id === id)!.icon} className={styles.clueIcon} />;
  return (
    <>
      <span className="sr-only">{describeClue(level, clue)}</span>
      <span aria-hidden="true" className={styles.clue}>{picture(clue.car)} {CLUE_WORDS[clue.kind]} {"other" in clue ? picture(clue.other) : null}</span>
    </>
  );
}

/** The order that has to leave: as a picture, or as clues that are ticked off when they are true. */
export function OrderSign({ level, order, departed = 0 }: {
  level: TrainsLevel;
  /** The train as it stands now, once every carriage is in it. */
  order?: readonly string[];
  /** How many carriages have been coupled already. */
  departed?: number;
}) {
  const { clues, cars, target } = level;
  return (
    <SceneSign data-kiko-clue="train-order" aria-labelledby="train-target" className={styles.sign}>
      <h2 id="train-target">{clues ? "Petunjuk Masinis" : "Urutan Tujuan"}</h2>
      {clues ? (
        <ul className={styles.clues} data-many={clues.length > 3 ? "" : undefined}>
          {clues.map((clue) => {
            const isTrue = order !== undefined && matchesClue(level, order, clue);
            return (
              <li key={describeClue(level, clue)} data-true={isTrue ? "" : undefined}>
                <Clue level={level} clue={clue} />
                {isTrue ? <span className="sr-only">, sudah cocok</span> : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <ol>
          <li aria-hidden="true"><Locomotive className={styles.signLoco} /></li>
          {target.map((id, index) => {
            const car = cars.find((item) => item.id === id)!;
            return (
              <li key={id} className={`${styles.signCar} ${carTone(level, id)}`} data-departed={index < departed ? "" : undefined}>
                <GameAssetIcon token={car.icon} className={styles.icon} />
                <span aria-hidden="true">{index + 1}</span>
                <span className="sr-only">{car.label}</span>
              </li>
            );
          })}
        </ol>
      )}
    </SceneSign>
  );
}
