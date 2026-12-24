import type { GameModuleId } from "./game-types";

const NARRATION_DIR = "/audio/narration/";

/** Bab 1 of every world is recorded; see scripts/generate-narration.ts. */
export const NARRATED_LEVELS_PER_WORLD = 25;

export const AGE_QUESTION_NARRATION = `${NARRATION_DIR}umur.mp3`;

/** Levels for ages 5–6 have their own words, so they have their own clips. */
const prefix = (world: GameModuleId, beginner: boolean) => `${NARRATION_DIR}${world}${beginner ? "-mula" : ""}`;

export function getLevelNarration(world: GameModuleId, levelId: number, beginner = false): string | undefined {
  return levelId <= NARRATED_LEVELS_PER_WORLD ? `${prefix(world, beginner)}-${levelId}.mp3` : undefined;
}

export function getWalkthroughNarration(world: GameModuleId, stepIndex: number, beginner = false): string {
  return `${prefix(world, beginner)}-panduan-${stepIndex + 1}.mp3`;
}

/** Chapter stories are shared by every world. */
export function getChapterNarration(chapter: number, part: "opening" | "ending"): string {
  return `${NARRATION_DIR}cerita-bab-${chapter}${part === "ending" ? "-tamat" : ""}.mp3`;
}

/** Asks the service worker to keep the paid clips for offline play. Free clips are stored on install. */
export function saveNarrationOffline() {
  if (!("serviceWorker" in navigator)) return;
  void navigator.serviceWorker.ready.then(({ active }) => active?.postMessage({ type: "save-narration" }));
}
