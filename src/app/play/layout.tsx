import type { ReactNode } from "react";
import { GameInputBoundary } from "@/components/game/game-input-boundary";

export const dynamic = "force-dynamic";

export default function PlayLayout({ children }: { children: ReactNode }) {
  return <GameInputBoundary>{children}</GameInputBoundary>;
}
