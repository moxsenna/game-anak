import { StoryWorld } from "@/components/game/worlds/story-world";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("story");
}

export default async function PlayStoryPage() {
  const game = await getPublishedGame("story");
  return <StoryWorld worldTitle={game.title} />;
}
