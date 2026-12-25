import ageClips from "@/data/narration-age-clips.json";
import type { AgeGroup } from "./age-group";
import type { GameModuleId } from "./game-types";
import { DEFAULT_AGE_GROUP } from "./level-tuning";

const NARRATION_DIR = "/audio/narration/";

/** Bab 1 of every world is recorded; see scripts/generate-narration.ts. */
export const NARRATED_LEVELS_PER_WORLD = 25;

export const AGE_QUESTION_NARRATION = `${NARRATION_DIR}umur.mp3`;

export const levelClip = (world: GameModuleId, levelId: number) => `${world}-${levelId}`;
export const walkthroughClip = (world: GameModuleId, stepIndex: number) => `${world}-panduan-${stepIndex + 1}`;

/** The clip with the words of another age, whether or not they differ. Only `scripts/narration-lines.ts` needs this. */
export const ageClip = (clip: string, age: AgeGroup) => `${clip}-usia${age === "5-6" ? 5 : 9}`;
export const clipUrl = (clip: string) => `${NARRATION_DIR}${clip}.mp3`;

const AGE_CLIPS: ReadonlySet<string> = new Set(ageClips);

/** Ages share a clip while Kiko says the same words. The generated list names the clips that differ. */
function clipForAge(clip: string, age: AgeGroup): string {
  const own = ageClip(clip, age);
  return clipUrl(age !== DEFAULT_AGE_GROUP && AGE_CLIPS.has(own) ? own : clip);
}

export function getLevelNarration(world: GameModuleId, levelId: number, age: AgeGroup = DEFAULT_AGE_GROUP): string | undefined {
  return levelId <= NARRATED_LEVELS_PER_WORLD ? clipForAge(levelClip(world, levelId), age) : undefined;
}

export function getWalkthroughNarration(world: GameModuleId, stepIndex: number, age: AgeGroup = DEFAULT_AGE_GROUP): string {
  return clipForAge(walkthroughClip(world, stepIndex), age);
}

/** Chapter stories are shared by every world. */
export function getChapterNarration(chapter: number, part: "opening" | "ending"): string {
  return `${NARRATION_DIR}cerita-bab-${chapter}${part === "ending" ? "-tamat" : ""}.mp3`;
}

/** Every card of Urutan Cerita has a clip. Its name comes from the words, so cards with the same text share one. */
export function getStoryCardNarration(text: string): string {
  let hash = 0x811c9dc5;
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193);
  return `${NARRATION_DIR}story-card-${(hash >>> 0).toString(16).padStart(8, "0")}.mp3`;
}

/** Asks the service worker to keep the paid clips for offline play. Free clips are stored on install. */
export function saveNarrationOffline() {
  if (!("serviceWorker" in navigator)) return;
  void navigator.serviceWorker.ready.then(({ active }) => active?.postMessage({ type: "save-narration" }));
}
