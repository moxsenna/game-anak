import { GardenWorld } from "@/components/game/worlds/garden-world";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("garden");
}

export default async function PlayGardenPage() {
  const game = await getPublishedGame("garden");
  return <GardenWorld worldTitle={game.title} />;
}
