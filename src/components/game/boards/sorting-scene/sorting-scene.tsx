"use client";

import { useRef, useState, type CSSProperties } from "react";
import { GameAssetIcon } from "@/components/game/assets";
import type { ShapeCard, SortingBin, SortingLevel, SortingRule } from "@/data/logic-levels";
import { cardName, crateAxis, crateFor, describeRule, isAccepted, ruleAt, secondBins, traitsOf, yesNoQuestion } from "@/lib/sorting-rules";
import { OpenCrate, SceneChip, SceneFrame, SceneKiko, SceneSign, ShapeGlyph, type SceneProps } from "../scene";
import styles from "./sorting-scene.module.css";

const RETRY_MS = 1000;
const DONE_MS = 1000;
const CRATE_FILLS = ["#8CCBF2", "#FFC95C", "#93D98A"];

function cardLabel(card: ShapeCard) {
  const name = cardName(card);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** What goes into a crate. "Lainnya" gets a question mark. */
function BinIcon({ rule }: { rule: Partial<ShapeCard> }) {
  return traitsOf(rule).length ? <ShapeGlyph card={rule} className="size-6 shrink-0" /> : <b aria-hidden="true">?</b>;
}

interface Crate {
  /** Also the name of the drop target. */
  id: string;
  label: string;
  name: string;
  rule?: Partial<ShapeCard>;
  accepted?: boolean;
  target?: string;
  fill: string;
  fits: (card: ShapeCard) => boolean;
}

const binCrates = (bins: readonly SortingBin[]): Crate[] => bins.map(({ label, rule }, index) => ({
  id: label, label, name: `Kotak ${label}`, rule, fill: CRATE_FILLS[index % CRATE_FILLS.length], fits: (card) => crateFor(bins, card) === index,
}));

/** The rule that the child had to find, for the end of the level. */
const secretRule = ({ rule, excludeRule, either }: SortingRule) =>
  `Aturannya: ${describeRule(rule, either ? " atau " : " dan ")}${excludeRule ? `, kecuali yang ${describeRule(excludeRule)}` : ""}.`;

const PRAISE = ["Pas!", "Tepat!", "Betul!", "Hap, masuk!"];

function Examples({ examples }: { examples: NonNullable<SortingLevel["examples"]> }) {
  return (
    <div className={styles.examples}>
      {[true, false].map((accepted) => (
        <section key={String(accepted)} data-accepted={accepted}>
          <h2><GameAssetIcon token={accepted ? "✓" : "✕"} className="size-4" /> {accepted ? "Boleh masuk" : "Tidak boleh masuk"}</h2>
          <ul>
            {examples.filter((example) => example.accepted === accepted).map(({ card }, index) => (
              <li key={index}><ShapeGlyph card={card} className={styles.exampleGlyph} /><span className="sr-only">{cardLabel(card)}</span></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Cards come in on a belt and go into the crate that fits. */
function BeltScene({ level, phase, starsEarned, onNext, onMove, onMistake, onSolve }: SceneProps<SortingLevel>) {
  const { cards, examples } = level;
  const [cardIndex, setCardIndex] = useState(0);
  const [firstCrate, setFirstCrate] = useState<string | null>(null);
  const [sorted, setSorted] = useState<{ card: ShapeCard; crate: string; slot: number; turn: number }[]>([]);
  const [wrongCrate, setWrongCrate] = useState<string | null>(null);
  const [message, setMessage] = useState("Seret kartunya, atau ketuk kotaknya.");
  const heading = useRef<HTMLHeadingElement>(null);

  const playing = phase === "playing";
  const card = cards[cardIndex] as ShapeCard | undefined;
  // The board keeps the last rule when all cards are gone.
  const shownIndex = Math.min(cardIndex, cards.length - 1);
  const rule = ruleAt(level, shownIndex);
  const turn = level.changes?.filter(({ from }) => from <= shownIndex).length ?? 0;
  const { bins } = rule;
  const twoStages = rule.mode === "two-stage";
  const activeBins = firstCrate === null ? bins : secondBins(rule, bins!.findIndex(({ label }) => label === firstCrate));
  const axis = activeBins?.length ? crateAxis(activeBins) : undefined;
  const { question, detail } = yesNoQuestion(rule);
  const allows = rule.mode === "infer" || rule.mode === "not";
  const crates: Crate[] = activeBins?.length ? binCrates(activeBins) : [
    { id: "yes", label: "Ya", name: "Ya", accepted: true, target: "yes", fill: "#8EE0A8", fits: (item) => isAccepted(rule, item) },
    { id: "no", label: "Tidak", name: "Tidak", accepted: false, target: "no", fill: "#F7A596", fits: (item) => !isAccepted(rule, item) },
  ];
  const flying = sorted.at(-1);

  function choose(id: string) {
    const crate = crates.find((item) => item.id === id);
    if (!playing || !card || !crate) return;
    if (!crate.fits(card)) {
      const clue = axis ? `Perhatikan ${axis} pada kartu.`
        : activeBins?.length ? "Lihat lagi kartu dan nama kotaknya."
          : level.mode === "infer" ? "Lihat contoh sekali lagi." : "Baca lagi pertanyaannya.";
      setMessage(`Belum tepat. ${clue}`);
      setWrongCrate(id);
      onMistake(RETRY_MS, () => setWrongCrate(null));
      return;
    }

    if (twoStages && firstCrate === null) {
      heading.current?.focus({ preventScroll: true });
      setFirstCrate(id);
      setMessage(`Sekarang lihat ${crateAxis(secondBins(rule, crates.indexOf(crate))!) ?? "kotak berikutnya"}.`);
      onMove();
      return;
    }

    setSorted([...sorted, { card, crate: id, slot: crates.indexOf(crate) - (crates.length - 1) / 2, turn }]);
    setCardIndex(cardIndex + 1);
    setFirstCrate(null);
    if (cardIndex + 1 === cards.length) {
      setMessage(rule.mode === "infer" ? secretRule(rule) : "Semua kartu sudah dipilah!");
      onSolve(DONE_MS);
      return;
    }
    const changed = level.changes?.some(({ from }) => from === cardIndex + 1);
    if (twoStages || changed) heading.current?.focus({ preventScroll: true });
    const praise = PRAISE[cardIndex % PRAISE.length];
    setMessage(changed ? `${praise} Awas, aturannya berganti! Baca papannya.`
      : crate.accepted === undefined ? `${praise} Kartu masuk ke kotak ${id}.`
      : `${praise} Kartu tadi ${crate.accepted ? "" : "tidak "}${allows ? "boleh masuk" : "cocok"}.`);
    onMove();
  }

  return (
    <SceneFrame
      world="sorting"
      state={{ phase, starsEarned, onNext }}
      className={styles.scene}
      stage={{ className: styles.stage }}
      drag={{
        ghostClassName: styles.ghost,
        onDrop: (_, crate) => choose(crate),
        preview: () => card ? <ShapeGlyph card={card} className={styles.glyph} /> : null,
      }}
      info={<SceneChip icon="📦">{`${cardIndex} dari ${cards.length} kartu sudah dipilah`}</SceneChip>}
      controls={
        <div role="group" aria-labelledby="sorting-choice" aria-describedby={!activeBins?.length && detail ? "sorting-detail" : undefined} className={styles.crates}>
          {crates.map((crate) => {
            const all = sorted.filter((item) => item.crate === crate.id && item.turn === turn);
            const inside = all.slice(-3);
            const isLast = flying?.crate === crate.id && flying.turn === turn;
            return (
              <button
                key={`${turn} ${crate.id}`}
                type="button"
                className={styles.crate}
                data-long={crate.label.includes(" ") ? "" : undefined}
                data-kiko-target={crate.target}
                data-puzzle-drop={playing ? crate.id : undefined}
                data-wrong={wrongCrate === crate.id ? "" : undefined}
                aria-label={crate.name}
                aria-disabled={!playing}
                onClick={() => choose(crate.id)}
              >
                <span className={styles.inside} aria-hidden="true">{inside.map((item, index) => <ShapeGlyph key={index} card={item.card} />)}</span>
                {/* A new key makes the crate bounce again for every card. */}
                <span key={all.length} className={styles.body} data-caught={isLast ? "" : undefined} aria-hidden="true"><OpenCrate fill={crate.fill} className={styles.box} /></span>
                <span className={styles.plate}>
                  {crate.accepted === undefined ? <BinIcon rule={crate.rule ?? {}} /> : <GameAssetIcon token={crate.accepted ? "✓" : "✕"} className="size-5" />}
                  <span>{crate.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      }
      status={message}
    >
      <SceneSign className={`${styles.sign} ${turn ? styles.changed : ""}`}>
        {turn ? <p key={turn} className={styles.newRule}><GameAssetIcon token="🔔" className="size-4" /> Aturan berganti!</p> : null}
        <h2 ref={heading} id="sorting-choice" tabIndex={-1}>
          {twoStages ? `Tahap ${firstCrate === null ? "1" : "2"} dari 2 · ` : ""}
          {axis ? `Pilih kotak sesuai ${axis} pada kartu.` : activeBins?.length ? "Pilih kotak yang cocok." : question}
        </h2>
        {!activeBins?.length && detail ? <p id="sorting-detail">{detail}</p> : null}
        {firstCrate !== null ? <p>Pilihan pertama · {firstCrate}</p> : null}
      </SceneSign>
      {level.mode === "infer" && examples?.length ? <Examples examples={examples} /> : null}

      <div className={styles.belt} style={{ "--rolled": `${cardIndex * -96}px` } as CSSProperties}>
        <SceneKiko phase={phase} size={96} className={styles.kiko} />
        <div role="status" aria-atomic="true" data-kiko-clue="sorting-card" className={styles.current}>
          {card ? (
            <div key={cardIndex} data-puzzle-drag={playing ? "card" : undefined} data-wrong={wrongCrate ? "" : undefined} className={styles.card}>
              <ShapeGlyph card={card} className={styles.glyph} />
              <span>{cardLabel(card)}</span>
            </div>
          ) : <span className="sr-only">Tidak ada kartu lagi</span>}
        </div>
        <div className={styles.queue} aria-hidden="true">
          {cards.slice(cardIndex + 1, cardIndex + 3).map((next, index) => <span key={cardIndex + index}><ShapeGlyph card={next} /></span>)}
        </div>
        {flying ? (
          <span key={sorted.length} className={styles.flying} style={{ "--slot": flying.slot } as CSSProperties} aria-hidden="true"><ShapeGlyph card={flying.card} /></span>
        ) : null}
      </div>
    </SceneFrame>
  );
}

/** Some cards are already in the wrong crate and have to move. */
function RepairScene({ bins, items, phase, starsEarned, onNext, onMove, onMistake, onSolve }: Omit<SceneProps<SortingLevel>, "level"> & {
  bins: readonly SortingBin[];
  items: NonNullable<SortingLevel["preSorted"]>;
}) {
  const [places, setPlaces] = useState(() => items.map(({ binIndex }) => binIndex));
  const [selected, setSelected] = useState<number | null>(null);
  const [wrongBin, setWrongBin] = useState<number | null>(null);
  const [message, setMessage] = useState("Ketuk atau seret kartu yang salah.");
  const instruction = useRef<HTMLHeadingElement>(null);

  const playing = phase === "playing";
  const isHome = (index: number, bin: number) => crateFor(bins, items[index].card) === bin;
  const goal = items.filter(({ binIndex }, index) => !isHome(index, binIndex)).length;
  const left = places.filter((bin, index) => !isHome(index, bin)).length;
  const axis = crateAxis(bins);

  function move(index: number, bin: number) {
    if (!playing) return;
    const fits = isHome(index, bin);
    if (places[index] === bin) {
      setMessage(fits ? "Kartu ini sudah di kotak yang tepat. Cari kartu lain." : "Itu kotak asalnya. Pilih kotak lain.");
      setSelected(fits ? null : index);
      if (fits) instruction.current?.focus({ preventScroll: true });
      return;
    }
    if (!fits) {
      setMessage(axis ? `Coba lagi. Perhatikan ${axis} pada kartu.` : "Coba lagi. Lihat nama kotaknya.");
      setSelected(index);
      setWrongBin(bin);
      onMistake(RETRY_MS, () => setWrongBin(null));
      return;
    }
    const next = places.map((place, position) => position === index ? bin : place);
    instruction.current?.focus({ preventScroll: true });
    setPlaces(next);
    setSelected(null);
    if (next.every((place, position) => isHome(position, place))) {
      setMessage("Gudang sudah rapi!");
      onSolve(DONE_MS);
    } else {
      setMessage(`Pas! Kartu pindah ke kotak ${bins[bin].label}.`);
      onMove();
    }
  }

  return (
    <SceneFrame
      world="sorting"
      state={{ phase, starsEarned, onNext }}
      className={styles.scene}
      stage={{ className: styles.stage }}
      drag={{
        ghostClassName: styles.ghost,
        onDrop: (item, bin) => move(Number(item), Number(bin)),
        preview: (item) => <ShapeGlyph card={items[Number(item)].card} className={styles.glyph} />,
      }}
      info={<SceneChip icon="📦">{`${goal - left} dari ${goal} kartu sudah dipindahkan`}</SceneChip>}
      status={message}
    >
      <SceneSign className={styles.sign}>
        <h2 ref={instruction} tabIndex={-1}>
          {left === 0 ? "Semua kartu di tempatnya!" : selected === null ? "Kartu mana yang salah tempat?" : `${cardLabel(items[selected].card)} pindah ke mana?`}
        </h2>
      </SceneSign>
      <SceneKiko phase={phase} size={96} className={styles.keeper} />
      <div className={styles.shelves} style={{ "--count": bins.length } as CSSProperties}>
        {bins.map((bin, binIndex) => (
          <section key={bin.label} aria-label={`Kotak ${bin.label}`} data-puzzle-drop={playing ? binIndex : undefined} data-wrong={wrongBin === binIndex ? "" : undefined} className={styles.shelf} style={{ "--crate": CRATE_FILLS[binIndex % CRATE_FILLS.length] } as CSSProperties}>
            <h3><BinIcon rule={bin.rule} /> <span>{bin.label}</span></h3>
            <ul>
              {places.flatMap((place, index) => place === binIndex ? [
                <li key={index}>
                  <button
                    type="button"
                    aria-label={cardLabel(items[index].card)}
                    aria-pressed={selected === index}
                    aria-disabled={!playing}
                    data-puzzle-drag={playing ? index : undefined}
                    onClick={() => {
                      if (!playing) return;
                      setSelected(selected === index ? null : index);
                      setMessage(selected === index ? "Ketuk atau seret kartu yang salah." : "Sekarang pilih kotak yang tepat.");
                    }}
                  >
                    <ShapeGlyph card={items[index].card} />
                  </button>
                </li>,
              ] : [])}
              {places.includes(binIndex) ? null : <li className={styles.empty}>Kosong</li>}
            </ul>
            <button type="button" className={styles.send} aria-label={`Pindahkan ke ${bin.label}`} disabled={selected === null} aria-disabled={!playing || undefined} onClick={() => { if (selected !== null) move(selected, binIndex); }}>
              Pindahkan
            </button>
          </section>
        ))}
      </div>
    </SceneFrame>
  );
}

export function SortingScene({ level, ...scene }: SceneProps<SortingLevel>) {
  if (level.mode === "fix-wrong" && level.bins && level.preSorted?.length) {
    return <RepairScene bins={level.bins} items={level.preSorted} {...scene} />;
  }
  return <BeltScene level={level} {...scene} />;
}
