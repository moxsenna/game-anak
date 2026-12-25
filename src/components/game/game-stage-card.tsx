import type { CSSProperties, ReactNode } from "react";
import type { AgeGroup } from "@/lib/age-group";
import { AGE_SUPPORT } from "@/lib/age-support";
import { DEFAULT_AGE_GROUP } from "@/lib/level-tuning";
import { WORLD_PRESENTATION } from "@/lib/world-presentation";
import type { GameModuleId } from "@/lib/game-types";
import { CoachHeader, type CoachHelp } from "./coach-header";
import type { KikoPose } from "./kiko-mascot";
import { GameAssetIcon } from "./assets";
import styles from "./game-stage-card.module.css";
import { getLevelNarration } from "@/lib/narration";
import { KikoWalkthrough } from "./kiko-walkthrough";

export interface GameStageCardProps {
  levelTag: string;
  title: string;
  world?: GameModuleId;
  /** Enables spoken instructions on levels that have a recording. */
  levelId?: number;
  /** Decides how much Kiko helps and which recordings are used. */
  age?: AgeGroup;
  headingAs?: "h1" | "h2";
  hint?: string;
  mascotPose?: KikoPose;
  /** Shows the board as a scene over the whole screen instead of inside a card. */
  scene?: boolean;
  children: ReactNode;
  tray?: ReactNode;
  walkthrough?: { mode: GameModuleId; attempt: number };
  /** Extra hints after repeated mistakes. `attempt` starts them over for a new try. */
  help?: Omit<CoachHelp, "after"> & { attempt: number };
}

export function GameStageCard({
  levelTag,
  title,
  headingAs: Heading = "h1",
  hint,
  world,
  levelId,
  age = DEFAULT_AGE_GROUP,
  mascotPose = "berpikir",
  scene = false,
  children,
  tray,
  walkthrough,
  help,
}: GameStageCardProps) {
  const presentation = world ? WORLD_PRESENTATION[world] : undefined;
  const level = levelTag.split(" • ")[0];
  const narration = world && levelId !== undefined ? getLevelNarration(world, levelId, age) : undefined;
  const support = AGE_SUPPORT[age];

  return (
    <section className={`${styles.stage} ${scene ? styles.sceneStage : ""}`}>
      <CoachHeader
        key={`${levelId}-${help?.attempt}`}
        levelTag={levelTag}
        hint={hint}
        mascotPose={mascotPose}
        narration={narration}
        // The Level 1 guide speaks for itself, so the hint only plays on request there.
        autoPlay={support.readAloud && !walkthrough}
        help={help ? { ...help, after: support.helpAfter } : undefined}
      />

      <div
        style={presentation ? { "--board-edge": presentation.border } as CSSProperties : undefined}
        className={scene ? styles.scene : styles.frame}
      >
        <div className={scene ? styles.sceneSign : styles.frameHeader}>
          <Heading>
            {presentation ? <><GameAssetIcon token={presentation.icon} />{" "}</> : null}{title}
          </Heading>
          {scene ? null : <span aria-hidden="true" className="font-display shrink-0 rounded-full border-2 border-[var(--gold-deep)] bg-[#FEF3C7] px-2.5 py-0.5 text-xs leading-tight font-bold text-[#78350F]">{level}</span>}
        </div>
        {walkthrough ? (
          <KikoWalkthrough key={`${walkthrough.attempt}-${age}`} mode={walkthrough.mode} age={age} fill={scene}>{children}</KikoWalkthrough>
        ) : children}
        {tray ? <div className="mt-3 border-t border-current/20 pt-3 text-center">{tray}</div> : null}
      </div>
    </section>
  );
}
