"use client";

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { KIKO_WALKTHROUGHS } from "@/data/kiko-walkthroughs";
import type { GameModuleId } from "@/lib/game-types";
import { KikoMascot } from "./kiko-mascot";
import styles from "./kiko-walkthrough.module.css";

export function KikoWalkthrough({ mode, children }: { mode: GameModuleId; children: ReactNode }) {
  const steps = KIKO_WALKTHROUGHS[mode];
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const board = useRef<HTMLDivElement>(null);
  const spotlight = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);
  const instruction = useId();

  useEffect(() => {
    const area = board.current;
    const opening = spotlight.current;
    if (!step || !area || !opening) return;
    const button = area.querySelector<HTMLButtonElement>(`button[data-kiko-target="${step.target}"]`);
    if (!button) return;

    button.setAttribute("data-kiko-highlight", "");
    const describedBy = button.getAttribute("aria-describedby");
    button.setAttribute("aria-describedby", describedBy ? `${describedBy} ${instruction}` : instruction);
    const alignSpotlight = () => {
      const { left, top, width, height } = button.getBoundingClientRect();
      const padding = 5;
      opening.style.left = `${left - padding}px`;
      opening.style.top = `${top - padding}px`;
      opening.style.width = `${width + 2 * padding}px`;
      opening.style.height = `${height + 2 * padding}px`;
      opening.style.visibility = "visible";
    };

    if (focusNext.current) button.focus({ preventScroll: true });
    focusNext.current = false;
    const frame = requestAnimationFrame(() => {
      button.scrollIntoView({ block: "nearest", inline: "nearest" });
      alignSpotlight();
    });
    const observer = new ResizeObserver(alignSpotlight);
    observer.observe(area);
    observer.observe(button);
    window.addEventListener("scroll", alignSpotlight, true);
    window.addEventListener("resize", alignSpotlight);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", alignSpotlight, true);
      window.removeEventListener("resize", alignSpotlight);
      opening.style.visibility = "hidden";
      button.removeAttribute("data-kiko-highlight");
      if (describedBy) button.setAttribute("aria-describedby", describedBy);
      else button.removeAttribute("aria-describedby");
    };
  }, [instruction, step]);

  function accepts(button: HTMLButtonElement) {
    return !step || button.dataset.kikoTarget === step.target;
  }

  function advance(event: MouseEvent<HTMLDivElement>) {
    const button = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!step || !button || !accepts(button) || button.disabled) return;
    if (event.defaultPrevented) return;
    focusNext.current = event.detail === 0;
    setIndex(index + 1);
  }

  return (
    <div className={step ? styles.tour : undefined}>
      {step ? <div className={styles.spotlight} ref={spotlight} data-kiko-spotlight aria-hidden="true" /> : null}
      {step ? (
        <aside className={styles.coach} aria-label="Panduan Kiko">
          <KikoMascot pose="menyapa" size={52} className={styles.mascot} />
          <div className={styles.bubble}>
            <div className={styles.header}>
              <span className={styles.speaker}>Kiko</span>
              {steps.length > 1 ? <span className={styles.count}>Langkah {index + 1}/{steps.length}</span> : null}
              <button type="button" className={styles.skip} onClick={() => {
                board.current?.querySelector<HTMLButtonElement>("[data-kiko-highlight]")?.focus({ preventScroll: true });
                setIndex(steps.length);
              }}>
                Lewati<span className="sr-only"> panduan</span>
              </button>
            </div>
            <p id={instruction} role="status" aria-atomic="true" className={styles.message}>{step.message}</p>
          </div>
        </aside>
      ) : null}
      <div
        ref={board}
        data-kiko-walkthrough-active={step ? "" : undefined}
        onPointerDownCapture={(event) => {
          // Guided taps use click, including on boards with separate drag or touch handlers.
          if (step) event.stopPropagation();
        }}
        onClickCapture={(event) => {
          const button = (event.target as Element).closest<HTMLButtonElement>("button");
          if (button && !accepts(button)) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onClick={advance}
      >
        {children}
      </div>
    </div>
  );
}
