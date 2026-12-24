import type { GameModuleId } from "./game-types";

const NARRATION_DIR = "/audio/narration/";

/** Bab 1 of every world is recorded; see scripts/generate-narration.ts. */
export const NARRATED_LEVELS_PER_WORLD = 25;

export function getLevelNarration(world: GameModuleId, levelId: number): string | undefined {
  return levelId <= NARRATED_LEVELS_PER_WORLD ? `${NARRATION_DIR}${world}-${levelId}.mp3` : undefined;
}

export function getWalkthroughNarration(world: GameModuleId, stepIndex: number): string {
  return `${NARRATION_DIR}${world}-panduan-${stepIndex + 1}.mp3`;
}

/** Asks the service worker to keep the paid clips for offline play. Free clips are stored on install. */
export function saveNarrationOffline() {
  if (!("serviceWorker" in navigator)) return;
  void navigator.serviceWorker.ready.then(({ active }) => active?.postMessage({ type: "save-narration" }));
}
