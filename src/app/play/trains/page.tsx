import { TrainsWorld } from "@/components/game/worlds/trains-world";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("trains");
}

export default async function PlayTrainsPage() {
  const game = await getPublishedGame("trains");
  return <TrainsWorld worldTitle={game.title} />;
}
