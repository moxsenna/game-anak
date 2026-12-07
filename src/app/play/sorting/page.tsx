import type { Metadata } from "next";
import { LogicGameRunner } from "@/components/game/runners/logic-game-runner";
import { LOGIC_WORLDS } from "@/data/logic-levels";

export const metadata: Metadata = {
  title: LOGIC_WORLDS.sorting.title,
  description: LOGIC_WORLDS.sorting.subtitle,
};

export default function PlaySortingPage() {
  return <LogicGameRunner mode="sorting" />;
}
