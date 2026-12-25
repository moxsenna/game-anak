import { MachineWorld } from "@/components/game/worlds/machine-world";
import { getPublishedGame, getPublishedGameMetadata } from "@/lib/game-catalog";

export function generateMetadata() {
  return getPublishedGameMetadata("machine");
}

export default async function PlayMachinePage() {
  const game = await getPublishedGame("machine");
  return <MachineWorld worldTitle={game.title} />;
}
