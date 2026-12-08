import { BalanceGameRunner } from "@/components/game/runners/balance-game-runner";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("balance");
}

export default async function PlayBalancePage() {
  const game = await getPublishedGame("balance");
  return <BalanceGameRunner worldTitle={game.title} />;
}
