"use client";

import { useRef, useState, type CSSProperties } from "react";
import { PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { TactileButton } from "@/components/ui/tactile-button";
import { cellKey, cellsAt, filledCells, rotatedPiece, type Cell, type ShapesLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import { PuzzleDragArea } from "./puzzle-drag-area";
import styles from "./challenge-board.module.css";

const PIECE_STYLES = [styles.piece1, styles.piece2, styles.piece3, styles.piece4, styles.piece5];

function PiecePreview({ cells, index }: { cells: Cell[]; index: number }) {
  return (
    <span aria-hidden="true" className={styles.piece} style={{ "--shape-anchor-column": cells[0].x } as CSSProperties}>
      {cells.map(({ x, y }, position) => (
        <span key={`${x},${y}`} className={`${styles.pieceTile} ${PIECE_STYLES[index % PIECE_STYLES.length]}`} style={{ gridColumn: x + 1, gridRow: y + 1 }}>{position === 0 ? "•" : ""}</span>
      ))}
    </span>
  );
}

export function ShapesBoard({ level, onMove, onMistake, onSolve }: { level: ShapesLevel } & LogicGameActions) {
  const assembly = useRef<HTMLDivElement>(null);
  const [dragSize, setDragSize] = useState<{ width: number; height: number }>();
  const [dragPreview, setDragPreview] = useState<{ piece: number; anchor?: Cell }>();
  const [selected, setSelected] = useState(0);
  const [turns, setTurns] = useState<Record<number, number>>({});
  const [placed, setPlaced] = useState<Array<Cell[] | null>>(() => level.pieces.map(() => null));
  const [hoveredAnchor, setHoveredAnchor] = useState<Cell | null>(null);
  const [message, setMessage] = useState("");
  const [wrong, setWrong] = useState(false);
  const target = filledCells(level.target);
  const targetKeys = new Set(target.map(cellKey));
  const boardCells = level.target.flatMap((row, y) => Array.from(row, (_, x) => ({ x, y })));
  const columns = Math.max(...level.target.map((row) => row.length));
  const occupied = new Map(placed.flatMap((cells, index) => cells?.map((cell) => [cellKey(cell), index] as const) ?? []));
  const solved = occupied.size === target.length;

  function pieceCells(index: number) {
    return rotatedPiece(level.pieces[index].grid, turns[index] ?? 0);
  }

  const activePieceValid = selected >= 0 && selected < level.pieces.length && placed[selected] === null;
  function canFit(cells: readonly Cell[], piece: number) {
    return cells.every((cell) => {
      const key = cellKey(cell);
      const owner = occupied.get(key);
      return targetKeys.has(key) && (owner === undefined || owner === piece);
    });
  }

  const previewPiece = dragPreview?.piece ?? selected;
  const previewAnchor = dragPreview ? dragPreview.anchor : hoveredAnchor;
  const projected = previewAnchor && !solved && (dragPreview || activePieceValid)
    ? cellsAt(pieceCells(previewPiece), previewAnchor)
    : [];
  const previewKeys = new Set(projected.map(cellKey));
  const fits = canFit(projected, previewPiece);

  function tapCell(anchor: Cell) {
    const pieceOnCell = occupied.get(cellKey(anchor));
    if (pieceOnCell === undefined) return placePiece(selected, anchor);

    setPlaced(placed.map((cells, index) => index === pieceOnCell ? null : cells));
    setSelected(pieceOnCell);
    setMessage(`${level.pieces[pieceOnCell].label} dilepas. Pasang lagi atau putar.`);
    setWrong(false);
    onMove();
  }

  function describePiece(cells: Cell[]) {
    return cells.map(({ x, y }, index) => (index === 0 ? "Titik di " : "") + "baris " + (y + 1) + ", kolom " + (x + 1)).join(". ");
  }

  function placePiece(piece: number, anchor: Cell) {
    const cells = cellsAt(pieceCells(piece), anchor);
    if (!canFit(cells, piece)) {
      setMessage("Keping belum pas di cetakan. Coba putar keping atau pilih petak lain.");
      setWrong(true);
      onMistake();
      return;
    }

    const next = placed.map((previous, index) => index === piece ? cells : previous);
    setPlaced(next);
    setHoveredAnchor(null);
    setWrong(false);
    const usedCells = next.reduce((count, item) => count + (item?.length ?? 0), 0);
    if (usedCells === target.length) {
      setMessage("Cetakan terisi penuh!");
      onSolve();
    } else {
      const nextUnplaced = next.indexOf(null);
      if (nextUnplaced >= 0) setSelected(nextUnplaced);
      setMessage("Keping pas di cetakan!");
      onMove();
    }
  }

  function rotate() {
    if (!activePieceValid) return;
    const nextTurn = ((turns[selected] ?? 0) + 1) % 4;
    setTurns((previous) => ({ ...previous, [selected]: nextTurn }));
    setWrong(false);
    setMessage(`${level.pieces[selected].label} diputar. ${describePiece(rotatedPiece(level.pieces[selected].grid, nextTurn))}.`);
    onMove();
  }

  return (
    <PuzzleDragArea
      className={styles.shapeDragArea}
      onDragStart={() => {
        const size = assembly.current?.querySelector("button")?.getBoundingClientRect();
        if (size) setDragSize({ width: size.width, height: size.height });
        setHoveredAnchor(null);
        setMessage("");
        setWrong(false);
      }}
      onDragPreview={(piece, destination) => {
        const anchor = boardCells.find((cell) => cellKey(cell) === destination);
        setDragPreview(piece === null ? undefined : { piece: Number(piece), anchor });
      }}
      onDrop={(piece, destination) => {
        const anchor = boardCells.find((cell) => cellKey(cell) === destination);
        if (anchor) placePiece(Number(piece), anchor);
      }}
      preview={(piece) => (
        <span style={dragSize ? { "--drag-cell-width": dragSize.width + "px", "--drag-cell-height": dragSize.height + "px" } as CSSProperties : undefined}>
          <PiecePreview cells={pieceCells(Number(piece))} index={Number(piece)} />
        </span>
      )}
    >
      <div className={styles.shapeStage}>
        <div
          ref={assembly}
          role="group"
          aria-label="Cetakan"
          data-kiko-clue="shape-mold"
          style={{ "--shape-columns": columns } as CSSProperties}
          className={styles.assembly}
          onMouseLeave={() => setHoveredAnchor(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHoveredAnchor(null);
          }}
        >
          {boardCells.map((cell) => {
            const key = cellKey(cell);
            const owner = occupied.get(key);
            const fit = previewKeys.has(key) ? fits ? "fits" : "blocked" : undefined;
            const position = { gridColumn: cell.x + 1, gridRow: cell.y + 1 };
            if (!targetKeys.has(key)) {
              return <span key={key} aria-hidden="true" className={styles.pegHole} data-fit={fit} data-puzzle-drop={solved ? undefined : key} style={position} />;
            }
            const label = `Baris ${cell.y + 1}, kolom ${cell.x + 1}`;
            return (
              <button
                key={key}
                data-kiko-target={`cell-${key}`}
                data-fit={fit}
                type="button"
                disabled={solved}
                data-puzzle-drop={solved ? undefined : key}
                data-puzzle-drag={solved || owner === undefined ? undefined : String(owner)}
                aria-label={owner === undefined ? label : `${label}, lepas ${level.pieces[owner].label}`}
                className={`${styles.control} ${owner !== undefined ? `${styles.filled} ${PIECE_STYLES[owner % PIECE_STYLES.length]}` : ""}`}
                style={position}
                onMouseEnter={() => setHoveredAnchor(cell)}
                onFocus={() => setHoveredAnchor(cell)}
                onClick={() => tapCell(cell)}
              >
                <span aria-hidden="true">{owner === undefined ? "+" : owner + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs font-bold text-[var(--muted)]">
        {activePieceValid
          ? `Aktif: ${level.pieces[selected].label}. Arahkan titik (•) ke petak tujuan.`
          : "Ketuk keping di cetakan untuk melepasnya."}
      </p>

      <PuzzleTray label="Keping bentuk">
        {level.pieces.map((piece, index) => (
          <TactileButton
            key={piece.label}
            variant={selected === index && !placed[index] ? "amber" : "surface"}
            aria-label={piece.label + ". " + (placed[index] ? "Sudah terpasang." : describePiece(pieceCells(index)))}
            aria-pressed={selected === index && !placed[index]}
            disabled={Boolean(placed[index]) || solved}
            data-puzzle-drag={placed[index] || solved ? undefined : String(index)}
            className="min-h-13 px-3 py-2"
            onClick={() => { setSelected(index); setWrong(false); setMessage(""); onMove(); }}
          >
            {placed[index] ? `${index + 1} ✓` : <PiecePreview cells={pieceCells(index)} index={index} />}
          </TactileButton>
        ))}
        <TactileButton
          variant="surface"
          disabled={solved || !activePieceValid}
          data-kiko-target="rotate"
          className="min-h-13 px-3.5 text-sm"
          onClick={rotate}
        >
          ↻ Putar
        </TactileButton>
      </PuzzleTray>
      <LogicFeedback message={message} wrong={wrong} />
    </PuzzleDragArea>
  );
}
