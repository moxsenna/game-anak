import { MazeWorld } from "@/components/game/worlds/maze-world";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("maze");
}

export default async function PlayMazePage() {
  const game = await getPublishedGame("maze");
  return <MazeWorld worldTitle={game.title} />;
}
