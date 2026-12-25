/**
 * Makes the 200 levels of Tukar Gerbong and overwrites src/data/challenges/trains-routes.ts:
 *   node scripts/run-ts.mjs scripts/generate-trains-levels.ts
 * The same script always gives the same levels. Every level has a version for ages 5–6, 7–8 and 9+.
 * After a change to levels 1–25, record the voice again with `npm run generate:narration`.
 */
import { writeFileSync } from "node:fs";
import { readRoute } from "../src/data/challenges/trains";
import type { TrainsLevel } from "../src/lib/challenge-rules";
import { ordersFromClues, solveTrains, solveYard, startYard, trainsDifficulty } from "../src/lib/trains-rules";
import { between, pick, randomFrom, risingLevels, shuffle, type Candidate, type Random, type Scores } from "./level-chain";

type Move = "n" | "a" | "t" | "s";
interface Plan {
  move: Move;
  /** Carriages for ages 7–8. Younger children get fewer, older ones more. */
  size: number;
  pairs?: number;
  sidings?: number;
  clues?: "words" | "weights";
}
interface Route extends Candidate { routes: [string, string, string]; plan: Plan }

const ANIMALS = "abcdefghi";
const asLevel = (route: string): TrainsLevel => ({ kind: "trains", id: 1, title: "", hint: "", ...readRoute(route) });

function clueList(finish: string, weights: Record<string, number> | null, random: Random, most: number): string | null {
  if (weights) return weights[finish[0]] > weights[finish.at(-1)!] ? "H" : "G";
  const all: string[] = [`F${finish[0]}`, `L${finish.at(-1)}`];
  for (let first = 0; first < finish.length; first++) for (let second = first + 1; second < finish.length; second++) {
    all.push(`${second === first + 1 && random() < .6 ? "N" : "B"}${finish[first]}${finish[second]}`);
  }
  let clues = shuffle(all, random);
  const isFair = (list: readonly string[]) => list.length > 0 && ordersFromClues(asLevel(`${finish}>${finish} 1 n !${list.join()}`)).length === 1;
  if (!isFair(clues)) return null;
  // Leave out every clue that says nothing new.
  for (const clue of [...clues]) {
    const fewer = clues.filter((item) => item !== clue);
    if (isFair(fewer)) clues = fewer;
  }
  return clues.length <= most ? clues.sort((a, b) => "FNBL".indexOf(a[0]) - "FNBL".indexOf(b[0])).join() : null;
}

/** Writes one version, with the smallest number of moves plus `spare`. */
function makeRoute(start: string, finish: string, plan: Plan, spare: number, size: number, random: Random): string | null {
  const pairs: string[] = [];
  if (plan.pairs) {
    const spots = shuffle(Array.from({ length: finish.length - 1 }, (_, index) => index), random);
    for (const spot of spots) {
      const pair = finish.slice(spot, spot + 2);
      if (pairs.length < plan.pairs && !pairs.some((other) => [...pair].some((letter) => other.includes(letter)))) pairs.push(pair);
    }
    // The chained carriages stand together from the start.
    for (const [front, back] of pairs) start = start.replace(back, "").replace(front, front + back);
  }
  if (start === finish) return null;
  let line = `${start}>${finish} 1 ${plan.move}`;
  if (pairs.length) line += ` +${pairs.join()}`;
  if (plan.sidings) line += ` =${Array.from({ length: plan.sidings }, () => between(2, plan.sidings === 1 ? 4 : 3, random)).join("")}`;
  if (plan.clues) {
    let weights: Record<string, number> | null = null;
    if (plan.clues === "weights") {
      const most = size > 5 ? 60 : size > 3 ? 20 : 9;
      const numbers = shuffle(Array.from({ length: most }, (_, index) => index + 1), random).slice(0, finish.length).sort((a, b) => a - b);
      if (random() < .5) numbers.reverse();
      weights = Object.fromEntries([...finish].map((letter, index) => [letter, numbers[index]]));
    }
    const clues = clueList(finish, weights, random, 5);
    if (!clues) return null;
    line += ` !${clues}`;
    if (weights) line += ` *${[...start].map((letter) => weights[letter]).join()}`;
  }
  const level = asLevel(line);
  const steps = plan.move === "s" ? solveYard(level, startYard(level)) : solveTrains(level);
  if (!steps?.length) return null;
  // Coupling the front carriage again and again is no puzzle.
  if (plan.move === "s" && steps.length < finish.length + 2) return null;
  return line.replace(" 1 ", ` ${steps.length + (plan.move === "s" ? 0 : spare)} `);
}

function makeLevel(plan: Plan, random: Random, base?: string): Route | null {
  const { size } = plan;
  const letters = shuffle([...ANIMALS], random);
  const [baseStart, baseFinish] = base?.split(" ")[0].split(">") ?? [shuffle(letters.slice(0, size), random).join(""), letters.slice(0, size).join("")];
  // The first and the last carriage stay the same, so the hint is true for every age.
  const middle = shuffle([...baseFinish.slice(1, -1)], random);
  const least = plan.pairs ? 4 : plan.sidings ? 3 : 2;
  const gone = middle.slice(0, Math.min(Math.max(0, baseFinish.length - least), plan.pairs ? pick([0, 1, 1], random) : pick([1, 1, 2], random)));
  const without = (text: string) => [...text].filter((letter) => !gone.includes(letter)).join("");
  const extra = shuffle([...ANIMALS].filter((letter) => !baseFinish.includes(letter)), random).slice(0, Math.min(7 - baseFinish.length, pick([1, 1, 2], random)));
  let [oldStart, oldFinish] = [baseStart, baseFinish];
  for (const letter of extra) {
    const at = between(1, oldFinish.length - 1, random);
    oldFinish = oldFinish.slice(0, at) + letter + oldFinish.slice(at);
    const from = between(0, oldStart.length, random);
    oldStart = oldStart.slice(0, from) + letter + oldStart.slice(from);
  }
  if (!extra.length) oldStart = shuffle([...oldStart], random).join("");
  const spare = pick([0, 0, 1], random);
  const young = makeRoute(without(baseStart), without(baseFinish), { ...plan, pairs: plan.pairs && 1 }, spare + pick([1, 2], random), size - 2, random);
  const same = base ?? makeRoute(baseStart, baseFinish, plan, spare, size, random);
  const old = makeRoute(oldStart, oldFinish, plan, 0, size + 2, random);
  if (!young || !same || !old) return null;
  const scores = [young, same, old].map((route) => trainsDifficulty(asLevel(route))) as [number, number, number];
  if (scores[0] > scores[1] || scores[1] >= scores[2]) return null;
  return { routes: [young, same, old], scores, key: same, plan };
}

const CHAPTERS: { plans: (random: Random) => Plan; from: Scores; to: Scores }[] = [
  { plans: (random) => ({ move: "n", size: between(3, 6, random) }), from: [1.2, 3, 7], to: [6.5, 9.5, 13] },
  { plans: (random) => ({ move: "a", size: between(4, 6, random) }), from: [2.5, 6, 9], to: [7.8, 12, 15.8] },
  { plans: (random) => ({ move: "n", size: between(3, 6, random), clues: random() < .35 ? "weights" : "words" }), from: [3, 7, 12], to: [9, 13.8, 17.8] },
  { plans: (random) => ({ move: "t", size: between(4, 6, random) }), from: [4.5, 9, 14], to: [9.8, 14.7, 18.5] },
  { plans: (random) => ({ move: pick(["n", "a", "a", "t"], random), size: between(5, 6, random), pairs: pick([1, 1, 2], random), clues: random() < .75 ? "words" : undefined }), from: [5.5, 10, 15], to: [11, 15.6, 20] },
  { plans: (random) => ({ move: "s", size: between(4, 6, random), sidings: 1 }), from: [11.7, 14, 17], to: [16.3, 19.3, 22.8] },
  { plans: (random) => ({ move: "s", size: between(4, 6, random), sidings: 2 }), from: [13.4, 16, 20], to: [19, 23.5, 29] },
  { plans: (random) => pick<Plan>([
    { move: "a", size: between(5, 6, random), clues: "words" },
    { move: "t", size: between(5, 6, random), clues: pick(["words", "weights"], random) },
    { move: "a", size: 6, pairs: 1, clues: "words" },
    { move: "s", size: between(5, 6, random), sidings: 2, clues: pick(["words", "weights"], random) },
  ], random), from: [14, 17.5, 22], to: [21, 26, 32] },
];

const PLACES = [
  ["Kereta ke Hutan", "Stasiun Kancil", "Penumpang Pagi", "Peron Bambu", "Gerbong Daun"],
  ["Derek Sungai", "Kereta Kura-Kura", "Jembatan Rel", "Angkutan Ikan", "Stasiun Dermaga"],
  ["Kereta Kebun", "Pesan Masinis", "Gerbong Apel", "Teka-Teki Peron", "Stasiun Jeruk"],
  ["Meja Putar", "Kereta Pantai", "Stasiun Kerang", "Gerbong Ombak", "Rel Kelapa"],
  ["Gerbong Bergandeng", "Kereta Gunung", "Rantai Rel", "Stasiun Puncak", "Tanjakan Kembar"],
  ["Rel Simpan", "Kereta Malam", "Stasiun Lampu", "Langsir Kota", "Peron Sunyi"],
  ["Dua Rel Simpan", "Kereta Bintang", "Langsir Bulan", "Stasiun Roket", "Peron Awan"],
  ["Kereta Istana", "Rahasia Masinis", "Stasiun Mahkota", "Rel Permata", "Ujian Masinis"],
];
const TIMES = ["Pertama", "yang Tertukar", "Paling Ramai", "Tepat Waktu", "Terakhir"];

const HAND_MADE = [
  { title: "Tukar Dua Gerbong", hint: "Kucing dan Kelinci tertukar. Ketuk keduanya supaya bertukar tempat.", route: "abc>bac 1 n" },
  { title: "Beruang ke Depan", hint: "Beruang harus paling depan. Geser dia selangkah demi selangkah.", route: "abc>cab 2 n" },
  { title: "Balik Urutannya", hint: "Beruang di depan dan Kucing di belakang. Mulai dari yang paling depan.", route: "abc>cba 3 n" },
  { title: "Berangkat ke Kebun", hint: "Lihat gerbong paling depan di papan. Antar dia ke depan dulu.", route: "abcd>dbac 5 n" },
  { title: "Lima Gerbong Pulang", hint: "Rencanakan dulu sebelum menukar. Gerbong yang sudah pas jangan digeser jauh.", route: "abcde>caebd 5 n" },
];

/** Level 6–25 are recorded, so each has a hint of its own. {A} is the first carriage on the sign and {Z} the last one, for every age. */
const FIRST_HINTS = [
  "Kalau {A} sudah di depan, jangan digeser lagi.",
  "{Z} pulang paling belakang. Geser dia ke ujung kereta.",
  "Cari {A} di keretamu. Berapa langkah lagi dia sampai di depan?",
  "Setelah {A} ada di depan, urus gerbong nomor dua.",
  "Di mana {Z} sekarang? Tempatnya di ujung belakang.",
  "Tukar gerbong yang membuat {A} makin dekat ke lokomotif.",
  "Pasang mata ke {A} dan {Z}. Keduanya menempati dua ujung kereta.",
  "Cari dua gerbong bersebelahan yang urutannya terbalik. Tukar yang itu.",
  "{Z} tidak perlu di depan. Biarkan teman-temannya lewat.",
  "Setiap tukar harus ada gunanya. Apakah {A} jadi lebih dekat ke depan?",
  "Coba mulai dari belakang. Antar {Z} ke tempatnya dulu.",
  "Baca urutan di papan dari depan. {A} disebut paling awal.",
  "Jangan menukar dua gerbong yang urutannya sudah benar.",
  "Penumpang di belakang {A} siapa? Siapkan dia setelah {A} sampai.",
  "Bayangkan dulu jalannya {A} sampai ke depan, baru ketuk gerbongnya.",
  "Hitung berapa gerbong yang harus dilewati {Z} sampai ke ujung.",
  "{A} harus paling depan. Antar dia ke sana dulu.",
  "Salah langkah? Tekan Ulangi susunan, lalu antar {A} dulu.",
  "Bandingkan keretamu dengan papan, satu per satu, dari {A} sampai {Z}.",
  "Perjalanan terakhir di bab ini! Susun rapi dari {A} sampai {Z}.",
];

const TIPS: Record<string, string[]> = {
  n: ["Susun dari depan. Setelah gerbong depan pas, lanjut ke gerbong berikutnya.", "Cari dua gerbong bersebelahan yang urutannya terbalik. Tukar yang itu.", "Setiap tukar harus ada gunanya. Jangan menukar gerbong yang sudah urut.", "Coba juga mulai dari belakang. Kadang gerbong terakhir lebih dekat.", "Bayangkan dulu jalannya, baru ketuk gerbongnya."],
  a: ["Derek bisa menukar dua gerbong mana saja, walau berjauhan.", "Pilih tukaran yang membuat dua gerbong sekaligus sampai di tempatnya.", "Cari gerbong yang tempatnya sedang dipakai gerbong lain, lalu tukar keduanya.", "Gerbong yang sudah pas biarkan saja. Tukar yang lain.", "Satu tukaran bisa membereskan satu atau dua gerbong. Cari yang dua dulu."],
  t: ["Pilih gerbong pertama dan terakhir. Semua gerbong di antaranya ikut berputar.", "Cari rombongan yang urutannya persis terbalik, lalu putar sekaligus.", "Putaran panjang mengubah banyak gerbong. Lihat dulu siapa saja yang ikut.", "Kalau satu gerbong jauh dari tempatnya, putar rombongan sampai dia tiba di ujung.", "Dua gerbong bersebelahan juga bisa diputar. Gunanya sama seperti menukar."],
  p: ["Gerbong yang dirantai selalu berjalan bersama.", "Anggap dua gerbong yang dirantai sebagai satu gerbong panjang.", "Pindahkan gerbong yang dirantai dulu, karena tempatnya lebih lebar.", "Rantainya tidak bisa dilepas. Atur gerbong lain di sekelilingnya.", "Cari tempat untuk rombongan berantai, lalu isi sisanya."],
  s: ["Gerbong yang belum gilirannya bisa menunggu di rel simpan.", "Yang masuk rel simpan terakhir akan keluar paling dulu.", "Jangan simpan gerbong di depan gerbong yang berangkat lebih dulu.", "Lihat siapa yang berangkat berikutnya. Apakah jalannya terhalang?", "Kalau gilirannya sudah tiba, gerbong bisa langsung berangkat."],
  d: ["Ada dua rel simpan. Pisahkan yang berangkat awal dan yang berangkat akhir.", "Sebelum menyimpan, lihat gerbong di ujung rel. Siapa yang berangkat lebih dulu?", "Simpan gerbong yang berangkat lebih lambat di bagian dalam.", "Sisakan tempat di rel simpan untuk gerbong berikutnya.", "Pilih rel simpan yang tidak menghalangi gerbong lain."],
  c: ["Baca semua petunjuk. Mulai dari yang paling pasti.", "Kata tepat berarti tidak ada gerbong lain di antaranya.", "Susun dulu urutannya di kepala, baru pindahkan gerbongnya.", "Hubungkan dua petunjuk yang menyebut hewan yang sama.", "Cari hewan yang tidak pernah disebut di belakang hewan lain. Mungkin dia di depan."],
  w: ["Lihat angka beratnya. Bandingkan dua gerbong yang bersebelahan.", "Cari angka paling besar dan paling kecil dulu.", "Petunjuknya memberi tahu berat mana yang di depan. Cocokkan dengan angkanya."],
};
/** The first levels of a chapter explain the new thing. */
const NEW_RULE = ["", "Ada derek! Ketuk dua gerbong mana saja, dan keduanya bertukar tempat.", "Papannya sekarang berisi petunjuk. Baca, lalu tebak urutannya.", "Ada meja putar! Ketuk dua gerbong. Semua gerbong dari yang satu sampai yang lain berputar.", "Dua gerbong dirantai. Kalau satu dipindah, temannya ikut.", "Gerbong berangkat satu per satu. Yang belum gilirannya, simpan dulu di rel simpan.", "Sekarang ada dua rel simpan. Pilih rel yang tepat untuk setiap gerbong.", "Semua alat stasiun dipakai di sini. Perhatikan apa yang bisa dilakukan setiap langkah."];

function tipKinds({ move, pairs, sidings, clues }: Plan) {
  return [sidings === 2 ? "d" : move, ...(pairs ? ["p"] : []), ...(clues === "weights" ? ["w"] : clues ? ["c"] : [])];
}

const used = new Set<string>();
const rows: [title: string, hint: string, ...routes: string[]][] = [];
CHAPTERS.forEach(({ plans, from, to }, chapter) => {

  const random = randomFrom(4100 + chapter);
  let start: Scores | undefined;
  if (chapter === 0) {
    HAND_MADE.forEach(({ title, hint, route }, index) => {
      const size = route.indexOf(">");
      const versions = Array.from({ length: 3000 }, () => makeLevel({ move: "n", size }, random, route)).filter((item) => item !== null);
      // Level 1 has a guide that swaps the cat and the rabbit, so every age begins with these two in front.
      const pool = index === 0
        ? [{ routes: ["ab>ba 1 n", route, "abcd>badc 2 n"] as [string, string, string], scores: ["ab>ba 1 n", route, "abcd>badc 2 n"].map((item) => trainsDifficulty(asLevel(item))) as unknown as Scores, key: route }]
        : versions;
      const [level] = risingLevels(pool, 1, [0, 0, 0], [0, 0, start ? start[2] + 1 : 0], new Set(), start);
      start = level.scores;
      used.add(route);
      rows.push([title, hint, ...level.routes]);
    });
  }
  const pool: Route[] = [];
  const seen = new Set<string>();
  for (let tries = 0; tries < 9000 && pool.length < 2500; tries++) {
    const level = makeLevel(plans(random), random);
    if (level && !seen.has(level.key)) pool.push(level);
    if (level) seen.add(level.key);
  }
  if (process.env.POOL) {
    for (const age of [0, 1, 2]) {
      const list = pool.map(({ scores }) => scores[age]).sort((a, b) => a - b);
      console.log(chapter + 1, age, [0, .1, .25, .5, .75, .9, .97, .999].map((share) => list[Math.floor(share * list.length)]).join(" "), "distinct", new Set(list).size);
    }
    return;
  }
  const low = start ? start.map((score, age) => Math.max(score, from[age])) as unknown as Scores : from;
  const chain = risingLevels(pool, 25 - (start ? 5 : 0), low, to, used, start);
  chain.forEach(({ routes, plan }, index) => {
    const place = start ? index + 5 : index;
    const tips = tipKinds(plan);
    const kind = tips[(place + 1) % tips.length];
    const { cars, target } = asLevel(routes[1]);
    const name = (id: string) => cars.find((car) => car.id === id)!.label;
    const hint = chapter === 0 ? FIRST_HINTS[index].replaceAll("{A}", name(target[0])).replaceAll("{Z}", name(target.at(-1)!)) : place === 0 ? NEW_RULE[chapter] : TIPS[kind][(place + chapter) % TIPS[kind].length];
    rows.push([`${PLACES[chapter][place % 5]} ${TIMES[Math.floor(place / 5)]}`, hint, ...routes]);
  });
  console.log(`Bab ${chapter + 1}: ${pool.length} calon, ${low} -> ${chain.at(-1)!.scores}`);
});

writeFileSync("src/data/challenges/trains-routes.ts", `/** Made by scripts/generate-trains-levels.ts. How to read a route is explained in trains.ts. */
export const TRAIN_ROUTES: readonly (readonly [title: string, hint: string, young: string, middle: string, old: string])[] = [
${rows.map((row) => `  ${JSON.stringify(row)},`).join("\n")}
];
`);
