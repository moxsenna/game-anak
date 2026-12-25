/** Helpers for the scripts that make levels for Bengkel Bentuk and Tukar Gerbong. */

export type Random = () => number;

export function randomFrom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = <T,>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)];
export const between = (low: number, high: number, random: Random) => low + Math.floor(random() * (high - low + 1));

export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

/** How hard a level is for ages 5–6, 7–8 and 9+. */
export type Scores = readonly [number, number, number];
export interface Candidate { scores: Scores; key: string }

/**
 * Picks `count` different levels that never get easier for any of the three ages,
 * and that together stay as close as possible to a straight line from `from` to `to`.
 */
export function risingLevels<T extends Candidate>(pool: readonly T[], count: number, from: Scores, to: Scores, used: Set<string>, after: Scores = [0, 0, 0]): T[] {
  const total = ({ scores }: T) => scores[0] + scores[1] + scores[2];
  const fits = ({ scores: low }: { scores: Scores }, { scores: high }: { scores: Scores }) => low[0] <= high[0] && low[1] <= high[1] && low[2] <= high[2];
  // Only an earlier level in this order can come before a later one, so no level is picked twice.
  const items = pool.filter((item) => !used.has(item.key) && fits({ scores: after }, item)).sort((a, b) => total(a) - total(b));
  const cameFrom: number[][] = [];
  let costs = items.map(() => 0);
  for (let index = 0; index < count; index++) {
    const share = count === 1 ? 1 : index / (count - 1);
    const want = from.map((low, age) => low + (to[age] - low) * share);
    const previous = costs;
    const steps: number[] = [];
    costs = items.map((item, at) => {
      let best = index === 0 ? 0 : Infinity;
      steps[at] = -1;
      if (index > 0) for (let before = 0; before < at; before++) {
        if (previous[before] < best && fits(items[before], item)) { best = previous[before]; steps[at] = before; }
      }
      // The ends of a chapter decide how it joins the next one, so they may not fall short.
      if (index === count - 1 && !fits({ scores: to }, item)) return Infinity;
      return best + item.scores.reduce((sum, score, age) => sum + (score - want[age]) ** 2, 0);
    });
    cameFrom.push(steps);
  }
  const cheapest = Math.min(...costs);
  if (!Number.isFinite(cheapest)) throw new Error(`No row of ${count} levels from ${from} to ${to} after ${after} in ${items.length} candidates`);
  const chosen: T[] = [];
  for (let index = count - 1, at = costs.indexOf(cheapest); index >= 0; at = cameFrom[index][at], index--) chosen.unshift(items[at]);
  chosen.forEach(({ key }) => used.add(key));
  return chosen;
}
