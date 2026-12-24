"use client";

import { evaluateTargetSelection } from "@/lib/target-selection";
import {
  TargetEquationStrip,
  TargetPoolTray,
  TargetVaultStage,
} from "./target-number";

export interface TargetNumberBoardProps {
  target: number;
  pool: number[];
  selectedIndices: number[];
  levelComplete?: boolean;
  requiredCount?: number;
  onToggleIndex: (index: number) => void;
  onReset: () => void;
  trayLabel?: string;
  showEquationResult?: boolean;
  // Bab 3: fixed pre-placed cards
  fixedCards?: number[];
  // Bab 4: +/- signs per selected index
  allowSubtract?: boolean;
  signs?: Record<number, 1 | -1>;
  onToggleSign?: (index: number) => void;
  // Bab 5: blank card
  blankCard?: boolean;
  blankChoices?: number[];
  blankValue?: number | null;
  onSelectBlank?: (value: number | null) => void;
  // Bab 6: two targets from one pool
  secondTarget?: number;
  targetPhase?: 1 | 2;
  consumedIndices?: number[];
  // Bab 7: distinct combinations
  distinctCombos?: number;
  foundCombos?: string[];
  // Bab 8: bonus min cards
  bonusMinCards?: number;
  /** Shows countable dots under each number. */
  showDots?: boolean;
}

export function TargetNumberBoard({
  target,
  pool,
  selectedIndices,
  levelComplete,
  requiredCount,
  onToggleIndex,
  onReset,
  trayLabel,
  showEquationResult = true,
  fixedCards,
  allowSubtract,
  signs,
  onToggleSign,
  blankCard,
  blankChoices,
  blankValue,
  onSelectBlank,
  secondTarget,
  targetPhase = 1,
  consumedIndices = [],
  distinctCombos,
  foundCombos = [],
  bonusMinCards,
  showDots,
}: TargetNumberBoardProps) {
  const activeTarget = secondTarget !== undefined && targetPhase === 2 ? secondTarget : target;
  const { sum: currentSum, isSolved: matchesTarget, isOver, isWrong } = evaluateTargetSelection(
    { target, pool, requiredCount, fixedCards, allowSubtract, blankCard },
    selectedIndices,
    { signs, blankValue, activeTarget },
  );
  const isSolved = levelComplete ?? matchesTarget;

  const hasCustomPoolState = consumedIndices.length > 0;

  return (
    <div className="flex flex-col gap-2.5">
      {/* Bab 6: Two-target phase indicator */}
      {secondTarget !== undefined && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-bold text-emerald-800">
          <span className={targetPhase === 1 ? "underline decoration-2" : "opacity-60 line-through"}>
            1. Target {target}
          </span>
          <span className="text-emerald-400">→</span>
          <span className={targetPhase === 2 ? "underline decoration-2" : "opacity-60"}>
            2. Target {secondTarget}
          </span>
        </div>
      )}

      {/* Bab 7: Distinct combinations progress */}
      {distinctCombos !== undefined && distinctCombos > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-[#A2CCBD] bg-[#E0F3EC]/70 px-3 py-1.5 text-xs font-bold text-forest">
          <span>
            Kombinasi: {foundCombos.length} / {distinctCombos}
          </span>
          {foundCombos.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {foundCombos.map((sig, idx) => (
                <span
                  key={idx}
                  className="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-semibold text-forest shadow-xs"
                >
                  {sig.split(",").join(" + ")}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bab 8: Bonus min cards hint */}
      {bonusMinCards !== undefined && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-1.5 text-xs font-bold text-amber-800">
          <span>Bonus Hemat: gunakan ≤ {bonusMinCards} kartu</span>
          <span className="tabular-nums">Dipakai: {selectedIndices.length}</span>
        </div>
      )}

      {/* Bab 3: Fixed pre-placed cards */}
      {fixedCards && fixedCards.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-sand bg-cream px-3 py-2">
          <span className="text-xs font-bold text-muted">Kartu Awal:</span>
          {fixedCards.map((val, idx) => (
            <span
              key={idx}
              className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border-2 border-emerald-300 bg-emerald-100 px-2 text-sm font-black text-emerald-900"
            >
              +{val}
            </span>
          ))}
        </div>
      )}

      {/* Standard equation strip when no custom signs/blank/fixed override is needed, or as visual summary */}
      <TargetVaultStage
        target={activeTarget}
        currentSum={currentSum}
        selectedCount={selectedIndices.length}
        requiredCount={requiredCount}
        isSolved={isSolved}
        isOver={isOver}
        isWrong={isWrong}
      >
        {!allowSubtract && !blankCard && (!fixedCards || fixedCards.length === 0) ? (
          <TargetEquationStrip
            pool={pool}
            selectedIndices={selectedIndices}
            currentSum={currentSum}
            requiredCount={requiredCount}
            isSolved={isSolved}
            isOver={isOver}
            showEquationResult={showEquationResult}
            onToggleIndex={onToggleIndex}
          />
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5">
            {fixedCards?.map((val, idx) => (
              <span
                key={`fixed-${idx}`}
                className="inline-flex h-9 min-w-9 items-center justify-center rounded-xl border-2 border-emerald-300 bg-emerald-50 px-2.5 text-sm font-black text-emerald-800"
              >
                {val}
              </span>
            ))}
            {blankCard && (
              <button
                type="button"
                onClick={() => onSelectBlank?.(null)}
                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-xl border-2 px-2.5 text-sm font-black transition ${
                  blankValue != null
                    ? "border-[#519586] bg-[#E0F3EC] text-forest"
                    : "border-dashed border-[var(--gold-top)] bg-cream/15 text-[var(--gold-top)]"
                }`}
                title="Kartu kosong"
              >
                {blankValue != null ? blankValue : "?"}
              </button>
            )}
            {selectedIndices.map((idx) => {
              const sign = signs?.[idx] ?? 1;
              return (
                <div key={idx} className="inline-flex items-center gap-0.5">
                  {allowSubtract && (
                    <button
                      type="button"
                      onClick={() => onToggleSign?.(idx)}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border text-sm font-black transition ${
                        sign === -1
                          ? "border-rose-300 bg-rose-100 text-rose-700"
                          : "border-emerald-300 bg-emerald-100 text-emerald-700"
                      }`}
                      title="Ketuk untuk ganti + / -"
                    >
                      {sign === -1 ? "−" : "+"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleIndex(idx)}
                    className="inline-flex h-9 min-w-9 items-center justify-center rounded-xl border-2 border-emerald-400 bg-emerald-50 px-2.5 text-sm font-black text-emerald-900"
                  >
                    {pool[idx]}
                  </button>
                </div>
              );
            })}
            {selectedIndices.length === 0 && !blankCard && (!fixedCards || fixedCards.length === 0) && (
              <span className="text-xs font-semibold text-cream">Pilih kartu di bawah…</span>
            )}
            {showEquationResult && (
              <span className="ml-1 text-sm font-black text-[var(--gold-top)]">= {currentSum}</span>
            )}
          </div>
        )}
      </TargetVaultStage>

      {/* Bab 4 hint for +/- toggle */}
      {allowSubtract && selectedIndices.length > 0 && (
        <p className="text-center text-[11px] font-semibold text-muted">
          Ketuk tombol <span className="font-black text-emerald-700">+</span> /{" "}
          <span className="font-black text-rose-700">−</span> di atas untuk mengubah tanda kartu.
        </p>
      )}

      {/* Bab 5: Blank card choices */}
      {blankCard && blankChoices && blankChoices.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-xl border border-amber-200 bg-amber-50/60 p-2.5">
          <span className="text-xs font-bold text-amber-900">Pilih angka untuk Kartu Kosong (?):</span>
          <div className="flex flex-wrap gap-1.5">
            {blankChoices.map((val) => {
              const active = blankValue === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => onSelectBlank?.(active ? null : val)}
                  className={`h-9 min-w-10 rounded-xl border-2 px-3 text-sm font-black transition ${
                    active
                      ? "border-[#2F8E82] bg-[#1E6B56] text-white shadow-xs"
                      : "border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Pool tray */}
      {!hasCustomPoolState ? (
        <TargetPoolTray
          pool={pool}
          selectedIndices={selectedIndices}
          trayLabel={trayLabel}
          onToggleIndex={onToggleIndex}
          onReset={onReset}
          isSolved={isSolved}
          showDots={showDots}
        />
      ) : (
        <div className="flex flex-col gap-2 rounded-2xl border-2 border-sand bg-cream/70 p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted">
              {trayLabel ?? "Persediaan Kartu"}
            </span>
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-bold text-muted hover:text-ink"
            >
              Reset
            </button>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {pool.map((num, idx) => {
              const isConsumed = consumedIndices.includes(idx);
              const isSelected = selectedIndices.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isConsumed || isSolved}
                  onClick={() => onToggleIndex(idx)}
                  className={`h-12 min-w-12 rounded-xl border-2 px-3 text-base font-black transition ${
                    isConsumed
                      ? "cursor-not-allowed border-sand bg-cream-warm text-sand-shadow line-through"
                      : isSelected
                        ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                        : "border-sand bg-white text-ink hover:border-emerald-400"
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
