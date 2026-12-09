"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { KikoMascot } from "@/components/game/kiko-mascot";
import { DIRECTIONS, DirectionPad, type Direction } from "@/components/game/foundation/direction-pad";
import type { MazeLevel } from "@/data/logic-levels";
import { LogicFeedback, type LogicGameActions } from "./logic-feedback";

function findCell(rows: readonly string[], marker: string) {
  const y = rows.findIndex((row) => row.includes(marker));
  return { y, x: rows[y]?.indexOf(marker) ?? -1 };
}

function hasTile(rows: readonly string[], marker: string) {
  return rows.some((row) => row.includes(marker));
}

function coordinates({ x, y }: { x: number; y: number }) {
  return `baris ${y + 1}, kolom ${x + 1}`;
}

const ONE_WAY_DIRS: Record<string, { dx: number; dy: number; glyph: string }> = {
  "^": { dx: 0, dy: -1, glyph: "↑" },
  v: { dx: 0, dy: 1, glyph: "↓" },
  "<": { dx: -1, dy: 0, glyph: "←" },
  ">": { dx: 1, dy: 0, glyph: "→" },
};

type MazeDirection = Pick<Direction, "dx" | "dy">;

const KEY_TO_DIRECTION: Partial<Record<string, MazeDirection>> = {
  ArrowUp: { dx: 0, dy: -1 },
  ArrowDown: { dx: 0, dy: 1 },
  ArrowLeft: { dx: -1, dy: 0 },
  ArrowRight: { dx: 1, dy: 0 },
  w: { dx: 0, dy: -1 },
  W: { dx: 0, dy: -1 },
  s: { dx: 0, dy: 1 },
  S: { dx: 0, dy: 1 },
  a: { dx: -1, dy: 0 },
  A: { dx: -1, dy: 0 },
  d: { dx: 1, dy: 0 },
  D: { dx: 1, dy: 0 },
};

export function MazeBoard({ level, onMove, onMistake, onSolve }: LogicGameActions & { level: MazeLevel }) {
  const board = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(() => findCell(level.rows, "S"));
  const [hasKey, setHasKey] = useState(false);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [collapsedBridges, setCollapsedBridges] = useState<Set<string>>(() => new Set());
  const [checkpointStage, setCheckpointStage] = useState<0 | 1 | 2>(0);
  const [steps, setSteps] = useState(0);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState({ text: "Gerakkan Kiko dengan panah.", wrong: false });

  const columns = level.rows[0].length;
  const goal = findCell(level.rows, "G");
  const key = findCell(level.rows, "K");
  const needsKey = key.y >= 0 && !hasKey;
  const hasCp1 = hasTile(level.rows, "1");
  const hasCp2 = hasTile(level.rows, "2");
  const requiredCp = hasCp2 ? 2 : hasCp1 ? 1 : 0;
  const needsCheckpoints = checkpointStage < requiredCp;
  const goalLocked = needsKey || needsCheckpoints;

  function resetMap() {
    setPosition(findCell(level.rows, "S"));
    setHasKey(false);
    setSwitchOpen(false);
    setCollapsedBridges(new Set());
    setCheckpointStage(0);
    setSteps(0);
    setSolved(false);
    setFeedback({ text: "Peta diulang. Gerakkan Kiko dengan panah.", wrong: false });
  }

  function checkTileBlocked(
    x: number,
    y: number,
    dx: number,
    dy: number,
    nextSwitchOpen: boolean,
    nextCollapsed: Set<string>,
    nextHasKey: boolean,
    nextCpStage: number,
  ): string | null {
    const tile = level.rows[y]?.[x];
    if (tile === undefined) return "Itu tepi peta. Coba arah lain.";
    if (tile === "X" || nextCollapsed.has(`${x},${y}`)) return "Ada batu. Coba arah lain.";
    if (tile === "D" && !nextSwitchOpen) return "Pintu masih tertutup. Injak tombol B dulu.";
    const oneWay = ONE_WAY_DIRS[tile];
    if (oneWay && (oneWay.dx === -dx && oneWay.dy === -dy)) {
      return "Tidak bisa masuk melawan arah panah!";
    }
    if (tile === "G") {
      if (key.y >= 0 && !nextHasKey) return "Gerbang masih terkunci. Ambil kuncinya dulu.";
      if (nextCpStage < requiredCp) {
        return hasCp2 ? "Kunjungi pos 1 dan 2 secara berurutan dulu." : "Kunjungi pos 1 dulu.";
      }
    }
    return null;
  }

  const currentOneWay = ONE_WAY_DIRS[level.rows[position.y][position.x]];
  const surroundings = DIRECTIONS.map(({ label, dx, dy }) => {
    const blockage = currentOneWay && (currentOneWay.dx !== dx || currentOneWay.dy !== dy)
      ? "petak satu arah"
      : checkTileBlocked(position.x + dx, position.y + dy, dx, dy, switchOpen, collapsedBridges, hasKey, checkpointStage);
    return label + ": " + (blockage?.split(/[.!]/)[0] ?? "bisa lewat");
  }).join(". ");

  function move({ dx, dy }: MazeDirection) {
    if (solved) return;

    const currentTile = level.rows[position.y]?.[position.x];
    const currentOneWay = currentTile ? ONE_WAY_DIRS[currentTile] : undefined;
    if (currentOneWay && (currentOneWay.dx !== dx || currentOneWay.dy !== dy)) {
      setFeedback({ text: "Petak satu arah! Ikuti arah panahnya.", wrong: true });
      onMistake();
      return;
    }

    const next = { x: position.x + dx, y: position.y + dy };
    const blockReason = checkTileBlocked(
      next.x,
      next.y,
      dx,
      dy,
      switchOpen,
      collapsedBridges,
      hasKey,
      checkpointStage,
    );

    if (blockReason) {
      setFeedback({ text: blockReason, wrong: true });
      onMistake();
      return;
    }

    const nextCollapsed = new Set(collapsedBridges);
    if (currentTile === "=") {
      nextCollapsed.add(`${position.x},${position.y}`);
    }

    let curr = next;
    let nextHasKey = hasKey;
    let nextSwitchOpen = switchOpen;
    let nextCpStage = checkpointStage;
    let statusText = "";

    function applyLandingEffects(tile: string | undefined) {
      if (tile === "K" && !nextHasKey) {
        nextHasKey = true;
        statusText = "Kunci didapat. Sekarang cari bendera!";
      } else if (tile === "B" && !nextSwitchOpen) {
        nextSwitchOpen = true;
        statusText = "Tombol ditekan! Pintu D sekarang terbuka.";
      } else if (tile === "1" && nextCpStage === 0) {
        nextCpStage = 1;
        statusText = hasCp2 ? "Pos 1 selesai! Lanjut ke pos 2." : "Pos 1 selesai! Menuju bendera.";
      } else if (tile === "2") {
        if (hasCp1 && nextCpStage === 0) {
          statusText = "Pos 2 belum aktif. Kunjungi pos 1 dulu!";
        } else if (nextCpStage < 2) {
          nextCpStage = 2;
          statusText = "Pos 2 selesai! Sekarang menuju bendera.";
        }
      }
    }

    applyLandingEffects(level.rows[curr.y]?.[curr.x]);

    // Slide across ice ("I") tiles in the same direction
    const maxSlide = level.rows.length * columns;
    let slideCount = 0;
    while (level.rows[curr.y]?.[curr.x] === "I" && slideCount < maxSlide) {
      slideCount += 1;
      const ahead = { x: curr.x + dx, y: curr.y + dy };
      const aheadBlocked = checkTileBlocked(
        ahead.x,
        ahead.y,
        dx,
        dy,
        nextSwitchOpen,
        nextCollapsed,
        nextHasKey,
        nextCpStage,
      );
      if (aheadBlocked) break;
      curr = ahead;
      applyLandingEffects(level.rows[curr.y]?.[curr.x]);
    }

    const nextSteps = steps + 1;
    setPosition(curr);
    setHasKey(nextHasKey);
    setSwitchOpen(nextSwitchOpen);
    setCollapsedBridges(nextCollapsed);
    setCheckpointStage(nextCpStage);
    setSteps(nextSteps);

    if (level.rows[curr.y]?.[curr.x] === "G") {
      setSolved(true);
      const bonusMsg =
        level.parSteps !== undefined && nextSteps <= level.parSteps
          ? ` Bonus hemat langkah (${nextSteps}/${level.parSteps})!`
          : "";
      setFeedback({ text: `Kiko sampai di bendera!${bonusMsg}`, wrong: false });
      onSolve();
    } else {
      setFeedback({ text: statusText, wrong: false });
      onMove();
    }
  }

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (solved || event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.matches("input, textarea, select") ||
        target.isContentEditable ||
        target.closest("dialog[open]"))
    ) {
      return;
    }
    const direction = KEY_TO_DIRECTION[event.key];
    if (!direction) return;
    event.preventDefault();
    if (board.current?.closest("[data-kiko-walkthrough-active]")) {
      const key = DIRECTIONS.find(({ dx, dy }) => dx === direction.dx && dy === direction.dy)?.key;
      board.current.querySelector<HTMLButtonElement>(`[data-kiko-target="${key}"]`)?.click();
      return;
    }
    move(direction);
  });

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div ref={board} className="flex flex-col gap-2.5">
      {level.parSteps !== undefined ? (
        <div className="mx-auto flex items-center gap-2 text-xs font-semibold text-[#5c4631]">
          <span className="rounded-full bg-[#f6eace] px-3 py-1 border border-[#bccd9d]">
            Langkah: {steps} / Target ≤ {level.parSteps}
          </span>
        </div>
      ) : null}

      <div
        role="img"
        aria-label={`Peta ${level.rows.length} baris dan ${columns} kolom. Bendera di ${coordinates(goal)}.${needsKey ? ` Kunci di ${coordinates(key)}.` : ""}`}
        className="mx-auto grid w-full max-w-70 gap-1 rounded-2xl border border-[#bccd9d] bg-[#ced9aa] p-2"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {level.rows.flatMap((row, y) => [...row].map((rawTile, x) => {
          const isCollapsed = collapsedBridges.has(`${x},${y}`);
          const tile = isCollapsed ? "X" : rawTile;
          const isHere = x === position.x && y === position.y;
          const oneWay = ONE_WAY_DIRS[tile];

          let cellBg = "bg-[#f6eace]";
          if (tile === "X") cellBg = "bg-[#abbd8d]";
          else if (tile === "I") cellBg = "bg-[#d6eff8]";
          else if (tile === "=") cellBg = "bg-[#e7c99b]";
          else if (tile === "D" && !switchOpen) cellBg = "bg-[#d5b895]";

          return (
            <div
              key={`${x}-${y}`}
              className={`relative grid aspect-square place-items-center rounded-lg ${cellBg} ${isHere ? "ring-2 ring-inset ring-[#71602e]" : ""}`}
            >
              {isHere ? <KikoMascot pose={solved ? "merayakan" : "menyapa"} size={52} className="size-full object-contain p-0.5" /> : null}
              {tile === "X" ? <span className="h-[48%] w-[63%] rotate-[-12deg] rounded-[40%] bg-[#54664c] shadow-[inset_0_-4px_0_#3f4e37]" /> : null}
              {!isHere && tile === "G" ? (
                <span className="relative block h-[58%] w-[5%] rounded-full bg-[#5c4631]">
                  <span className={`absolute top-0 left-full h-1/2 w-5 [clip-path:polygon(0_0,100%_50%,0_100%)] ${goalLocked ? "bg-amber-800" : "bg-[#b84737]"}`} />
                </span>
              ) : null}
              {!isHere && tile === "K" && needsKey ? (
                <span className="flex w-8 items-center">
                  <span className="size-4 rounded-full border-[3px] border-[#93601a] bg-[#ffda78]" />
                  <span className="h-1.5 flex-1 rounded-sm bg-[#93601a]" />
                </span>
              ) : null}
              {!isHere && tile === "B" ? (
                <span className={`flex size-[62%] items-center justify-center rounded-full border-2 text-[10px] font-bold ${switchOpen ? "border-[#54664c] bg-[#a8c69f] text-[#2f3d29]" : "border-[#9a3412] bg-[#fb923c] text-white"}`}>
                  B
                </span>
              ) : null}
              {!isHere && tile === "D" && !switchOpen ? (
                <span className="flex size-[68%] items-center justify-center rounded border-2 border-[#78350f] bg-[#b45309] text-[10px] font-bold text-amber-100">
                  D
                </span>
              ) : null}
              {!isHere && oneWay ? (
                <span className="text-sm font-extrabold text-[#2f6f4e]">{oneWay.glyph}</span>
              ) : null}
              {!isHere && tile === "=" ? (
                <span className="h-[55%] w-[80%] rounded border border-[#9c6b3b] bg-[repeating-linear-gradient(90deg,#c9955d_0_4px,#a6733f_4px_6px)]" />
              ) : null}
              {!isHere && (tile === "1" || tile === "2") ? (
                <span
                  className={`flex size-[62%] items-center justify-center rounded-full border-2 text-xs font-extrabold ${
                    (tile === "1" && checkpointStage >= 1) || (tile === "2" && checkpointStage >= 2)
                      ? "border-[#2f6f4e] bg-[#86efac] text-[#14532d]"
                      : "border-[#93601a] bg-[#fde68a] text-[#78350f]"
                  }`}
                >
                  {tile}
                </span>
              ) : null}
            </div>
          );
        }))}
      </div>

      <DirectionPad onMove={move} disabled={solved} />

      {steps > 0 && !solved ? (
        <button
          type="button"
          onClick={resetMap}
          className="mx-auto inline-flex min-h-11 cursor-pointer items-center rounded-full border border-[#c7b38a] bg-[#f6eace] px-4 text-sm font-bold text-[#5c4631] hover:bg-[#ecdcb6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5c4631]"
        >
          Ulangi Peta
        </button>
      ) : null}

      <LogicFeedback message={feedback.text} wrong={feedback.wrong} />
      <span role="status" className="sr-only">Kiko di {coordinates(position)}. {surroundings}.</span>
    </div>
  );
}
