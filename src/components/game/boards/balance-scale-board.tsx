"use client";

import { Fragment } from "react";
import { NumberTile, TactileButton } from "@/components/ui";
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
        ? `Timbangan seimbang! Berapa berat ${mysteryLabel}?`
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
      ? `Pilih berat ${mysteryLabel}`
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
        value={val}
        variant={isBalanced ? "emerald" : "amber"}
        size="sm"
        onClick={isBalanced ? undefined : () => handleRemoveSlot(slotIndex)}
        title="Ketuk untuk melepas"
        ariaLabel={`Lepas angka ${val}`}
      />
    ) : (
      <NumberTile key={`slot-empty-${slotIndex}`} value="?" variant="empty" size="sm" />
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
        value={placedValue}
        variant={isBalanced ? "emerald" : "amber"}
        size="sm"
        onClick={isBalanced ? undefined : onRemovePlaced}
        title="Ketuk untuk melepas"
        ariaLabel={`Lepas angka ${placedValue}`}
      />
    ) : (
      <NumberTile value="?" variant="empty" size="sm" />
    );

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
                  {idx > 0 ? <span className="text-sm font-black text-slate-600">+</span> : null}
                  {renderClueToken(t, idx, mysteryLabel)}
                </Fragment>
              ))}
            </div>
            <span className="text-lg font-black text-purple-700">=</span>
            <div className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-purple-200 bg-white px-2.5 py-1.5">
              {clueScale.right.map((t, idx) => (
                <Fragment key={`cr-${idx}`}>
                  {idx > 0 ? <span className="text-sm font-black text-slate-600">+</span> : null}
                  {renderClueToken(t, idx, mysteryLabel)}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-[#c7ded6] bg-[#e6f1e8]">
        <p role="status" aria-atomic="true" className="px-3 pt-2.5 text-center text-sm font-extrabold">
          {statusText}
        </p>

        <div className="relative flex h-56 flex-col items-center justify-end px-3 pb-2">
          {/* Subtle ground grass strip */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-7 rounded-b-3xl bg-gradient-to-t from-emerald-300/80 to-emerald-200/40"
          />

          <div className="relative z-10 flex h-[155px] w-full max-w-[330px] items-end justify-center">
            {/* Scale Pillar & Pedestal SVG */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 96"
              className="absolute bottom-0 h-[86px] w-[110px]"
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
              style={{ transform: `rotate(${clampedAngle}deg)` }}
              className={[
                "relative mb-[62px] h-4 w-full rounded-full border-2 motion-safe:transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                isBalanced
                  ? "border-emerald-800 bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-[0_4px_0_#065F46]"
                  : "border-amber-800 bg-gradient-to-b from-amber-300 to-amber-600 shadow-[0_4px_0_#92400E]",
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

              {/* Left Pan */}
              <div
                style={{ transform: `rotate(${-clampedAngle}deg)` }}
                className="absolute -left-2 bottom-4 flex w-[47%] max-w-[134px] origin-bottom flex-col items-center transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
              >
                <div className="mb-1 flex min-h-[54px] flex-wrap items-center justify-center gap-1">
                  {mode === "mystery" || mode === "two-scales" ? (
                    <>
                      {renderMysteryTile()}
                      {leftDisplay.length > 0 ? (
                        <span className="text-base font-black text-slate-700">+</span>
                      ) : null}
                    </>
                  ) : null}

                  {leftDisplay.map((item, idx) => (
                    <Fragment key={`l-${item.origIndex}-${item.value}-${item.isMoved ? "m" : "s"}`}>
                      {idx > 0 ? (
                        <span className="text-base font-black text-slate-700">+</span>
                      ) : null}
                      <NumberTile
                        value={item.value}
                        variant={item.isMoved ? (isBalanced ? "emerald" : "amber") : "blue"}
                        size="sm"
                        onClick={
                          item.isMoved || canPickBlock("left")
                            ? () => handleBlockClick("left", item.origIndex, item.isMoved)
                            : undefined
                        }
                        title={item.isMoved ? "Ketuk untuk mengembalikan" : undefined}
                      />
                    </Fragment>
                  ))}

                  {mode === "fill" && (slotSide === "left" || slotSide === "both") ? (
                    <>
                      {leftDisplay.length > 0 ? (
                        <span className="text-base font-black text-slate-700">+</span>
                      ) : null}
                      {renderSlot(0)}
                      {slotCount === 2 && slotSide === "left" ? (
                        <>
                          <span className="text-base font-black text-slate-700">+</span>
                          {renderSlot(1)}
                        </>
                      ) : null}
                    </>
                  ) : null}

                  {mode === "two-scales" && slotSide === "left" ? (
                    <>
                      <span className="text-base font-black text-slate-700">+</span>
                      {renderSlot(0)}
                    </>
                  ) : null}

                  {(mode === "replace" || mode === "either") && removedBlock?.side === "left" ? (
                    <>
                      {leftDisplay.length > 0 ? (
                        <span className="text-base font-black text-slate-700">+</span>
                      ) : null}
                      {renderReplaceSlot()}
                    </>
                  ) : null}
                </div>
                <div className="h-4 w-full rounded-b-2xl border-2 border-amber-900 bg-gradient-to-b from-amber-500 to-amber-700 shadow-[0_3px_0_#78350F]" />
                {showSums && mode !== "mystery" && mode !== "two-scales" ? (
                  <div className="mt-1.5 rounded-full border-2 border-slate-300 bg-white/95 px-2.5 py-0.5 text-xs font-extrabold text-[var(--text)] shadow-xs">
                    Total: {leftTotal}
                  </div>
                ) : null}
              </div>

              {/* Right Pan */}
              <div
                style={{ transform: `rotate(${-clampedAngle}deg)` }}
                className="absolute -right-2 bottom-4 flex w-[47%] max-w-[134px] origin-bottom flex-col items-center transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
              >
                <div className="mb-1 flex min-h-[54px] flex-wrap items-center justify-center gap-1">
                  {rightDisplay.map((item, idx) => (
                    <Fragment key={`r-${item.origIndex}-${item.value}-${item.isMoved ? "m" : "s"}`}>
                      {idx > 0 ? (
                        <span className="text-base font-black text-slate-700">+</span>
                      ) : null}
                      <NumberTile
                        value={item.value}
                        variant={item.isMoved ? (isBalanced ? "emerald" : "amber") : "coral"}
                        size="sm"
                        onClick={
                          item.isMoved || canPickBlock("right")
                            ? () => handleBlockClick("right", item.origIndex, item.isMoved)
                            : undefined
                        }
                        title={item.isMoved ? "Ketuk untuk mengembalikan" : undefined}
                      />
                    </Fragment>
                  ))}

                  {mode === "fill" && (slotSide === "right" || slotSide === "both") ? (
                    <>
                      {rightDisplay.length > 0 ? (
                        <span className="text-base font-black text-slate-700">+</span>
                      ) : null}
                      {renderSlot(slotSide === "both" ? 1 : 0)}
                      {slotCount === 2 && slotSide === "right" ? (
                        <>
                          <span className="text-base font-black text-slate-700">+</span>
                          {renderSlot(1)}
                        </>
                      ) : null}
                    </>
                  ) : null}

                  {mode === "two-scales" && slotSide !== "left" ? (
                    <>
                      {rightDisplay.length > 0 ? (
                        <span className="text-base font-black text-slate-700">+</span>
                      ) : null}
                      {renderSlot(0)}
                    </>
                  ) : null}

                  {(mode === "replace" || mode === "either") && removedBlock?.side === "right" ? (
                    <>
                      {rightDisplay.length > 0 ? (
                        <span className="text-base font-black text-slate-700">+</span>
                      ) : null}
                      {renderReplaceSlot()}
                    </>
                  ) : null}
                </div>
                <div className="h-4 w-full rounded-b-2xl border-2 border-amber-900 bg-gradient-to-b from-amber-500 to-amber-700 shadow-[0_3px_0_#78350F]" />
                {showSums && mode !== "mystery" && mode !== "two-scales" ? (
                  <div className="mt-1.5 rounded-full border-2 border-slate-300 bg-white/95 px-2.5 py-0.5 text-xs font-extrabold text-[var(--text)] shadow-xs">
                    Total: {rightTotal}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center">
        <p className="mb-1.5 text-sm font-extrabold">{resolvedTrayLabel}</p>
        {choices.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-3">
            {choices.map((choice) => (
              <TactileButton
                key={choice}
                data-kiko-target={`weight-${choice}`}
                variant="amber"
                size="tile"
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
                {choice}
              </TactileButton>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
