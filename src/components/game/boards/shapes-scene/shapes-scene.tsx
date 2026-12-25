"use client";

import { useRef, useState, type CSSProperties } from "react";
import { cellKey, cellsAt, filledCells, rotatedPiece, type Cell, type ShapesLevel } from "@/lib/challenge-rules";
import { cellName, poseCells } from "@/lib/shapes-rules";
import { SceneChip, SceneFit, SceneFrame, SceneKiko, SceneTile, SceneTray, toneClass, type SceneProps, type SceneTone } from "../scene";
import styles from "./shapes-scene.module.css";

const RETRY_MS = 800;
const DONE_MS = 1600;
const TONES: SceneTone[] = ["coral", "sky", "gold", "green", "berry", "orange", "teal", "pink"];
const MARKS: Record<string, { sign: string; name: string }> = {
  1: { sign: "★", name: "bintang" }, 2: { sign: "●", name: "bulatan" }, 3: { sign: "◆", name: "wajik" },
};
const NEAR = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
const tone = (piece: number) => toneClass(TONES[piece % TONES.length]);
const sign = (mark?: string) => mark ? <span aria-hidden="true" className={styles.sign}>{MARKS[mark].sign}</span> : null;
const pictureOf = (mark?: string) => mark ? `, gambar ${MARKS[mark].name}` : "";

function Piece({ cells, index }: { cells: readonly Cell[]; index: number }) {
  return (
    <span aria-hidden="true" className={styles.piece} style={{ "--anchor": cells[0].x } as CSSProperties}>
      {cells.map(({ x, y, mark }, position) => (
        <span key={cellKey({ x, y })} data-dot={position === 0 ? "" : undefined} className={`${styles.block} ${tone(index)}`} style={{ gridColumn: x + 1, gridRow: y + 1 }}>{sign(mark)}</span>
      ))}
    </span>
  );
}

const describe = (cells: readonly Cell[]) =>
  cells.map(({ x, y, mark }, index) => `${index === 0 ? "Titik di " : ""}baris ${y + 1}, kolom ${x + 1}${pictureOf(mark)}`).join(". ");

/** Where the eyes go once the mould is full: the highest pair of squares around the middle. */
function faceOf(holes: readonly Cell[]) {
  const middle = Math.min(...holes.map(({ x }) => x)) + Math.max(...holes.map(({ x }) => x));
  const pairs = holes.flatMap(({ x, y }) => holes.filter((other) => other.y === y && other.x >= x && other.x - x <= 2).map((other) => ({ x, y, wide: other.x - x + 1 })));
  return pairs.sort((a, b) => Number(a.x * 2 + a.wide - 1 !== middle) - Number(b.x * 2 + b.wide - 1 !== middle) || a.y - b.y || Math.abs(a.wide - 2) - Math.abs(b.wide - 2))[0];
}

/** Moulds on the workbench that have to be filled. The level decides if pieces can be flipped, how often they turn, and where they come in. */
export function ShapesScene({ level, phase, starsEarned, onNext, onMove, onMistake, onSolve }: SceneProps<ShapesLevel>) {
  const { pieces, target, glued = [], turnLimit, secondMold, fromTop } = level;
  const startPlaced = () => pieces.map((_, index) => {
    const pose = glued.find(({ piece }) => piece === index);
    return pose ? poseCells(level, pose) : null;
  });
  const mold = useRef<HTMLDivElement>(null);
  const [blockSize, setBlockSize] = useState<number>();
  const [drag, setDrag] = useState<{ piece: number; anchor?: Cell } | null>(null);
  const [hovered, setHovered] = useState<Cell | null>(null);
  const [placed, setPlaced] = useState<(Cell[] | null)[]>(startPlaced);
  const [selected, setSelected] = useState(() => startPlaced().indexOf(null));
  const [poses, setPoses] = useState<Record<number, { turns: number; flipped: boolean }>>({});
  const [turnsUsed, setTurnsUsed] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const playing = phase === "playing";
  const isFull = phase === "solved" || phase === "arrived";
  const holeCells = filledCells(target);
  const holes = new Map(holeCells.map((cell) => [cellKey(cell), cell]));
  const columns = Math.max(...target.map((row) => row.length));
  const cells = target.flatMap((row, y) => Array.from(row, (_, x) => ({ x, y })));
  // Two moulds are one grid with an empty column between them.
  const panels = secondMold === undefined ? [[0, columns]] : [[0, secondMold - 1], [secondMold, columns]];
  const owners = new Map(placed.flatMap((spot, index) => spot?.map((cell) => [cellKey(cell), index] as const) ?? []));
  const isGlued = (piece: number) => glued.some((pose) => pose.piece === piece);
  const canTurn = selected >= 0 && placed[selected] === null;
  const turned = (piece: number) => rotatedPiece(pieces[piece].grid, poses[piece]?.turns ?? 0, poses[piece]?.flipped);
  const findCell = (key?: string) => cells.find((cell) => cellKey(cell) === key);

  /** A piece that comes in from the top needs a free way down. */
  const isShut = (spot: readonly Cell[], piece: number) => Boolean(fromTop) && spot.some(({ x, y }) =>
    placed.some((other, index) => index !== piece && other?.some((cell) => cell.x === x && cell.y < y)));
  const isFree = (spot: readonly Cell[], piece: number) => spot.every((cell) => {
    const hole = holes.get(cellKey(cell));
    return hole && hole.mark === cell.mark && (owners.get(cellKey(cell)) ?? piece) === piece;
  });

  /** The spot for a piece near this square. A finger is never exact, so a drag also tries the squares around it, and a tap every square of the piece. */
  function spotAt(piece: number, at: Cell, byDrag: boolean): { spot: Cell[]; fits: boolean } {
    const shape = turned(piece);
    const spots = byDrag
      ? NEAR.map(([x, y]) => cellsAt(shape, { x: at.x + x, y: at.y + y }))
      : shape.map((cell) => cellsAt(shape, { x: at.x + shape[0].x - cell.x, y: at.y + shape[0].y - cell.y }));
    const fitting = spots.find((spot) => isFree(spot, piece) && !isShut(spot, piece));
    return { spot: fitting ?? spots[0], fits: fitting !== undefined };
  }

  // The shadow of the piece where it would land.
  const anchor = drag ? drag.anchor : hovered;
  const shadow = playing && anchor && (drag || (canTurn && !owners.has(cellKey(anchor)))) ? spotAt(drag?.piece ?? selected, anchor, drag !== null) : null;
  const shadowKeys = new Set(shadow?.spot.map(cellKey));

  function put(piece: number, at: Cell, byDrag: boolean) {
    if (!playing || pieces[piece] === undefined) return;
    const { spot, fits } = spotAt(piece, at, byDrag);
    setHovered(null);
    if (!fits) {
      setMessage(spot.every((cell) => holes.has(cellKey(cell))) && isFree(spot, piece) ? "Terhalang keping di atasnya. Isi yang bawah dulu."
        : spot.every((cell) => holes.has(cellKey(cell)) && !owners.has(cellKey(cell))) ? "Gambarnya belum sama. Cari petak dengan gambar yang cocok."
        : `Keping belum pas di cetakan. Coba putar${level.canFlip ? " atau balik" : ""} keping, atau pilih petak lain.`);
      onMistake(RETRY_MS);
      return;
    }
    const next = placed.map((previous, index) => index === piece ? spot : previous);
    setPlaced(next);
    if (next.reduce((count, item) => count + (item?.length ?? 0), 0) === holes.size) {
      setMessage(secondMold === undefined ? "Cetakan terisi penuh. Dia hidup!" : "Kedua cetakan penuh. Mereka hidup!");
      onSolve(DONE_MS);
      return;
    }
    if (next.includes(null)) setSelected(next.indexOf(null));
    setMessage("Keping pas di cetakan!");
    onMove();
  }

  function takeOut(piece: number) {
    if (!playing || placed[piece] === null) return;
    onMove();
    if (isGlued(piece)) {
      setMessage("Keping ini sudah dibaut. Isi petak lainnya.");
      return;
    }
    setPlaced(placed.map((spot, index) => index === piece ? null : spot));
    setSelected(piece);
    setMessage(`${pieces[piece].label} dilepas. Pasang lagi${turnLimit === undefined ? " atau putar" : ""}.`);
  }

  function tapCell(cell: Cell) {
    if (!playing) return;
    const owner = owners.get(cellKey(cell));
    if (owner !== undefined) takeOut(owner);
    else if (canTurn) put(selected, cell, false);
  }

  function change(kind: "turn" | "flip", piece = selected) {
    if (!playing || pieces[piece] === undefined || placed[piece] !== null) return;
    onMove();
    if (kind === "turn" && turnsUsed === turnLimit) {
      setMessage("Jatah putar habis. Coba tanpa memutar, atau ulangi.");
      return;
    }
    const { turns, flipped } = poses[piece] ?? { turns: 0, flipped: false };
    // Flipping mirrors the piece as the child sees it now.
    setPoses({ ...poses, [piece]: kind === "turn" ? { turns: (turns + 1) % 4, flipped } : { turns: (4 - turns) % 4, flipped: !flipped } });
    if (kind === "turn") setTurnsUsed(turnsUsed + 1);
    setMessage(`${pieces[piece].label} ${kind === "turn" ? "diputar" : "dibalik"}.`);
  }

  function startOver() {
    if (!playing || turnsUsed === 0) return;
    onMove();
    setPlaced(startPlaced());
    setSelected(startPlaced().indexOf(null));
    setPoses({});
    setTurnsUsed(0);
    setMessage(null);
  }

  return (
    <SceneFrame
      world="shapes"
      state={{ phase, starsEarned, onNext }}
      className={styles.scene}
      info={turnLimit !== undefined || fromTop ? (
        <div className={styles.rules}>
          {turnLimit === undefined ? null : <SceneChip icon="🧩">Sisa putar: {turnLimit - turnsUsed}</SceneChip>}
          {fromTop ? <SceneChip icon="🧩">Masuk dari atas</SceneChip> : null}
        </div>
      ) : undefined}
      stage={{ className: styles.stage }}
      drag={{
        ghostClassName: styles.ghost,
        magnet: 28,
        onDragStart: () => {
          setBlockSize(mold.current?.querySelector("button")?.getBoundingClientRect().width);
          setHovered(null);
          setMessage(null);
        },
        onDragPreview: (piece, destination) => setDrag(piece === null ? null : { piece: Number(piece), anchor: findCell(destination) }),
        onDrop: (piece, destination) => {
          const at = findCell(destination);
          if (at) put(Number(piece), at, true);
          else takeOut(Number(piece));
        },
        preview: (piece) => (
          <span style={blockSize ? { "--block": `${blockSize}px` } as CSSProperties : undefined}><Piece cells={turned(Number(piece))} index={Number(piece)} /></span>
        ),
      }}
      controls={
        <>
          <div className={styles.shelf} data-puzzle-drop={playing && drag && placed[drag.piece] ? "tray" : undefined}>
            <SceneTray className={styles.tray}>
              {pieces.map((piece, index) => {
                if (isGlued(index)) return null;
                const isPlaced = placed[index] !== null;
                const isSelected = selected === index && !isPlaced;
                return (
                  <SceneTile
                    key={index}
                    dim={isPlaced}
                    className={`${styles.choice} ${pieces.length > 5 ? styles.small : ""}`}
                    aria-label={`${piece.label}. ${isPlaced ? "Sudah terpasang." : `${describe(turned(index))}.`}`}
                    aria-pressed={isSelected}
                    aria-disabled={isPlaced || !playing}
                    data-puzzle-drag={isPlaced || !playing ? undefined : index}
                    data-dragged={drag?.piece === index ? "" : undefined}
                    onClick={() => {
                      if (isPlaced || !playing) return;
                      // A second tap turns the piece, unless turns are scarce.
                      if (isSelected && turnLimit === undefined) {
                        change("turn", index);
                        return;
                      }
                      setSelected(index);
                      setMessage(null);
                      onMove();
                    }}
                  >
                    <Piece cells={turned(index)} index={index} />
                  </SceneTile>
                );
              })}
            </SceneTray>
          </div>
          <div className={styles.tools}>
            <SceneTile tone="teal" className={styles.turn} data-kiko-target="rotate" aria-disabled={!playing || !canTurn || turnsUsed === turnLimit} onClick={() => change("turn")}>↻ Putar</SceneTile>
            {level.canFlip ? <SceneTile tone="pink" className={styles.turn} aria-disabled={!playing || !canTurn} onClick={() => change("flip")}>⇋ Balik</SceneTile> : null}
            {turnLimit === undefined ? null : <SceneTile className={styles.turn} aria-disabled={!playing || turnsUsed === 0} onClick={startOver}>Ulangi</SceneTile>}
          </div>
        </>
      }
      status={message ?? "Seret keping, atau ketuk petak tujuannya."}
    >
      <SceneFit columns={columns} rows={target.length} cell={66} frame={28}>
        <div
          ref={mold}
          role="group"
          aria-label="Cetakan"
          data-kiko-clue="shape-mold"
          data-full={isFull ? "" : undefined}
          className={styles.mold}
          onMouseLeave={() => setHovered(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null);
          }}
        >
          {panels.map(([from, to]) => (
            <span key={from} aria-hidden="true" className={styles.panel} data-top={fromTop ? "" : undefined} style={{ gridColumn: `${from + 1} / ${to + 1}`, gridRow: `1 / ${target.length + 1}` }} />
          ))}
          {cells.map((cell) => {
            const key = cellKey(cell);
            const owner = owners.get(key);
            const hole = holes.get(key);
            const shared = {
              "data-fit": shadowKeys.has(key) ? shadow?.fits ? "fits" : "blocked" : undefined,
              "data-puzzle-drop": playing ? key : undefined,
              style: { gridColumn: cell.x + 1, gridRow: cell.y + 1 },
            };
            if (!hole) return <span key={key} aria-hidden="true" className={styles.wood} {...shared} />;
            const isFixed = owner !== undefined && isGlued(owner);
            const label = cellName(level, cell) + pictureOf(hole.mark);
            return (
              <button
                key={key}
                type="button"
                {...shared}
                data-kiko-target={`cell-${key}`}
                data-puzzle-drag={!playing || owner === undefined || isFixed ? undefined : owner}
                data-fixed={isFixed ? "" : undefined}
                data-dragged={drag && drag.piece === owner ? "" : undefined}
                aria-label={owner === undefined ? label : isFixed ? `${label}, sudah dibaut` : `${label}, lepas ${pieces[owner].label}`}
                aria-disabled={!playing || isFixed}
                className={`${styles.hole} ${owner === undefined ? "" : `${styles.filled} ${tone(owner)}`}`}
                onMouseEnter={() => setHovered(cell)}
                onFocus={() => setHovered(cell)}
                onClick={() => tapCell(cell)}
              >
                {sign(hole.mark)}
              </button>
            );
          })}
          {isFull ? panels.map(([from, to]) => {
            const { x, y, wide } = faceOf(holeCells.filter((cell) => cell.x >= from && cell.x < to));
            return (
              <span key={`face-${from}`} aria-hidden="true" className={styles.face} data-narrow={wide === 1 ? "" : undefined} style={{ gridColumn: `${x + 1} / span ${wide}`, gridRow: y + 1 }}>
                <i /><b /><i />
              </span>
            );
          }) : null}
        </div>
      </SceneFit>
      <SceneKiko phase={phase} size={84} className={styles.kiko} />
    </SceneFrame>
  );
}
