import type { ShapeCard, SortingLevel, SortingRule } from "@/data/logic-levels";
import type { LevelTuning } from "@/lib/level-tuning";
import { readPuzzle } from "@/lib/sorting-codes";
import { crateAxis, crateFor, isAccepted, matchesRule, ruleAt, secondBins, traitsOf } from "@/lib/sorting-rules";

/** One choice between crates: every trait to read and every crate to compare. */
const choosing = (bins: NonNullable<SortingRule["bins"]>) => {
  const traits = Math.max(...bins.map(({ rule }) => traitsOf(rule).length));
  // With "Lainnya" the child has to be sure that no other crate fits.
  return traits * .6 + (bins.length - 1) * .5 + (bins.some(({ rule }) => !traitsOf(rule).length) ? .4 : 0) + (crateAxis(bins) ? 0 : .3);
};

/** How much there is to think about for one card. */
function cardEffort(rule: SortingRule, card: ShapeCard): number {
  const { bins, branchBins, mode, either, excludeRule } = rule;
  if (bins?.length) {
    const second = secondBins(rule, crateFor(bins, card));
    return choosing(bins) + (second ? choosing(second) + (branchBins ? .6 : 0) : 0);
  }
  const wanted = traitsOf(rule.rule);
  const traits = wanted.length + traitsOf(excludeRule).length;
  const partly = wanted.filter((trait) => card[trait] === rule.rule[trait]).length;
  // A card that has some of the traits is the tempting one, and so is a card that is only stopped by "kecuali".
  const tempting = (partly > 0 && partly < wanted.length) || (excludeRule && partly === wanted.length && matchesRule(card, excludeRule));
  return traits * .6 + .5 + (mode === "or" || either ? .5 : excludeRule ? .7 : 0) + (tempting ? .5 : 0);
}

const answer = (rule: SortingRule, card: ShapeCard) => {
  if (!rule.bins?.length) return String(isAccepted(rule, card));
  const first = crateFor(rule.bins, card);
  const second = secondBins(rule, first);
  return `${rule.bins[first]?.label} ${second ? second[crateFor(second, card)]?.label : ""}`;
};

const AGE_VERSIONS = new WeakMap<object, SortingLevel>();

export const tuning: LevelTuning<SortingLevel> = {
  /** The puzzles for the other ages come from scripts/generate-sorting-levels.ts. Cached so that a puzzle keeps its identity. */
  forAge(level, age) {
    const version = age === "7-8" ? undefined : level.ages?.[age];
    if (!version) return level;
    let made = AGE_VERSIONS.get(version);
    if (!made) {
      made = { id: level.id, free: level.free, title: level.title, hint: version[1] ?? level.hint, ...readPuzzle(version[0]) };
      AGE_VERSIONS.set(version, made);
    }
    return made;
  },
  difficulty(level) {
    const { cards, bins, preSorted, examples, changes = [] } = level;
    let effort = 0;
    if (preSorted && bins) {
      // Every card has to be checked, and every wrong one has to be spotted and brought home.
      const wrong = preSorted.filter(({ card, binIndex }) => crateFor(bins, card) !== binIndex).length;
      effort = preSorted.length * (choosing(bins) + .3) + wrong * 2;
    } else {
      cards.forEach((card, index) => {
        const rule = ruleAt(level, index);
        effort += cardEffort(rule, card);
        // Traits that do not matter still have to be ignored.
        effort += traitsOf(card).length * .1;
        // The same answer again is quick. Another answer for a card that looks much like the last one takes a closer look.
        const last = cards[index - 1];
        if (last && answer(rule, card) !== answer(ruleAt(level, index - 1), last)) effort += .2 + traitsOf(card).filter((trait) => card[trait] === last[trait]).length * .2;
      });
    }
    for (const change of changes) {
      const before = ruleAt(level, change.from - 1);
      // After a change the old answer is the trap.
      const until = changes.find(({ from }) => from > change.from)?.from ?? cards.length;
      effort += 1.5 + cards.slice(change.from, until).filter((card) => answer(before, card) !== answer(change, card)).length * .6;
    }
    if (examples) effort += 3 + examples.length * .8 + traitsOf(level.rule).length * 1.5 + traitsOf(level.excludeRule).length * 1.5 + (level.either || level.excludeRule ? 3 : 0);
    return Math.round(effort * 10) / 10;
  },
};
