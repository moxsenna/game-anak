import { HomeHub } from "@/components/game/home-hub";
import { getGameCatalog } from "@/lib/game-catalog";

export default async function HomePage() {
  const games = await getGameCatalog();
  return <HomeHub catalog={games.filter((game) => game.published)} />;
}
