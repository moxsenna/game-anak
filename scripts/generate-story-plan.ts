/**
 * Puts the 200 stories in order and decides per age how many pages are open and which extra cards lie in the hand.
 * Repeatable: the same library gives the same file. Run it after changing `story-library.ts` or the settings below:
 *
 *   JITI_ALIAS='{"@":"<repo>/src"}' node node_modules/.pnpm/jiti@2.7.0/node_modules/jiti/lib/jiti-cli.mjs scripts/generate-story-plan.ts
 */
import { writeFileSync } from "node:fs";
import { STORY_LIBRARY, type StorySource } from "../src/data/levels/story-library";
import type { StoryPlan, StorySetting } from "../src/data/levels/story-plan";
import { storyPictures } from "../src/lib/story-pictures";
import { storyCloseness } from "../src/lib/tuning/story";

const byId = new Map(STORY_LIBRARY.map((story) => [story.id, story]));
const events = ({ steps, oddIndex }: StorySource) => steps.filter((_, index) => index !== oddIndex);
const picture = (text: string) => storyPictures(text).join("+");
const words = (text: string) => text.toLowerCase().split(/[^a-z]+/).filter((word) => word.length > 3);
const cardsOf = ({ id, steps, distractors = [] }: StorySource) => [...steps, ...distractors].map((text, card) => ({ drawing: `${id}-${card}`, text }));

/** Stories whose causes or extra cards could also explain the effect of the other one. */
const MIXED_UP: Record<number, readonly number[]> = {
  51: [52, 54, 56, 60, 62, 63, 66, 68, 69], 52: [58, 62, 64, 72], 53: [59, 67, 74], 54: [62, 75, 69], 55: [61, 65, 68, 75],
  56: [60, 63, 69, 72], 57: [70], 58: [52, 64, 72], 59: [67, 74], 60: [63, 66, 69, 72], 61: [62, 65, 68, 75], 62: [63, 66, 68, 75],
  63: [66, 75], 64: [72], 66: [71, 75], 68: [75], 69: [62],
};
const mixedUp = (a: number, b: number) => a === b || Boolean(MIXED_UP[a]?.includes(b) || MIXED_UP[b]?.includes(a));

/** Everyday actions that fit in no recipe or plan, and the stories in which they could still make sense. */
const OUTSIDERS: readonly (readonly [drawing: string, unless: RegExp])[] = [
  ["76-2", /bola|bermain|lapangan|taman|olahraga|lari|halaman|sekolah/i],
  ["77-2", /lampu|ruang|sore|malam|rumah/i],
  ["78-2", /baju|kaus|seragam|lemari|jahit|piyama|rapi|lipat|kamar/i],
  ["79-2", /kolam|olahraga|ikan|air|lari|piknik/i],
  ["80-3", /kemah|masak|roti|kue|panci|sup|adonan|teh|gula|buah|jus|dapur|makan|bekal|sayur|jagung/i],
  ["81-1", /tanam|pot|benih|kebun|taman|bunga|daun|sekop|pupuk|tanah|kompos|siram|gembor/i],
  ["82-3", /sepeda|ban |pompa|bola/i],
  ["83-2", /kemah|masak|roti|kue|panci|sup|adonan|teh|gula|buah|jus|dapur|makan|bekal|sayur|sandwich|piring/i],
  ["84-3", /drama|pertunjukan|panggung|tirai|jalan/i],
  ["85-2", /kebun|taman|buah|jus|apel|pohon|petik|jeruk/i],
  ["87-2", /baju|kaus|seragam|lemari|jahit|piyama|sekolah|pakai|kelas/i],
  ["90-3", /layangan|lapangan|benang|bermain|angin/i],
  ["93-3", /kemah|masak|roti|kue|panci|sup|adonan|teh|gula|buah|jus|dapur|makan|bekal|sayur|piring/i],
  ["97-3", /tanam|pot|benih|kebun|taman|bunga|daun|sekop|pupuk|tanah|kompos|kemah|tenda|harta/i],
];

const used = new Map<string, number>();
/** Takes the cards that are used least, have a picture of their own and share no word with the story. */
function choose(story: StorySource, pool: readonly { drawing: string; text: string }[], count: number): string[] {
  const texts = cardsOf(story).map(({ text }) => text);
  const chosen: string[] = [];
  const candidates = [...pool].sort((a, b) => (used.get(a.drawing) ?? 0) - (used.get(b.drawing) ?? 0) || (Number(a.drawing.replace("-", "")) * story.id) % 97 - (Number(b.drawing.replace("-", "")) * story.id) % 97);
  for (const { drawing, text } of candidates) {
    if (chosen.length === count) break;
    if (texts.some((other) => picture(other) === picture(text) || words(other).some((word) => words(text).includes(word)))) continue;
    chosen.push(drawing);
    texts.push(text);
    used.set(drawing, (used.get(drawing) ?? 0) + 1);
  }
  if (chosen.length < count) throw new Error(`Story ${story.id}: ${chosen.length} extra cards instead of ${count}`);
  return chosen;
}

const outsiders = (story: StorySource) => OUTSIDERS
  .filter(([, unless]) => !unless.test([story.title, ...events(story), story.goalOutcome ?? ""].join(" ")))
  .map(([drawing]) => cardsOf(byId.get(Number(drawing.split("-")[0]))!)[Number(drawing.split("-")[1])]);

/** What a story in chapter 1 is about. Extra cards come from another subject, or they would fit in. */
const SUBJECT: Record<number, string> = {
  1: "garden", 2: "drink", 3: "ice", 4: "wash", 5: "wash", 6: "clothes", 7: "rain", 8: "party", 9: "animal", 10: "food", 11: "outside", 12: "light",
  13: "clothes", 14: "food", 15: "animal", 16: "outside", 17: "clothes", 18: "book", 19: "light", 20: "food", 21: "animal", 22: "road", 23: "food", 24: "animal", 25: "rain",
};
const KIN: Record<string, string> = { drink: "food", ice: "food", rain: "outside", light: "outside", garden: "outside", wash: "food", road: "outside" };
const kin = (subject: string) => KIN[subject] ?? subject;
/** Cards that say too little on their own ("Makan roti selai sampai habis" does fit every breakfast). */
const chapterOne = (story: StorySource) => STORY_LIBRARY.slice(0, 24)
  .filter(({ id }) => id !== story.id && kin(SUBJECT[id]) !== kin(SUBJECT[story.id]))
  .flatMap(cardsOf);

/** Actions of somebody who is not in this story. */
function strangers(story: StorySource) {
  const actors = story.branches!.map(({ actor }) => actor);
  return STORY_LIBRARY.slice(150, 175).flatMap((other) => cardsOf(other).filter(({ text }) =>
    other.branches!.some(({ actor, steps }) => /^(Kiko|Lala|Budi|Sari|Tono|Rina|Ibu|Ayah)$/.test(actor) && !actors.some((own) => own.includes(actor)) && steps.includes(text))));
}

type Ages = readonly [young: StorySetting, middle: StorySetting, old: StorySetting];
interface Group { stories: readonly number[]; ages: Ages }
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

/** Easy stories first: those in which the events look and sound least alike. */
const sorted = (ids: readonly number[], first: readonly number[] = [], last: readonly number[] = []) => {
  const rank = (id: number) => first.includes(id) ? -1 : last.includes(id) ? 1 : 0;
  const closeness = (id: number) => storyCloseness({ steps: events(byId.get(id)!).slice(0, byId.get(id)!.mode === "cause-effect" ? 2 : undefined) });
  return [...ids].sort((a, b) => closeness(a) - closeness(b) || rank(a) - rank(b) || a - b);
};
const cut = (ids: readonly number[], ...groups: readonly (readonly [size: number, ages: Ages])[]): Group[] => {
  let from = 0;
  return groups.map(([size, ages]) => ({ stories: ids.slice(from, from += size), ages }));
};
const steps = (count: number) => (id: number) => events(byId.get(id)!).length === count;

/** The very last level is the story about the whole journey. The four before it are no closer than that one. */
const LONG_PLANS = (() => {
  const all = sorted(range(181, 200), [], [200]);
  const ending = all.slice(all.indexOf(200) - 4, all.indexOf(200) + 1);
  return [...all.filter((id) => !ending.includes(id)), ...ending];
})();

/** Which pages are given in chapter 2. The page the story asks for is always open. */
const keep = (count: number, open: number, extra: number): StorySetting => [`missing${count}${open}`, extra];

const CHAPTERS: readonly (readonly Group[])[] = [
  [
    ...cut(sorted(range(1, 25).filter(steps(3)), [1]), [5, [["2", 0], ["", 0], ["", 1]]], [99, [["2", 0], ["", 0], ["", 2]]]),
    ...cut(sorted(range(1, 25).filter(steps(4)), [], [25]), [10, [["3", 0], ["", 0], ["", 1]]], [99, [["", 0], ["", 1], ["", 2]]]),
  ],
  [
    ...cut(sorted(range(26, 35)), [99, [keep(4, 1, 2), keep(4, 2, 2), keep(4, 3, 2)]]),
    ...cut(sorted(range(36, 50)),
      [5, [keep(5, 2, 1), keep(5, 3, 2), keep(5, 4, 2)]],
      [5, [keep(5, 2, 2), keep(5, 3, 2), keep(5, 4, 2)]],
      [99, [keep(5, 3, 1), keep(5, 3, 3), keep(5, 4, 3)]]),
  ],
  cut(sorted(range(51, 75)),
    [10, [["1", 2], ["13", 3, 2], ["135", 2, 3]]],
    [10, [["13", 1, 2], ["135", 2, 3], ["135", 3, 3]]],
    [99, [["13", 3, 2], ["135", 3, 3], ["13", 3, 3]]]),
  [
    ...cut(sorted(range(76, 85)), [99, [["basket", 0], ["", 0], ["", 1]]]),
    ...cut(sorted(range(86, 100)), [10, [["03", 0], ["", 0], ["", 1]]], [99, [["3", 0], ["", 0], ["", 2]]]),
  ],
  [
    ...cut(sorted(range(101, 110)), [99, [["3", 0], ["", 0], ["", 1]]]),
    ...cut(sorted(range(111, 125)), [99, [["4", 0], ["", 0], ["", 1]]]),
  ],
  [
    ...cut(sorted(range(126, 135)), [99, [["last", 0], ["", 0], ["", 1]]]),
    ...cut([136, ...sorted(range(137, 150))], [99, [["last", 0], ["", 0], ["", 1]]]),
  ],
  [
    ...cut(sorted(range(151, 155)), [99, [["3", 0], ["", 0], ["", 1]]]),
    ...cut(sorted(range(156, 175)), [10, [["4", 0], ["", 0], ["", 1]]], [5, [["4", 0], ["", 1], ["", 2]]], [99, [["", 0], ["", 1], ["", 2]]]),
  ],
  [
    ...cut(sorted(range(176, 200).filter(steps(4))), [99, [["3", 0], ["", 0], ["", 1]]]),
    ...cut(LONG_PLANS, [15, [["4", 0], ["", 0], ["", 1]]], [99, [["", 0], ["", 1], ["", 2]]]),
  ],
];

const partnerUse = new Map<number, number>();
function partnersOf(id: number): number[] {
  const chosen: number[] = [];
  const own = byId.get(id)!;
  const texts = cardsOf(own).map(({ text }) => picture(text));
  const candidates = range(51, 75).sort((a, b) => (partnerUse.get(a) ?? 0) - (partnerUse.get(b) ?? 0) || (a * id) % 89 - (b * id) % 89);
  for (const other of candidates) {
    if (chosen.length === 2) break;
    const pictures = cardsOf(byId.get(other)!).map(({ text }) => picture(text));
    if ([id, ...chosen].some((item) => mixedUp(item, other)) || pictures.some((item) => texts.includes(item))) continue;
    chosen.push(other);
    texts.push(...pictures);
    partnerUse.set(other, (partnerUse.get(other) ?? 0) + 1);
  }
  if (chosen.length < 2) throw new Error(`Story ${id}: no partners`);
  return chosen;
}

/** Turns "missing52" and "last" into the pages that are given in this story. */
function pagesFor(story: StorySource, [pages, ...rest]: StorySetting): StorySetting {
  const count = events(story).length;
  if (pages === "last") return [String(story.validOrders!.every((order) => order[count - 1] === count - 1) ? count - 1 : 0), ...rest];
  if (!pages.startsWith("missing")) return [pages, ...rest];
  // Pages next to the missing one open first, so the given ones stay together as an anchor.
  const near = range(0, count - 1).sort((a, b) => Math.abs(a - story.missingIndex!) - Math.abs(b - story.missingIndex!) || b - a);
  return [near.slice(Number(pages[8])).sort().join(""), ...rest];
}

const plan = CHAPTERS.flatMap((groups, chapter) => groups.flatMap(({ stories, ages }) => stories.map((id): StoryPlan => {
  const story = byId.get(id)!;
  const [young, middle, old] = ages.map((setting) => pagesFor(story, setting));
  const most = Math.max(young[1], middle[1], old[1]);
  const partners = chapter === 2 ? partnersOf(id) : undefined;
  const own = (item: StorySource) => cardsOf(item).slice(item.steps.length).map(({ drawing }) => drawing);
  const extras = chapter === 1 ? own(story)
    : partners ? [own(story), ...partners.map((other) => own(byId.get(other)!))].flatMap((cards, index) => index ? cards.slice(0, 1) : cards.slice(0, 2))
      : choose(story, chapter === 0 ? chapterOne(story) : chapter === 6 ? strangers(story) : outsiders(story), most);
  return { art: id, ...(partners ? { partners } : {}), extras, young, middle, old };
})));

writeFileSync(new URL("../src/data/levels/story-plan.ts", import.meta.url), `// Written by scripts/generate-story-plan.ts. Do not edit by hand.

/**
 * \`pages\`: the pages that are filled from the start ("03" = the first and the fourth), or "basket" when there are no pages.
 * \`extras\`: how many of the extra cards lie in the hand. \`pairs\`: how many causes and effects are asked at once.
 */
export type StorySetting = readonly [pages: string, extras: number, pairs?: number];

export interface StoryPlan {
  /** The story in \`story-library.ts\`. */
  art: number;
  /** Other stories whose cause and effect are asked together with this one. */
  partners?: readonly number[];
  /** Extra cards by drawing: "17-0" is the first card of story 17. */
  extras: readonly string[];
  young: StorySetting;
  middle: StorySetting;
  old: StorySetting;
}

export const STORY_PLAN: readonly StoryPlan[] = [
${CHAPTERS.map((_, chapter) => `  // Bab ${chapter + 1}\n${plan.slice(chapter * 25, chapter * 25 + 25).map((row) => `  ${JSON.stringify(row).replace(/"(\w+)":/g, " $1: ").replace(/,(?=["\d[])/g, ", ").replace("{ ", "{ ").replace(/}$/, " },")}`).join("\n")}`).join("\n")}
];
`);
console.log(`${plan.length} levels`);
