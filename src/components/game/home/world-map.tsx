"use client";

import type { CSSProperties } from "react";
import { DressedKiko } from "@/components/game/dressed-kiko";
import { GameLink } from "@/components/game/game-link";
import { GameAssetIcon } from "@/components/game/assets";
import type { GameModuleId } from "@/lib/game-types";
import { WorldLandmark } from "./world-landmarks";
import { WorldRegion } from "./world-landscape";
import styles from "./world-map.module.css";

/** The map is drawn 390 units wide. Every world takes one row; the landmarks take turns left and right. */
const ROW = 212;
const FOOT = 128;
const placeOf = (index: number) => index % 2 ? 284 - (index % 4 === 1 ? 0 : 10) : 106 + (index % 4 ? 10 : 0);

export interface MapWorld {
  id: GameModuleId;
  href: string;
  title: string;
  totalLevels: number;
  completed: number;
  stars: number;
  /** Undefined once every level is open. */
  freeLevels?: { total: number; left: number };
}

export const worldStopId = (id: GameModuleId) => `dunia-${id}`;

function describe({ completed, totalLevels, freeLevels }: MapWorld) {
  if (!freeLevels) return `${completed}/${totalLevels} level selesai`;
  return freeLevels.left > 0 ? `${freeLevels.left} level gratis tersisa` : "Ulangi level gratis";
}

function WorldStop({ world, index, isNext, onPlay }: { world: MapWorld; index: number; isNext: boolean; onPlay: () => void }) {
  const { completed, totalLevels, freeLevels, stars } = world;
  const isFinished = completed >= totalLevels;
  const state = isFinished ? "finished" : completed > 0 ? "started" : "new";
  return (
    <li
      id={worldStopId(world.id)}
      className={styles.stop}
      style={{ "--x": placeOf(index) } as CSSProperties}
      data-state={state}
      data-next={isNext ? "" : undefined}
      data-side={index % 2 ? "right" : "left"}
    >
      <GameLink href={world.href} onNavigate={onPlay} aria-current={isNext ? "step" : undefined} className={styles.link}>
        <span className={styles.art}><WorldLandmark world={world.id} className="size-full" /></span>
        {isFinished ? <span aria-hidden="true" className={styles.crown}><GameAssetIcon token="👑" className="size-full" /></span> : null}
        <span className={styles.plate}>
          <span className={styles.name}>{world.title}</span>
          <span aria-hidden="true" className={styles.score}>
            {freeLevels ? (
              <span className={styles.pips}>
                {Array.from({ length: freeLevels.total }, (_, level) => <i key={level} data-done={level < freeLevels.total - freeLevels.left ? "" : undefined} />)}
              </span>
            ) : (
              <span className={styles.bar}><i style={{ width: `${completed ? Math.max(8, completed / totalLevels * 100) : 0}%` }} /></span>
            )}
            <span className={styles.stars}><GameAssetIcon token="⭐" className={styles.star} />{stars}</span>
          </span>
          <span className="sr-only">{" "}{describe(world)} · {stars} bintang</span>
        </span>
      </GameLink>
      {isNext ? <span className={styles.kiko}><DressedKiko pose="menyapa" size={96} /></span> : null}
    </li>
  );
}

/** One long illustrated journey. Every landmark is a link to its world. */
export function WorldMap({ worlds, nextId, challengeStart, onPlay }: {
  worlds: readonly MapWorld[];
  nextId?: GameModuleId;
  /** Row at which the "Tantangan" sign stands, or -1. */
  challengeStart: number;
  onPlay: (world: MapWorld) => void;
}) {
  const height = worlds.length * ROW;
  const trail = worlds.map((_, index) => {
    const [x, y] = [placeOf(index), index * ROW + FOOT];
    if (index === 0) return `M195-8C195 40 ${x} 40 ${x} ${y}`;
    const bend = ROW / 2;
    return `C${placeOf(index - 1)} ${y - ROW + bend} ${x} ${y - bend} ${x} ${y}`;
  }).join("");

  return (
    <div className={styles.map} style={{ "--rows": worlds.length } as CSSProperties}>
      <div aria-hidden="true" className={styles.land}>{worlds.map(({ id }, index) => <WorldRegion key={id} world={id} index={index} />)}</div>
      <svg viewBox={`0 0 390 ${height}`} aria-hidden="true" className={styles.trail} fill="none" strokeLinecap="round">
        <path d={trail} transform="translate(0 5)" stroke="#5B3A1A" strokeOpacity=".3" strokeWidth="36" />
        <path d={trail} stroke="#B98A52" strokeWidth="34" />
        <path d={trail} stroke="#F7DFAE" strokeWidth="26" />
        <path d={trail} stroke="#FFF4D8" strokeWidth="8" strokeDasharray="1 26" />
      </svg>
      <ol className={styles.stops}>
        {worlds.map((world, index) => <WorldStop key={world.id} world={world} index={index} isNext={world.id === nextId} onPlay={() => onPlay(world)} />)}
      </ol>
      {challengeStart > 0 ? (
        <p className={styles.sign} style={{ "--row": challengeStart } as CSSProperties}><GameAssetIcon token="⚡" className={styles.signIcon} /> Tantangan</p>
      ) : null}
    </div>
  );
}
