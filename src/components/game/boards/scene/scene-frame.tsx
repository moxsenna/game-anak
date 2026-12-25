"use client";

import type { ComponentProps, ReactNode, Ref } from "react";
import type { ScenePhase } from "@/hooks/use-scene-phase";
import type { GameModuleId, LevelStars } from "@/lib/game-types";
import { SceneBackdrop } from "./scene-backdrops";
import { SceneDragArea, type SceneDragAreaProps } from "./scene-drag-area";
import styles from "./scene-frame.module.css";
import { SceneInfo, SceneResult, SceneStatus } from "./scene-parts";

/** What every scene is told about the attempt. */
export interface SceneState {
  phase: ScenePhase;
  starsEarned: LevelStars | null;
  /** Set only when the next level starts by itself. */
  onNext?: () => void;
}

/** What a scene that keeps its own pieces reports back. The runner does stars, sounds, dialogs and moving on. */
export interface SceneActions {
  /** Something was tapped or placed. */
  onMove: () => void;
  /** Costs a star. The scene is locked for `duration`, then `recover` undoes the mistake. */
  onMistake: (duration?: number, recover?: () => void) => void;
  /** The level is done. The stars appear after `duration`, once the success has played out. */
  onSolve: (duration?: number) => void;
}

export type SceneProps<Level> = SceneState & SceneActions & { level: Level };

export interface SceneFrameProps {
  /** Picks the backdrop and the colour of the ground. */
  world: GameModuleId;
  state: SceneState;
  /** Chips between the title and the scene. */
  info?: ReactNode;
  /** The picture part. */
  children: ReactNode;
  stage?: Omit<ComponentProps<"div">, "children"> & { "data-puzzle-drop"?: string };
  /** What the child chooses from. The stars take its place when the level is done. */
  controls?: ReactNode;
  /** One short sentence: what to do, what went wrong, or what went right. */
  status: ReactNode;
  wrong?: boolean;
  /** Stays below the status, such as a restart button. */
  footer?: ReactNode;
  drag?: Omit<SceneDragAreaProps, "children" | "className">;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/** The layout shared by all worlds: chips, a stage that fills the screen, and the ground with the choices. */
export function SceneFrame({ world, state, info, children, stage, controls, status, wrong = state.phase === "wrong", footer, drag, className = "", ref }: SceneFrameProps) {
  const { phase, starsEarned, onNext } = state;
  const isArrived = phase === "arrived" && starsEarned !== null;
  const content = (
    <>
      {info ? <SceneInfo>{info}</SceneInfo> : null}
      <div {...stage} className={`${styles.stage} ${stage?.className ?? ""}`}>
        <SceneBackdrop world={world} />
        {children}
      </div>
      <div className={styles.counter}>
        {controls || isArrived ? (
          <div className={styles.hand}>
            {isArrived ? <div className={styles.result}><SceneResult stars={starsEarned} onNext={onNext} /></div> : null}
            <div className={styles.controls} data-hidden={isArrived ? "" : undefined}>{controls}</div>
          </div>
        ) : null}
        <SceneStatus wrong={wrong}>{status}</SceneStatus>
        {footer}
      </div>
    </>
  );
  const root = `${styles.frame} ${className}`;
  return drag
    ? <SceneDragArea {...drag} className={root} world={world} ref={ref}>{content}</SceneDragArea>
    : <div ref={ref} className={root} data-world={world}>{content}</div>;
}
