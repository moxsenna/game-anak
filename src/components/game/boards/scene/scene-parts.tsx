import type { ComponentProps, CSSProperties, ReactNode } from "react";
import type { LevelStars } from "@/lib/game-types";
import { GameAssetIcon } from "../../assets";
import styles from "./scene-parts.module.css";

export function SceneInfo({ children }: { children: ReactNode }) {
  return <div className={styles.info}>{children}</div>;
}

export function SceneChip({ icon, children }: { icon: string; children: ReactNode }) {
  return <p className={styles.chip}><GameAssetIcon token={icon} className="size-5 shrink-0" /><span>{children}</span></p>;
}

/** A framed sign standing in the scene, for a question, a rule or an example. */
export function SceneSign({ className = "", ...props }: ComponentProps<"section">) {
  return <section {...props} className={`${styles.sign} ${className}`} />;
}

/**
 * Takes the space that is left in the stage and makes a grid board as big as both the width and the height allow.
 * `cell` is the largest size of one cell, `frame` the room around the cells, both in pixels.
 */
export function SceneFit({ columns, rows, cell, frame = 0, children }: { columns: number; rows: number; cell: number; frame?: number; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <div className={styles.fit} style={{ "--columns": columns, "--rows": rows, "--cell": `${cell}px`, "--frame": `${frame}px` } as CSSProperties}>
        <div className={styles.fitted}>{children}</div>
      </div>
    </div>
  );
}

export function SceneTray({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`${styles.tray} ${className}`}>{children}</div>;
}

export function SceneStatus({ wrong, children }: { wrong: boolean; children: ReactNode }) {
  return <p role="status" aria-atomic="true" className={styles.status} data-wrong={wrong ? "" : undefined}>{children}</p>;
}

/** Stars in the scene. `onNext` is shown only when the game moves on by itself. */
export function SceneResult({ stars, onNext }: { stars: LevelStars; onNext?: () => void }) {
  return (
    <div className={styles.result}>
      <div role="img" aria-label={`Mendapatkan ${stars} bintang`} className={styles.stars}>
        {[1, 2, 3].map((star) => (
          <span key={star}><GameAssetIcon token="⭐" className={`size-full ${star > stars ? styles.lost : ""}`} /></span>
        ))}
      </div>
      {onNext ? <button type="button" className={styles.next} onClick={onNext}>Lanjut</button> : null}
    </div>
  );
}

/** A quiet button under the status, such as "Ulangi Peta". `away` hides it but keeps its place. */
export function SceneTextButton({ away, ...props }: Omit<ComponentProps<"button">, "className"> & { away?: boolean }) {
  return <button type="button" {...props} data-away={away ? "" : undefined} className={styles.textButton} />;
}
