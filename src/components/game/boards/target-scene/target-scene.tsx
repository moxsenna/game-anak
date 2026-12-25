"use client";

import { useState, type CSSProperties } from "react";
import type { ScenePhase } from "@/hooks/use-scene-phase";
import type { LevelStars, TargetLevelConfig } from "@/lib/game-types";
import { buildTower, type Brick, type CardSign, type TowerSelection } from "@/lib/target-tower";
import { GameAssetIcon } from "../../assets";
import { CountDots } from "../../count-dots";
import { SceneChip, SceneFrame, SceneKiko, SceneTextButton, SceneTray, toneAt, toneClass, TreasureChest } from "../scene";
import styles from "./target-scene.module.css";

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

/** Every card is a brick as tall as its number. Kiko reaches the chest when the tower is exactly the target. */
export function TargetScene({
  level, selection, phase, starsEarned, chest, usedCards, foundCombos, chestOpens, note,
  onNext, onTap, onAdd, onRemove, onFillBlank, onRestart,
}: TargetSceneProps) {
  const { pool, fixedCards = [], requiredCount, allowSubtract, blankCard, blankChoices = [], secondTarget, distinctCombos = 1, bonusMinCards, beginner } = level;
  const [sign, setSign] = useState<CardSign>(1);
  const [dragged, setDragged] = useState<string | null>(null);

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
    const className = `${styles.brick} ${toneClass(kind === "card" ? toneAt(index) : kind === "blank" ? "berry" : "stone")}`;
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
    <SceneFrame
      world="target"
      state={{ phase, starsEarned, onNext }}
      className={styles.scene}
      stage={{ className: styles.stage, "data-puzzle-drop": playing ? "tower" : undefined }}
      drag={{
        onDragPreview: setDragged,
        onDrop: (item, place) => {
          if (place !== "tower" || !playing) return;
          const [kind, number] = item.split(":");
          if (kind === "blank") onFillBlank(Number(number));
          else add(Number(number));
        },
        preview: (item) => {
          const [kind, number] = item.split(":");
          return kind === "blank" ? number : pool[Number(number)];
        },
      }}
      info={requiredCount !== undefined || distinctCombos > 1 || bonusMinCards !== undefined || secondTarget !== undefined ? (
        <>
          {secondTarget !== undefined ? <SceneChip icon="🎯">{chest === 1 ? `Peti 1 dari 2. Berikutnya ${secondTarget}` : `Peti 2 dari 2. Peti ${level.target} sudah terbuka`}</SceneChip> : null}
          {distinctCombos > 1 ? (
            <SceneChip icon="🔎">
              <span>Kombinasi: {foundCombos.length} / {distinctCombos}</span>
              {foundCombos.map((combo) => <span key={combo} className={styles.combo}>{combo.split(",").join(" + ").replaceAll("+ -", "− ")}</span>)}
            </SceneChip>
          ) : null}
          {requiredCount !== undefined ? <SceneChip icon="🎯">Pakai tepat {requiredCount} kartu ({count}/{requiredCount})</SceneChip> : null}
          {bonusMinCards !== undefined ? <SceneChip icon="💎">Bonus hemat: paling banyak {bonusMinCards} kartu</SceneChip> : null}
        </>
      ) : null}
      controls={
        <>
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
                    className={`${styles.card} ${toneClass("berry")}`}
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
          <SceneTray className={styles.cards}>
            {pool.map((value, index) => {
              const isPlaced = selection.indices.includes(index);
              const isUsed = usedCards.includes(index);
              return (
                <button
                  key={index}
                  type="button"
                  className={`${styles.card} ${toneClass(toneAt(index))}`}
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
        </>
      }
      status={describe()}
      footer={secondTarget !== undefined ? <SceneTextButton away={chest !== 2 || !playing} onClick={onRestart}>Ulangi dari Peti 1</SceneTextButton> : null}
    >
      <div className={styles.climb} data-tower>
        <div className={styles.line} style={{ bottom: percent(target) }} aria-hidden="true" />
        <div className={styles.cliff} style={{ height: percent(target) }}>
          <TreasureChest open={isOpen} className={styles.chest} />
          {isOpen ? <span className={styles.gems} aria-hidden="true">{[0, 1, 2, 3, 4].map((gem) => <i key={gem}><GameAssetIcon token="💎" className="size-6" /></i>)}</span> : null}
          <span className={styles.sign} data-kiko-clue="number-goal"><span className="sr-only">Target </span>{target}</span>
        </div>
        <SceneKiko phase={phase} size={92} className={`${styles.kiko} ${isDone ? styles.atChest : ""}`} style={{ bottom: percent(sum) }} />
        <div className={styles.tower}>{bricks.map(renderBrick)}</div>
        <span className={styles.height} data-state={isDone ? "right" : phase} style={{ bottom: percent(sum) }}><span className="sr-only">Tinggi menara </span>{sum}</span>
      </div>
    </SceneFrame>
  );
}
