import type { ReactNode } from "react";
import type { LevelStars } from "@/lib/game-types";
import { GameAssetIcon } from "../../assets";
import styles from "./scene-parts.module.css";

export function SceneInfo({ children }: { children: ReactNode }) {
  return <div className={styles.info}>{children}</div>;
}

export function SceneChip({ icon, children }: { icon: string; children: ReactNode }) {
  return <p className={styles.chip}><GameAssetIcon token={icon} className="size-5 shrink-0" /><span>{children}</span></p>;
}

export function SceneTray({ children }: { children: ReactNode }) {
  return <div className={styles.tray}>{children}</div>;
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
