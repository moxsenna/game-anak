import { DetectiveWorld } from "@/components/game/worlds/detective-world";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("detective");
}

export default async function PlayDetectivePage() {
  const game = await getPublishedGame("detective");
  return <DetectiveWorld worldTitle={game.title} />;
}
