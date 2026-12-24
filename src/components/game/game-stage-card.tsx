import type { CSSProperties, ReactNode } from "react";
import { WORLD_PRESENTATION } from "@/lib/world-presentation";
import type { GameModuleId } from "@/lib/game-types";
import { KikoMascot, type KikoPose } from "./kiko-mascot";
import { GameAssetIcon, GameAssetText } from "./assets";
import styles from "./game-stage-card.module.css";
import { getLevelNarration } from "@/lib/narration";
import { KikoWalkthrough } from "./kiko-walkthrough";
import { LevelNarration } from "./narration";

export interface GameStageCardProps {
  levelTag: string;
  title: string;
  world?: GameModuleId;
  /** Enables spoken instructions on levels that have a recording. */
  levelId?: number;
  /** Level written for ages 5–6, with its own recordings. */
  beginner?: boolean;
  headingAs?: "h1" | "h2";
  hint?: string;
  mascotPose?: KikoPose;
  children: ReactNode;
  tray?: ReactNode;
  walkthrough?: { mode: GameModuleId; attempt: number };
}

export function GameStageCard({
  levelTag,
  title,
  headingAs: Heading = "h1",
  hint,
  world,
  levelId,
  beginner = false,
  mascotPose = "berpikir",
  children,
  tray,
  walkthrough,
}: GameStageCardProps) {
  const presentation = world ? WORLD_PRESENTATION[world] : undefined;
  const level = levelTag.split(" • ")[0];
  const narration = world && levelId !== undefined ? getLevelNarration(world, levelId, beginner) : undefined;

  return (
    <section className={styles.stage}>
      <header className={styles.coach}>
        <KikoMascot pose={mascotPose} size={58} className="size-[58px] shrink-0 object-contain drop-shadow-[0_4px_4px_rgba(43,31,22,0.22)]" />
        <div className={styles.bubble}>
          <p className={styles.tag}>Kiko · {levelTag}</p>
          {hint ? <p className={styles.hint}><GameAssetText text={hint} /></p> : null}
        </div>
        {/* The Level 1 guide speaks for itself, so the hint only plays on request there. */}
        {narration ? <LevelNarration clip={narration} autoPlay={!walkthrough} /> : null}
      </header>

      <div
        style={presentation ? { "--board-edge": presentation.border } as CSSProperties : undefined}
        className={styles.frame}
      >
        <div className={styles.frameHeader}>
          <Heading>
            {presentation ? <><GameAssetIcon token={presentation.icon} />{" "}</> : null}{title}
          </Heading>
          <span aria-hidden="true" className="font-display shrink-0 rounded-full border-2 border-[var(--gold-deep)] bg-[#FEF3C7] px-2.5 py-0.5 text-xs leading-tight font-bold text-[#78350F]">{level}</span>
        </div>
        {walkthrough ? (
          <KikoWalkthrough key={`${walkthrough.attempt}-${beginner}`} mode={walkthrough.mode} beginner={beginner}>{children}</KikoWalkthrough>
        ) : children}
        {tray ? <div className="mt-3 border-t border-current/20 pt-3 text-center">{tray}</div> : null}
      </div>
    </section>
  );
}
