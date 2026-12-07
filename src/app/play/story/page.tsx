import type { Metadata } from "next";
import { LogicGameRunner } from "@/components/game/runners/logic-game-runner";
import { LOGIC_WORLDS } from "@/data/logic-levels";

export const metadata: Metadata = {
  title: LOGIC_WORLDS.story.title,
  description: LOGIC_WORLDS.story.subtitle,
};

export default function PlayStoryPage() {
  return <LogicGameRunner mode="story" />;
}
