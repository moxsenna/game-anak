"use client";

import type { ChallengePuzzle } from "@/lib/challenge-rules";
import foundation from "@/components/game/foundation/foundation.module.css";
import type { LogicGameActions } from "../logic/logic-feedback";
import { DetectiveBoard } from "./detective-board";
import { MachineBoard } from "./machine-board";
import { RainbowBoard } from "./rainbow-board";
import { ShapesBoard } from "./shapes-board";
import { StarsBoard } from "./stars-board";
import { TrainsBoard } from "./trains-board";

function Board({ level, ...actions }: { level: ChallengePuzzle } & LogicGameActions) {
  switch (level.kind) {
    case "detective": return <DetectiveBoard level={level} {...actions} />;
    case "shapes": return <ShapesBoard level={level} {...actions} />;
    case "machine": return <MachineBoard level={level} {...actions} />;
    case "trains": return <TrainsBoard level={level} {...actions} />;
    case "rainbow": return <RainbowBoard level={level} {...actions} />;
    case "stars": return <StarsBoard level={level} {...actions} />;
  }
}

export function ChallengeBoard(props: { level: ChallengePuzzle } & LogicGameActions) {
  return <div className={foundation.gallery}><Board {...props} /></div>;
}
