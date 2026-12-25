"use client";

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { getWalkthrough } from "@/data/kiko-walkthroughs";
import type { AgeGroup } from "@/lib/age-group";
import { AGE_SUPPORT } from "@/lib/age-support";
import type { GameModuleId } from "@/lib/game-types";
import { getLevelNarration, getWalkthroughNarration } from "@/lib/narration";
import { KikoMascot } from "./kiko-mascot";
import { NarrationButton, useAutoNarration } from "./narration";
import styles from "./kiko-walkthrough.module.css";

export function KikoWalkthrough({ mode, age, fill = false, children }: { mode: GameModuleId; age: AgeGroup; /** Lets the board use all the height left on the screen. */ fill?: boolean; children: ReactNode }) {
  const { readAloud } = AGE_SUPPORT[age];
  const steps = getWalkthrough(mode, age);
  const [index, setIndex] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const step = steps[index];
  const stepClip = step ? getWalkthroughNarration(mode, index, age) : undefined;
  useAutoNarration(!readAloud ? undefined : stepClip ?? (skipped ? getLevelNarration(mode, 1, age) : undefined));
  const board = useRef<HTMLDivElement>(null);
  const spotlight = useRef<HTMLDivElement>(null);
  const coach = useRef<HTMLElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const focusNext = useRef(false);
  const instruction = useId();

  useEffect(() => {
    const area = board.current;
    const opening = spotlight.current;
    if (!step || !area || !opening) return;
    const button = step.kind === "action"
      ? area.querySelector<HTMLButtonElement>(`button[data-kiko-target="${step.target}"]`)
      : null;
    const anchors = step.kind === "clue"
      ? Array.from(area.querySelectorAll(`[data-kiko-clue="${step.target}"]`))
      : button ? [button] : [];

    const blocked = Array.from(area.querySelectorAll<HTMLButtonElement>("button:not([inert])"))
      .filter((control) => control !== button);
    for (const control of blocked) control.inert = true;
    for (const anchor of anchors) anchor.setAttribute("data-kiko-highlight", "");
    const describedBy = button?.getAttribute("aria-describedby");
    button?.setAttribute("aria-describedby", describedBy ? `${describedBy} ${instruction}` : instruction);
    const alignSpotlight = () => {
      if (!anchors.length) return;
      const bounds = anchors.map((anchor) => anchor.getBoundingClientRect());
      const left = Math.min(...bounds.map((box) => box.left));
      const top = Math.min(...bounds.map((box) => box.top));
      const right = Math.max(...bounds.map((box) => box.right));
      const bottom = Math.max(...bounds.map((box) => box.bottom));
      const padding = 5;
      opening.style.left = `${left - padding}px`;
      opening.style.top = `${top - padding}px`;
      opening.style.width = `${right - left + 2 * padding}px`;
      opening.style.height = `${bottom - top + 2 * padding}px`;
      opening.style.visibility = "visible";
    };

    if (focusNext.current) (button ?? continueButton.current)?.focus({ preventScroll: true });
    focusNext.current = false;
    const frame = requestAnimationFrame(() => {
      const coachHeight = coach.current?.getBoundingClientRect().height ?? 0;
      area.style.setProperty("--kiko-scroll-top", `${coachHeight + 16}px`);
      anchors[0]?.scrollIntoView({ block: "nearest", inline: "nearest" });
      alignSpotlight();
    });
    const observer = new ResizeObserver(alignSpotlight);
    observer.observe(area);
    for (const anchor of anchors) observer.observe(anchor);
    window.addEventListener("scroll", alignSpotlight, true);
    window.addEventListener("resize", alignSpotlight);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", alignSpotlight, true);
      window.removeEventListener("resize", alignSpotlight);
      for (const control of blocked) control.inert = false;
      opening.style.visibility = "hidden";
      area.style.removeProperty("--kiko-scroll-top");
      for (const anchor of anchors) anchor.removeAttribute("data-kiko-highlight");
      if (describedBy) button?.setAttribute("aria-describedby", describedBy);
      else button?.removeAttribute("aria-describedby");
    };
  }, [instruction, step]);

  function accepts(button: HTMLButtonElement) {
    return !step || (step.kind === "action" && button.dataset.kikoTarget === step.target);
  }

  function advance(event: MouseEvent<HTMLDivElement>) {
    const button = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!step || !button || !accepts(button) || button.disabled) return;
    // Boards lock with aria-disabled, for example while Kiko takes a turn. Such a tap did nothing.
    if (event.defaultPrevented || button.ariaDisabled === "true") return;
    focusNext.current = event.detail === 0;
    setIndex(index + 1);
  }

  return (
    <div className={[step ? styles.tour : "", fill ? styles.fill : ""].join(" ").trim() || undefined}>
      {step ? <div className={styles.spotlight} ref={spotlight} data-kiko-spotlight aria-hidden="true" /> : null}
      {step ? (
        <aside ref={coach} className={styles.coach} aria-label="Panduan Kiko">
          <KikoMascot pose="menyapa" size={52} className={styles.mascot} />
          <div className={styles.bubble}>
            <div className={styles.header}>
              <span className={styles.speaker}>Kiko</span>
              {steps.length > 1 ? <span className={styles.count}>Langkah {index + 1}/{steps.length}</span> : null}
              {stepClip ? <NarrationButton clip={stepClip} label="Dengar lagi kata Kiko" className={styles.listen} /> : null}
              <button type="button" className={styles.skip} onClick={() => {
                setIndex(steps.length);
                setSkipped(true);
                const nextAction = steps.slice(index).find(({ kind }) => kind === "action");
                requestAnimationFrame(() => {
                  board.current?.querySelector<HTMLButtonElement>(`button[data-kiko-target="${nextAction?.target}"]`)?.focus({ preventScroll: true });
                });
              }}>
                Lewati<span className="sr-only"> panduan</span>
              </button>
            </div>
            <p id={instruction} role="status" aria-atomic="true" className={styles.message}>{step.message}</p>
            {step.kind === "clue" ? (
              <button ref={continueButton} type="button" className={styles.continue} aria-describedby={instruction} onClick={() => {
                focusNext.current = true;
                setIndex(index + 1);
              }}>
                Lanjut
              </button>
            ) : null}
          </div>
        </aside>
      ) : null}
      <div
        ref={board}
        className={fill ? styles.fill : undefined}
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
