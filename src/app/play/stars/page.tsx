import { StarsWorld } from "@/components/game/worlds/stars-world";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("stars");
}

export default async function PlayStarsPage() {
  const game = await getPublishedGame("stars");
  return <StarsWorld worldTitle={game.title} />;
}
