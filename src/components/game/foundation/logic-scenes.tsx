"use client";

import { useState } from "react";
import { KikoMascot } from "@/components/game/kiko-mascot";
import { DirectionPad, type Direction } from "./direction-pad";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "./puzzle-parts";
import type { MazePuzzle, SortingPuzzle, StoryPuzzle } from "./puzzle-types";
import { ShapeMark, shapeName } from "./shape-mark";

const TERRAIN: Record<string, { label: string; mark: string; color: string }> = {
  X: { label: "Batu", mark: "◆", color: "bg-lime-200 text-lime-950" },
  G: { label: "Bendera", mark: "⚑", color: "bg-red-100 text-red-900" },
  K: { label: "Kunci", mark: "K", color: "bg-amber-100 text-amber-900" },
  D: { label: "Gerbang", mark: "▥", color: "bg-orange-200 text-orange-950" },
  T: { label: "Sakelar", mark: "●", color: "bg-violet-100 text-violet-950" },
  B: { label: "Jembatan", mark: "═", color: "bg-amber-100 text-amber-900" },
  I: { label: "Es", mark: "≈", color: "bg-sky-100 text-sky-950" },
  ">": { label: "Jalur ke kanan", mark: "→", color: "bg-green-100 text-green-950" },
  "<": { label: "Jalur ke kiri", mark: "←", color: "bg-green-100 text-green-950" },
  "^": { label: "Jalur ke atas", mark: "↑", color: "bg-green-100 text-green-950" },
  v: { label: "Jalur ke bawah", mark: "↓", color: "bg-green-100 text-green-950" },
  "1": { label: "Pos pertama", mark: "1", color: "bg-indigo-100 text-indigo-950" },
  "2": { label: "Pos kedua", mark: "2", color: "bg-indigo-100 text-indigo-950" },
  "3": { label: "Pos ketiga", mark: "3", color: "bg-indigo-100 text-indigo-950" },
};

type Point = { x: number; y: number };

export function MazeMap({
  rows,
  position,
  hasKey,
  gateOpen,
  brokenBridges,
}: {
  rows: readonly string[];
  position: Point;
  hasKey: boolean;
  gateOpen: boolean;
  brokenBridges: readonly string[];
}) {
  return (
    <PuzzleSurface className="mx-auto max-w-60 p-1.5">
      <div role="group" aria-label="Peta Jejak Kiko" className="grid gap-1" style={{ gridTemplateColumns: `repeat(${rows[0].length}, minmax(0, 1fr))` }}>
        {rows.flatMap((row, y) => [...row].map((code, x) => {
          const terrain = TERRAIN[code];
          const current = position.x === x && position.y === y;
          const keyCollected = code === "K" && hasKey;
          const broken = brokenBridges.includes(`${x},${y}`);
          const open = code === "D" && gateOpen;
          return (
            <div
              key={`${x},${y}`}
              className={`font-display grid aspect-square min-w-0 place-items-center overflow-hidden rounded-md text-base font-semibold ${current ? "ring-2 ring-inset ring-emerald-900" : ""} ${keyCollected || open ? "bg-white/80" : terrain?.color ?? "bg-[#fcf4db]"}`}
            >
              <span className="sr-only">{`Baris ${y + 1}, kolom ${x + 1}. ${current ? "Kiko. " : ""}${broken ? "Jembatan putus" : keyCollected ? "Kunci telah diambil" : open ? "Gerbang terbuka" : terrain?.label ?? "Jalan"}`}</span>
              {current ? <KikoMascot pose="menyapa" size={40} className="size-full object-contain p-0.5" /> : (
                <span aria-hidden="true">{broken ? "×" : keyCollected || open ? "" : terrain?.mark}</span>
              )}
            </div>
          );
        }))}
      </div>
    </PuzzleSurface>
  );
}

const EXIT: Record<string, Direction["key"]> = { ">": "ArrowRight", "<": "ArrowLeft", "^": "ArrowUp", v: "ArrowDown" };

export function MazeExample({ puzzle }: { puzzle: MazePuzzle }) {
  const [position, setPosition] = useState(() => {
    const y = puzzle.rows.findIndex((row) => row.includes("S"));
    return { y, x: puzzle.rows[y].indexOf("S") };
  });
  const [hasKey, setHasKey] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [brokenBridges, setBrokenBridges] = useState<string[]>([]);
  const [checkpoint, setCheckpoint] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [done, setDone] = useState(false);
  const map = puzzle.rows.join("");
  const doorOpen = map.includes("T") ? gateOpen : hasKey;
  const terrain = [...new Set(map)].filter((code) => code in TERRAIN);

  function move(direction: Direction) {
    const current = puzzle.rows[position.y][position.x];
    if (current in EXIT && EXIT[current] !== direction.key) {
      setFeedback("Ikuti arah panah di petak ini.");
      return;
    }
    const locate = (point: Point) => ({ x: point.x + direction.dx, y: point.y + direction.dy });
    const at = ({ x, y }: Point) => puzzle.rows[y]?.[x];
    const blocked = (point: Point) => {
      const code = at(point);
      return !code || code === "X" || (code === "D" && !doorOpen) || brokenBridges.includes(`${point.x},${point.y}`);
    };
    let next = locate(position);
    if (blocked(next)) {
      setFeedback("Jalan tertutup. Coba arah lain.");
      return;
    }
    while (at(next) === "I" && !blocked(locate(next))) next = locate(next);

    const cell = at(next);
    if (cell === "G" && ((map.includes("K") && !hasKey) || [...map].some((code) => /^[1-3]$/.test(code) && Number(code) > checkpoint))) {
      setFeedback("Lengkapi kunci atau pos sebelum menuju bendera.");
      return;
    }

    setPosition(next);
    if (current === "B") setBrokenBridges([...brokenBridges, `${position.x},${position.y}`]);
    if (cell === "K") setHasKey(true);
    if (cell === "T") setGateOpen(!gateOpen);
    if (Number(cell) === checkpoint + 1) setCheckpoint(checkpoint + 1);
    if (cell === "G") setDone(true);
    setFeedback(cell === "G" ? "Kiko sampai di bendera." : cell === "T" ? gateOpen ? "Gerbang ditutup." : "Gerbang dibuka." : cell === "K" ? "Kunci diambil." : `Baris ${next.y + 1}, kolom ${next.x + 1}.`);
  }

  return (
    <div className="grid gap-2">
      <MazeMap rows={puzzle.rows} position={position} hasKey={hasKey} gateOpen={doorOpen} brokenBridges={brokenBridges} />
      <ul className="flex flex-wrap justify-center gap-x-2 gap-y-1 text-xs font-bold" aria-label="Legenda peta">
        {terrain.map((code) => <li key={code}><span aria-hidden="true">{TERRAIN[code].mark} </span>{TERRAIN[code].label}</li>)}
      </ul>
      <DirectionPad disabled={done} onMove={move} />
      <p className="min-h-5 text-center text-sm font-bold" role="status">{feedback}</p>
    </div>
  );
}

export function SortingExample({ puzzle }: { puzzle: SortingPuzzle }) {
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [lastBin, setLastBin] = useState("");
  const card = puzzle.cards[index];
  const bins = puzzle.bins;
  const rule = puzzle.rounds?.[round] ?? puzzle.rule;

  function pick(bin: string) {
    setLastBin(`${shapeName(card)} → ${bin}`);
    setIndex(index + 1);
    if (index + 1 === puzzle.cards.length && puzzle.rounds?.[round + 1]) {
      setRound(round + 1);
      setIndex(0);
    }
  }

  return (
    <div className="grid gap-2.5">
      <PuzzleSurface className="grid gap-2 p-2.5 text-center">
        <p className="text-sm font-extrabold">{rule}</p>
        {puzzle.accepted || puzzle.rejected ? (
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            {([["Cocok", puzzle.accepted], ["Tidak cocok", puzzle.rejected]] as const).map(([label, cards]) => (
              <div key={label} className="grid gap-1">
                <span>{label}</span>
                <PuzzleTray label={label}>
                  {cards?.map((item, index) => <PuzzleChoice key={index}><ShapeMark spec={item} /></PuzzleChoice>)}
                </PuzzleTray>
              </div>
            ))}
          </div>
        ) : null}
        {card ? (
          <div className="grid place-items-center gap-1">
            <PuzzleChoice><ShapeMark spec={card} /></PuzzleChoice>
            <span className="text-sm font-bold">{shapeName(card)} · {index + 1}/{puzzle.cards.length}</span>
          </div>
        ) : <p className="text-sm font-bold">Semua kartu sudah ditempatkan.</p>}
      </PuzzleSurface>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Keranjang">
        {bins.map((bin) => <PuzzleChoice key={bin} className="flex-1 basis-20" onPick={card ? () => pick(bin) : undefined}>{bin}</PuzzleChoice>)}
      </div>
      <p className="min-h-5 text-center text-sm font-bold" role="status">{lastBin}</p>
    </div>
  );
}

export function StoryExample({ puzzle }: { puzzle: StoryPuzzle }) {
  const [lanes, setLanes] = useState(puzzle.lanes);
  const [used, setUsed] = useState<string[]>([]);
  const [active, setActive] = useState<{ lane: number; slot: number }>();
  const [ignore, setIgnore] = useState(false);

  function place(card: string) {
    if (!ignore) {
      const lane = active?.lane ?? lanes.findIndex(({ slots }) => slots.includes(null));
      if (lane < 0) return;
      const slot = active?.slot ?? lanes[lane].slots.indexOf(null);
      setLanes(lanes.map((item, i) => i !== lane ? item : { ...item, slots: item.slots.map((text, j) => j === slot ? card : text) }));
    }
    setUsed([...used, card]);
    setActive(undefined);
  }

  return (
    <div className="grid gap-2.5">
      {puzzle.clue ? <p className="text-sm leading-snug font-bold">{puzzle.clue}</p> : null}
      {lanes.map(({ title, slots }, lane) => (
        <PuzzleSurface key={lane} className="grid gap-1.5 p-2">
          {title ? <p className="text-sm font-extrabold">{title}</p> : null}
          <ol className="grid gap-1.5">
            {slots.map((text, slot) => (
              <li key={slot}>
                <PuzzleChoice
                  className="w-full justify-start text-sm"
                  state={active?.lane === lane && active.slot === slot ? "selected" : text === null ? "empty" : "default"}
                  onPick={text === null ? () => setActive({ lane, slot }) : undefined}
                >
                  <span className="mr-2 text-xs">{slot + 1}.</span>{text ?? "Pilih kejadian"}
                </PuzzleChoice>
              </li>
            ))}
          </ol>
        </PuzzleSurface>
      ))}
      {puzzle.action === "Abaikan" ? (
        <PuzzleChoice state={ignore ? "selected" : "default"} onPick={() => setIgnore(!ignore)}>Abaikan kartu berikutnya</PuzzleChoice>
      ) : null}
      <PuzzleTray label="Kartu kejadian">
        {puzzle.cards.filter((card) => !used.includes(card)).map((card) => (
          <PuzzleChoice key={card} className="text-sm" onPick={() => place(card)}>{card}</PuzzleChoice>
        ))}
      </PuzzleTray>
    </div>
  );
}
