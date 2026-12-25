import { ShapesWorld } from "@/components/game/worlds/shapes-world";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("shapes");
}

export default async function PlayShapesPage() {
  const game = await getPublishedGame("shapes");
  return <ShapesWorld worldTitle={game.title} />;
}
