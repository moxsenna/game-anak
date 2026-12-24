"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import styles from "./challenge-board.module.css";

const DRAG_THRESHOLD = 7;

interface Gesture {
  pointer: number;
  item: string;
  x: number;
  y: number;
  started: boolean;
  over: HTMLElement | null;
}

interface PuzzleDragAreaProps {
  children: ReactNode;
  className?: string;
  ghostClassName?: string;
  onDragStart?: () => void;
  onDragPreview?: (item: string | null, target?: string) => void;
  onDrop: (item: string, target: string) => void;
  preview: (item: string) => ReactNode;
}

function dropAt(event: PointerEvent<HTMLDivElement>) {
  // Pointer capture keeps the gesture on the source. Hit-test the release position separately.
  const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-puzzle-drop]");
  return hit && event.currentTarget.contains(hit) ? hit : null;
}

export function PuzzleDragArea({ children, className = "", ghostClassName = "", onDragStart, onDragPreview, onDrop, preview }: PuzzleDragAreaProps) {
  const gesture = useRef<Gesture | null>(null);
  const dragClickTarget = useRef<Element | null>(null);
  const [ghost, setGhost] = useState<{ item: string; x: number; y: number } | null>(null);

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    dragClickTarget.current = null;
    const source = (event.target as Element).closest<HTMLElement>("[data-puzzle-drag]");
    const item = source?.dataset.puzzleDrag;
    if (!source || item === undefined || !event.currentTarget.contains(source)) return;

    source.setPointerCapture(event.pointerId);
    gesture.current = { pointer: event.pointerId, item, x: event.clientX, y: event.clientY, started: false, over: null };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    const starting = !drag.started;
    if (starting) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < DRAG_THRESHOLD) return;
      drag.started = true;
      onDragStart?.();
    }

    const target = dropAt(event);
    if (starting || drag.over !== target) {
      drag.over?.removeAttribute("data-puzzle-over");
      target?.setAttribute("data-puzzle-over", "true");
      drag.over = target;
      onDragPreview?.(drag.item, target?.dataset.puzzleDrop);
    }
    setGhost({ item: drag.item, x: event.clientX, y: event.clientY });
  }

  function end(event: PointerEvent<HTMLDivElement>, canceled = false) {
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    gesture.current = null;
    if (!drag.started) return;

    // A completed drag can still emit a click. Keep taps and keyboard clicks independent.
    dragClickTarget.current = !canceled && event.target instanceof Element ? event.target : null;
    drag.over?.removeAttribute("data-puzzle-over");
    setGhost(null);
    onDragPreview?.(null);
    const target = canceled ? undefined : dropAt(event)?.dataset.puzzleDrop;
    if (target !== undefined) onDrop(drag.item, target);
  }

  return (
    <div
      className={`grid gap-3 ${styles.dragArea} ${className}`}
      data-puzzle-dragging={ghost ? "true" : undefined}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={(event) => end(event, true)}
      onLostPointerCapture={(event) => end(event, true)}
      onClickCapture={(event) => {
        if (event.detail === 0 || !dragClickTarget.current?.contains(event.target as Node)) return;
        dragClickTarget.current = null;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      {children}
      {ghost ? <div aria-hidden="true" className={`${styles.dragGhost} ${ghostClassName}`} style={{ left: ghost.x, top: ghost.y }}>{preview(ghost.item)}</div> : null}
    </div>
  );
}
