import Image from "next/image";
import { CHALLENGE_WORLDS, isChallengeWorld } from "@/data/challenge-worlds";
import type { GameModuleId } from "@/lib/game-types";
import { GameAssetIcon } from "./assets";

export function WorldIcon({ world, className }: { world: GameModuleId; className?: string }) {
  if (isChallengeWorld(world)) {
    return (
      <span aria-hidden="true" className={`grid place-items-center ${className ?? ""}`}>
        <GameAssetIcon token={CHALLENGE_WORLDS[world].icon} className="size-9" />
      </span>
    );
  }
  return <Image src={`/icons/worlds/${world}.webp`} alt="" width={128} height={128} className={className} unoptimized />;
}
