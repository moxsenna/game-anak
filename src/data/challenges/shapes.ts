import type { ShapesLevel } from "@/lib/challenge-rules";
import { SHAPE_MOLDS } from "./shapes-molds";

/**
 * Reads one version of a level from `shapes-molds.ts`, for example "##/#. #./##,##":
 * the rows of the mould, then the pieces as they lie on the table.
 * Then, when needed: `f` pieces can be flipped, `v` pieces come in from the top, `|4` the second mould begins
 * at column 4, `=3` turns in total, `@0:2:1` piece 0 is glued with its first square at x 2, y 1.
 */
export function readMold(mold: string): Omit<ShapesLevel, "id" | "kind" | "title" | "hint" | "ages"> {
  const [target, pieces, ...rest] = mold.split(" ");
  const number = (sign: string) => {
    const found = rest.find((item) => item[0] === sign);
    return found === undefined ? undefined : Number(found.slice(1));
  };
  const glued = rest.filter((item) => item[0] === "@").map((item) => {
    const [piece, x, y] = item.slice(1).split(":").map(Number);
    return { piece, turns: 0, anchor: { x, y } };
  });
  return {
    target: target.split("/"),
    pieces: pieces.split(",").map((grid, index) => ({ label: grid === "#./##" && index === 0 ? "Keping siku" : `Keping ${index + 1}`, grid: grid.split("/") })),
    // Set for every version, so the version for one age never keeps a rule of another age.
    glued: glued.length ? glued : undefined,
    canFlip: rest.includes("f") || undefined,
    fromTop: rest.includes("v") || undefined,
    secondMold: number("|"),
    turnLimit: number("="),
  };
}

export const SHAPES_LEVELS: readonly ShapesLevel[] = SHAPE_MOLDS.map(([title, hint, young, middle, old], index) => ({
  kind: "shapes",
  id: index + 1,
  title,
  hint,
  ...readMold(middle),
  ages: { "5-6": readMold(young), "9+": readMold(old) },
}));
