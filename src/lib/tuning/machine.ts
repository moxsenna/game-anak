import type { LevelTuning } from "@/lib/level-tuning";
import { machineResult, programs, proofCards, runChanges, runProgram, solvePrograms, type MachineChange, type MachineLevel, type MachinePuzzle, type MachineRule } from "@/lib/machine-rules";
import { withPuzzle } from "./with-puzzle";

/** Things to check on a card. "Or" and above all "not" take an extra thought. */
const ruleWork = ({ traits, without, match }: MachineRule) => traits.length + (match ? .5 : 0) + (without ? 1.7 : 0);
const rulesWork = (rules: readonly MachineRule[]) => rules.reduce((sum, rule) => sum + ruleWork(rule), 0);

function changeWork(change: MachineChange) {
  const work = change.kind === "add" ? .8 + Math.abs(change.by) * .25 + (change.by < 0 ? .4 : 0) : change.kind === "double" ? 1.8 : 1;
  return work + (change.only ? 1.5 : 0);
}
const changesWork = (steps: readonly MachineChange[]) => steps.reduce((sum, step) => sum + changeWork(step), 0);

/** Thinking steps to the answer, plus the answers to choose from. */
export function machineDifficulty({ rules, task }: MachinePuzzle): number {
  const score = (() => {
    switch (task.direction) {
      case "predict": return rulesWork(rules) * 1.4 + (task.card.traits.length + machineResult(rules, task.card).length) * .5 + task.options.length * .6;
      // Every card on the table has to go through every rule.
      case "reverse": return rulesWork(rules) * (.8 + task.options.length * .3) + task.options.length * .6 + task.result.length * .5;
      case "change": {
        const largest = Math.max(...runChanges(task.toy, task.steps).map(({ count }) => count));
        return changesWork(task.steps) * 2.2 + (task.steps.length - 1) * 1.5 + task.options.length * .6 + largest * .25;
      }
      // Every guess has to be held against every card that is needed as proof.
      case "secret": {
        const proof = proofCards(task)?.length ?? 9;
        const spare = (task.tries ?? task.tests.length) - proof;
        return rulesWork(task.guesses) * 1.6 + proof * 4 + task.tests.length * .5 + (task.tries ? 4 / (1 + spare) : 0);
      }
      case "program": {
        const solutions = solvePrograms(task);
        const chance = solutions.length / programs(task.blocks, task.slots).length;
        const largest = Math.max(...runProgram(task, solutions[0]).map(({ count }) => count));
        return -Math.log2(chance) * 3.2 + changesWork(task.blocks) * 1.3 + task.slots * 2 + largest * .25;
      }
    }
  })();
  return Number(score.toFixed(2));
}

export const tuning: LevelTuning<MachineLevel> = {
  forAge: (level, age) => withPuzzle(level, age),
  difficulty: machineDifficulty,
};
