"use client";

import { useState, type CSSProperties } from "react";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "./puzzle-parts";
import { ShapeMark, shapeName } from "./shape-mark";
import type { BalancePuzzle, BridgePuzzle, PuzzlePiece, TargetPuzzle } from "./puzzle-types";
import styles from "./foundation.module.css";

function pieceName(piece: PuzzlePiece | null) {
  if (piece === null) return "Celah kosong";
  return typeof piece === "object" ? shapeName(piece) : String(piece);
}

function Piece({ piece }: { piece: PuzzlePiece | null }) {
  if (typeof piece === "object" && piece !== null) return <ShapeMark spec={piece} />;
  return piece ?? "＋";
}

function sumPieces(pieces: readonly (PuzzlePiece | null)[]) {
  return pieces.reduce<number>((sum, piece) => sum + (typeof piece === "number" ? piece : 0), 0);
}

type Pan = "left" | "right";
type PanContents = Record<Pan, readonly (PuzzlePiece | null)[]>;

export function ScaleScene({
  pans,
  active,
  onPick,
}: {
  pans: PanContents;
  active?: { side: Pan; index: number };
  onPick?: (side: Pan, index: number) => void;
}) {
  const tilt = Math.max(-8, Math.min(8, (sumPieces(pans.right) - sumPieces(pans.left)) * 1.5));

  return (
    <PuzzleSurface className="grid gap-3 p-2.5">
      <div className="grid grid-cols-2 gap-2">
        {(["left", "right"] as const).map((side) => {
          const label = side === "left" ? "Kiri" : "Kanan";
          const known = pans[side].every((piece) => typeof piece === "number");

          return (
            <div key={side} className="grid content-end gap-1.5 text-center">
              <p className="text-xs font-extrabold">{label} {known ? `· ${sumPieces(pans[side])}` : ""}</p>
              <PuzzleTray label={`Piring ${label.toLowerCase()}`}>
                {pans[side].map((piece, index) => (
                  <PuzzleChoice
                    key={index}
                    label={`${label}, balok ${index + 1}, ${pieceName(piece)}`}
                    state={active?.side === side && active.index === index ? "selected" : piece === null ? "empty" : "default"}
                    onPick={onPick ? () => onPick(side, index) : undefined}
                  >
                    <Piece piece={piece} />
                  </PuzzleChoice>
                ))}
              </PuzzleTray>
              <span className={`${styles.pan} mx-auto h-2 w-4/5`} aria-hidden="true" />
            </div>
          );
        })}
      </div>
      <div className="flex flex-col items-center pb-1" aria-hidden="true">
        <span className={`${styles.beam} h-1.5 w-4/5 rounded-full bg-[var(--puzzle-wood)]`} style={{ "--tilt": `${tilt}deg` } as CSSProperties} />
        <span className="h-4 w-2 bg-[var(--puzzle-wood)]" />
        <span className="h-1 w-10 rounded-full bg-[var(--puzzle-wood)]" />
      </div>
    </PuzzleSurface>
  );
}

export function BalanceExample({ puzzle }: { puzzle: BalancePuzzle }) {
  const [pans, setPans] = useState<PanContents>({ left: puzzle.left, right: puzzle.right });
  const [active, setActive] = useState<{ side: Pan; index: number }>();

  function place(piece: PuzzlePiece) {
    const isSlot = (piece: PuzzlePiece | null) => piece === null || typeof piece === "string";
    const side = active?.side ?? (pans.left.some(isSlot) ? "left" : "right");
    const index = active?.index ?? pans[side].findIndex(isSlot);
    if (index < 0) return;
    setPans({ ...pans, [side]: pans[side].map((current, position) => position === index ? piece : current) });
    setActive(undefined);
  }

  function move() {
    if (!active) return;
    const { side, index } = active;
    const piece = pans[side][index];
    if (piece === null) return;
    const other = side === "left" ? "right" : "left";
    setPans({ ...pans, [side]: pans[side].filter((_, position) => position !== index), [other]: [...pans[other], piece] });
    setActive(undefined);
  }

  return (
    <div className="grid gap-2.5">
      {puzzle.clue ? (
        <div className="grid gap-1">
          <p className="text-sm font-extrabold">Timbangan petunjuk</p>
          <ScaleScene pans={puzzle.clue} />
        </div>
      ) : null}
      <ScaleScene pans={pans} active={active} onPick={(side, index) => setActive({ side, index })} />
      {puzzle.action === "Pindahkan" || puzzle.action === "Pindah atau ganti" ? (
        <PuzzleTray label="Pindahkan balok">
          <PuzzleChoice onPick={active && pans[active.side][active.index] !== null ? move : undefined}>Pindah ke sisi lain</PuzzleChoice>
        </PuzzleTray>
      ) : null}
      <PuzzleTray label="Pilihan balok">
        {puzzle.choices.map((piece, index) => <PuzzleChoice key={index} onPick={() => place(piece)}><Piece piece={piece} /></PuzzleChoice>)}
      </PuzzleTray>
    </div>
  );
}

export function TargetExample({ puzzle }: { puzzle: TargetPuzzle }) {
  const [selected, setSelected] = useState<{ index: number; sign: 1 | -1 }[]>([]);
  const [consumed, setConsumed] = useState<number[]>([]);
  const [sign, setSign] = useState<1 | -1>(1);
  const [round, setRound] = useState(0);
  const [firstSolution, setFirstSolution] = useState("");
  const [feedback, setFeedback] = useState("");
  const fixed = puzzle.fixed ?? [];
  const target = puzzle.targets[round];
  const sum = sumPieces(fixed) + selected.reduce((total, card) => total + card.sign * puzzle.choices[card.index], 0);
  const solved = round >= puzzle.targets.length;

  function check() {
    if (sum !== target || selected.length === 0 || (puzzle.slots && selected.length !== puzzle.slots)) {
      setFeedback("Periksa jumlah dan kartu yang dipakai.");
      return;
    }

    if (puzzle.requireSecondSolution) {
      const solution = selected.map(({ index }) => puzzle.choices[index]).sort((a, b) => a - b).join(",");
      if (!firstSolution) {
        setFirstSolution(solution);
        setSelected([]);
        setFeedback("Kombinasi pertama benar. Cari kombinasi lain.");
        return;
      }
      if (solution === firstSolution) {
        setFeedback("Pilih gabungan angka yang berbeda.");
        return;
      }
    }

    setConsumed([...consumed, ...selected.map(({ index }) => index)]);
    setSelected([]);
    setRound(round + 1);
    setFeedback(round + 1 < puzzle.targets.length ? "Target berikutnya siap." : "Target tercapai.");
  }

  return (
    <div className="grid gap-2.5">
      <PuzzleSurface className="grid gap-2 p-2.5 text-center">
        <p className="font-display text-lg font-semibold">{solved ? "Selesai" : `Target ${target}`}{puzzle.targets.length > 1 ? ` · ${Math.min(round + 1, puzzle.targets.length)}/${puzzle.targets.length}` : ""}</p>
        <PuzzleTray label="Susunan angka">
          {fixed.map((value, i) => <PuzzleChoice key={`fixed-${i}`} label={`Tetap ${value}`}>{value} •</PuzzleChoice>)}
          {selected.map(({ index, sign: cardSign }) => (
            <PuzzleChoice key={index} label={`Lepas ${puzzle.choices[index]}`} onPick={() => setSelected(selected.filter((card) => card.index !== index))}>
              {cardSign < 0 ? "−" : "+"}{puzzle.choices[index]}
            </PuzzleChoice>
          ))}
          {Array.from({ length: Math.max(0, (puzzle.slots ?? 1) - selected.length) }, (_, index) => (
            <PuzzleChoice key={`empty-${index}`} state="empty">?</PuzzleChoice>
          ))}
        </PuzzleTray>
        <p className="text-sm font-extrabold">Jumlah {sum}</p>
      </PuzzleSurface>
      {puzzle.operators ? (
        <PuzzleTray label="Pilih operasi">
          <PuzzleChoice label="Tambah" state={sign === 1 ? "selected" : "default"} onPick={() => setSign(1)}>+</PuzzleChoice>
          <PuzzleChoice label="Kurang" state={sign === -1 ? "selected" : "default"} onPick={() => setSign(-1)}>−</PuzzleChoice>
        </PuzzleTray>
      ) : null}
      <PuzzleTray label="Pilihan kartu">
        {puzzle.choices.map((value, index) => (
          <PuzzleChoice
            key={index}
            label={`Pilih ${value}`}
            state={selected.some((card) => card.index === index) ? "selected" : "default"}
            onPick={solved || consumed.includes(index) ? undefined : () => setSelected(
              selected.some((card) => card.index === index)
                ? selected.filter((card) => card.index !== index)
                : [...selected, { index, sign }],
            )}
          >
            {consumed.includes(index) ? <s>{value}</s> : value}
          </PuzzleChoice>
        ))}
      </PuzzleTray>
      {!solved ? <PuzzleChoice onPick={check}>Periksa target</PuzzleChoice> : null}
      <p role="status" className="min-h-5 text-center text-sm font-bold">{feedback}</p>
    </div>
  );
}

export function BridgeExample({ puzzle }: { puzzle: BridgePuzzle }) {
  const [lanes, setLanes] = useState(puzzle.lanes);
  const [active, setActive] = useState<{ lane: number; slot: number }>();

  function place(piece: PuzzlePiece) {
    const lane = active?.lane ?? lanes.findIndex((path) => path.includes(null));
    if (lane < 0) return;
    const slot = active?.slot ?? lanes[lane].indexOf(null);
    setLanes(lanes.map((path, i) => i !== lane ? path : path.map((tile, j) => j === slot ? piece : tile)));
    setActive(undefined);
  }

  return (
    <div className="grid gap-2.5">
      {puzzle.clue ? <p className="text-center text-sm font-extrabold">{puzzle.clue}</p> : null}
      {lanes.map((lane, laneIndex) => (
        <PuzzleSurface key={laneIndex} className="grid gap-2 border-sky-200! bg-sky-50! p-2">
          {puzzle.laneLabels?.[laneIndex] ? <p className="text-center text-xs font-bold">{puzzle.laneLabels[laneIndex]}</p> : null}
          <div role="group" aria-label={`Jalur ${laneIndex + 1}`} className="grid grid-flow-col auto-cols-fr gap-1 rounded-xl bg-[#d7b68d] p-1.5">
            {lane.map((piece, slot) => (
              <PuzzleChoice
                key={slot}
                className="min-w-0! px-0.5"
                label={`Jalur ${laneIndex + 1}, keping ${slot + 1}, ${pieceName(piece)}`}
                state={active?.lane === laneIndex && active.slot === slot ? "selected" : puzzle.replaceAt === slot && piece === puzzle.lanes[laneIndex][slot] ? "incorrect" : piece === null ? "empty" : "default"}
                onPick={piece === null || puzzle.replaceAt === slot ? () => setActive({ lane: laneIndex, slot }) : undefined}
              >
                <Piece piece={piece} />
              </PuzzleChoice>
            ))}
          </div>
        </PuzzleSurface>
      ))}
      <PuzzleTray label="Pilihan keping">
        {puzzle.choices.map((piece, index) => <PuzzleChoice key={index} onPick={() => place(piece)}><Piece piece={piece} /></PuzzleChoice>)}
      </PuzzleTray>
    </div>
  );
}
