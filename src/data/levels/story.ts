import type { StoryLevel } from "@/data/logic-levels";
import { STORY_LIBRARY, type StorySource } from "./story-library";
import { STORY_PLAN, type StoryPlan, type StorySetting } from "./story-plan";

const source = new Map(STORY_LIBRARY.map((story) => [story.id, story]));

/** The card with one drawing: "17-0" is the first card of story 17. */
function cardText(drawing: string): string {
  const [id, card] = drawing.split("-").map(Number);
  const { steps, distractors = [] } = source.get(id)!;
  return [...steps, ...distractors][card];
}

/** The events of the story without the card that does not belong. */
const events = ({ steps, oddIndex }: StorySource) => steps.filter((_, index) => index !== oddIndex);

function puzzleFor(plan: StoryPlan, [pages, extras, pairs = 1]: StorySetting): Pick<StoryLevel, "steps" | "given" | "distractors" | "basketOnly"> {
  const story = source.get(plan.art)!;
  const partners = pairs > 1 ? plan.partners!.slice(0, pairs - 1) : [];
  const steps = [story, ...partners.map((id) => source.get(id)!)].flatMap(events);
  const cards = [...(story.oddIndex === undefined ? [] : [`${plan.art}-${story.oddIndex}`]), ...plan.extras];
  const count = extras + (story.oddIndex === undefined ? 0 : 1);
  return {
    steps,
    given: pages === "basket" ? undefined : [...pages].map(Number),
    distractors: cards.slice(0, count).map(cardText),
    basketOnly: pages === "basket" ? true : undefined,
  };
}

function levelFor(plan: StoryPlan, index: number): StoryLevel {
  const { id: artId, title, hint, mode, clue, validOrders, branches, goalOutcome, missingIndex } = source.get(plan.art)!;
  const chapter = index / 25 + 1;
  const final = (index + 1) % 25 ? "" : `Tantangan ${index === 199 ? "puncak" : "akhir"} Bab ${Math.floor(chapter)}! `;
  const level = {
    id: index + 1,
    artId,
    title,
    hint: final + hint,
    mode: mode ?? (missingIndex === undefined ? "order" : "missing"),
    validOrders,
    branches,
    goalOutcome,
    ...puzzleFor(plan, plan.middle),
    // A clue belongs to one cause, so with several pairs it would mislead. Children of 9 and up do without.
    clue: mode === "cause-effect" ? undefined : clue,
    ages: {
      "5-6": { ...puzzleFor(plan, plan.young), ...(mode === "cause-effect" && !plan.young[2] ? { clue } : {}) },
      "9+": puzzleFor(plan, plan.old),
    },
  } satisfies StoryLevel;
  return level;
}

/** 200 stories in 8 chapters. The texts are in `story-library.ts`, the order and the open pages in `story-plan.ts`. */
export const STORY_LEVELS: readonly StoryLevel[] = STORY_PLAN.map(levelFor);
