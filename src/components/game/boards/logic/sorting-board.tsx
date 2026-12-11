"use client";

import { useRef, useState } from "react";
import { TactileButton } from "@/components/ui/tactile-button";
import type { ShapeCard, SortingBin, SortingLevel } from "@/data/logic-levels";
import { LogicFeedback, type LogicGameActions } from "./logic-feedback";

type SortingBoardProps = LogicGameActions & { level: SortingLevel };
type Feedback = { message: string; wrong?: boolean };

const COLORS = { merah: "#F25C3B", biru: "#2B9BF0", hijau: "#4ACB70" };
const SHAPES = {
  lingkaran: { outline: "M32 5a27 27 0 1 0 0 54 27 27 0 1 0 0-54z", gloss: "M12 29c1-8 7-15 17-17" },
  segitiga: { outline: "M32 6 59 55H5Z", gloss: "M15 47 28 23" },
  persegi: { outline: "M14 6h36q8 0 8 8v36q0 8-8 8H14q-8 0-8-8V14q0-8 8-8Z", gloss: "M14 30V18q0-4 5-4h17" },
};
const BASKET_COLORS = ["primary", "amber", "success"] as const;
const SIZE = { kecil: "size-7", sedang: "size-11", besar: "size-16" };
const MINI_SIZE = { kecil: "size-3.5", sedang: "size-5", besar: "size-6" };
const AXIS = { shape: "bentuk", color: "warna", size: "ukuran" };

function cardLabel(card: ShapeCard) {
  const label = [card.shape, card.color, card.size].filter(Boolean).join(" ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function matchesRule(card: ShapeCard, rule: Partial<ShapeCard>) {
  return (
    (!rule.shape || card.shape === rule.shape) &&
    (!rule.color || card.color === rule.color) &&
    (!rule.size || card.size === rule.size)
  );
}

function matchesBinaryLevel(card: ShapeCard, level: SortingLevel) {
  const { rule, excludeRule, mode } = level;
  if (mode === "or") {
    return card.shape === rule.shape || card.color === rule.color ||
      (rule.size !== undefined && card.size === rule.size);
  }
  return matchesRule(card, rule) && !(mode === "not" && excludeRule && matchesRule(card, excludeRule));
}

function binAxis(bins: readonly SortingBin[]) {
  const keys = Object.keys(bins[0]?.rule ?? {});
  return keys.length === 1 ? AXIS[keys[0] as keyof ShapeCard] : undefined;
}

function describeRule({ shape, color, size }: Partial<ShapeCard>, joiner = " dan ") {
  return [
    shape && `berbentuk ${shape}`,
    color && `berwarna ${color}`,
    size && `berukuran ${size}`,
  ].filter(Boolean).join(joiner);
}

function binaryPrompt({ mode, rule, excludeRule }: SortingLevel) {
  if (mode === "infer") return { question: "Kartu ini boleh masuk?" };

  if (mode === "not" && excludeRule) {
    return {
      question: "Kartu ini boleh masuk?",
      detail: `Kartu yang ${describeRule(rule)} boleh masuk, kecuali yang ${describeRule(excludeRule)}.`,
    };
  }

  return {
    question: `Apakah kartu ini ${describeRule(rule, mode === "or" ? " atau " : " dan ")}?`,
    detail: mode === "or" ? "Kalau kedua cirinya cocok, jawab Ya." : undefined,
  };
}

function ShapeGlyph({ card, mini = false }: { card: Partial<ShapeCard>; mini?: boolean }) {
  const sizes = mini ? MINI_SIZE : SIZE;
  const shape = SHAPES[card.shape ?? (card.size ? "persegi" : "lingkaran")];

  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={`block shrink-0 drop-shadow-[0_3px_0_rgba(43,31,22,0.2)] ${sizes[card.size ?? "sedang"]}`}>
      <path d={shape.outline} fill={card.color ? COLORS[card.color] : "#E7C99B"} stroke="#2B1F16" strokeWidth="4.5" strokeLinejoin="round" />
      <path d={shape.gloss} fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.78" />
    </svg>
  );
}

function BasketMark({ rule }: { rule?: Partial<ShapeCard> }) {
  return rule && (rule.shape || rule.size || rule.color)
    ? <ShapeGlyph card={rule} mini />
    : <span aria-hidden="true" className="block h-3.5 w-5 shrink-0 rounded-b-md border-2 border-current" />;
}

function SortingProgress({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm font-extrabold tabular-nums">{label}</p>
      <div aria-hidden="true" className="flex gap-1">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full ${index < done ? "bg-[#317450]" : "bg-[#e5d2ac]"}`}
          />
        ))}
      </div>
    </div>
  );
}

function SortingExamples({ examples }: { examples: NonNullable<SortingLevel["examples"]> }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {[true, false].map((accepted) => (
        <section
          key={String(accepted)}
          className={`min-w-0 rounded-xl border p-2.5 sm:p-3 ${accepted ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"}`}
        >
          <h2 className={`text-sm font-extrabold ${accepted ? "text-emerald-900" : "text-rose-900"}`}>
            {accepted ? "Boleh masuk" : "Tidak boleh masuk"}
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs leading-snug font-semibold">
            {examples.filter((example) => example.accepted === accepted).map(({ card }, index) => (
              <li key={index} className="flex items-center gap-1.5">
                <ShapeGlyph card={card} mini />
                <span>{cardLabel(card)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function RepairBoard({
  bins, items, onMove, onMistake, onSolve,
}: LogicGameActions & { bins: readonly SortingBin[]; items: NonNullable<SortingLevel["preSorted"]> }) {
  const [assignments, setAssignments] = useState(() => items.map((item) => item.binIndex));
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback>({ message: "" });
  const instructionRef = useRef<HTMLParagraphElement>(null);
  const goal = items.filter(({ card, binIndex }) => !matchesRule(card, bins[binIndex].rule)).length;
  const misplaced = assignments.filter((binIndex, index) => !matchesRule(items[index].card, bins[binIndex].rule)).length;
  const axis = binAxis(bins);

  function moveSelected(target: number) {
    if (selected === null || misplaced === 0) return;
    const card = items[selected].card;
    const fits = matchesRule(card, bins[target].rule);
    if (assignments[selected] === target) {
      setFeedback({
        message: fits
          ? "Kartu ini sudah di kotak yang tepat. Cari kartu lain."
          : "Itu kotak asalnya. Pilih kotak lain.",
      });
      if (fits) {
        instructionRef.current?.focus({ preventScroll: true });
        setSelected(null);
      }
      return;
    }
    if (!fits) {
      setFeedback({
        message: axis ? `Coba lagi. Perhatikan ${axis} pada kartu.` : "Coba lagi. Lihat nama kotaknya.",
        wrong: true,
      });
      onMistake();
      return;
    }
    const next = assignments.map((binIndex, index) => index === selected ? target : binIndex);
    instructionRef.current?.focus({ preventScroll: true });
    setAssignments(next);
    setSelected(null);
    const solved = next.every((binIndex, index) => matchesRule(items[index].card, bins[binIndex].rule));
    setFeedback({ message: solved ? "" : `Pas! Kartu pindah ke kotak ${bins[target].label}.` });
    if (solved) onSolve();
    else onMove();
  }

  return (
    <div className="flex flex-col gap-3">
      <SortingProgress
        done={goal - misplaced}
        total={goal}
        label={`${goal - misplaced} dari ${goal} kartu sudah dipindahkan`}
      />
      <p ref={instructionRef} tabIndex={-1} role="status" aria-atomic="true" className="min-h-10 text-sm leading-snug font-bold">
        {misplaced === 0
          ? "Gudang sudah rapi!"
          : selected === null
            ? "Cari kartu yang salah tempat. Ketuk kartunya, lalu pilih kotak yang tepat."
            : `${cardLabel(items[selected].card)} dipilih. Mau dipindahkan ke mana?`}
      </p>
      <div className="grid gap-2">
        {bins.map((bin, binIndex) => {
          const indices = assignments.flatMap((assigned, index) => assigned === binIndex ? [index] : []);
          return (
            <section key={bin.label} className="rounded-xl border border-[#dbc493] bg-[#fffdf5] p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <h2 className="flex items-center gap-2 font-display text-base font-bold">
                  <BasketMark rule={bin.rule} />
                  <span>{bin.label}</span>
                </h2>
                <TactileButton
                  size="sm"
                  variant="amber"
                  glossy={false}
                  disabled={selected === null}
                  className="min-h-11 px-2.5!"
                  onClick={() => moveSelected(binIndex)}
                >
                  Pindahkan ke {bin.label}
                </TactileButton>
              </div>
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {indices.map((index) => (
                  <li key={index} className="min-w-0">
                    <button
                      type="button"
                      aria-pressed={selected === index}
                      disabled={misplaced === 0}
                      onClick={() => {
                        setSelected(selected === index ? null : index);
                        setFeedback({ message: "" });
                      }}
                      className="flex min-h-11 items-center gap-1.5 rounded-lg border border-[#d8c29e] bg-[#faf3df] px-2 text-left text-xs font-bold enabled:cursor-pointer enabled:hover:bg-[#f2e2b9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest aria-pressed:border-[#795121] aria-pressed:bg-[#f6d889] aria-pressed:ring-1 aria-pressed:ring-[#795121]"
                    >
                      <ShapeGlyph card={items[index].card} mini />
                      <span>{cardLabel(items[index].card)}</span>
                      {selected === index ? <span aria-hidden="true" className="underline">Dipilih</span> : null}
                    </button>
                  </li>
                ))}
                {indices.length === 0 ? <li className="text-xs font-semibold">Kotak kosong</li> : null}
              </ul>
            </section>
          );
        })}
      </div>
      <LogicFeedback {...feedback} />
    </div>
  );
}

function CardSortingBoard({ level, onMove, onMistake, onSolve }: SortingBoardProps) {
  const [cardIndex, setCardIndex] = useState(0);
  const [firstBasket, setFirstBasket] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>({ message: "" });
  const choiceHeading = useRef<HTMLHeadingElement>(null);
  const card = level.cards[cardIndex];
  const twoStages = level.mode === "two-stage" && !!level.stageTwoBins?.length;
  const activeBins = firstBasket === null ? level.bins : level.stageTwoBins;
  const axis = activeBins ? binAxis(activeBins) : undefined;
  const isInference = level.mode === "infer";
  const { question, detail } = binaryPrompt(level);

  function placeCard(message: string) {
    const next = cardIndex + 1;
    setCardIndex(next);
    setFirstBasket(null);
    if (next === level.cards.length) {
      setFeedback({ message: "" });
      onSolve();
    } else {
      setFeedback({ message });
      onMove();
    }
  }

  function tryAgain(clue: string) {
    setFeedback({ message: `Belum tepat. ${clue}`, wrong: true });
    onMistake();
  }

  function answer(yes: boolean) {
    if (!card) return;
    if (yes !== matchesBinaryLevel(card, level)) {
      tryAgain(isInference ? "Lihat contoh sekali lagi." : "Lihat kartunya, lalu baca lagi pertanyaannya.");
      return;
    }

    if (isInference || level.mode === "not") {
      placeCard(yes ? "Tepat! Kartu tadi boleh masuk." : "Tepat! Kartu tadi tidak boleh masuk.");
    } else {
      placeCard(yes ? "Tepat! Kartu tadi cocok." : "Tepat! Kartu tadi tidak cocok.");
    }
  }

  function chooseBasket(destination: string, fits: boolean) {
    if (!card) return;
    if (!fits) {
      tryAgain(axis ? `Perhatikan ${axis} pada kartu.` : "Lihat lagi kartu dan nama kotaknya.");
      return;
    }

    if (twoStages && firstBasket === null) {
      choiceHeading.current?.focus({ preventScroll: true });
      setFirstBasket(destination);
      setFeedback({ message: "" });
      onMove();
      return;
    }

    if (twoStages && cardIndex + 1 < level.cards.length) {
      choiceHeading.current?.focus({ preventScroll: true });
    }
    placeCard(`Pas! Kartu masuk ke kotak ${destination}.`);
  }

  return (
    <div className="flex flex-col gap-3">
      <SortingProgress
        done={cardIndex}
        total={level.cards.length}
        label={`${cardIndex} dari ${level.cards.length} kartu sudah dipilah`}
      />
      {card ? (
        <>
          {isInference && level.examples?.length ? (
            <div className="space-y-2">
              <p className="text-sm leading-snug font-bold">
                Lihat contoh di bawah. Kira-kira apa persamaan kartu yang boleh masuk?
              </p>
              <SortingExamples examples={level.examples} />
            </div>
          ) : null}

          <div role="status" aria-atomic="true" data-kiko-clue="sorting-card" className="mx-auto flex w-full max-w-36 flex-col items-center gap-0.5 rounded-[20px] border-[3px] border-[var(--gold-deep)] bg-cream p-2.5 text-center shadow-[0_5px_0_#B45309]">
            <div className="grid size-[58px] shrink-0 place-items-center">
              <ShapeGlyph card={card} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold">Kartu {cardIndex + 1}</p>
              <p className="font-display text-sm leading-tight font-bold">{cardLabel(card)}</p>
              {firstBasket !== null ? <p className="mt-1 text-xs font-semibold">Pilihan pertama · {firstBasket}</p> : null}
            </div>
          </div>

          <div
            role="group"
            aria-labelledby="sorting-choice-heading"
            aria-describedby={!activeBins?.length && detail ? "sorting-rule-detail" : undefined}
            className="space-y-2"
          >
            <h2 ref={choiceHeading} id="sorting-choice-heading" tabIndex={-1} className="text-base leading-snug font-extrabold">
              {twoStages ? `Tahap ${firstBasket === null ? "1" : "2"} dari 2 · ` : ""}
              {axis ? `Pilih kotak sesuai ${axis} pada kartu.`
                : activeBins?.length ? "Pilih kotak yang cocok." : question}
            </h2>
            {activeBins?.length ? (
              <div className={`grid gap-2 ${activeBins.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                {activeBins.map((bin, index) => (
                  <TactileButton
                    key={bin.label}
                    variant={BASKET_COLORS[index % BASKET_COLORS.length]}
                    className="min-h-16 min-w-0 rounded-t-[15px]! rounded-b-[18px]! px-1.5! py-2! text-sm!"
                    aria-label={`Kotak ${bin.label}`}
                    onClick={() => chooseBasket(bin.label, matchesRule(card, bin.rule))}
                  >
                    <span className="flex flex-col items-center gap-1">
                      <span className="grid h-6 place-items-center"><BasketMark rule={bin.rule} /></span>
                      {bin.label}
                    </span>
                  </TactileButton>
                ))}
              </div>
            ) : (
              <>
                {detail ? <p id="sorting-rule-detail" className="text-sm leading-snug font-semibold">{detail}</p> : null}
                <div className="grid grid-cols-2 gap-2">
                  <TactileButton variant="success" className="min-h-14" data-kiko-target="yes" onClick={() => answer(true)}>
                    Ya
                  </TactileButton>
                  <TactileButton variant="danger" className="min-h-14" data-kiko-target="no" onClick={() => answer(false)}>
                    Tidak
                  </TactileButton>
                </div>
              </>
            )}
          </div>
        </>
      ) : (
        <p role="status" className="rounded-xl bg-emerald-50 p-3 text-center font-display text-lg font-bold text-emerald-900">
          Semua kartu sudah dipilah!
        </p>
      )}
      <div className="pt-1">
        <LogicFeedback {...feedback} />
      </div>
    </div>
  );
}

export function SortingBoard({ level, ...actions }: SortingBoardProps) {
  if (level.mode === "fix-wrong" && level.bins && level.preSorted?.length) {
    return <RepairBoard bins={level.bins} items={level.preSorted} {...actions} />;
  }
  return <CardSortingBoard level={level} {...actions} />;
}
