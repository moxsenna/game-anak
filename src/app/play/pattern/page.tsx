import { PatternGameRunner } from "@/components/game/runners/pattern-game-runner";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("pattern");
}

export default async function PlayPatternPage() {
  const game = await getPublishedGame("pattern");
  return <PatternGameRunner worldTitle={game.title} />;
}
