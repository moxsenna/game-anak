import type { StoryLevel } from "@/data/logic-levels";

export interface StoryChoice {
  /** Position in `steps` as text. Cards that are not part of the story get "x0", "x1", … */
  id: string;
  text: string;
}

export interface StoryPage {
  /** Pages with text are filled from the start. */
  text?: string;
  label?: string;
  basket?: boolean;
}

export interface StoryPuzzle {
  /** "pairs" shows two rows: causes on top, and under each cause its effect. */
  layout: "book" | "pairs" | "basket";
  pages: readonly StoryPage[];
  choices: readonly StoryChoice[];
  /** How many cards have to be placed. */
  needed: number;
  /** Every way to fill the open pages, from the first open page to the last. */
  orders: readonly (readonly string[])[];
  /** Read at the end when the story is not on the pages. */
  tale?: readonly string[];
  /** Said by Kiko above the book. */
  signs: readonly string[];
  texts: { start: string; wrong: string; done: string };
}

function shuffled<T>(items: readonly T[], seedInit: number): T[] {
  const result = [...items];
  let seed = seedInit >>> 0;
  for (let index = result.length - 1; index > 0; index--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const other = (seed >>> 8) % (index + 1);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

const COUNT = ["", "satu", "dua", "tiga"];
const START = "Geser kartu ke halaman yang tepat.";
const TEXTS = {
  order: { start: START, wrong: "Belum urut. Yang benar tetap di buku.", done: "Ceritanya sudah urut!" },
  missing: { start: "Kejadian apa yang hilang?", wrong: "Belum pas. Dengarkan halaman di sebelahnya.", done: "Ceritanya sudah lengkap!" },
  "cause-effect": { start: "Kejadian mana penyebabnya?", wrong: "Belum cocok dengan akibatnya.", done: "Sebab dan akibatnya cocok!" },
  "odd-one-out": { start: "Geser kartu yang salah ke keranjang.", wrong: "Ada kartu yang belum pas. Coba lagi.", done: "Betul! Sekarang ceritanya nyambung." },
  "multi-valid": { start: START, wrong: "Belum sesuai aturan. Yang benar tetap di buku.", done: "Urutan ceritamu benar!" },
  merge: { start: START, wrong: "Selesaikan dulu kegiatan tiap tokoh.", done: "Dua jalur cerita berhasil bertemu!" },
};

/** Every order of the whole story that makes sense, as positions in `steps`. */
function wholeStories({ steps, validOrders, branches }: StoryLevel): readonly (readonly number[])[] {
  if (validOrders?.length) return validOrders;
  if (!branches?.length) return [steps.map((_, index) => index)];
  // The friends take turns in any way, but each keeps to their own order. The ending comes after everything.
  const lines = branches.map(({ steps: own }) => own.map((text) => steps.indexOf(text)));
  const ending = steps.flatMap((_, index) => lines.some((line) => line.includes(index)) ? [] : [index]);
  const weave = (rest: readonly number[][]): number[][] => rest.every((line) => line.length === 0) ? [ending]
    : rest.flatMap(([next, ...later], index) => next === undefined ? [] : weave(rest.map((line, other) => other === index ? later : line)).map((order) => [next, ...order]));
  return weave(lines);
}

/** Turns every kind of story level into the same puzzle: a book with pages, and cards to put in them. */
export function storyPuzzle(level: StoryLevel): StoryPuzzle {
  const { steps, given = [], distractors = [], clue, goalOutcome, branches, basketOnly = false } = level;
  const mode = level.mode ?? "order";
  const isOdd = mode === "odd-one-out";
  const pairs = mode === "cause-effect" ? steps.length / 2 : 0;
  const open = basketOnly ? [] : steps.flatMap((_, index) => given.includes(index) ? [] : [index]);
  const extras = distractors.map((text, index) => ({ id: `x${index}`, text }));

  const stories = new Map(wholeStories(level)
    .filter((order) => given.every((index) => order[index] === index))
    .map((order) => open.map((index) => String(order[index])))
    .map((order) => [order.join(), order]));
  const orders = [...stories.values()].flatMap((order) => isOdd ? extras.map(({ id }) => [...order, id]) : [order]);

  const cards = [...(basketOnly ? steps.map((_, index) => index) : open).map((index) => ({ id: String(index), text: steps[index] })), ...extras];
  // The hand never shows the finished story from left to right.
  let choices = cards;
  for (let seed = level.artId * 31 + cards.length; cards.length > 1; seed += 101) {
    choices = shuffled(cards, seed);
    const shown = choices.map(({ id }) => id).filter((id) => !id.startsWith("x")).join();
    if (basketOnly || open.length < 2 || !stories.has(shown)) break;
  }

  const pages: StoryPage[] = basketOnly ? [] : steps.map((text, index) => ({
    text: given.includes(index) ? text : undefined,
    label: pairs ? (index % 2 ? "Akibat" : "Sebab") : undefined,
  }));
  if (isOdd) pages.push({ label: "Keranjang", basket: true });

  const outside = extras.length > 1 ? `Ada ${COUNT[extras.length]} kartu yang bukan bagian cerita.` : "Ada satu kartu yang bukan bagian cerita.";
  return {
    layout: basketOnly ? "basket" : pairs > 1 ? "pairs" : "book",
    pages,
    choices,
    needed: open.length + (isOdd ? 1 : 0),
    orders,
    tale: basketOnly ? steps : undefined,
    signs: [
      ...(pairs > 1 ? ["Cocokkan sebab dan akibatnya."] : []),
      ...(isOdd ? [extras.length > 1 ? `${outside} Masukkan satu ke keranjang.` : "Satu kartu bukan bagian dari cerita ini. Kartu yang mana?"] : []),
      ...(branches?.length ? [`Tokoh: ${branches.map(({ actor }) => actor).join(" dan ")}`] : []),
      ...(clue ? [clue] : []),
      ...(goalOutcome ? [`Hasil Akhir: ${goalOutcome}`] : []),
      ...(extras.length && !isOdd && mode !== "missing" && !pairs ? [outside] : []),
    ],
    texts: isOdd && !basketOnly ? { ...TEXTS[mode], start: "Susun ceritanya. Kartu yang salah masuk keranjang." }
      : mode === "constraints" || mode === "goal-chain" ? TEXTS.order : TEXTS[mode],
  };
}

/**
 * Which cards lie on a good page. `locked` pages were right before, so only orders that keep them count.
 * When several orders are fine, the child gets the one that is closest to what they made.
 */
export function judgeStory(puzzle: StoryPuzzle, slots: readonly (string | null)[], locked: readonly boolean[]): boolean[] {
  const marks = puzzle.orders
    .filter((order) => order.every((id, index) => !locked[index] || slots[index] === id))
    .map((order) => order.map((id, index) => slots[index] === id));
  const score = (mark: readonly boolean[]) => mark.filter(Boolean).length;
  return marks.reduce((best, mark) => score(mark) > score(best) ? mark : best);
}
