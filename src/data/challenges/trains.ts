import type { TrainCar, TrainClue, TrainsLevel } from "@/lib/challenge-rules";
import { TRAIN_ROUTES } from "./trains-routes";

const PASSENGERS: Record<string, TrainCar> = {
  a: { id: "cat", label: "Kucing", icon: "🐱" },
  b: { id: "rabbit", label: "Kelinci", icon: "🐰" },
  c: { id: "bear", label: "Beruang", icon: "🐻" },
  d: { id: "fox", label: "Rubah", icon: "🦊" },
  e: { id: "owl", label: "Burung hantu", icon: "🦉" },
  f: { id: "frog", label: "Katak", icon: "🐸" },
  g: { id: "turtle", label: "Kura-kura", icon: "🐢" },
  h: { id: "panda", label: "Panda", icon: "🐼" },
  i: { id: "lion", label: "Singa", icon: "🦁" },
};
const MOVES = { n: "next", a: "any", t: "turn", s: "siding" } as const;
const CLUES = { F: "first", L: "last", B: "before", N: "next", H: "heavy-first", G: "light-first" } as const;

/**
 * Reads one version of a level from `trains-routes.ts`, for example "cab>abc 3 n":
 * the train at the start, the train that has to leave, the number of moves, and what a move does.
 * Then, when needed: `+ab` chained carriages, `=32` room on the sidings, `!Fa,Bbc` clues, `*5,3,8` weights in starting order.
 */
export function readRoute(route: string): Omit<TrainsLevel, "id" | "kind" | "title" | "hint" | "ages"> {
  const [path, limit, move, ...rest] = route.split(" ");
  const [start, finish] = path.split(">");
  const part = (sign: string) => rest.find((item) => item[0] === sign)?.slice(1);
  const id = (letter: string) => PASSENGERS[letter].id;
  const weights = part("*")?.split(",").map(Number);
  const clues = part("!")?.split(",").map((clue): TrainClue => {
    const kind = CLUES[clue[0] as keyof typeof CLUES];
    if (kind === "heavy-first" || kind === "light-first") return { kind };
    return kind === "first" || kind === "last" ? { kind, car: id(clue[1]) } : { kind, car: id(clue[1]), other: id(clue[2]) };
  });
  return {
    cars: Array.from(start, (letter, index) => weights ? { ...PASSENGERS[letter], weight: weights[index] } : PASSENGERS[letter]),
    target: Array.from(finish, id),
    moveLimit: Number(limit),
    move: MOVES[move as keyof typeof MOVES],
    // Set for every version, so the version for one age never keeps a rule of another age.
    coupled: part("+")?.split(",").map((pair) => [id(pair[0]), id(pair[1])] as const),
    sidings: part("=") ? Array.from(part("=")!, Number) : undefined,
    clues,
  };
}

export const TRAINS_LEVELS: readonly TrainsLevel[] = TRAIN_ROUTES.map(([title, hint, young, middle, old], index) => ({
  kind: "trains",
  id: index + 1,
  title,
  hint,
  ...readRoute(middle),
  ages: { "5-6": readRoute(young), "9+": readRoute(old) },
}));
