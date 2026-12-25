/** Shared measures for the number worlds. One unit is about one easy step of mental arithmetic. */

export const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
export const round = (value: number) => Math.round(value * 100) / 100;

/** Bigger numbers take longer, but not in proportion: 5 → 0.9, 20 → 1.5, 100 → 2.3. */
export const magnitude = (value: number) => 0.35 * Math.log2(1 + Math.abs(value));

/** Adding a row of numbers from left to right. Crossing a ten costs extra. */
export function additionEffort(values: readonly number[]): number {
  let [total = 0] = values;
  let effort = 0;
  for (const value of values.slice(1)) {
    effort += magnitude(total + value) + (total % 10 + value % 10 >= 10 ? 0.4 : 0);
    total += value;
  }
  return effort;
}

/** Finding how much is missing between two numbers. */
export function differenceEffort(a: number, b: number): number {
  const [low, high] = a < b ? [a, b] : [b, a];
  return magnitude(high - low) + 0.3 * magnitude(high) + (high % 10 < low % 10 ? 0.3 : 0);
}

/** How many yes/no decisions it takes to find one of `right` answers among `all`. */
export const searchEffort = (all: number, right = 1) => Math.log2(Math.max(1, all / Math.max(1, right)));

/** The version of a level for another age is stored next to the level itself. */
export function storedForAge<Level extends { id: number; free: boolean; title?: string; ages?: Record<"5-6" | "9+", object> }>(level: Level, age: "5-6" | "7-8" | "9+"): Level {
  const { id, free, title, ages } = level;
  return age === "7-8" || !ages ? level : { id, free, title, ...ages[age] } as Level;
}
