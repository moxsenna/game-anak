import type { ComponentProps } from "react";
import styles from "./scene-tones.module.css";

export type SceneTone = "gold" | "sky" | "pink" | "green" | "berry" | "orange" | "teal" | "coral" | "cream" | "stone";

/** Order for things that only have to look different from each other. */
export const SCENE_TONES = ["gold", "sky", "pink", "green", "berry", "orange", "teal"] as const satisfies readonly SceneTone[];

/** Sets --light, --fill and --edge for a part that draws itself, such as a brick or a carriage. */
export const toneClass = (tone: SceneTone) => styles[tone];
export const toneAt = (index: number): SceneTone => SCENE_TONES[index % SCENE_TONES.length];

/**
 * The raised toy button used for everything a child can choose.
 * While a scene is busy use `aria-disabled`, not `disabled`, so the keyboard focus stays where it is.
 */
export function SceneTile({ tone = "cream", state, dim, className = "", ...props }: ComponentProps<"button"> & {
  tone?: SceneTone;
  state?: "right" | "wrong";
  /** Already used, but still readable. */
  dim?: boolean;
}) {
  return <button type="button" {...props} data-state={state} data-dim={dim ? "" : undefined} className={`${styles.tile} ${styles[tone]} ${className}`} />;
}
