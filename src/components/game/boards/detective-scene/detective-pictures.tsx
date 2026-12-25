import type { ReactNode } from "react";
import { GameAssetIcon } from "@/components/game/assets";
import type { DetectiveClue, DetectivePuzzle } from "@/lib/detective-rules";
import styles from "./detective-scene.module.css";

/** Ribbon and paper differ per size, so the boxes can be told apart without measuring them. */
const BOX_COLORS = [["#F7C948", "#B45309"], ["#7BD3F7", "#1D5E8A"], ["#F59AC0", "#9D2560"], ["#8FDB9A", "#1F6B3A"], ["#C3A5F2", "#5B2E9E"], ["#F1DFB8", "#7A4B22"]] as const;
const HATS: Record<string, { fill: string; edge: string; shape: ReactNode }> = {
  // Every hat has its own outline and mark next to its colour.
  "hat-red": { fill: "#EF5A4C", edge: "#7F1D1D", shape: <><path d="M32 5 50 47H14Z" /><circle cx="32" cy="7" r="6" fill="#FFF3B8" /><path d="M22 34 32 26 42 34" fill="none" stroke="#FFF3B8" strokeWidth="4" /></> },
  "hat-blue": { fill: "#4F9BEF", edge: "#1E3A8A", shape: <><path d="M17 12H47V44H17Z" /><path d="M6 44H58V52H6Z" /><path d="M18 34H46" stroke="#FFFFFF" strokeWidth="6" /></> },
  "hat-yellow": { fill: "#FFD23F", edge: "#854D0E", shape: <><path d="M10 48V18L22 30 32 12 42 30 54 18V48Z" /><circle cx="32" cy="38" r="4" fill="#C2410C" stroke="none" /></> },
  "hat-green": { fill: "#4CC277", edge: "#14532D", shape: <><path d="M14 44C14 12 50 12 50 44Z" /><path d="M8 42H38V51H8Z" /><circle cx="32" cy="17" r="4" /></> },
};

/** A present, a box by size or a hat. Fills the square it is put in. */
export function Thing({ icon, className }: { icon: string; className?: string }) {
  if (icon.startsWith("box-")) {
    // "box-any" is a present of no size in particular, for clues that compare.
    const isAny = icon === "box-any";
    const size = isAny ? 5 : Number(icon.slice(4));
    const [paper, edge] = BOX_COLORS[isAny ? 5 : size - 1];
    const width = 14 + size * 9;
    const [left, top] = [32 - width / 2, 60 - width];
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
        <rect x={left} y={top} width={width} height={width} rx="4" fill={paper} stroke={edge} strokeWidth="3" />
        <path d={`M32 ${top}V60M${left} ${60 - width / 2}H${left + width}`} stroke={edge} strokeWidth={size + 2} opacity=".75" />
        <path d={`M32 ${top}l${-size - 3} ${-size - 1}M32 ${top}l${size + 3} ${-size - 1}`} stroke={edge} strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  const hat = HATS[icon];
  if (hat) return <svg viewBox="0 0 64 64" aria-hidden="true" className={className}><g fill={hat.fill} stroke={hat.edge} strokeWidth="3.5" strokeLinejoin="round">{hat.shape}</g></svg>;
  return <GameAssetIcon token={icon} className={className} />;
}

/** The clue without words. It stays hidden for screen readers, which read `clueText`. */
export function CluePicture({ puzzle, clue }: { puzzle: DetectivePuzzle; clue: DetectiveClue }) {
  const things = new Map([...puzzle.animals, ...puzzle.gifts, ...(puzzle.hats ?? [])].map(({ id, icon }) => [id, icon]));
  const pic = (id: string) => <Thing key={id} icon={things.get(id)!} className={styles.pic} />;
  const sign = (excludes?: boolean) => <span className={styles.sign} data-not={excludes ? "" : undefined}>{excludes ? "✕" : "→"}</span>;
  const pair = (ids: readonly string[], text: string) => <>{pic(ids[0])}<span className={styles.or}>{text}</span>{pic(ids[1])}</>;
  switch (clue.kind) {
    case "gift": return <>{pic(clue.animal)}{sign(clue.excludes)}{pic(clue.gift)}</>;
    case "hat": return <>{pic(clue.animal)}{sign(clue.excludes)}{pic(clue.hat)}</>;
    case "with": return <>{pic(clue.hat)}{sign(clue.excludes)}{pic(clue.gift)}</>;
    case "neither": return <>{pic(clue.animal)}{sign(true)}{pic(clue.gifts[0])}{pic(clue.gifts[1])}</>;
    case "either": return clue.animals.length === 1
      ? <>{pic(clue.animals[0])}{sign()}{pair(clue.gifts, "/")}</>
      : <>{pair(clue.animals, "/")}{sign()}{pic(clue.gifts[0])}</>;
    // Each animal with a big or a small present under it.
    case "bigger": return <><span className={styles.stand}>{pic(clue.animal)}<Thing icon="box-any" className={styles.big} /></span><span className={styles.sign}>&gt;</span><span className={styles.stand}>{pic(clue.than)}<Thing icon="box-any" className={styles.little} /></span></>;
    case "left": return <span className={styles.road}>{pic(clue.gift)}<span className={styles.gap}>···</span>{pic(clue.of)}</span>;
    case "beside": return <span className={styles.road} data-near="">{pic(clue.gift)}<span className={styles.gap}>↔</span>{pic(clue.animal ?? clue.other!)}</span>;
    case "end": return <>{pic(clue.gift)}<span className={styles.sign}>→</span><span className={styles.ends}>{puzzle.animals.map(({ id }) => <i key={id} />)}</span></>;
  }
}
