import type { StoryLevel } from "@/data/logic-levels";
import type { LevelTuning } from "@/lib/level-tuning";
import { storyPictures } from "@/lib/story-pictures";
import { storyPuzzle } from "@/lib/story-rules";

/** What a child has to keep in mind next to the order itself, in the same unit as the choices (doublings). */
const RULE_WEIGHT: Record<NonNullable<StoryLevel["mode"]>, number> = {
  order: 0,
  missing: 0.5,
  "cause-effect": 1.5,
  "odd-one-out": 2,
  constraints: 3,
  "multi-valid": 4.7,
  "goal-chain": 5,
  merge: 6,
};

const words = (text: string) => text.toLowerCase().split(/[^a-z]+/).filter((word) => word.length > 3);

/** 0 to 0.35: events that share a picture or a word with the next one are harder to tell apart. */
export function storyCloseness({ steps }: Pick<StoryLevel, "steps">): number {
  const near = steps.slice(1).map((text, index) => {
    const before = steps[index];
    const picture = storyPictures(text).some((id) => storyPictures(before).includes(id));
    const word = words(text).some((item) => words(before).includes(item));
    return (picture ? 1 : 0) + (word ? 1 : 0);
  });
  return Math.round(near.reduce((total, item) => total + item, 0) / (near.length * 2) * 7) * 0.05;
}

export const tuning: LevelTuning<StoryLevel> = {
  forAge: (level, age) => age === "7-8" || !level.ages?.[age] ? level : { ...level, ...level.ages[age] },

  /** How many ways the open pages can be filled, against how many are right. One step up is twice as many wrong ways. */
  difficulty(level) {
    const { choices, needed, orders } = storyPuzzle(level);
    let ways = 1;
    for (let index = 0; index < needed; index++) ways *= choices.length - index;
    // Pairs are compared as they are listed for the child's own age, the story as a whole for all ages alike.
    const story = level.mode === "cause-effect" ? { steps: level.steps.slice(0, 2) } : level;
    const score = Math.log2(ways / orders.length) + RULE_WEIGHT[level.mode ?? "order"] + storyCloseness(story);
    return Math.round(score * 100) / 100;
  },
};
