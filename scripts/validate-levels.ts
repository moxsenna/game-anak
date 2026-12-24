import { CHALLENGE_WORLDS } from "../src/data/challenge-worlds";
import {
  BALANCE_BEGINNER_LEVELS,
  BALANCE_LEVELS,
  PATTERN_LEVELS,
  TARGET_BEGINNER_LEVELS,
  TARGET_LEVELS,
} from "../src/data/levels";
import { LOGIC_WORLDS } from "../src/data/logic-levels";
import {
  checkAssignments,
  colorConflicts,
  filledCells,
  machineResult,
  sameSignals,
  swapNeighbors,
  winningStarMoves,
  type MapColor,
} from "../src/lib/challenge-rules";
import { FREE_LEVELS_PER_WORLD, isFreeLevel } from "../src/lib/level-access";

import { canBalance, canCompletePattern, canHitTargets, canReachMazeGoal, canSortCards, canCompleteStory, canTileShape } from "./level-solvability";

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

function permutations<T>(items: readonly T[]): T[][] {
  if (items.length === 0) return [[]];
  return items.flatMap((item, index) =>
    permutations(items.filter((_, pos) => pos !== index)).map((rest) => [
      item,
      ...rest,
    ])
  );
}

checkIdsAndFree("balance", BALANCE_LEVELS);
checkIdsAndFree("balance (5–6)", BALANCE_BEGINNER_LEVELS);
for (const lvl of [...BALANCE_LEVELS, ...BALANCE_BEGINNER_LEVELS.filter(({ beginner }) => beginner)]) {
  if (!lvl.hint || !Array.isArray(lvl.choices)) {
    fail(`balance level ${lvl.id}: missing hint or choices`);
  } else if (!canBalance(lvl)) {
    fail(`balance level ${lvl.id}: no playable solution`);
  }
}

checkIdsAndFree("pattern", PATTERN_LEVELS);
for (const lvl of PATTERN_LEVELS) {
  if (!lvl.hint || lvl.choices.length === 0 || lvl.sequence.length === 0) {
    fail(`pattern level ${lvl.id}: missing hint, sequence, or choices`);
  } else if (!canCompletePattern(lvl)) {
    fail(`pattern level ${lvl.id}: no playable solution`);
  }
}

checkIdsAndFree("target", TARGET_LEVELS);
checkIdsAndFree("target (5–6)", TARGET_BEGINNER_LEVELS);
for (const lvl of [...TARGET_LEVELS, ...TARGET_BEGINNER_LEVELS.filter(({ beginner }) => beginner)]) {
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

// Validate 6 challenge worlds (detective, shapes, machine, trains, rainbow, stars)
checkIdsAndFree("detective", CHALLENGE_WORLDS.detective.levels);
for (const lvl of CHALLENGE_WORLDS.detective.levels) {
  if (!lvl.title || !lvl.hint || lvl.animals.length === 0 || lvl.animals.length !== lvl.gifts.length) {
    fail(`detective level ${lvl.id}: invalid metadata or mismatched animals/gifts`);
    continue;
  }
  const giftPermutations = permutations(lvl.gifts.map(({ id }) => id));
  const solutions = giftPermutations.filter(
    (gifts) =>
      checkAssignments(
        lvl,
        Object.fromEntries(lvl.animals.map(({ id }, idx) => [id, gifts[idx]]))
      ) === "correct"
  );
  if (solutions.length !== 1) {
    fail(`detective level ${lvl.id}: expected 1 unique solution, found ${solutions.length}`);
  }
}

checkIdsAndFree("shapes", CHALLENGE_WORLDS.shapes.levels);
for (const lvl of CHALLENGE_WORLDS.shapes.levels) {
  const targetCells = filledCells(lvl.target);
  const pieceCellsCount = lvl.pieces.reduce(
    (total, piece) => total + filledCells(piece.grid).length,
    0
  );
  if (!lvl.title || !lvl.hint || targetCells.length === 0 || pieceCellsCount !== targetCells.length) {
    fail(`shapes level ${lvl.id}: invalid target or piece cell count mismatch`);
  } else if (!canTileShape(lvl)) {
    fail(`shapes level ${lvl.id}: no playable solution`);
  }
}

checkIdsAndFree("machine", CHALLENGE_WORLDS.machine.levels);
for (const lvl of CHALLENGE_WORLDS.machine.levels) {
  if (!lvl.title || !lvl.hint || lvl.rules.length === 0) {
    fail(`machine level ${lvl.id}: missing title, hint, or rules`);
    continue;
  }
  const { task } = lvl;
  const matches =
    task.direction === "predict"
      ? task.options.filter((opt) =>
          sameSignals(opt, machineResult(lvl.rules, task.card))
        )
      : task.options.filter((opt) =>
          sameSignals(task.result, machineResult(lvl.rules, opt))
        );
  if (matches.length !== 1) {
    fail(`machine level ${lvl.id}: expected 1 unique answer, found ${matches.length}`);
  }
}

checkIdsAndFree("trains", CHALLENGE_WORLDS.trains.levels);
for (const lvl of CHALLENGE_WORLDS.trains.levels) {
  if (!lvl.title || !lvl.hint || lvl.cars.length !== lvl.target.length) {
    fail(`trains level ${lvl.id}: invalid cars/target length`);
    continue;
  }
  let order = lvl.cars.map(({ id }) => id);
  let moves = 0;
  let valid = true;
  for (let pos = 0; pos < lvl.target.length; pos += 1) {
    const targetId = lvl.target[pos];
    let current = order.indexOf(targetId);
    if (current < 0) {
      valid = false;
      break;
    }
    while (current > pos) {
      order = swapNeighbors(order, current, current - 1)!;
      current -= 1;
      moves += 1;
    }
  }
  if (!valid || moves > lvl.moveLimit) {
    fail(`trains level ${lvl.id}: cannot sort within moveLimit=${lvl.moveLimit} (needs ${moves})`);
  }
}

checkIdsAndFree("rainbow", CHALLENGE_WORLDS.rainbow.levels);
for (const lvl of CHALLENGE_WORLDS.rainbow.levels) {
  if (!lvl.title || !lvl.hint || lvl.regions.length === 0 || lvl.colors.length === 0) {
    fail(`rainbow level ${lvl.id}: missing title, hint, regions, or colors`);
    continue;
  }
  const canColor = (index: number, assignment: Partial<Record<string, MapColor>>): boolean => {
    if (index === lvl.regions.length) {
      return colorConflicts(lvl.regions, assignment).size === 0;
    }
    const region = lvl.regions[index];
    const allowed = region.fixed ? [region.fixed] : lvl.colors;
    return allowed.some((color) =>
      canColor(index + 1, { ...assignment, [region.id]: color })
    );
  };
  if (!canColor(0, {})) {
    fail(`rainbow level ${lvl.id}: unsolvable map coloring`);
  }
}

checkIdsAndFree("stars", CHALLENGE_WORLDS.stars.levels);
for (const lvl of CHALLENGE_WORLDS.stars.levels) {
  if (!lvl.title || !lvl.hint || lvl.total <= 0 || lvl.moves.length === 0) {
    fail(`stars level ${lvl.id}: invalid total or moves`);
    continue;
  }
  if (winningStarMoves(lvl, lvl.total).length === 0) {
    fail(`stars level ${lvl.id}: no winning opening move for total=${lvl.total}`);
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
