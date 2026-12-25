"use client";

import { useEffect, type CSSProperties } from "react";
import type { ScenePhase } from "@/hooks/use-scene-phase";
import { DressedKiko } from "../../dressed-kiko";
import type { KikoPose } from "../../kiko-mascot";
import styles from "./scene-kiko.module.css";

const POSES: Record<ScenePhase, KikoPose> = { playing: "berpikir", wrong: "kaget", solved: "merayakan", arrived: "merayakan" };

/** Kiko in the clothes the child picked, reacting to the phase. The scene places and sizes Kiko with `className`. */
export function SceneKiko({ phase, pose, size = 104, className = "", style }: {
  phase: ScenePhase;
  /** Overrides the pose that goes with the phase. */
  pose?: KikoPose;
  /** Pixels to load the picture for. */
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  // The other pictures must be ready before Kiko needs them.
  useEffect(() => {
    for (const name of ["kaget", "merayakan"]) new Image().src = `/mascots/kiko/kiko-${name}.webp`;
  }, []);

  return (
    <span aria-hidden="true" className={`${styles.kiko} ${className}`} style={style} data-mood={phase === "solved" || phase === "arrived" ? "happy" : phase}>
      <span className={styles.body}><DressedKiko pose={pose ?? POSES[phase]} size={size} className="size-full!" /></span>
    </span>
  );
}
