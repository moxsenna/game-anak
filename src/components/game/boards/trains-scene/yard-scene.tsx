"use client";

import { useState, type CSSProperties } from "react";
import type { TrainsLevel } from "@/lib/challenge-rules";
import { freeCars, isNextInTrain, moveCar, solveYard, startYard, type YardPlace, type YardState } from "@/lib/trains-rules";
import { Locomotive, SceneChip, SceneFrame, SceneKiko, SceneTextButton, type SceneProps } from "../scene";
import { Carriage, CarriageGhost, OrderSign } from "./train-parts";
import styles from "./trains-scene.module.css";

const WRONG_MS = 900;
const STUCK_MS = 2200;
const DEPART_MS = 2500;
const HINT = "Gerbong ini mau ke rel mana?";

/** Carriages come in one by one. They go straight to the train, or wait on a siding where the last one in leaves first. */
export function YardScene({ level, phase, starsEarned, onNext, onMove, onMistake, onSolve }: SceneProps<TrainsLevel>) {
  const sidings = level.sidings ?? [];
  const [yard, setYard] = useState<YardState>(() => startYard(level));
  const [picked, setPicked] = useState<string | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const [message, setMessage] = useState(HINT);
  const playing = phase === "playing";
  const free = freeCars(yard);
  // The next carriage that comes in is ready, so most moves are one tap.
  const selected = picked !== null && free.includes(picked) ? picked : free[0] ?? null;
  const name = (id: string) => level.cars.find((car) => car.id === id)!.label;
  const trackName = (place: YardPlace) => place === "train" ? "Rel berangkat" : sidings.length > 1 ? `Rel simpan ${place + 1}` : "Rel simpan";

  function startOver() {
    setYard(startYard(level));
    setPicked(null);
    setMessage(HINT);
  }

  function send(car: string | null, target: string) {
    if (!playing || car === null) return;
    const to: YardPlace = target === "train" ? "train" : Number(target);
    // Dropped back on the track it came from.
    if (to !== "train" && yard.sidings[to].includes(car)) return;
    const next = moveCar(level, yard, { car, to });
    setPicked(null);
    if (!next) {
      onMove();
      setMessage(yard.arriving[0] !== car ? "Dari rel simpan, gerbong hanya bisa berangkat." : `${trackName(to)} sudah penuh. Pilih rel lain.`);
      return;
    }
    if (to === "train" && !isNextInTrain(level, yard, car)) {
      setMessage(level.clues ? `${name(car)} belum gilirannya. Baca lagi petunjuknya.` : `Belum gilirannya. Yang berangkat sekarang ${name(level.target[yard.train.length])}.`);
      onMistake(WRONG_MS);
      return;
    }
    setYard(next);
    if (next.train.length === level.target.length) {
      setMessage("Lengkap! Keretanya berangkat!");
      onSolve(DEPART_MS);
    } else if (!solveYard(level, next)) {
      setMessage("Gerbongnya saling menghalangi. Kita ulang dari awal, ya.");
      onMistake(STUCK_MS, startOver);
    } else {
      onMove();
      setMessage(to === "train" ? `${name(car)} tersambung! Siapa berikutnya?` : `${name(car)} menunggu di ${trackName(to).toLowerCase()}.`);
    }
  }

  /** Where a carriage stands, as CSS variables. Sidings fill from their closed end on the right. */
  function spot(id: string): { track: string; where: string; style: CSSProperties } {
    const inTrain = yard.train.indexOf(id);
    if (inTrain >= 0) return { track: "train", where: `sudah tersambung, urutan ${inTrain + 1}`, style: { "--index": inTrain } as CSSProperties };
    const side = yard.sidings.findIndex((siding) => siding.includes(id));
    if (side >= 0) return { track: String(side), where: `di ${trackName(side).toLowerCase()}`, style: { "--index": yard.sidings[side].indexOf(id), "--end": `${(side + 1) * 100 / sidings.length}cqw` } as CSSProperties };
    return { track: "arriving", where: `datang urutan ${yard.arriving.indexOf(id) + 1}`, style: { "--index": yard.arriving.indexOf(id) } as CSSProperties };
  }

  const describeTrack = (place: YardPlace) => {
    const cars = place === "train" ? yard.train : yard.sidings[place];
    return `${trackName(place)}. ${cars.length ? `Isi: ${cars.map(name).join(", ")}.` : "Kosong."}${place === "train" ? "" : ` Muat ${sidings[place]} gerbong.`}${selected ? ` Kirim ${name(selected)} ke sini.` : ""}`;
  };

  return (
    <SceneFrame
      world="trains"
      state={{ phase, starsEarned, onNext }}
      className={styles.scene}
      stage={{ className: styles.stage }}
      drag={{
        ghostClassName: styles.ghost,
        magnet: 30,
        onDragStart: setPicked,
        onDragPreview: setDragged,
        onDrop: send,
        preview: (id) => <CarriageGhost level={level} id={id} />,
      }}
      controls={<SceneChip icon="🚂">Tersambung: {yard.train.length} dari {level.target.length}</SceneChip>}
      status={message}
      footer={
        <SceneTextButton
          away={yard.arriving.length === level.cars.length || !playing}
          onClick={() => {
            onMove();
            startOver();
          }}
        >
          Ulangi langsir
        </SceneTextButton>
      }
    >
      <OrderSign level={level} departed={yard.train.length} />

      <div
        className={styles.shunt}
        data-leaving={phase === "solved" ? "" : undefined}
        style={{ "--count": level.cars.length } as CSSProperties}
        role="group"
        aria-label="Halaman langsir"
      >
        {(["train", ...sidings.keys()] as YardPlace[]).map((place) => (
          <button
            key={place}
            type="button"
            className={styles.track}
            data-track={place === "train" ? "train" : "siding"}
            data-puzzle-drop={playing ? place : undefined}
            aria-label={describeTrack(place)}
            aria-disabled={!playing}
            style={place === "train" ? undefined : { "--room": sidings[place], "--from": `${place * 100 / sidings.length}cqw`, "--wide": `${100 / sidings.length}cqw` } as CSSProperties}
            onClick={() => send(selected, String(place))}
          >
            {place === "train" ? null : <span aria-hidden="true" className={styles.trackName}>{trackName(place)}</span>}
          </button>
        ))}
        <span aria-hidden="true" className={styles.track} data-track="arriving" />
        <div className={styles.shuntEngine}>
          <SceneKiko phase={phase} pose={playing ? "menyapa" : undefined} size={64} className={styles.kiko} />
          <Locomotive className={styles.loco} />
        </div>
        {level.cars.map((car) => {
          const { id, label, weight } = car;
          const { track, where, style } = spot(id);
          const isFree = free.includes(id);
          return (
            <Carriage
              key={id}
              level={level}
              car={car}
              data-track={track === "train" || track === "arriving" ? track : "siding"}
              data-kiko-target={`car-${id}`}
              data-puzzle-drag={playing && isFree ? id : undefined}
              data-puzzle-drop={playing && track !== "arriving" ? track : undefined}
              data-dragged={dragged === id ? "" : undefined}
              data-lifted={playing && selected === id ? "" : undefined}
              data-blocked={!isFree && track !== "train" ? "" : undefined}
              aria-label={`Gerbong ${label}, ${where}${weight === undefined ? "" : `, berat ${weight}`}${isFree || track === "train" ? "" : ", masih terhalang"}`}
              aria-pressed={playing && selected === id}
              aria-disabled={!playing || !isFree}
              style={style}
              onClick={() => {
                if (!playing) return;
                if (isFree) {
                  onMove();
                  setPicked(id);
                  setMessage(HINT);
                } else if (track === "train") {
                  send(selected, track);
                } else {
                  setMessage(`${label} masih terhalang gerbong lain.`);
                }
              }}
            />
          );
        })}
      </div>
    </SceneFrame>
  );
}
