"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { LevelStars, PatternLevelConfig, PatternToken } from "@/lib/game-types";
import { GameAssetIcon, GameAssetText } from "../../assets";
import { DressedKiko } from "../../dressed-kiko";
import type { KikoPose } from "../../kiko-mascot";
import { PuzzleDragArea } from "../challenges/puzzle-drag-area";
import styles from "./bridge-scene.module.css";
import { PatternPiece, patternPieceLabel } from "./pattern-piece";

/** How long Kiko spends on one plank. */
export const BRIDGE_STEP_MS = 260;

/** `wrong`: a piece is falling. `crossing`: Kiko walks over. `arrived`: Kiko reached the goal. */
export type BridgePhase = "playing" | "wrong" | "crossing" | "arrived";

const POSES: Record<BridgePhase, KikoPose> = {
  playing: "berpikir",
  wrong: "kaget",
  crossing: "merayakan",
  arrived: "merayakan",
};

export interface BridgeSceneProps {
  level: PatternLevelConfig;
  /** What the bridge shows now. For Bab 8 this is the picked path. */
  sequence: readonly (PatternToken | null)[];
  /** One entry per gap, left to right. */
  placed: readonly (PatternToken | null)[];
  answers: readonly PatternToken[];
  phase: BridgePhase;
  /** Bab 7: the tile that breaks the pattern has been found and is now the gap. */
  foundWrongTile: boolean;
  /** Bab 7: the tile that was tapped by mistake. */
  wrongTile: number | null;
  /** Bab 8: the picked path. */
  branch: number | null;
  starsEarned: LevelStars | null;
  /** Shown at the goal when the game moves on by itself. */
  onNext?: () => void;
  onPlace: (value: PatternToken, gap?: number) => void;
  onRemove: (gap: number) => void;
  onPickTile: (index: number) => void;
  onPickBranch: (index: number) => void;
}

function modeClue({ mode, stepClue }: PatternLevelConfig) {
  if (mode === "mirror") return { icon: "🪞", text: "Kanan adalah cermin dari kiri" };
  if (mode === "dual-trait") return { icon: "🎨", text: "Lihat warna dan bentuknya" };
  return stepClue ? { icon: "🐾", text: `Lompatan: ${stepClue}` } : undefined;
}

/** Cliffs, rope posts and river. It stretches with the screen. */
function Landscape() {
  return (
    <svg className={styles.land} viewBox="0 0 390 300" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 58H390V300H0Z" fill="#7CD3F7" />
      <path d="M0 104Q98 92 195 104T390 104V300H0Z" fill="#41B3EC" />
      <path d="M0 190Q98 176 195 190T390 190V300H0Z" fill="#2595D6" />
      <g className={styles.waves} fill="none" stroke="#CDF1FF" strokeWidth="4" strokeLinecap="round">
        <path d="M10 134h26M150 126h34M300 138h28M430 130h26" opacity=".8" />
        <path d="M70 176h30M236 168h26M372 178h34" opacity=".6" />
        <path d="M24 246h32M178 262h28M330 244h30" opacity=".45" />
      </g>
      <path d="M0 0H25Q31 60 24 118 40 180 30 300H0Z" fill="#B87A3D" stroke="#7C4312" strokeWidth="3" />
      <path d="M390 0H365Q359 60 366 118 350 180 360 300H390Z" fill="#B87A3D" stroke="#7C4312" strokeWidth="3" />
      <path d="M0 0H27Q31 12 26 20 18 28 13 18 6 26 0 20Z" fill="#5CC76B" />
      <path d="M390 0H363Q359 12 364 20 372 28 377 18 384 26 390 20Z" fill="#5CC76B" />
    </svg>
  );
}

/** Full-screen river crossing: the child repairs the bridge, then Kiko walks over it. */
export function BridgeScene({
  level, sequence, placed, answers, phase, foundWrongTile, wrongTile, branch, starsEarned,
  onNext, onPlace, onRemove, onPickTile, onPickBranch,
}: BridgeSceneProps) {
  const { mode = "fill", branches, branchClue, choices, goalIcon = "🏁" } = level;
  const [dragged, setDragged] = useState<string | null>(null);

  // The surprised and happy pictures must be ready before Kiko needs them.
  useEffect(() => {
    for (const pose of ["kaget", "merayakan"]) new Image().src = `/mascots/kiko/kiko-${pose}.webp`;
  }, []);

  const playing = phase === "playing";
  const isWrong = phase === "wrong";
  const isHome = phase === "crossing" || phase === "arrived";
  const mustFindTile = mode === "fix-wrong" && !foundWrongTile;
  const mustPickBranch = mode === "branch" && branch === null;
  const branchIsWrong = mode === "branch" && isWrong && placed.every((value) => value === null);
  const canPlace = playing && !mustFindTile && !mustPickBranch;
  const clue = modeClue(level);

  const status = isHome
    ? "Jembatan tersambung. Kiko menyeberang!"
    : isWrong
      ? mustFindTile
        ? "Keping itu sudah benar. Cari yang lain!"
        : branchIsWrong
          ? "Jalur itu belum cocok. Baca petunjuknya lagi!"
          : "Aduh, kepingnya jatuh! Lihat polanya lagi."
      : mustFindTile
        ? "Ketuk keping yang salah di jembatan"
        : mustPickBranch
          ? "Pilih jalur yang cocok"
          : "Seret atau ketuk keping ke jembatan";

  let gapCount = 0;
  const planks = sequence.map((token, index) => {
    const isGap = mode === "fix-wrong" ? foundWrongTile && index === level.wrongIndex : token === null;
    return { token, isGap, gap: isGap ? gapCount++ : -1 };
  });
  const pieceSize = planks.length >= 7 ? 27 : planks.length === 6 ? 33 : 40;

  return (
    <PuzzleDragArea
      className={styles.scene}
      ghostClassName={styles.ghost}
      onDragPreview={setDragged}
      onDrop={(item, target) => onPlace(choices[Number(item)], target === "bridge" ? undefined : Number(target))}
      preview={(item) => <PatternPiece value={choices[Number(item)]} />}
    >
      <div className={styles.info}>
        {clue ? <p className={styles.chip}><GameAssetIcon token={clue.icon} className="size-5 shrink-0" />{clue.text}</p> : null}
        {branches ? (
          <>
            {branchClue ? <p className={styles.chip}><GameAssetIcon token="🧭" className="size-5 shrink-0" /><span><GameAssetText text={branchClue} /></span></p> : null}
            <div className={styles.branches}>
              {branches.map(({ label }, index) => (
                <button
                  key={label}
                  type="button"
                  className={styles.branch}
                  aria-pressed={branch === index}
                  aria-disabled={!playing}
                  data-wrong={branch === index && branchIsWrong ? "" : undefined}
                  onClick={() => { if (playing) onPickBranch(index); }}
                >
                  <GameAssetText text={label} />
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>

      <div className={styles.zone} data-puzzle-drop={canPlace ? "bridge" : undefined}>
        <div className={styles.air} aria-hidden="true">
          <svg className={styles.hills} viewBox="0 0 390 260" preserveAspectRatio="none">
            <path d="M0 150Q60 40 128 118 176 30 236 104 300 22 390 128V260H0Z" fill="#8FCDB4" opacity=".55" />
            <path d="M0 196Q70 118 150 178T300 160T390 176V260H0Z" fill="#7ED08B" />
            <g fill="#4FAF63">
              <path d="M40 204 58 150 76 204ZM70 212 84 172 98 212ZM318 196 338 138 358 196ZM292 206 306 166 320 206ZM196 206 208 172 220 206Z" />
            </g>
            <path d="M0 222Q100 190 200 218T390 208V260H0Z" fill="#62BF72" />
          </svg>
          <svg className={styles.rope} viewBox="0 0 390 92" preserveAspectRatio="none">
            <path d="M12 14Q195 74 378 14" fill="none" stroke="#6E3B0E" strokeWidth="6" />
            <path d="M12 14Q195 74 378 14" fill="none" stroke="#D9A05B" strokeWidth="3" />
            <path d="M100 38V92M195 44V92M290 38V92" stroke="#8C531E" strokeWidth="3" />
            <path d="M6 4H18V92H6ZM372 4H384V92H372Z" fill="#A46224" stroke="#4E2707" strokeWidth="2.5" />
          </svg>
          <GameAssetIcon token={goalIcon} className={styles.goal} />
          <div
            className={styles.walker}
            data-state={isHome ? "crossing" : phase}
            style={{ "--steps": planks.length, "--step": `${BRIDGE_STEP_MS}ms` } as CSSProperties}
          >
            <DressedKiko pose={POSES[phase]} size={122} className="size-full!" />
          </div>
        </div>

        <div
          className={styles.bridge}
          data-wrong={isWrong ? "" : undefined}
          data-crossing={isHome ? "" : undefined}
          style={{ fontSize: pieceSize, "--step": `${BRIDGE_STEP_MS}ms` } as CSSProperties}
        >
          {planks.map(({ token, isGap, gap }, index) => {
            const style = { "--index": index } as CSSProperties;
            // Blank planks: the gap would already tell which path is right.
            if (mustPickBranch) return <div key={index} className={styles.plank} style={style} />;
            if (isGap) {
              const piece = placed[gap] ?? null;
              const guide = mode === "fix-wrong" ? undefined : "pattern-gap";
              if (piece === null) {
                return (
                  <div key={index} className={`${styles.plank} ${styles.gap}`} style={style} data-open="" data-kiko-clue={guide} data-puzzle-drop={canPlace ? gap : undefined}>
                    <span aria-hidden="true">?</span><span className="sr-only">Tempat kosong</span>
                  </div>
                );
              }
              const isBad = isWrong && piece !== answers[gap];
              return playing ? (
                <button key={index} type="button" className={styles.plank} style={style} data-filled="" data-puzzle-drop={gap} aria-label={`Lepas keping ${patternPieceLabel(piece)}`} onClick={() => onRemove(gap)}>
                  <PatternPiece value={piece} />
                </button>
              ) : (
                <div key={index} className={styles.plank} style={style} data-filled={isBad ? undefined : ""} data-wrong={isBad ? "" : undefined}>
                  <PatternPiece value={piece} />
                </div>
              );
            }
            if (mustFindTile) {
              return (
                <button
                  key={index}
                  type="button"
                  className={styles.plank}
                  style={style}
                  data-wrong-tap={wrongTile === index ? "" : undefined}
                  aria-disabled={!playing}
                  onClick={() => { if (playing) onPickTile(index); }}
                >
                  <PatternPiece value={token!} />
                </button>
              );
            }
            return (
              <div key={index} className={styles.plank} style={style} data-kiko-clue={index < 3 ? "pattern-repeat" : undefined}>
                <PatternPiece value={token!} />
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.gorge}>
        <Landscape />
        {phase === "arrived" && starsEarned !== null ? (
          <div className={styles.result}>
            <div role="img" aria-label={`Mendapatkan ${starsEarned} bintang`} className={styles.stars}>
              {[1, 2, 3].map((star) => (
                <span key={star}><GameAssetIcon token="⭐" className={`size-full ${star > starsEarned ? styles.lost : ""}`} /></span>
              ))}
            </div>
            {onNext ? <button type="button" className={styles.next} onClick={onNext}>Lanjut</button> : null}
          </div>
        ) : (
          <div className={styles.tray}>
            {choices.map((choice, index) => (
              <button
                key={String(choice)}
                type="button"
                className={styles.piece}
                data-kiko-target={`piece-${choice}`}
                data-puzzle-drag={canPlace ? index : undefined}
                data-dragged={dragged === String(index) ? "" : undefined}
                aria-label={patternPieceLabel(choice)}
                aria-disabled={!canPlace}
                onClick={() => { if (canPlace) onPlace(choice); }}
              >
                <PatternPiece value={choice} />
              </button>
            ))}
          </div>
        )}
        <p role="status" aria-atomic="true" className={styles.status} data-wrong={isWrong ? "" : undefined}>{status}</p>
      </div>
    </PuzzleDragArea>
  );
}
