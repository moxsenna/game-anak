"use client";

import styles from "./balance-scale-board.module.css";
import { Children, Fragment, type CSSProperties, type ReactNode } from "react";
import { NumberTile, TactileButton } from "@/components/ui";
import { CountDots } from "../count-dots";
import { GameAssetIcon, getGameAssetLabel } from "../assets";
import type { BalanceLevelConfig } from "@/lib/game-types";

export interface BalanceScaleBoardProps {
  leftBlocks: number[];
  rightFixedBlocks: number[];
  placedValue: number | null;
  choices: number[];
  onPlaceChoice: (value: number) => void;
  onRemovePlaced: () => void;
  showSums?: boolean;
  slotSide?: "left" | "right" | "both";
  slotCount?: 1 | 2;
  placedValues?: (number | null)[];
  onRemovePlacedAt?: (index: number) => void;
  mode?: BalanceLevelConfig["mode"];
  movedBlock?: { from: "left" | "right"; index: number } | null;
  onMoveBlock?: (from: "left" | "right", index: number) => void;
  onResetMove?: () => void;
  replaceableSide?: "left" | "right";
  removedBlock?: { side: "left" | "right"; index: number } | null;
  onSelectReplaceable?: (side: "left" | "right", index: number) => void;
  mysteryValue?: number;
  mysteryLabel?: string;
  clueScale?: { left: (number | string)[]; right: (number | string)[] };
  isSolvedOverride?: boolean;
  trayLabel?: string;
  /** Shows countable dots under each number. */
  showDots?: boolean;
}

function FruitWeight({ value, fruit, dots }: { value: number; fruit: string; dots?: boolean }) {
  return (
    <span className={`${styles.fruit} font-display`}>
      <span aria-hidden="true"><GameAssetIcon token={fruit} className="size-5" /></span>
      <span className="text-base font-bold tabular-nums">{value}</span>
      {dots ? <CountDots value={value} /> : null}
    </span>
  );
}

function PanWeights({ weights }: { weights: ReactNode[] }) {
  return (
    <div className={styles.weights} data-balance-weights>
      {Children.map(weights, (weight, index) => (
        <div className={styles.term}>
          {index > 0 ? <span className={styles.operator}>+</span> : null}
          {weight}
        </div>
      ))}
    </div>
  );
}

function renderClueToken(token: number | string, idx: number, mysteryLabel?: string) {
  if (typeof token === "number") {
    return <NumberTile key={`clue-${idx}-${token}`} value={token} variant="blue" size="sm" />;
  }
  return (
    <span
      key={`clue-${idx}-${token}`}
      className="inline-flex h-10 min-w-10 items-center justify-center rounded-xl border-2 border-purple-400 bg-purple-100 px-2 text-lg font-black text-purple-900 shadow-[0_3px_0_#a855f7]"
      aria-label={`Benda misterius ${getGameAssetLabel(mysteryLabel ?? token)}`}
    >
      <GameAssetIcon token={token} className="size-6" />
    </span>
  );
}

/**
 * Illustrated toy-wood & crystal balance scale for "Timbangan Ajaib".
 */
export function BalanceScaleBoard({
  leftBlocks,
  rightFixedBlocks,
  placedValue,
  choices,
  onPlaceChoice,
  onRemovePlaced,
  showSums = true,
  slotSide = "right",
  slotCount = 1,
  placedValues,
  onRemovePlacedAt,
  mode = "fill",
  movedBlock = null,
  onMoveBlock,
  onResetMove,
  replaceableSide,
  removedBlock = null,
  onSelectReplaceable,
  mysteryValue,
  mysteryLabel = "🎁",
  clueScale,
  isSolvedOverride,
  trayLabel,
  showDots = false,
}: BalanceScaleBoardProps) {
  const slots: (number | null)[] =
    slotCount === 2
      ? [placedValues?.[0] ?? null, placedValues?.[1] ?? null]
      : [placedValue];

  const handleRemoveSlot = (slotIndex: number) => {
    if (slotCount === 2 && onRemovePlacedAt) {
      onRemovePlacedAt(slotIndex);
    } else {
      onRemovePlaced();
    }
  };

  // Compute effective blocks per pan considering move / replace / mystery / two-scales
  const leftDisplay: { value: number; origIndex: number; isMoved?: boolean }[] = [];
  const rightDisplay: { value: number; origIndex: number; isMoved?: boolean }[] = [];

  leftBlocks.forEach((val, idx) => {
    if (movedBlock && movedBlock.from === "left" && movedBlock.index === idx) return;
    if (removedBlock && removedBlock.side === "left" && removedBlock.index === idx) return;
    leftDisplay.push({ value: val, origIndex: idx });
  });

  rightFixedBlocks.forEach((val, idx) => {
    if (movedBlock && movedBlock.from === "right" && movedBlock.index === idx) return;
    if (removedBlock && removedBlock.side === "right" && removedBlock.index === idx) return;
    rightDisplay.push({ value: val, origIndex: idx });
  });

  if (movedBlock) {
    const movedVal =
      movedBlock.from === "left"
        ? leftBlocks[movedBlock.index]
        : rightFixedBlocks[movedBlock.index];
    if (movedVal !== undefined) {
      if (movedBlock.from === "left") {
        rightDisplay.push({ value: movedVal, origIndex: movedBlock.index, isMoved: true });
      } else {
        leftDisplay.push({ value: movedVal, origIndex: movedBlock.index, isMoved: true });
      }
    }
  }

  const mysteryExtra =
    (mode === "mystery" || mode === "two-scales") && mysteryValue !== undefined
      ? mysteryValue
      : 0;

  const leftSlotSum =
    mode === "fill"
      ? slotCount === 2
        ? slotSide === "left"
          ? (slots[0] ?? 0) + (slots[1] ?? 0)
          : slotSide === "both"
            ? (slots[0] ?? 0)
            : 0
        : slotSide === "left"
          ? (slots[0] ?? 0)
          : 0
      : mode === "two-scales" && slotSide === "left"
        ? (slots[0] ?? 0)
        : mode === "replace" || mode === "either"
          ? removedBlock?.side === "left"
            ? (placedValue ?? 0)
            : 0
          : 0;

  const rightSlotSum =
    mode === "fill"
      ? slotCount === 2
        ? slotSide === "right"
          ? (slots[0] ?? 0) + (slots[1] ?? 0)
          : slotSide === "both"
            ? (slots[1] ?? 0)
            : 0
        : slotSide === "right"
          ? (slots[0] ?? 0)
          : 0
      : mode === "two-scales" && slotSide !== "left"
        ? (slots[0] ?? 0)
        : mode === "replace" || mode === "either"
          ? removedBlock?.side === "right"
            ? (placedValue ?? 0)
            : 0
          : 0;

  const leftTotal =
    leftDisplay.reduce((acc, item) => acc + item.value, 0) +
    mysteryExtra +
    leftSlotSum;
  const rightTotal =
    rightDisplay.reduce((acc, item) => acc + item.value, 0) +
    rightSlotSum;

  const diff = mode === "mystery" ? 0 : rightTotal - leftTotal;
  const hasAction =
    mode === "mystery"
      ? placedValue !== null
      : mode === "move"
        ? movedBlock !== null
        : mode === "replace"
          ? removedBlock !== null && placedValue !== null
          : mode === "either"
            ? movedBlock !== null || (removedBlock !== null && placedValue !== null)
            : slotCount === 2
              ? slots[0] !== null && slots[1] !== null
              : slots[0] !== null;

  const isBalanced =
    isSolvedOverride ?? (mode === "mystery" ? placedValue === mysteryValue : diff === 0 && hasAction);
  const clampedAngle = Math.max(-14, Math.min(14, diff * 2.5));

  const statusText = isBalanced
    ? "Pas! Timbangan seimbang."
    : mode === "mystery"
      ? placedValue === null
        ? `Timbangan seimbang! Berapa berat ${getGameAssetLabel(mysteryLabel)}?`
        : "Belum tepat, coba cek lagi jumlahnya!"
      : mode === "move"
        ? diff < 0
          ? "Sisi kiri lebih berat. Pindahkan 1 balok!"
          : diff > 0
            ? "Sisi kanan lebih berat. Pindahkan 1 balok!"
            : "Pilih satu balok untuk dipindahkan."
        : slotSide === "left"
          ? diff > 0
            ? "Sisi kiri masih terlalu ringan."
            : "Sisi kiri terlalu berat."
          : diff < 0
            ? "Sisi kanan masih terlalu ringan."
            : "Sisi kanan terlalu berat.";

  const resolvedTrayLabel =
    trayLabel ??
    (mode === "mystery"
      ? `Pilih berat ${getGameAssetLabel(mysteryLabel)}`
      : mode === "move"
        ? movedBlock
          ? "Ketuk balok kuning untuk mengembalikan"
          : "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan"
        : mode === "replace"
          ? removedBlock
            ? "Pilih balok pengganti"
            : "Ketuk satu balok di timbangan untuk diganti"
          : mode === "either"
            ? removedBlock
              ? "Pilih balok pengganti"
              : movedBlock
                ? "Ketuk balok kuning untuk mengembalikan"
                : "Ketuk balok untuk dipindah, atau pilih pengganti setelah melepas"
            : slotCount === 2
              ? slotSide === "both"
                ? "Pilih 2 angka untuk sisi kiri dan kanan"
                : slotSide === "left"
                  ? "Pilih 2 angka untuk sisi kiri"
                  : "Pilih 2 angka untuk sisi kanan"
              : slotSide === "left"
                ? "Pilih angka untuk sisi kiri"
                : "Pilih angka untuk sisi kanan");

  const renderSlot = (slotIndex: number) => {
    const val = slots[slotIndex] ?? null;
    return val !== null ? (
      <NumberTile
        key={`slot-${slotIndex}`}
        className={styles.weight}
        value={showDots ? <FruitWeight value={val} fruit="🍐" dots /> : val}
        variant={isBalanced ? "emerald" : "amber"}
        size="sm"
        onClick={isBalanced ? undefined : () => handleRemoveSlot(slotIndex)}
        title="Ketuk untuk melepas"
        ariaLabel={`Lepas angka ${val}`}
      />
    ) : (
      <NumberTile key={`slot-empty-${slotIndex}`} value="?" variant="empty" size="sm" className={styles.weight} />
    );
  };

  const canPickBlock = (side: "left" | "right") => {
    if (isBalanced) return false;
    if (mode === "move") return movedBlock === null;
    if (mode === "replace") return !replaceableSide || replaceableSide === side;
    if (mode === "either") return movedBlock === null && removedBlock === null;
    return false;
  };

  const handleBlockClick = (side: "left" | "right", origIndex: number, isMoved?: boolean) => {
    if (isBalanced) return;
    if (isMoved && onResetMove) {
      onResetMove();
      return;
    }
    if (mode === "move" && onMoveBlock && movedBlock === null) {
      onMoveBlock(side, origIndex);
    } else if (mode === "replace" && onSelectReplaceable && canPickBlock(side)) {
      onSelectReplaceable(side, origIndex);
    } else if (mode === "either" && movedBlock === null && removedBlock === null) {
      // In "either" mode: if choices exist and replaceableSide matches (or user wants replace),
      // let's provide move on heavier side or allow both via explicit action; actually,
      // if onSelectReplaceable is used when choices.length > 0 & user taps replaceableSide vs move:
      // Let's handle in runner or provide a clear toggle / action!
      if (onMoveBlock && !replaceableSide) {
        onMoveBlock(side, origIndex);
      } else if (onSelectReplaceable && (!replaceableSide || replaceableSide === side)) {
        onSelectReplaceable(side, origIndex);
      } else if (onMoveBlock) {
        onMoveBlock(side, origIndex);
      }
    }
  };

  const renderMysteryTile = () => (
    <span
      className={[
        "inline-flex h-11 min-w-11 items-center justify-center rounded-xl border-2 px-2 text-lg font-black shadow-xs",
        isBalanced
          ? "border-emerald-700 bg-emerald-100 text-emerald-900"
          : "border-purple-500 bg-purple-100 text-purple-900",
      ].join(" ")}
      aria-label={`Benda misterius ${getGameAssetLabel(mysteryLabel)}`}
    >
      <span className="inline-flex items-center gap-1">
        <GameAssetIcon token={mysteryLabel} className="size-6" />
        {mode === "mystery" && isBalanced && placedValue !== null ? `=${placedValue}` : null}
      </span>
    </span>
  );

  const renderReplaceSlot = () =>
    placedValue !== null ? (
      <NumberTile
        className={styles.weight}
        value={placedValue}
        variant={isBalanced ? "emerald" : "amber"}
        size="sm"
        onClick={isBalanced ? undefined : onRemovePlaced}
        title="Ketuk untuk melepas"
        ariaLabel={`Lepas angka ${placedValue}`}
      />
    ) : (
      <NumberTile value="?" variant="empty" size="sm" className={styles.weight} />
    );

  function renderFixedWeights(side: "left" | "right", blocks: typeof leftDisplay) {
    return blocks.map((item) => (
      <NumberTile
        key={`${item.origIndex}-${item.isMoved ? "moved" : "fixed"}`}
        value={<FruitWeight value={item.value} fruit={side === "left" ? "🍎" : "🍊"} dots={showDots} />}
        variant={isBalanced && item.isMoved ? "emerald" : item.isMoved ? "amber" : side === "left" ? "blue" : "coral"}
        size="sm"
        className={`${styles.weight} ${item.isMoved ? "" : "border-[#B5925B] bg-[linear-gradient(180deg,#FFFDF5,#FFF4DB)] text-ink shadow-[0_3px_0_#B5925B]"}`}
        onClick={
          item.isMoved || canPickBlock(side)
            ? () => handleBlockClick(side, item.origIndex, item.isMoved)
            : undefined
        }
        title={item.isMoved ? "Ketuk untuk mengembalikan" : undefined}
      />
    ));
  }

  const leftWeights: ReactNode[] = renderFixedWeights("left", leftDisplay);
  const rightWeights: ReactNode[] = renderFixedWeights("right", rightDisplay);
  if (mode === "mystery" || mode === "two-scales") {
    leftWeights.unshift(renderMysteryTile());
  }
  if (mode === "fill") {
    if (slotSide !== "right") leftWeights.push(renderSlot(0));
    if (slotSide !== "left") rightWeights.push(renderSlot(slotSide === "both" ? 1 : 0));
    if (slotCount === 2 && slotSide !== "both") {
      (slotSide === "left" ? leftWeights : rightWeights).push(renderSlot(1));
    }
  }
  if (mode === "two-scales") {
    (slotSide === "left" ? leftWeights : rightWeights).push(renderSlot(0));
  }
  if ((mode === "replace" || mode === "either") && removedBlock) {
    (removedBlock.side === "left" ? leftWeights : rightWeights).push(renderReplaceSlot());
  }

  return (
    <div className="flex flex-col gap-2.5">
      {mode === "two-scales" && clueScale ? (
        <div className="rounded-2xl border border-purple-200 bg-purple-50/90 px-3 py-2">
          <p className="mb-1.5 text-center text-xs font-extrabold uppercase tracking-wide text-purple-800">
            Timbangan Petunjuk (Seimbang)
          </p>
          <div className="flex items-center justify-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-purple-200 bg-white px-2.5 py-1.5">
              {clueScale.left.map((t, idx) => (
                <Fragment key={`cl-${idx}`}>
                  {idx > 0 ? <span className="text-sm font-black text-muted">+</span> : null}
                  {renderClueToken(t, idx, mysteryLabel)}
                </Fragment>
              ))}
            </div>
            <span className="text-lg font-black text-purple-700">=</span>
            <div className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-purple-200 bg-white px-2.5 py-1.5">
              {clueScale.right.map((t, idx) => (
                <Fragment key={`cr-${idx}`}>
                  {idx > 0 ? <span className="text-sm font-black text-muted">+</span> : null}
                  {renderClueToken(t, idx, mysteryLabel)}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[20px] border-2 border-[#A4C999] bg-[linear-gradient(180deg,#E8F8FF_0%,#F7FDF0_74%,#D8F0C4_100%)]">
        <div className={styles.arena} data-balance-arena data-kiko-clue="scale">
          {/* Subtle ground grass strip */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-7 rounded-b-3xl bg-gradient-to-t from-[#A4D98A] to-[#D8F0C4]"
          />

          <div className={styles.scale} style={{ "--beam-angle": `${clampedAngle}deg` } as CSSProperties}>
            {/* Scale Pillar & Pedestal SVG */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 96"
              className={styles.pedestal}
            >
              <rect
                x="16"
                y="76"
                width="88"
                height="16"
                rx="8"
                fill="#78350F"
                stroke="#451A03"
                strokeWidth="3"
              />
              <rect
                x="22"
                y="78"
                width="76"
                height="5"
                rx="2.5"
                fill="#B45309"
                opacity="0.6"
              />
              <path
                d="M46 76 L54 24 L66 24 L74 76 Z"
                fill="#92400E"
                stroke="#451A03"
                strokeWidth="3"
              />
            </svg>

            {/* Rotating Magic Beam */}
            <div
              className={[
                `${styles.beam} h-3.5 rounded-full border-[2.5px]`,
                "border-[#6D3D10] bg-linear-to-b from-[#E5A95D] to-[#B56E27] shadow-[0_4px_0_#6D3D10]",
              ].join(" ")}
            >
              {/* Center Crystal Pivot */}
              <div
                aria-hidden="true"
                className={[
                  "absolute top-1/2 left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-xs shadow-sm",
                  isBalanced
                    ? "border-emerald-900 bg-emerald-300 text-emerald-950"
                    : "border-amber-900 bg-amber-200 text-amber-950",
                ].join(" ")}
              >
                {isBalanced ? <GameAssetIcon token="✨" className="size-4" /> : "◆"}
              </div>
            </div>

            {/* Left Pan */}
            <div className={`${styles.pan} ${styles.leftPan}`}>
              <PanWeights weights={leftWeights} />
              <div className="relative h-3.5 w-full rounded-b-[18px] border-[2.5px] border-[#7C4107] bg-linear-to-b from-[var(--gold-top)] to-[#E59819] shadow-[0_3px_0_#7C4107] after:absolute after:top-full after:left-1/2 after:h-[18px] after:w-2 after:-translate-x-1/2 after:rounded-b-sm after:border-x-2 after:border-[#6D3D10] after:bg-[#B56E27]" />
              {showSums && mode !== "mystery" && mode !== "two-scales" ? (
                <div className="absolute top-full mt-5 rounded-full border-2 border-[#8A5A2B] bg-cream px-2.5 py-0.5 font-display text-xs font-bold text-[var(--text)] shadow-xs">
                  Total: {leftTotal}
                </div>
              ) : null}
            </div>

            {/* Right Pan */}
            <div className={`${styles.pan} ${styles.rightPan}`}>
              <PanWeights weights={rightWeights} />
              <div className="relative h-3.5 w-full rounded-b-[18px] border-[2.5px] border-[#7C4107] bg-linear-to-b from-[var(--gold-top)] to-[#E59819] shadow-[0_3px_0_#7C4107] after:absolute after:top-full after:left-1/2 after:h-[18px] after:w-2 after:-translate-x-1/2 after:rounded-b-sm after:border-x-2 after:border-[#6D3D10] after:bg-[#B56E27]" />
              {showSums && mode !== "mystery" && mode !== "two-scales" ? (
                <div className="absolute top-full mt-5 rounded-full border-2 border-[#8A5A2B] bg-cream px-2.5 py-0.5 font-display text-xs font-bold text-[var(--text)] shadow-xs">
                  Total: {rightTotal}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="text-center">
        <p role="status" aria-atomic="true" className="mb-2 text-center text-[13px] leading-relaxed font-bold text-muted">
          {statusText}
        </p>
        <p className="mb-3 text-sm font-extrabold">{resolvedTrayLabel}</p>
        {choices.length > 0 ? (
          <div className={styles.tray}>
            {choices.map((choice) => (
              <TactileButton
                key={choice}
                data-kiko-target={`weight-${choice}`}
                variant="surface"
                size="tile"
                className="min-w-14! rounded-xl!"
                aria-label={`Pilih angka ${choice}`}
                aria-disabled={
                  isBalanced ||
                  ((mode === "replace" || mode === "either") && removedBlock === null)
                }
                onClick={() => {
                  if (isBalanced) return;
                  if ((mode === "replace" || mode === "either") && removedBlock === null) return;
                  onPlaceChoice(choice);
                }}
              >
                <FruitWeight value={choice} fruit="🍐" dots={showDots} />
              </TactileButton>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
