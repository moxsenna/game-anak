"use client";

import { useState } from "react";
import { GameAssetIcon } from "@/components/game/assets";
import { brokenClues, checkAssignments, clueText, hatKey, type DetectiveLevel } from "@/lib/detective-rules";
import { SceneFrame, SceneKiko, SceneTile, SceneTray, toneAt, type SceneProps } from "../scene";
import { CluePicture, Thing } from "./detective-pictures";
import styles from "./detective-scene.module.css";

const RETRY_MS = 1400;
const DONE_MS = 1300;
const HINT = "Seret hadiah ke hewannya, atau ketuk keduanya.";
const HAT_HINT = "Tiap hewan: satu hadiah, satu topi.";
const FEEDBACK = {
  incomplete: "Bagikan hadiah ke semua hewan dulu ya.",
  duplicate: "Satu hadiah hanya boleh diberikan ke satu hewan.",
  incorrect: "Hmm, masih ada yang belum cocok dengan petunjuk. Coba cek lagi!",
  correct: "Semua hadiah sampai ke pemiliknya!",
};

/**
 * Notes with clues hang on the wall. The animals stand in the street and wait for their present.
 * More than four notes are pictures only (the sentence stays for screen readers), so the street still fits.
 * In some cases the animals also wear a hat. A hat goes to its place by itself, wherever it is dropped on the animal.
 */
export function DetectiveScene({ level, phase, starsEarned, onNext, onMove, onMistake, onSolve }: SceneProps<DetectiveLevel>) {
  const [given, setGiven] = useState<Record<string, string>>({});
  const [animal, setAnimal] = useState<string | null>(null);
  const [gift, setGift] = useState<string | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [message, setMessage] = useState(level.hats ? HAT_HINT : HINT);
  const playing = phase === "playing";
  const hats = level.hats ?? [];
  const things = new Map([...level.gifts, ...hats].map((item) => [item.id, item]));
  const isHat = (id: string) => hats.some((item) => item.id === id);
  /** Where a thing lies in `given`. */
  const placeOf = (thing: string, animalId: string) => isHat(thing) ? hatKey(animalId) : animalId;
  const total = level.animals.length * (hats.length ? 2 : 1);
  const hint = hats.length ? HAT_HINT : HINT;
  const broken = checked ? brokenClues(level, given) : [];
  const used = new Set(Object.values(given));

  function change(next: Record<string, string>) {
    setGiven(next);
    setGift(null);
    setAnimal(null);
    setChecked(false);
    setMessage(Object.keys(next).length === total ? "Semua sudah dapat. Periksa hadiahnya!" : hint);
    onMove();
  }

  function give(thing: string, animalId: string) {
    if (!playing) return;
    change({ ...Object.fromEntries(Object.entries(given).filter(([, item]) => item !== thing)), [placeOf(thing, animalId)]: thing });
  }

  function takeBack(animalId: string) {
    change(Object.fromEntries(Object.entries(given).filter(([key]) => key !== animalId && key !== hatKey(animalId))));
  }

  function check() {
    if (!playing) return;
    const result = checkAssignments(level, given);
    setMessage(result === "incomplete" && hats.length ? "Setiap hewan butuh satu hadiah dan satu topi." : result === "incorrect" && level.lies ? "Belum cocok. Ingat, hanya satu petunjuk yang keliru." : FEEDBACK[result]);
    if (result === "correct") onSolve(DONE_MS);
    else if (result !== "incomplete") {
      setChecked(true);
      onMistake(RETRY_MS);
    }
  }

  return (
    <SceneFrame
      world="detective"
      state={{ phase, starsEarned, onNext }}
      stage={{ className: styles.stage }}
      drag={{
        ghostClassName: styles.ghost,
        onDragPreview: setDragged,
        onDrop: give,
        preview: (id) => <Thing icon={things.get(id)!.icon} className="size-12" />,
      }}
      controls={
        <>
          {[level.gifts, hats].map((row, rowIndex) => row.length ? (
            <SceneTray key={rowIndex} className={`${styles.gifts} ${hats.length ? styles.withHats : ""}`}>
              {row.map((item, index) => (
                <SceneTile
                  key={item.id}
                  tone={toneAt(index)}
                  className={styles.gift}
                  dim={used.has(item.id)}
                  data-kiko-target={`gift-${item.id}`}
                  data-puzzle-drag={playing ? item.id : undefined}
                  data-dragged={dragged === item.id ? "" : undefined}
                  aria-label={`${rowIndex ? "" : "Hadiah "}${item.label}${used.has(item.id) ? ", sudah dibagikan" : ""}`}
                  aria-pressed={gift === item.id}
                  aria-disabled={!playing}
                  onClick={() => {
                    if (!playing) return;
                    if (animal) {
                      give(item.id, animal);
                      return;
                    }
                    setGift(gift === item.id ? null : item.id);
                    setMessage(gift === item.id ? hint : `${item.label} untuk siapa? Ketuk tokohnya.`);
                    onMove();
                  }}
                >
                  <Thing icon={item.icon} className={styles.tileIcon} />
                  <span>{item.label.replace(/^(Kado|Topi) /, "")}</span>
                </SceneTile>
              ))}
            </SceneTray>
          ) : null)}
          <SceneTile tone="green" className={styles.check} data-kiko-target="check-gifts" aria-disabled={!playing} onClick={check}>Periksa Hadiah</SceneTile>
        </>
      }
      status={message}
    >
      <section aria-labelledby="detective-clues" data-kiko-clue="detective-clues" className={styles.wall}>
        <h2 id="detective-clues"><GameAssetIcon token="🔎" className="size-6" /> Petunjuk Detektif{level.lies ? <span className={styles.lie}>1 petunjuk keliru</span> : null}</h2>
        <ul data-size={level.clues.length > (hats.length || level.gifts[0].icon.startsWith("box") ? 2 : 4) ? "icons" : level.clues.length > 2 ? "columns" : undefined}>
          {level.clues.map((clue) => {
            const isBroken = broken.includes(clue);
            return (
              <li key={clueText(level, clue)} data-broken={isBroken ? "" : undefined}>
                <span aria-hidden="true" className={styles.clue}><CluePicture puzzle={level} clue={clue} /></span>
                <span className={styles.sentence}>{clueText(level, clue)}</span>
                {isBroken ? <span className="sr-only">Belum cocok.</span> : null}
              </li>
            );
          })}
        </ul>
      </section>

      <div className={styles.street}>
        <SceneKiko phase={phase} size={84} className={styles.kiko} />
        <div role="group" aria-label="Tempat hadiah" className={styles.animals} data-happy={phase === "solved" ? "" : undefined}>
          {level.animals.map((item) => {
            const present = things.get(given[item.id]);
            const hat = things.get(given[hatKey(item.id)]);
            const missing = gift !== null && !given[placeOf(gift, item.id)];
            const has = [present ? `hadiah ${present.label}` : "", hat?.label ?? ""].filter(Boolean).join(", ");
            return (
              <button
                key={item.id}
                type="button"
                className={styles.animal}
                data-kiko-target={`animal-${item.id}`}
                data-puzzle-drop={playing ? item.id : undefined}
                data-waiting={missing ? "" : undefined}
                data-hatted={hats.length ? "" : undefined}
                aria-label={`${item.label}, ${has ? `${has}, ketuk untuk melepas` : "belum mendapat hadiah"}`}
                aria-pressed={animal === item.id}
                aria-disabled={!playing}
                onClick={() => {
                  if (!playing) return;
                  if (gift) give(gift, item.id);
                  else if (present || hat) takeBack(item.id);
                  else {
                    setAnimal(animal === item.id ? null : item.id);
                    setMessage(animal === item.id ? hint : `${item.label} mendapat apa? Ketuk hadiahnya.`);
                  }
                }}
              >
                {hats.length ? <span className={styles.head} data-filled={hat ? "" : undefined}>{hat ? <Thing icon={hat.icon} className={styles.hat} /> : null}</span> : null}
                <GameAssetIcon token={item.icon} className={styles.face} />
                <span className={styles.name}>{item.label}</span>
                <span className={styles.hands} data-filled={present ? "" : undefined}>
                  {present ? <Thing icon={present.icon} className={styles.held} /> : <span aria-hidden="true">?</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </SceneFrame>
  );
}
