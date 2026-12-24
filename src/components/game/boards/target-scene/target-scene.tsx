"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { ScenePhase } from "@/hooks/use-scene-phase";
import type { LevelStars, TargetLevelConfig } from "@/lib/game-types";
import { buildTower, type Brick, type CardSign, type TowerSelection } from "@/lib/target-tower";
import { GameAssetIcon } from "../../assets";
import { CountDots } from "../../count-dots";
import { DressedKiko } from "../../dressed-kiko";
import type { KikoPose } from "../../kiko-mascot";
import { PuzzleDragArea } from "../challenges/puzzle-drag-area";
import { SceneChip, SceneInfo, SceneResult, SceneStatus, SceneTray } from "../scene/scene-parts";
import styles from "./target-scene.module.css";

const POSES: Record<ScenePhase, KikoPose> = { playing: "berpikir", wrong: "kaget", solved: "merayakan", arrived: "merayakan" };
/** Up to this height the bricks show one line per number, so they can be counted. */
const COUNTABLE = 20;

export interface TargetSceneProps {
  level: TargetLevelConfig;
  selection: TowerSelection;
  phase: ScenePhase;
  starsEarned: LevelStars | null;
  /** Levels with two targets: which chest Kiko is climbing to. */
  chest: 1 | 2;
  usedCards: readonly number[];
  foundCombos: readonly string[];
  /** The chest stays shut when only one of several combinations is found. */
  chestOpens: boolean;
  /** Replaces the usual line under the cards. */
  note: string | null;
  onNext?: () => void;
  onTap: () => void;
  onAdd: (index: number, sign: CardSign) => void;
  onRemove: (index: number) => void;
  onFillBlank: (value: number | null) => void;
  onRestart: () => void;
}

const cardColor = (index: number) => styles[`color${index % 7}`];

function Canyon() {
  return (
    <svg className={styles.canyon} viewBox="0 0 390 330" preserveAspectRatio="none" aria-hidden="true">
      <circle cx="78" cy="96" r="40" fill="#FFF1B8" opacity=".9" />
      <path d="M0 150 36 92 78 96 98 146 150 132 176 74 236 70 262 138 318 120 342 60 390 64V330H0Z" fill="#F6C49A" opacity=".75" />
      <path d="M0 214 52 178 96 186 130 226 210 206 250 168 306 172 336 210 390 196V330H0Z" fill="#E99E6E" opacity=".85" />
      <path d="M0 286Q96 262 200 280T390 270V330H0Z" fill="#C9713F" />
    </svg>
  );
}

function Chest({ open }: { open: boolean }) {
  return (
    <svg className={styles.chest} viewBox="0 0 100 92" aria-hidden="true" stroke="#4E2707" strokeWidth="4" strokeLinejoin="round">
      {open ? (
        <>
          <path d="M14 48V26Q14 6 34 6H66Q86 6 86 26V48Z" fill="#7C4312" />
          <path d="M12 50Q26 28 40 40 50 24 62 38 78 28 88 50Z" fill="#FFD447" />
        </>
      ) : <path d="M10 48V38Q10 16 32 16H68Q90 16 90 38V48Z" fill="#C67A35" />}
      <path d="M10 48H90V82Q90 88 84 88H16Q10 88 10 82Z" fill="#B0652A" />
      <path d="M24 48V88M76 48V88" stroke="#F0B43A" strokeWidth="7" />
      <path d="M10 48H90" />
      <path d="M41 42H59V58Q59 66 50 66 41 66 41 58Z" fill="#FFD447" />
      {open ? null : <path d="M50 50V57" />}
    </svg>
  );
}

/** Every card is a brick as tall as its number. Kiko reaches the chest when the tower is exactly the target. */
export function TargetScene({
  level, selection, phase, starsEarned, chest, usedCards, foundCombos, chestOpens, note,
  onNext, onTap, onAdd, onRemove, onFillBlank, onRestart,
}: TargetSceneProps) {
  const { pool, fixedCards = [], requiredCount, allowSubtract, blankCard, blankChoices = [], secondTarget, distinctCombos = 1, bonusMinCards, beginner } = level;
  const [sign, setSign] = useState<CardSign>(1);
  const [dragged, setDragged] = useState<string | null>(null);

  useEffect(() => {
    for (const pose of ["kaget", "merayakan"]) new Image().src = `/mascots/kiko/kiko-${pose}.webp`;
  }, []);

  const playing = phase === "playing";
  const isWrong = phase === "wrong";
  const isDone = phase === "solved" || phase === "arrived";
  const isOpen = isDone && chestOpens;
  const target = chest === 2 && secondTarget !== undefined ? secondTarget : level.target;
  const count = selection.indices.length;
  const { bricks, sum, top } = buildTower(level, selection);
  // A tower above the chest zooms the view out, so its top is never cut off.
  const ceiling = Math.max(target, top);
  const percent = (value: number) => `${Math.max(0, value) / ceiling * 100}%`;

  function describe() {
    if (note) return note;
    const over = sum - target;
    if (isDone) return `Tepat ${target}! Peti terbuka.${bonusMinCards !== undefined && count <= bonusMinCards ? " Bonus hemat tercapai!" : ""}`;
    if (over === 0 && requiredCount !== undefined && count !== requiredCount) return `Tingginya pas, tapi harus pakai ${requiredCount} kartu.`;
    if (isWrong) return over > 0 ? `Kelebihan ${over}! Menaranya terlalu tinggi.` : `Masih kurang ${-over}. Coba kartu lain!`;
    if (over === 0) return "Kartu kosong juga harus dipakai. Lepas satu kartu dulu.";
    if (over > 0) return `Kelebihan ${over}. Pakai tombol − supaya turun.`;
    if (sum < 0) return "Kiko tidak bisa turun lagi. Pakai tombol +.";
    if (count + usedCards.length === pool.length) return "Kartunya habis. Ketuk kartu untuk melepasnya.";
    if (count === 0 && selection.blankValue === null) {
      return fixedCards.length ? `Menara sudah ${sum}. Naikkan sampai ${target}!` : `Susun menara setinggi ${target}!`;
    }
    return `Tinggi menara ${sum} dari ${target}.`;
  }

  function add(index: number) {
    if (playing && !usedCards.includes(index) && !selection.indices.includes(index)) onAdd(index, allowSubtract ? sign : 1);
  }

  function renderBrick({ kind, index, value, from, to, isMinus }: Brick) {
    const isLast = selection.last === (kind === "blank" ? "blank" : index) && kind !== "fixed";
    const className = `${styles.brick} ${kind === "card" ? cardColor(index) : kind === "blank" ? styles.magic : styles.stone}`;
    const shared = {
      className,
      "data-minus": isMinus ? "" : undefined,
      "data-wrong": isWrong && isLast ? "" : undefined,
      style: { bottom: percent(from), height: percent(to - from), "--units": ceiling <= COUNTABLE ? value : 1 } as CSSProperties,
    };
    const label = <span className={styles.brickValue}>{isMinus ? "−" : ""}{value}</span>;
    if (kind === "fixed" || !playing) return <span key={`${kind}-${index}`} {...shared}>{label}</span>;
    return (
      <button key={`${kind}-${index}`} type="button" {...shared} aria-label={`Lepas angka ${value}`} onClick={() => kind === "blank" ? onFillBlank(null) : onRemove(index)}>
        {label}
      </button>
    );
  }

  return (
    <PuzzleDragArea
      className={styles.scene}
      ghostClassName={styles.ghost}
      onDragPreview={setDragged}
      onDrop={(item, place) => {
        if (place !== "tower" || !playing) return;
        const [kind, number] = item.split(":");
        if (kind === "blank") onFillBlank(Number(number));
        else add(Number(number));
      }}
      preview={(item) => {
        const [kind, number] = item.split(":");
        return kind === "blank" ? number : pool[Number(number)];
      }}
    >
      {requiredCount !== undefined || distinctCombos > 1 || bonusMinCards !== undefined || secondTarget !== undefined ? (
        <SceneInfo>
          {secondTarget !== undefined ? <SceneChip icon="🎯">{chest === 1 ? `Peti 1 dari 2. Berikutnya ${secondTarget}` : `Peti 2 dari 2. Peti ${level.target} sudah terbuka`}</SceneChip> : null}
          {distinctCombos > 1 ? (
            <SceneChip icon="🔎">
              <span>Kombinasi: {foundCombos.length} / {distinctCombos}</span>
              {foundCombos.map((combo) => <span key={combo} className={styles.combo}>{combo.split(",").join(" + ").replaceAll("+ -", "− ")}</span>)}
            </SceneChip>
          ) : null}
          {requiredCount !== undefined ? <SceneChip icon="🎯">Pakai tepat {requiredCount} kartu ({count}/{requiredCount})</SceneChip> : null}
          {bonusMinCards !== undefined ? <SceneChip icon="💎">Bonus hemat: paling banyak {bonusMinCards} kartu</SceneChip> : null}
        </SceneInfo>
      ) : null}

      <div className={styles.stage} data-puzzle-drop={playing ? "tower" : undefined}>
        <Canyon />
        <div className={styles.climb} data-tower>
          <div className={styles.line} style={{ bottom: percent(target) }} aria-hidden="true" />
          <div className={styles.cliff} style={{ height: percent(target) }}>
            <Chest open={isOpen} />
            {isOpen ? <span className={styles.gems} aria-hidden="true">{[0, 1, 2, 3, 4].map((gem) => <i key={gem}><GameAssetIcon token="💎" className="size-6" /></i>)}</span> : null}
            <span className={styles.sign} data-kiko-clue="number-goal"><span className="sr-only">Target </span>{target}</span>
          </div>
          <div className={styles.kiko} data-state={isDone ? "happy" : phase} style={{ bottom: percent(sum) }} aria-hidden="true">
            <DressedKiko pose={POSES[phase]} size={92} className="size-full!" />
          </div>
          <div className={styles.tower}>{bricks.map(renderBrick)}</div>
          <span className={styles.height} data-state={isDone ? "right" : phase} style={{ bottom: percent(sum) }}><span className="sr-only">Tinggi menara </span>{sum}</span>
        </div>
      </div>

      <div className={styles.counter}>
        <div className={styles.hand}>
          {phase === "arrived" && starsEarned !== null ? <div className={styles.result}><SceneResult stars={starsEarned} onNext={onNext} /></div> : null}
          <div className={styles.controls} data-hidden={phase === "arrived" ? "" : undefined}>
            {allowSubtract ? (
              <div className={styles.signs} role="group" aria-label="Kartu berikutnya">
                {([[1, "+ Naik"], [-1, "− Turun"]] as const).map(([value, label]) => (
                  <button key={value} type="button" aria-pressed={sign === value} onClick={() => {
                    onTap();
                    setSign(value);
                  }}>{label}</button>
                ))}
              </div>
            ) : null}
            {blankCard ? (
              <div className={styles.blank} role="group" aria-label="Isi kartu kosong">
                <span>Kartu kosong</span>
                {blankChoices.map((value) => {
                  const isChosen = selection.blankValue === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      className={`${styles.card} ${styles.magic}`}
                      data-puzzle-drag={playing && !isChosen ? `blank:${value}` : undefined}
                      data-dragged={dragged === `blank:${value}` ? "" : undefined}
                      aria-label={isChosen ? `Kosongkan kartu dari ${value}` : `Isi kartu kosong dengan ${value}`}
                      aria-pressed={isChosen}
                      aria-disabled={!playing}
                      onClick={() => {
                        if (playing) onFillBlank(isChosen ? null : value);
                      }}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <SceneTray>
              {pool.map((value, index) => {
                const isPlaced = selection.indices.includes(index);
                const isUsed = usedCards.includes(index);
                return (
                  <button
                    key={index}
                    type="button"
                    className={`${styles.card} ${cardColor(index)}`}
                    data-kiko-target={`card-${index}`}
                    data-puzzle-drag={playing && !isPlaced && !isUsed ? `card:${index}` : undefined}
                    data-dragged={dragged === `card:${index}` ? "" : undefined}
                    data-used={isUsed ? "" : undefined}
                    aria-label={isUsed ? `Kartu angka ${value} sudah dipakai` : `${isPlaced ? "Lepas" : "Pilih"} kartu angka ${value}`}
                    aria-pressed={isPlaced}
                    aria-disabled={!playing || isUsed}
                    onClick={() => {
                      if (!playing || isUsed) return;
                      if (isPlaced) onRemove(index);
                      else add(index);
                    }}
                  >
                    {isPlaced && allowSubtract ? (selection.signs[index] === -1 ? "−" : "+") : ""}{value}
                    {beginner ? <CountDots value={value} /> : null}
                  </button>
                );
              })}
            </SceneTray>
          </div>
        </div>
        <SceneStatus wrong={isWrong}>{describe()}</SceneStatus>
        {secondTarget !== undefined ? <button type="button" className={styles.restart} data-hidden={chest === 2 && playing ? undefined : ""} onClick={onRestart}>Ulangi dari Peti 1</button> : null}
      </div>
    </PuzzleDragArea>
  );
}
