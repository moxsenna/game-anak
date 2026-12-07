"use client";

import { useState } from "react";
import { TactileButton } from "@/components/ui/tactile-button";
import type { ShapeCard, SortingLevel } from "@/data/logic-levels";
import { LogicFeedback, type LogicGameActions } from "./logic-feedback";

const COLOR = { merah: "bg-[#b44738]", biru: "bg-[#2e5b9b]", hijau: "bg-[#317450]" };
const SHAPE = {
  lingkaran: "rounded-full",
  segitiga: "[clip-path:polygon(50%_0,100%_100%,0_100%)]",
  persegi: "rounded-md",
};
const SIZE = { kecil: "size-6", sedang: "size-10", besar: "size-14" };
const MINI_SIZE = { kecil: "size-3.5", sedang: "size-5", besar: "size-6.5" };

function cardLabel(card: Partial<ShapeCard>) {
  const label = [card.shape, card.color, card.size].filter(Boolean).join(" ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function orRuleLabel(rule: Partial<ShapeCard>) {
  const parts = [rule.shape, rule.color, rule.size].filter(Boolean) as string[];
  const joined = parts.join(" atau ");
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

function matchesRule(card: ShapeCard, rule: Partial<ShapeCard>) {
  return (
    (!rule.shape || card.shape === rule.shape) &&
    (!rule.color || card.color === rule.color) &&
    (!rule.size || card.size === rule.size)
  );
}

function matchesOrRule(card: ShapeCard, rule: Partial<ShapeCard>) {
  return (
    (rule.shape !== undefined && card.shape === rule.shape) ||
    (rule.color !== undefined && card.color === rule.color) ||
    (rule.size !== undefined && card.size === rule.size)
  );
}

function matchesBinaryLevel(card: ShapeCard, level: SortingLevel) {
  if (level.mode === "or") return matchesOrRule(card, level.rule);
  if (level.mode === "not") {
    return matchesRule(card, level.rule) && (!level.excludeRule || !matchesRule(card, level.excludeRule));
  }
  return matchesRule(card, level.rule);
}

function ShapeGlyph({ card, mini = false }: { card: ShapeCard; mini?: boolean }) {
  const sizeMap = mini ? MINI_SIZE : SIZE;
  const defaultSize = mini ? "size-5" : "size-10";
  return (
    <span
      aria-hidden="true"
      className={`block shrink-0 ${card.size ? sizeMap[card.size] : defaultSize} ${COLOR[card.color]} ${SHAPE[card.shape]}`}
    />
  );
}

export function SortingBoard({ level, onMove, onMistake, onSolve }: LogicGameActions & { level: SortingLevel }) {
  const [cardIndex, setCardIndex] = useState(0);
  const [stage, setStage] = useState<1 | 2>(1);
  const [wrong, setWrong] = useState(false);

  const preSorted = level.preSorted ?? [];
  const [assignments, setAssignments] = useState<number[]>(() => preSorted.map((p) => p.binIndex));
  const [selectedPreIdx, setSelectedPreIdx] = useState<number | null>(null);

  const card = level.cards[cardIndex];
  const bins = level.bins;

  if (level.mode === "fix-wrong" && bins && preSorted.length > 0) {
    const misplacedCount = preSorted.filter((item, idx) => !matchesRule(item.card, bins[assignments[idx]].rule)).length;

    function moveSelectedToBin(targetBinIdx: number) {
      if (selectedPreIdx === null || !bins) return;
      const item = preSorted[selectedPreIdx];
      if (!matchesRule(item.card, bins[targetBinIdx].rule)) {
        setWrong(true);
        onMistake();
        return;
      }
      const next = assignments.map((b, i) => (i === selectedPreIdx ? targetBinIdx : b));
      setAssignments(next);
      setSelectedPreIdx(null);
      setWrong(false);
      const remaining = preSorted.filter((p, idx) => !matchesRule(p.card, bins[next[idx]].rule)).length;
      if (remaining === 0) onSolve();
      else onMove();
    }

    return (
      <div className="flex flex-col gap-2.5">
        <div className="rounded-xl border border-[#e0cba0] bg-[#f4e9cb] px-3 py-2 text-center text-xs font-bold text-[#5d4726]">
          {selectedPreIdx !== null
            ? `Dipilih: ${cardLabel(preSorted[selectedPreIdx].card)} — ketuk keranjang tujuannya`
            : misplacedCount > 0
              ? `Ketuk kartu yang salah tempat (${misplacedCount} kartu perlu dipindah)`
              : "Semua kartu sudah di keranjang yang benar!"}
        </div>

        <div className={`grid gap-2 ${bins.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {bins.map((bin, binIdx) => {
            const itemsInBin = preSorted
              .map((item, idx) => ({ item, idx }))
              .filter(({ idx }) => assignments[idx] === binIdx);
            return (
              <div
                key={bin.label}
                className="flex flex-col gap-1.5 rounded-xl border border-[#dbc493] bg-[#fffdf5] p-2"
              >
                <TactileButton
                  variant={selectedPreIdx !== null ? "amber" : "surface"}
                  className="min-h-10 px-1.5! py-1! text-xs leading-tight"
                  aria-label={`Pindah ke keranjang ${bin.label}`}
                  aria-disabled={selectedPreIdx === null}
                  onClick={() => moveSelectedToBin(binIdx)}
                >
                  {bin.label}
                </TactileButton>
                <div className="flex flex-col gap-1">
                  {itemsInBin.map(({ item, idx }) => {
                    const isCorrect = matchesRule(item.card, bin.rule);
                    const isSelected = selectedPreIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedPreIdx(isSelected ? null : idx);
                          setWrong(false);
                        }}
                        className={`flex items-center gap-1.5 rounded-lg border px-1.5 py-1 text-left text-[11px] font-semibold transition ${
                          isSelected
                            ? "border-amber-600 bg-amber-100 ring-2 ring-amber-400"
                            : isCorrect
                              ? "border-[#e6d7b5] bg-[#faf5e4]"
                              : "border-rose-300 bg-rose-50"
                        }`}
                      >
                        <ShapeGlyph card={item.card} mini />
                        <span className="truncate">{cardLabel(item.card)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <LogicFeedback message={wrong ? "Belum pas. Cek lagi aturan keranjangnya." : ""} wrong={wrong} />
      </div>
    );
  }

  function advanceCard() {
    setWrong(false);
    setStage(1);
    setCardIndex(cardIndex + 1);
    if (cardIndex + 1 === level.cards.length) onSolve();
    else onMove();
  }

  function sortBinary(intoMatchingBasket: boolean) {
    if (!card) return;
    if (matchesBinaryLevel(card, level) !== intoMatchingBasket) {
      setWrong(true);
      onMistake();
      return;
    }
    advanceCard();
  }

  function sortToBin(rule: Partial<ShapeCard>) {
    if (!card) return;
    if (!matchesRule(card, rule)) {
      setWrong(true);
      onMistake();
      return;
    }
    if (level.mode === "two-stage" && stage === 1 && level.stageTwoBins && level.stageTwoBins.length > 0) {
      setWrong(false);
      setStage(2);
      onMove();
      return;
    }
    advanceCard();
  }

  const activeBins = level.mode === "two-stage" && stage === 2 ? level.stageTwoBins : bins;

  let matchButtonLabel = cardLabel(level.rule);
  if (level.mode === "or") {
    matchButtonLabel = orRuleLabel(level.rule);
  } else if (level.mode === "not" && level.excludeRule) {
    matchButtonLabel = `${cardLabel(level.rule)} (kecuali ${cardLabel(level.excludeRule).toLowerCase()})`;
  } else if (level.mode === "infer") {
    matchButtonLabel = "Sesuai Aturan";
  }

  return (
    <div className="flex flex-col gap-2.5">
      {level.mode === "infer" && level.examples && level.examples.length > 0 && (
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#e0cba0] bg-[#fbf4e1] p-2 text-xs">
          <div className="flex flex-col gap-1">
            <span className="font-extrabold text-emerald-800">Diterima</span>
            <div className="flex flex-wrap gap-1.5">
              {level.examples
                .filter((e) => e.accepted)
                .map((e, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold"
                  >
                    <ShapeGlyph card={e.card} mini />
                    {cardLabel(e.card)}
                  </span>
                ))}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-extrabold text-rose-800">Ditolak</span>
            <div className="flex flex-wrap gap-1.5">
              {level.examples
                .filter((e) => !e.accepted)
                .map((e, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold"
                  >
                    <ShapeGlyph card={e.card} mini />
                    {cardLabel(e.card)}
                  </span>
                ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid min-h-37 place-items-center rounded-2xl border border-[#e0cba0] bg-[#f4e9cb] p-2">
        {card ? (
          <div role="status" aria-atomic="true" className="flex flex-col items-center gap-1.5">
            <span className="text-xs font-extrabold">
              Kartu {cardIndex + 1} dari {level.cards.length}
              {level.mode === "two-stage" ? ` • Tahap ${stage}/2` : ""}
            </span>
            <div className="grid size-18 place-items-center rounded-xl border border-[#dbc493] bg-[#fffdf5] shadow-[0_3px_7px_#b99b6f55]">
              <ShapeGlyph card={card} />
            </div>
            <span className="font-display text-base font-semibold">{cardLabel(card)}</span>
          </div>
        ) : (
          <p className="font-display text-lg font-semibold text-emerald-900">Semua kartu sudah dipilah!</p>
        )}
      </div>

      {activeBins && activeBins.length > 0 ? (
        <div
          role="group"
          aria-label="Pilih keranjang"
          className={`grid gap-2 pb-1 ${activeBins.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}
        >
          {activeBins.map((bin) => (
            <TactileButton
              key={bin.label}
              variant="amber"
              className="min-h-15 px-1.5! py-1.5! leading-tight"
              aria-label={`Keranjang ${bin.label}`}
              aria-disabled={!card}
              onClick={() => sortToBin(bin.rule)}
            >
              {bin.label}
            </TactileButton>
          ))}
        </div>
      ) : (
        <div role="group" aria-label="Pilih keranjang" className="grid grid-cols-2 gap-2 pb-1">
          <TactileButton
            variant="amber"
            className="min-h-15 px-1.5! py-1.5! leading-tight"
            aria-label={`Keranjang ${matchButtonLabel}`}
            aria-disabled={!card}
            onClick={() => sortBinary(true)}
          >
            {matchButtonLabel}
          </TactileButton>
          <TactileButton
            variant="surface"
            className="min-h-15 px-1.5! py-1.5! leading-tight"
            aria-label="Keranjang Lainnya"
            aria-disabled={!card}
            onClick={() => sortBinary(false)}
          >
            Lainnya
          </TactileButton>
        </div>
      )}
      <LogicFeedback message={wrong ? "Belum pas. Lihat lagi aturan keranjangnya." : ""} wrong={wrong} />
    </div>
  );
}
