import { SortingWorld } from "@/components/game/worlds/sorting-world";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("sorting");
}

export default async function PlaySortingPage() {
  const game = await getPublishedGame("sorting");
  return <SortingWorld worldTitle={game.title} />;
}
