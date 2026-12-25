import { CHALLENGE_WORLDS } from "../src/data/challenge-worlds";
import {
  BALANCE_LEVELS,
  PATTERN_LEVELS,
  TARGET_LEVELS,
} from "../src/data/levels";
import { LOGIC_WORLDS } from "../src/data/logic-levels";
import { AGE_GROUPS } from "../src/lib/age-group";
import { FREE_LEVELS_PER_WORLD, isFreeLevel } from "../src/lib/level-access";
import { tuning as gardenTuning } from "../src/lib/tuning/garden";
import { tuning as machineTuning } from "../src/lib/tuning/machine";
import { storedForAge } from "../src/lib/tuning/number-effort";
import { tuning as shapesTuning } from "../src/lib/tuning/shapes";
import { tuning as trainsTuning } from "../src/lib/tuning/trains";
import { tuning as starsTuning } from "../src/lib/tuning/stars";

import { gardenProblem, machineProblem, starsProblem, shapesProblem, trainsProblem } from "./world-checks";
import { allAnswers, deduce } from "../src/lib/detective-rules";
import { canBalance, canCompletePattern, canHitTargets, canReachMazeGoal, canSortCards, canCompleteStory } from "./level-solvability";

const errors: string[] = [];

function fail(msg: string) {
  errors.push(msg);
}

function checkIdsAndFree(
  name: string,
  items: readonly { id: number; free?: boolean }[]
) {
  items.forEach((item, idx) => {
    const expectedId = idx + 1;
    if (item.id !== expectedId) {
      fail(`${name} index ${idx}: expected id ${expectedId}, got ${item.id}`);
    }
    const isFree = isFreeLevel(item);
    if (item.id <= FREE_LEVELS_PER_WORLD && !isFree) {
      fail(`${name} level ${item.id}: expected free=true`);
    }
    if (item.id > FREE_LEVELS_PER_WORLD && isFree) {
      fail(`${name} level ${item.id}: expected free=false`);
    }
  });
}

checkIdsAndFree("balance", BALANCE_LEVELS);
for (const lvl of BALANCE_LEVELS.flatMap((level) => AGE_GROUPS.map((age) => storedForAge(level, age)))) {
  if (!lvl.hint || !Array.isArray(lvl.choices)) {
    fail(`balance level ${lvl.id}: missing hint or choices`);
  } else if (!canBalance(lvl)) {
    fail(`balance level ${lvl.id}: no playable solution`);
  }
}

checkIdsAndFree("pattern", PATTERN_LEVELS);
for (const lvl of PATTERN_LEVELS.flatMap((level) => AGE_GROUPS.map((age) => storedForAge(level, age)))) {
  if (!lvl.hint || lvl.choices.length === 0 || lvl.sequence.length === 0) {
    fail(`pattern level ${lvl.id}: missing hint, sequence, or choices`);
  } else if (!canCompletePattern(lvl)) {
    fail(`pattern level ${lvl.id}: no playable solution`);
  }
}

checkIdsAndFree("target", TARGET_LEVELS);
for (const lvl of TARGET_LEVELS.flatMap((level) => AGE_GROUPS.map((age) => storedForAge(level, age)))) {
  if (!lvl.hint || lvl.pool.length === 0) {
    fail(`target level ${lvl.id}: missing hint or pool`);
  } else if (!canHitTargets(lvl)) {
    fail(`target level ${lvl.id}: no playable solution`);
  }
}

checkIdsAndFree("maze", LOGIC_WORLDS.maze.levels);
for (const lvl of LOGIC_WORLDS.maze.levels) {
  const widths = new Set(lvl.rows.map((r) => r.length));
  if (widths.size !== 1) {
    fail(`maze level ${lvl.id}: non-rectangular grid`);
  }
  const flat = lvl.rows.join("");
  if (!flat.includes("S") || !flat.includes("G")) {
    fail(`maze level ${lvl.id}: missing S or G`);
  } else if (!canReachMazeGoal(lvl)) {
    fail(`maze level ${lvl.id}: no playable solution`);
  }
}

checkIdsAndFree("sorting", LOGIC_WORLDS.sorting.levels);
for (const lvl of LOGIC_WORLDS.sorting.levels) {
  if (!lvl.hint || lvl.cards.length === 0) {
    fail(`sorting level ${lvl.id}: missing hint or cards`);
  } else if (!canSortCards(lvl)) {
    fail(`sorting level ${lvl.id}: no playable solution`);
  }
}

checkIdsAndFree("story", LOGIC_WORLDS.story.levels);
for (const lvl of LOGIC_WORLDS.story.levels) {
  if (!lvl.hint || lvl.steps.length === 0) {
    fail(`story level ${lvl.id}: missing hint or steps`);
  } else if (!canCompleteStory(lvl)) {
    fail(`story level ${lvl.id}: no playable solution`);
  }
}

// Validate 6 challenge worlds (detective, shapes, machine, trains, garden, stars)
checkIdsAndFree("detective", CHALLENGE_WORLDS.detective.levels);
for (const lvl of CHALLENGE_WORLDS.detective.levels) {
  if (!lvl.title || !lvl.hint || lvl.animals.length === 0 || lvl.animals.length !== lvl.gifts.length) {
    fail(`detective level ${lvl.id}: invalid metadata or mismatched animals/gifts`);
    continue;
  }
  const solutions = allAnswers(lvl);
  if (solutions.length !== 1 || !deduce(lvl)) {
    fail(`detective level ${lvl.id}: expected 1 answer without guessing, found ${solutions.length}`);
  }
}

checkIdsAndFree("shapes", CHALLENGE_WORLDS.shapes.levels);
for (const lvl of CHALLENGE_WORLDS.shapes.levels) {
  for (const age of AGE_GROUPS) {
    const problem = shapesProblem(shapesTuning.forAge(lvl, age));
    if (problem) fail(`shapes level ${lvl.id} (${age}): ${problem}`);
  }
}

checkIdsAndFree("machine", CHALLENGE_WORLDS.machine.levels);
for (const lvl of CHALLENGE_WORLDS.machine.levels) {
  for (const age of AGE_GROUPS) {
    const problem = machineProblem(machineTuning.forAge(lvl, age));
    if (problem) fail(`machine level ${lvl.id} (${age}): ${problem}`);
  }
}

checkIdsAndFree("trains", CHALLENGE_WORLDS.trains.levels);
for (const lvl of CHALLENGE_WORLDS.trains.levels) {
  for (const age of AGE_GROUPS) {
    const problem = trainsProblem(trainsTuning.forAge(lvl, age));
    if (problem) fail(`trains level ${lvl.id} (${age}): ${problem}`);
  }
}

checkIdsAndFree("garden", CHALLENGE_WORLDS.garden.levels);
for (const lvl of CHALLENGE_WORLDS.garden.levels) {
  for (const age of AGE_GROUPS) {
    const problem = gardenProblem(gardenTuning.forAge(lvl, age));
    if (problem) fail(`garden level ${lvl.id} (${age}): ${problem}`);
  }
}

checkIdsAndFree("stars", CHALLENGE_WORLDS.stars.levels);
for (const lvl of CHALLENGE_WORLDS.stars.levels) {
  for (const age of AGE_GROUPS) {
    const problem = starsProblem(starsTuning.forAge(lvl, age));
    if (problem) fail(`stars level ${lvl.id} (${age}): ${problem}`);
  }
}

if (errors.length > 0) {
  console.error("Level validation failed:\n" + errors.join("\n"));
  process.exit(1);
}

const totalLevels =
  BALANCE_LEVELS.length +
  PATTERN_LEVELS.length +
  TARGET_LEVELS.length +
  LOGIC_WORLDS.maze.levels.length +
  LOGIC_WORLDS.sorting.levels.length +
  LOGIC_WORLDS.story.levels.length +
  Object.values(CHALLENGE_WORLDS).reduce((sum, w) => sum + w.levels.length, 0);

console.log(`All ${totalLevels} levels validated cleanly across 12 modules.`);
