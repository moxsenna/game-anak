import {
  BALANCE_LEVELS,
  PATTERN_LEVELS,
  TARGET_LEVELS,
} from "../src/data/levels";
import { LOGIC_WORLDS } from "../src/data/logic-levels";

import { FREE_LEVELS_PER_WORLD, isFreeLevel } from "../src/lib/level-access";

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
for (const lvl of BALANCE_LEVELS) {
  if (!lvl.hint || !Array.isArray(lvl.choices)) {
    fail(`balance level ${lvl.id}: missing hint or choices`);
  }
}

checkIdsAndFree("pattern", PATTERN_LEVELS);
for (const lvl of PATTERN_LEVELS) {
  if (!lvl.hint || lvl.choices.length === 0 || lvl.sequence.length === 0) {
    fail(`pattern level ${lvl.id}: missing hint, sequence, or choices`);
  }
}

checkIdsAndFree("target", TARGET_LEVELS);
for (const lvl of TARGET_LEVELS) {
  if (!lvl.hint || lvl.pool.length === 0) {
    fail(`target level ${lvl.id}: missing hint or pool`);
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
  }
}

checkIdsAndFree("sorting", LOGIC_WORLDS.sorting.levels);
for (const lvl of LOGIC_WORLDS.sorting.levels) {
  if (!lvl.hint || lvl.cards.length === 0) {
    fail(`sorting level ${lvl.id}: missing hint or cards`);
  }
}

checkIdsAndFree("story", LOGIC_WORLDS.story.levels);
for (const lvl of LOGIC_WORLDS.story.levels) {
  if (!lvl.hint || lvl.steps.length === 0) {
    fail(`story level ${lvl.id}: missing hint or steps`);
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
  LOGIC_WORLDS.story.levels.length;

console.log(`All ${totalLevels} levels validated cleanly across 6 modules.`);
