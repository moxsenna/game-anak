import drawnStories from "@/data/story-art.json";
import type { StoryLevel } from "@/data/logic-levels";
import { STORY_LIBRARY } from "@/data/levels/story-library";

const drawn = new Set<number>(drawnStories);
export const STORY_ART_DIR = "/images/story/";

/** Text of a card to its drawings: the story it was drawn for first, then stories that have the same text. */
const drawings = new Map<string, { id: number; file: string }[]>();
for (const { id, steps, distractors = [] } of STORY_LIBRARY) {
  if (!drawn.has(id)) continue;
  [...steps, ...distractors].forEach((text, card) => {
    drawings.set(text, [...(drawings.get(text) ?? []), { id, file: `${STORY_ART_DIR}${id}-${card}.webp` }]);
  });
}

/** The drawing of a card, or undefined when its story has not been drawn yet. */
export function storyArt(artId: number, text: string): string | undefined {
  const found = drawings.get(text);
  return (found?.find(({ id }) => id === artId) ?? found?.[0])?.file;
}

/**
 * Drawings only when every card of the level has one. Otherwise the whole level shows icons:
 * one card in another style would tell at once that it does not belong.
 */
export function isStoryDrawn({ artId, steps, distractors = [] }: Pick<StoryLevel, "artId" | "steps" | "distractors">): boolean {
  return [...steps, ...distractors].every((text) => storyArt(artId, text));
}
