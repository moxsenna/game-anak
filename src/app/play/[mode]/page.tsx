import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LogicGameRunner } from "@/components/game/runners/logic-game-runner";
import { isChallengeWorld } from "@/data/challenge-worlds";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

type Props = { params: Promise<{ mode: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { mode } = await params;
  if (!isChallengeWorld(mode)) notFound();
  return getPublishedGameMetadata(mode);
}

export default async function ChallengePage({ params }: Props) {
  const { mode } = await params;
  if (!isChallengeWorld(mode)) notFound();
  const game = await getPublishedGame(mode);
  return <LogicGameRunner key={mode} mode={mode} worldTitle={game.title} />;
}
