"use client";

import { useState, type CSSProperties } from "react";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { cellKey, cellsAt, filledCells, rotatedPiece, type Cell, type ShapesLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import { PuzzleDragArea } from "./puzzle-drag-area";
import styles from "./challenge-board.module.css";

const PIECE_STYLES = [styles.piece1, styles.piece2, styles.piece3];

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
  const [selected, setSelected] = useState(0);
  const [turns, setTurns] = useState<Record<number, number>>({});
  const [placed, setPlaced] = useState<Array<Cell[] | null>>(() => level.pieces.map(() => null));
  const [hoveredAnchor, setHoveredAnchor] = useState<Cell | null>(null);
  const [message, setMessage] = useState("");
  const [wrong, setWrong] = useState(false);
  const target = filledCells(level.target);
  const targetKeys = new Set(target.map(cellKey));
  const occupied = new Map(placed.flatMap((cells, index) => cells?.map((cell) => [cellKey(cell), index] as const) ?? []));
  const solved = occupied.size === target.length;

  function pieceCells(index: number) {
    return rotatedPiece(level.pieces[index].grid, turns[index] ?? 0);
  }

  const activePieceValid = selected >= 0 && selected < level.pieces.length && placed[selected] === null;
  const previewKeys = (() => {
    if (!hoveredAnchor || !activePieceValid || solved) return new Set<string>();
    const cells = cellsAt(pieceCells(selected), hoveredAnchor);
    const fits = cells.every((cell) => {
      const key = cellKey(cell);
      const owner = occupied.get(key);
      return targetKeys.has(key) && (owner === undefined || owner === selected);
    });
    return fits ? new Set(cells.map(cellKey)) : new Set<string>();
  })();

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
    if (cells.some((cell) => {
      const key = cellKey(cell);
      const owner = occupied.get(key);
      return !targetKeys.has(key) || (owner !== undefined && owner !== piece);
    })) {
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
      snapToTarget
      onDragStart={() => {
        setMessage("");
        setWrong(false);
      }}
      onDrop={(piece, destination) => {
        const anchor = target.find((cell) => cellKey(cell) === destination);
        if (anchor) placePiece(Number(piece), anchor);
      }}
      preview={(piece) => <PiecePreview cells={pieceCells(Number(piece))} index={Number(piece)} />}
    >
      <PuzzleSurface className="p-3.5">
        <div
          role="group"
          aria-label="Cetakan"
          className={styles.assembly}
          onMouseLeave={() => setHoveredAnchor(null)}
        >
          {target.map((cell) => {
            const key = cellKey(cell);
            const owner = occupied.get(key);
            const isPreview = owner === undefined && previewKeys.has(key);
            const label = `Baris ${cell.y + 1}, kolom ${cell.x + 1}`;
            return (
              <button
                key={key}
                data-kiko-target={`cell-${key}`}
                type="button"
                disabled={solved}
                data-puzzle-drop={solved ? undefined : key}
                data-puzzle-drag={solved || owner === undefined ? undefined : String(owner)}
                aria-label={owner === undefined ? label : `${label}, lepas ${level.pieces[owner].label}`}
                className={`${styles.control} ${
                  owner !== undefined
                    ? `${styles.filled} ${PIECE_STYLES[owner % PIECE_STYLES.length]}`
                    : isPreview
                      ? styles.previewCell
                      : ""
                }`}
                style={{ gridColumn: cell.x + 1, gridRow: cell.y + 1 }}
                onMouseEnter={() => setHoveredAnchor(cell)}
                onFocus={() => setHoveredAnchor(cell)}
                onClick={() => tapCell(cell)}
              >
                {owner === undefined ? "" : owner + 1}
              </button>
            );
          })}
        </div>
      </PuzzleSurface>

      <p className="text-center text-xs font-bold text-[var(--muted)]">
        {activePieceValid
          ? `Aktif: ${level.pieces[selected].label}. Arahkan titik (•) ke petak tujuan.`
          : "Ketuk keping di cetakan untuk melepasnya."}
      </p>

      <PuzzleTray label="Keping bentuk">
        {level.pieces.map((piece, index) => (
          <PuzzleChoice
            key={piece.label}
            label={piece.label + ". " + describePiece(pieceCells(index))}
            state={placed[index] ? "correct" : selected === index ? "selected" : "default"}
            dragId={placed[index] || solved ? undefined : String(index)}
            className="min-h-13 px-3 py-2"
            onPick={placed[index] || solved ? undefined : () => { setSelected(index); setWrong(false); setMessage(""); onMove(); }}
          >
            {placed[index] ? `${index + 1} ✓` : <PiecePreview cells={pieceCells(index)} index={index} />}
          </PuzzleChoice>
        ))}
        <PuzzleChoice
          disabled={solved || !activePieceValid}
          tutorialTarget="rotate"
          className="min-h-13 px-3.5 text-sm"
          onPick={solved || !activePieceValid ? undefined : rotate}
        >
          ↻ Putar
        </PuzzleChoice>
      </PuzzleTray>
      <LogicFeedback message={message} wrong={wrong} />
    </PuzzleDragArea>
  );
}
