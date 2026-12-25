"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type Ref } from "react";
import styles from "./scene-drag-area.module.css";

const DRAG_THRESHOLD = 7;

interface Gesture {
  pointer: number;
  item: string;
  source: HTMLElement;
  x: number;
  y: number;
  started: boolean;
  over: HTMLElement | null;
}

export interface SceneDragAreaProps {
  children: ReactNode;
  className?: string;
  /** Set by `SceneFrame` for the colours of the world. */
  world?: string;
  ref?: Ref<HTMLDivElement>;
  ghostClassName?: string;
  /** Pulls a card to the nearest target within this many pixels, and lets a card that misses fly home. */
  magnet?: number;
  onDragStart?: (item: string) => void;
  onDragPreview?: (item: string | null, target?: string) => void;
  onDrop: (item: string, target: string) => void;
  preview: (item: string) => ReactNode;
}

const FLY_MS = 200;

function dropAt(event: PointerEvent<HTMLDivElement>, magnet: number) {
  // Pointer capture keeps the gesture on the source. Hit-test the release position separately.
  const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-puzzle-drop]");
  if (hit && event.currentTarget.contains(hit)) return hit;
  let nearest: HTMLElement | null = null;
  let reach = magnet;
  if (magnet) for (const target of event.currentTarget.querySelectorAll<HTMLElement>("[data-puzzle-drop]")) {
    const box = target.getBoundingClientRect();
    const distance = Math.hypot(
      Math.max(box.left - event.clientX, 0, event.clientX - box.right),
      Math.max(box.top - event.clientY, 0, event.clientY - box.bottom),
    );
    if (distance <= reach) [nearest, reach] = [target, distance];
  }
  return nearest;
}

/**
 * Pointer dragging for every scene. Mark a source with `data-puzzle-drag="item"` and a target with
 * `data-puzzle-drop="name"`; the target under the finger gets `data-puzzle-over`.
 * Dragging is always an extra: the same move must also work with taps and the keyboard.
 */
export function SceneDragArea({ children, className = "", world, ref, ghostClassName = "", magnet = 0, onDragStart, onDragPreview, onDrop, preview }: SceneDragAreaProps) {
  const gesture = useRef<Gesture | null>(null);
  const dragClickTarget = useRef<Element | null>(null);
  const [ghost, setGhost] = useState<{ item: string; x: number; y: number; home?: boolean } | null>(null);
  const flight = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(flight.current), []);

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    dragClickTarget.current = null;
    const source = (event.target as Element).closest<HTMLElement>("[data-puzzle-drag]");
    const item = source?.dataset.puzzleDrag;
    if (!source || item === undefined || !event.currentTarget.contains(source)) return;

    clearTimeout(flight.current);
    setGhost(null);
    source.setPointerCapture(event.pointerId);
    gesture.current = { pointer: event.pointerId, item, source, x: event.clientX, y: event.clientY, started: false, over: null };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag || drag.pointer !== event.pointerId) return;
    const starting = !drag.started;
    if (starting) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < DRAG_THRESHOLD) return;
      drag.started = true;
      onDragStart?.(drag.item);
    }

    const target = dropAt(event, magnet);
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
    onDragPreview?.(null);
    const target = canceled ? undefined : dropAt(event, magnet)?.dataset.puzzleDrop;
    if (target === undefined && magnet) {
      const box = drag.source.getBoundingClientRect();
      setGhost({ item: drag.item, x: box.left + box.width / 2, y: box.top + box.height / 2, home: true });
      flight.current = setTimeout(() => setGhost(null), FLY_MS);
      return;
    }
    setGhost(null);
    if (target !== undefined) onDrop(drag.item, target);
  }

  return (
    <div
      ref={ref}
      data-world={world}
      className={`${styles.area} ${className}`}
      data-puzzle-dragging={ghost && !ghost.home ? "true" : undefined}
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
      {ghost ? <div aria-hidden="true" data-home={ghost.home ? "" : undefined} className={`${styles.ghost} ${ghostClassName}`} style={{ left: ghost.x, top: ghost.y }}>{preview(ghost.item)}</div> : null}
    </div>
  );
}
