import Image from "next/image";
import { CHALLENGE_WORLDS, isChallengeWorld } from "@/data/challenge-worlds";
import type { GameModuleId } from "@/lib/game-types";

export function WorldIcon({ world, className }: { world: GameModuleId; className?: string }) {
  if (isChallengeWorld(world)) {
    return <span aria-hidden="true" className={`grid place-items-center text-4xl ${className ?? ""}`}>{CHALLENGE_WORLDS[world].icon}</span>;
  }
  return <Image src={`/icons/worlds/${world}.webp`} alt="" width={128} height={128} className={className} unoptimized />;
}
