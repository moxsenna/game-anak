"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { ScenePhase } from "@/hooks/use-scene-phase";
import { otherSide, weigh, type BalanceBlock, type BalanceMove, type BlockRef, type Side } from "@/lib/balance-rules";
import type { BalanceLevelConfig, LevelStars } from "@/lib/game-types";
import { GameAssetIcon, getGameAssetLabel } from "../../assets";
import { CountDots } from "../../count-dots";
import { DressedKiko } from "../../dressed-kiko";
import type { KikoPose } from "../../kiko-mascot";
import { PuzzleDragArea } from "../challenges/puzzle-drag-area";
import { SceneChip, SceneInfo, SceneResult, SceneStatus, SceneTray } from "../scene/scene-parts";
import styles from "./balance-scene.module.css";

const POSES: Record<ScenePhase, KikoPose> = { playing: "berpikir", wrong: "kaget", solved: "merayakan", arrived: "merayakan" };
const FRUIT = { left: "🍎", right: "🍊", choice: "🍐" } as const;
const SIDE_NAME: Record<Side, string> = { left: "kiri", right: "kanan" };

export interface BalanceSceneProps {
  level: BalanceLevelConfig;
  move: BalanceMove;
  phase: ScenePhase;
  starsEarned: LevelStars | null;
  onNext?: () => void;
  onTap: () => void;
  /** `side` is set when the block was dropped on that pan. */
  onPlace: (value: number, side?: Side) => void;
  onRemove: (slot: number) => void;
  onMoveBlock: (block: BlockRef) => void;
  onSwapBlock: (block: BlockRef, value: number) => void;
}

const sameBlock = (a: BlockRef | null, b: BlockRef) => a?.side === b.side && a.index === b.index;
const readBlock = (text: string): BlockRef => {
  const [, side, index] = text.split(":");
  return { side: side as Side, index: Number(index) };
};

function Weight({ value, fruit, dots }: { value: number; fruit: string; dots?: boolean }) {
  return (
    <>
      <span aria-hidden="true"><GameAssetIcon token={fruit} className="size-[1.1em]" /></span>
      <span>{value}</span>
      {dots ? <CountDots value={value} /> : null}
    </>
  );
}

function Orchard() {
  return (
    <svg className={styles.orchard} viewBox="0 0 390 300" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 120Q80 30 170 104T390 70V300H0Z" fill="#9AD8A4" opacity=".65" />
      <path d="M0 190Q110 120 220 176T390 160V300H0Z" fill="#7ED08B" />
      {[[34, 150], [96, 176], [300, 150], [356, 172]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-4 0H4V34H-4Z" fill="#8C531E" />
          <ellipse cy="-14" rx="25" ry="26" fill="#4FAF63" />
          <g fill="#F0564A"><circle cx="-10" cy="-20" r="3.5" /><circle cx="8" cy="-26" r="3.5" /><circle cx="3" cy="-6" r="3.5" /><circle cx="-12" cy="-3" r="3.5" /></g>
        </g>
      ))}
      <path d="M0 232Q100 204 210 228T390 220V300H0Z" fill="#62BF72" />
    </svg>
  );
}

/** Full-screen scale: every block that lands tips it, so a wrong answer shows what was wrong. */
export function BalanceScene({
  level, move, phase, starsEarned, onNext, onTap, onPlace, onRemove, onMoveBlock, onSwapBlock,
}: BalanceSceneProps) {
  const { mode = "fill", choices, replaceableSide, mysteryLabel = "🎁", clueScale, beginner, showSums = true } = level;
  const [held, setHeld] = useState<BlockRef | null>(null);
  /** Swap levels: the child may pick the new block before the old one. */
  const [heldChoice, setHeldChoice] = useState<number | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);

  useEffect(() => {
    for (const pose of ["kaget", "merayakan"]) new Image().src = `/mascots/kiko/kiko-${pose}.webp`;
  }, []);

  const playing = phase === "playing";
  const isWrong = phase === "wrong";
  const isBalanced = phase === "solved" || phase === "arrived";
  const { pans, left, right } = weigh(level, move);
  const difference = right - left;
  const angle = difference === 0 ? 0 : Math.sign(difference) * Math.min(17, 5 + Math.abs(difference) * 1.6);
  const canMove = mode === "move" || mode === "either";
  const canSwap = mode === "replace" || mode === "either";
  const swappable = (side: Side) => canSwap && (!replaceableSide || replaceableSide === side);
  const isHeld = playing ? held : null;
  const mystery = getGameAssetLabel(mysteryLabel).toLowerCase();
  const hidesSums = !showSums || mode === "mystery" || mode === "two-scales";

  function describeMistake() {
    if (mode === "mystery") return `Kalau ${move.slots[0]}, sisi kiri jadi terlalu ${left > right ? "berat" : "ringan"}!`;
    if (move.moved) return "Belum sama berat. Coba balok lain!";
    const side: Side = move.swapped?.side ?? (level.slotSide === "left" ? "left" : "right");
    const isHeavy = side === "left" ? left > right : right > left;
    return `Sisi ${SIDE_NAME[side]} terlalu ${isHeavy ? "berat" : "ringan"}!`;
  }

  function describeTask() {
    if (mode === "mystery") return `Berapa berat ${mystery}?`;
    if (mode === "move") return "Pindahkan satu balok ke sisi lain";
    if (heldChoice !== null) return `Ketuk balok yang mau diganti dengan ${heldChoice}`;
    if (mode === "replace") return isHeld ? "Pilih balok penggantinya" : "Ketuk balok yang mau diganti";
    if (mode === "either") {
      if (!isHeld) return "Pindahkan atau ganti satu balok";
      return swappable(isHeld.side) ? "Ketuk sisi lain atau balok pengganti" : "Ketuk sisi lain untuk memindahkan";
    }
    if (level.slotSide === "both") return "Isi sisi kiri dan kanan";
    return level.slotCount === 2 ? "Isi dua tempat kosong" : "Seret atau ketuk balok ke timbangan";
  }

  function letGo() {
    setHeld(null);
    setHeldChoice(null);
  }

  function drop(item: string, target: string) {
    letGo();
    if (item.startsWith("choice:")) {
      const value = choices[Number(item.slice(7))];
      if (target.startsWith("block:")) onSwapBlock(readBlock(target), value);
      else if (!canSwap) onPlace(value, target as Side);
      return;
    }
    const block = readBlock(item);
    const side = target.startsWith("block:") ? readBlock(target).side : target;
    if (canMove && side !== block.side) onMoveBlock(block);
  }

  function choose(value: number) {
    if (!playing) return;
    if (!canSwap) return onPlace(value);
    if (isHeld && swappable(isHeld.side)) {
      letGo();
      onSwapBlock(isHeld, value);
      return;
    }
    onTap();
    setHeld(null);
    setHeldChoice(heldChoice === value ? null : value);
  }

  function tapBlock(block: BlockRef) {
    if (!playing) return;
    if (mode === "move") return onMoveBlock(block);
    if (heldChoice !== null && swappable(block.side)) {
      letGo();
      onSwapBlock(block, heldChoice);
      return;
    }
    onTap();
    setHeldChoice(null);
    setHeld(sameBlock(held, block) ? null : block);
  }

  function renderBlock(block: BalanceBlock, side: Side): ReactNode {
    const { kind, value, index, origin } = block;
    if (kind === "mystery") {
      return (
        <span className={styles.weight} data-kind="mystery" role="img" aria-label={`Benda misterius: ${mystery}`}>
          <GameAssetIcon token={mysteryLabel} className="size-[1.5em]" />
          {mode === "mystery" ? <span aria-hidden="true">{move.slots[0] ?? "?"}</span> : null}
        </span>
      );
    }
    if (value === null) {
      return <span className={`${styles.weight} ${styles.empty}`}><span aria-hidden="true">?</span><span className="sr-only">Tempat kosong</span></span>;
    }
    const state = kind === "fixed" ? undefined : isBalanced ? "right" : isWrong ? "wrong" : "placed";
    const fruit = kind === "slot" || kind === "swapped" ? FRUIT.choice : FRUIT[origin];
    const content = <Weight value={value} fruit={fruit} dots={beginner} />;
    if (kind === "slot" && playing) {
      return <button type="button" className={styles.weight} data-state={state} aria-label={`Lepas angka ${value}`} onClick={() => onRemove(index)}>{content}</button>;
    }
    const ref = { side: origin, index };
    if (kind === "fixed" && playing && (canMove || swappable(side))) {
      const id = `block:${side}:${index}`;
      return (
        <button
          type="button"
          className={styles.weight}
          data-held={sameBlock(isHeld, ref) ? "" : undefined}
          data-dragged={dragged === id ? "" : undefined}
          data-puzzle-drag={canMove ? id : undefined}
          data-puzzle-drop={swappable(side) ? id : undefined}
          aria-label={`Balok ${value} di sisi ${SIDE_NAME[side]}`}
          aria-pressed={canSwap ? sameBlock(isHeld, ref) : undefined}
          onClick={() => tapBlock(ref)}
        >
          {content}
        </button>
      );
    }
    return <span className={styles.weight} data-state={state}>{content}</span>;
  }

  function renderPan(side: Side) {
    const isTarget = canMove && canSwap && isHeld !== null && isHeld.side === otherSide(side);
    return (
      <div className={styles.pan} data-side={side} data-puzzle-drop={playing ? side : undefined}>
        <svg className={styles.ropes} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M50 0 4 100M50 0 96 100" fill="none" stroke="#7C4312" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className={styles.weights} data-balance-weights>
          {pans[side].map((block) => <div key={`${block.kind}-${block.origin}-${block.index}`}>{renderBlock(block, side)}</div>)}
          {isTarget ? (
            <div>
              <button type="button" className={`${styles.weight} ${styles.empty} ${styles.target}`} aria-label={`Pindahkan ke sisi ${SIDE_NAME[side]}`} onClick={() => {
                setHeld(null);
                onMoveBlock(isHeld);
              }}>
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          ) : null}
        </div>
        <div className={styles.dish} aria-hidden="true" />
        {hidesSums && !isBalanced ? null : <div className={styles.total}><span className="sr-only">Jumlah sisi {SIDE_NAME[side]}: </span>{side === "left" ? left : right}</div>}
      </div>
    );
  }

  const renderClue = (tokens: readonly (number | string)[]) => tokens.map((token, index) => (
    <span key={index} className={styles.clueTerm}>
      {index ? <b>+</b> : null}
      {typeof token === "number" ? <b className={styles.clueNumber}>{token}</b> : <GameAssetIcon token={token} title={getGameAssetLabel(token)} className="size-7" />}
    </span>
  ));

  return (
    <PuzzleDragArea
      className={styles.scene}
      ghostClassName={styles.ghost}
      onDragPreview={setDragged}
      onDrop={drop}
      preview={(item) => {
        if (item.startsWith("choice:")) return <Weight value={choices[Number(item.slice(7))]} fruit={FRUIT.choice} dots={beginner} />;
        const { side, index } = readBlock(item);
        return <Weight value={(side === "left" ? level.left : level.rightFixed)[index]} fruit={FRUIT[side]} dots={beginner} />;
      }}
    >
      {mode === "two-scales" && clueScale ? (
        <SceneInfo>
          <SceneChip icon="🔎">
            <span className={styles.clue}>{renderClue(clueScale.left)}<b>=</b>{renderClue(clueScale.right)}</span>
          </SceneChip>
        </SceneInfo>
      ) : null}

      <div className={styles.stage}>
        <Orchard />
        <div
          className={styles.scale}
          data-balance-arena
          data-balanced={isBalanced ? "" : undefined}
          data-kiko-clue="scale"
          style={{ "--angle": `${angle}deg` } as CSSProperties}
        >
          <div className={styles.post} aria-hidden="true" />
          <div className={styles.beam} aria-hidden="true" />
          <div className={styles.pivot} aria-hidden="true">{isBalanced ? "=" : null}</div>
          <div className={styles.pans}>{renderPan("left")}{renderPan("right")}</div>
        </div>
        <div className={styles.kiko} data-state={isBalanced ? "happy" : phase} aria-hidden="true">
          <DressedKiko pose={POSES[phase]} size={104} className="size-full!" />
        </div>
      </div>

      <div className={styles.counter}>
        {phase === "arrived" && starsEarned !== null ? <SceneResult stars={starsEarned} onNext={onNext} /> : mode === "move" ? null : (
          <SceneTray>
            {choices.map((choice, index) => (
              <button
                key={choice}
                type="button"
                className={`${styles.weight} ${styles.choice}`}
                data-kiko-target={`weight-${choice}`}
                data-puzzle-drag={playing ? `choice:${index}` : undefined}
                data-dragged={dragged === `choice:${index}` ? "" : undefined}
                aria-label={`Pilih angka ${choice}`}
                aria-disabled={!playing}
                aria-pressed={canSwap ? playing && heldChoice === choice : undefined}
                onClick={() => choose(choice)}
              >
                <Weight value={choice} fruit={FRUIT.choice} dots={beginner} />
              </button>
            ))}
          </SceneTray>
        )}
        <SceneStatus wrong={isWrong}>{isBalanced ? "Pas! Kiri dan kanan sama berat." : isWrong ? describeMistake() : describeTask()}</SceneStatus>
      </div>
    </PuzzleDragArea>
  );
}
