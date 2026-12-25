import { lookupGameAsset } from "@/components/game/assets/game-asset-registry";
import { solveMaze } from "@/lib/maze-rules";
import type { MazeLevel, ShapeCard, SortingLevel, SortingRule, StoryLevel } from "@/data/logic-levels";
import {
  type ChallengePuzzle,
  type ShapePose,
  type ShapesLevel,
  type TrainsLevel,
} from "./challenge-rules";
import { clueText, deduce, hatKey, type Assignments, type DetectiveLevel, type DetectivePuzzle } from "./detective-rules";
import { waterRoutes, type GardenLevel } from "./garden-rules";
import { changeToy, machineResult, proofCards, ruleFits, runChanges, sameSignals, solvePrograms, toyPasses, type MachineLevel } from "./machine-rules";
import { describeChange, describeSignals, describeToy, describeTraits as machineCard, describeWhen } from "./machine-words";
import { canWinStars, goodStarsMoves, startStars, type StarsLevel, type StarsMove } from "./stars-rules";
import type { BalanceLevelConfig, PatternLevelConfig, PatternToken, TargetLevelConfig } from "./game-types";
import { bestShapeSolution, cellName } from "./shapes-rules";
import { cardName, crateFor, describeRule as describeSorting, isAccepted, secondBins, traitsOf } from "./sorting-rules";
import { storyPuzzle } from "./story-rules";
import { solveTrains, solveYard, startYard, type YardMove } from "./trains-rules";
import { completeRow, findRule, writeSteps, type PatternRule } from "./pattern-rules";
import { solveTarget, type TargetAnswer } from "./target-solver";

/**
 * Three hints that get more direct: how to think, where to look, and one answer that works.
 * Every hint is worked out from the level itself, so it is always true for that puzzle.
 */
export type CoachHints = readonly [idea: string, clue: string, answer: string];

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
const assetLabel = (token: string) => lookupGameAsset(token)?.label ?? token;
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const join = (items: readonly (string | number)[], last = "dan") =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")}${items.length > 2 ? "," : ""} ${last} ${items.at(-1)}`;

// --- Timbangan Ajaib ---

const SIDE = { left: "kiri", right: "kanan" } as const;

export function balanceHints(level: BalanceLevelConfig): CoachHints {
  const { left, rightFixed: right, choices, mode = "fill", slotSide = "right", mysteryValue = 0, mysteryCount: [here, there] = [1, 0], clueScale } = level;
  const [l, r] = [sum(left), sum(right)];
  const label = lower(assetLabel(level.mysteryLabel ?? "🎁"));
  const heavier = l > r ? "left" : "right";
  const gap = Math.abs(l - r);
  const compare = `Hitung dulu kedua sisi. Kiri ${l}, kanan ${r}. Sisi ${SIDE[heavier]} lebih berat ${gap}.`;

  if (mode === "mystery") {
    const some = here - there;
    return [
      there ? `Ada ${label} di kedua sisi. Coret yang sama banyak, timbangannya tetap seimbang.` : "Timbangannya sudah seimbang. Artinya jumlah kiri dan kanan sama.",
      some > 1 ? `Sisi kanan ${r} dan kiri ${l}. Bedanya ${r - l}, yaitu berat ${some} ${label}. Bagi sama rata.`
        : left.length ? `Balok di kanan berjumlah ${r}. Balok di kiri ${l}. Bedanya adalah berat ${label}.` : `Sisi kanan berjumlah ${r}.`,
      `Berat ${some > 1 || there ? "satu " : ""}${label} adalah ${mysteryValue}.`,
    ];
  }
  if (mode === "two-scales") {
    const onLeft = l + here * mysteryValue;
    const answer = slotSide === "left" ? r - onLeft : onLeft - r;
    const inClue = clueScale?.left.filter((token) => typeof token === "string").length ?? 1;
    return [
      `Pakai timbangan petunjuk di atas untuk mencari berat ${label}.${inClue > 1 ? ` Di sana ada ${inClue} yang sama berat.` : ""}`,
      `Berat satu ${label} adalah ${mysteryValue}. Jadi sisi kiri timbangan besar berjumlah ${onLeft}, dan kanan baru ${r}.`,
      `Pilih ${answer}.`,
    ];
  }

  const moving = (l > r ? left : right).find((value) => value * 2 === gap);
  if ((mode === "move" || mode === "either") && moving !== undefined) {
    return [
      compare,
      "Balok yang pindah mengurangi satu sisi dan menambah sisi lain. Cari balok seberat separuh selisihnya.",
      `Pindahkan balok ${moving} dari sisi ${SIDE[heavier]}.`,
    ];
  }
  if (mode === "replace" || mode === "either") {
    const swaps = [
      ...(level.replaceableSide === "right" ? [] : left.map((value) => ({ side: SIDE.left, value, next: value + r - l }))),
      ...(level.replaceableSide === "left" ? [] : right.map((value) => ({ side: SIDE.right, value, next: value + l - r }))),
    ];
    const swap = swaps.find(({ next }) => choices.includes(next))!;
    return [
      compare,
      `Coba ganti balok ${swap.value} di sisi ${swap.side}. Balok barunya harus lebih ${swap.next > swap.value ? "berat" : "ringan"} ${gap}.`,
      `Ganti balok ${swap.value} di sisi ${swap.side} dengan ${swap.next}.`,
    ];
  }

  if (level.slotCount === 2) {
    const pairs = choices.flatMap((a) => choices.map((b) => [a, b] as const));
    if (slotSide === "both") {
      const [a, b] = pairs.find(([first, second]) => l + first === r + second)!;
      return [
        l === r ? `Kedua sisi sudah sama-sama ${l}. Tambahkan angka yang sama.` : compare,
        `Untuk sisi kiri, coba ${a}. Jumlahnya jadi ${l + a}.`,
        `Isi kiri dengan ${a} dan kanan dengan ${b}.`,
      ];
    }
    const [have, goal] = slotSide === "left" ? [l, r] : [r, l];
    const [a, b] = pairs.find(([first, second]) => first + second === goal - have)!;
    return [
      `Sisi ${SIDE[slotSide]} baru ${have}. Kita perlu ${goal}, jadi kurang ${goal - have}.`,
      `Cari dua angka yang jumlahnya ${goal - have}. Coba mulai dari ${a}.`,
      `Pilih ${a} dan ${b}, karena ${a} + ${b} = ${goal - have}.`,
    ];
  }

  const side = slotSide === "left" ? "left" : "right";
  const [have, goal, full] = side === "left" ? [l, r, right] : [r, l, left];
  return [
    full.length > 1 ? `Hitung sisi yang sudah lengkap dulu: ${full.join(" + ")} = ${goal}.` : `Sisi yang sudah lengkap beratnya ${goal}.`,
    `Sisi ${SIDE[side]} baru ${have}. Hitung maju dari ${have} sampai ${goal}. Berapa langkah?`,
    `Pilih ${goal - have}, karena ${have} + ${goal - have} = ${goal}.`,
  ];
}

// --- Target Angka ---

export { solveTarget, type TargetAnswer };

export function targetHints(level: TargetLevelConfig): CoachHints {
  const { pool, target, fixedCards = [], secondTarget } = level;
  const fixed = sum(fixedCards);
  const write = ({ indices, signs, blankValue }: TargetAnswer, goal: number) => {
    const terms = [
      ...fixedCards.map((value) => ({ value, sign: 1 })),
      ...(blankValue === null ? [] : [{ value: blankValue, sign: 1 }]),
      ...indices.map((index) => ({ value: pool[index], sign: signs[index] ?? 1 })).sort((a, b) => b.sign - a.sign),
    ];
    return `${terms.map(({ value, sign }, position) => `${sign < 0 ? "− " : position ? "+ " : ""}${value}`).join(" ")} = ${goal}`;
  };
  const biggest = ({ indices, signs }: TargetAnswer) =>
    Math.max(...indices.filter((index) => signs[index] !== -1).map((index) => pool[index]));

  if (secondTarget !== undefined) {
    const [first, second] = solveTarget(level)
      .map((answer) => [answer, solveTarget(level, secondTarget, answer.indices)[0]] as const)
      .find(([, next]) => next)!;
    return [
      `Kartu yang sudah dipakai untuk ${target} tidak bisa dipakai lagi. Sisakan kartu yang bisa menjadi ${secondTarget}.`,
      `Untuk target pertama, coba ${write(first, target)}.`,
      `Target pertama ${write(first, target)}. Target kedua ${write(second, secondTarget)}. Kalau kartunya sudah terpakai, kosongkan pilihan dulu.`,
    ];
  }

  const answers = solveTarget(level);
  const [answer] = answers;
  const wanted = level.distinctCombos ?? 1;
  const cards = answer.indices.length;
  const idea = level.blankCard
    ? "Kartu kosong bisa menjadi salah satu angka pilihan. Hitung kartu lain dulu, lalu cari kekurangannya."
    : level.allowSubtract
      ? "Kalau jumlahnya terlalu besar, satu kartu bisa diubah menjadi kurang."
      : fixed > 0
        ? `Kartu awal sudah ${fixed}. Kita tinggal butuh ${target - fixed} lagi.`
        : wanted > 1
          ? `Cari ${wanted} cara yang berbeda. Kartu yang sama boleh dipakai lagi di cara lain.`
          : `Hitung pelan-pelan setiap kali memilih kartu. Berhenti saat jumlahnya ${target}.`;
  const positive = answer.indices.some((index) => answer.signs[index] !== -1);
  return [
    idea,
    answer.blankValue !== null
      ? `Coba isi kartu kosong dengan ${answer.blankValue}.`
      : positive
        ? `Salah satu caranya memakai ${cards} kartu. Mulai dari kartu ${biggest(answer)}.`
        : `Salah satu caranya memakai ${cards} kartu dengan tanda kurang.`,
    `Coba ${join(answers.slice(0, wanted).map((item) => write(item, target)))}.`,
  ];
}

// --- Jembatan Pola ---

const TRAIT_SHAPES: Record<string, string> = { "■": "persegi", "▲": "segitiga", "●": "lingkaran", "★": "bintang" };
const TRAIT_COLORS: Record<string, string> = { "🔴": "merah", "🔵": "biru", "🟢": "hijau", "🟡": "kuning" };

function tokenName(token: PatternToken): string {
  if (typeof token === "number") return String(token);
  const [color, shape] = Array.from(token);
  if (shape && TRAIT_COLORS[color] && TRAIT_SHAPES[shape]) return `${TRAIT_SHAPES[shape]} ${TRAIT_COLORS[color]}`;
  return lower(assetLabel(token));
}

/** Number rules in words. Rows of pictures are better shown by the wrong choice, so they have none. */
function describeRule(rule: PatternRule): string | undefined {
  switch (rule.kind) {
    case "steps": return `Setiap langkah berubah ${writeSteps(rule.steps)}${rule.steps.length > 1 ? ", lalu berulang" : ""}.`;
    case "double": return "Setiap angka adalah dua kali angka sebelumnya.";
    case "widening": return `Lompatannya bertambah ${rule.change} setiap kali: ${writeSteps(rule.steps)}.`;
    case "interleaved": return `Ada dua barisan yang bergiliran. Yang pertama ${writeSteps([rule.steps[0]])}, yang kedua ${writeSteps([rule.steps[1]])}.`;
    case "add-previous": return "Setiap angka adalah jumlah dari dua angka sebelumnya.";
    case "growing": return `Kelompok ${tokenName(rule.many)} bertambah satu setiap kali.`;
    default: return undefined;
  }
}

export function patternHints(level: PatternLevelConfig): CoachHints {
  const { mode, sequence, answer } = level;
  const name = tokenName(answer);
  if (mode === "fix-wrong") {
    const position = level.wrongIndex! + 1;
    return [
      "Baca keping dari kiri sambil menyebut namanya. Berhenti di keping yang terasa aneh.",
      `Periksa keping nomor ${position}. Keping itu merusak pola.`,
      `Ketuk keping nomor ${position}, lalu ganti dengan ${name}.`,
    ];
  }
  if (mode === "branch") {
    const right = level.branches!.find((branch) => branch.answer === answer && JSON.stringify(branch.sequence) === JSON.stringify(sequence))!;
    return [
      "Baca petunjuk jalurnya. Cocokkan dengan setiap jalur, satu per satu.",
      `Jalur yang benar adalah ${right.label.split(":")[0]}.`,
      `Pilih ${right.label.split(":")[0]}, lalu isi dengan ${name}.`,
    ];
  }
  const answers = level.answers ?? [answer];
  const wrong = level.choices.find((choice) => !answers.includes(choice));
  const rule = mode === "mirror" ? undefined : findRule(completeRow(level));
  const idea = mode === "mirror"
    ? `Cari bagian tengahnya. Sisi kanan adalah bayangan cermin dari sisi kiri${level.mirrorAdd ? `, ditambah ${level.mirrorAdd}` : ""}.`
    : mode === "dual-trait"
      ? "Lihat warnanya dulu saja. Setelah itu, lihat bentuknya saja."
      : typeof answer === "number"
        ? "Hitung selisih dua angka yang bersebelahan. Lihat apakah selisihnya berulang."
        : "Sebutkan kepingnya dari kiri dengan suara keras. Cari bagian yang berulang.";
  return [
    idea,
    rule && describeRule(rule) ? describeRule(rule)!
      : wrong === undefined ? `Keping pertama yang hilang adalah ${tokenName(answers[0])}.` : `Jawabannya bukan ${tokenName(wrong)}.`,
    answers.length > 1 ? `Isi berurutan dari kiri: ${join(answers.map(tokenName), "lalu")}.` : `Pilih ${name}.`,
  ];
}

// --- Jejak Kiko ---

function describePath(path: readonly string[]): string {
  const runs: { name: string; count: number }[] = [];
  for (const name of path) {
    const last = runs.at(-1);
    if (last?.name === name) last.count += 1;
    else runs.push({ name, count: 1 });
  }
  return runs.map(({ name, count }) => count > 1 ? `${name} ${count} kali` : name).join(", ");
}

export function mazeHints(level: Pick<MazeLevel, "rows">): CoachHints {
  const flat = level.rows.join("");
  const path = solveMaze(level);
  const idea = /[HU]/.test(flat) ? "Ular hanya bergerak kalau Kiko melangkah. Jejak putih menunjukkan tujuannya."
    : flat.includes("1") ? "Nyalakan lentera sesuai nomornya, dan ambil semua buah."
      : /[=^v<>]/.test(flat) ? "Ada jalan yang cuma bisa dilewati sekali atau satu arah. Ambil buah di dekatnya sebelum lewat."
        : flat.includes("B") ? "Injak tombol merah dulu supaya pagarnya terbuka."
          : flat.includes("K") ? "Peti baru terbuka kalau kunci dan semua buah sudah diambil."
            : "Kunjungi buah yang paling dekat dulu, lalu lanjut ke peti.";
  const part = path.slice(0, Math.max(1, Math.ceil(path.length / 3)));
  return [
    idea,
    `Dari titik mulai: ${describePath(part)}. Kalau tersesat, ketuk Ulangi.`,
    `Jalan lengkap dari titik mulai: ${describePath(path)}.`,
  ];
}

// --- Gudang Bentuk ---

export function sortingHints(level: SortingLevel): CoachHints {
  const { cards, bins, preSorted, changes = [] } = level;
  if (preSorted && bins) {
    const home = (card: ShapeCard) => bins[crateFor(bins, card)].label;
    const wrong = preSorted.filter(({ card, binIndex }) => crateFor(bins, card) !== binIndex);
    return [
      "Periksa satu kotak sampai selesai, baru pindah ke kotak berikutnya.",
      `Ada ${wrong.length} kartu yang salah tempat. Lihat kotak ${bins[wrong[0].binIndex].label}.`,
      `${wrong.map(({ card, binIndex }) => `Pindahkan ${cardName(card)} dari ${bins[binIndex].label} ke ${home(card)}`).join(". ")}.`,
    ];
  }

  const turns = [{ ...level, from: 0 }, ...changes].map((rule, index) => ({ rule, cards: cards.slice(rule.from, changes[index]?.from) }));
  const place = (rule: SortingRule, card: ShapeCard) => {
    const first = crateFor(rule.bins!, card);
    const second = secondBins(rule, first);
    return [rule.bins![first].label, ...(second ? [second[crateFor(second, card)].label] : [])].join(", lalu ");
  };
  const idea = ({ mode, bins: crates, stageTwoBins, branchBins, rule, excludeRule, either }: SortingRule) =>
    branchBins ? "Pilih kotak pertama dulu. Pilihan kedua bergantung pada kotak itu."
      : stageTwoBins ? "Kerjakan satu tahap dulu. Jangan pikirkan tahap kedua sebelum tahap pertama selesai."
        : crates ? (crates.some((bin) => !traitsOf(bin.rule).length) ? "Cocokkan dengan kotak yang bernama dulu. Kalau tidak ada yang cocok, pilih Lainnya." : "Lihat nama setiap kotak. Cari ciri kartu yang sama dengan nama kotak.")
          : mode === "infer" ? (either ? "Lihat kartu yang boleh masuk. Mungkin ada dua alasan berbeda." : excludeRule ? "Cari kartu yang mirip, tapi ditolak. Apa bedanya?" : "Lihat kartu yang boleh masuk. Ciri apa yang sama pada semuanya?")
            : mode === "or" ? "Cukup satu ciri yang cocok, jawabannya sudah Ya."
              : excludeRule ? "Cari dulu ciri yang dilarang. Setelah itu, lihat ciri yang lain."
                : traitsOf(rule).length > 1 ? "Semua ciri harus cocok. Kalau satu saja beda, jawab Tidak." : "Lihat satu ciri saja. Abaikan ciri yang lain.";
  const clue = (turn: SortingRule, some: readonly ShapeCard[]) => {
    if (turn.bins) return `${upper(cardName(some[0]))} masuk ke ${place(turn, some[0])}`;
    const { rule, excludeRule, mode, either } = turn;
    const welcome = traitsOf(rule).length ? describeSorting(rule, mode === "or" || either ? " atau " : " dan ") : "semua";
    return `Yang boleh: ${welcome}${excludeRule ? `, kecuali yang ${describeSorting(excludeRule)}` : ""}`;
  };
  const answers = (rule: SortingRule, some: readonly ShapeCard[]) => {
    if (rule.bins) return [...new Set(some.map((card) => `${upper(cardName(card))} ke ${place(rule, card)}`))].join(". ");
    const yes = [...new Set(some.filter((card) => isAccepted(rule, card)).map(cardName))];
    return yes.length ? `Ketuk Ya untuk ${join(yes)}. Yang lain Tidak` : "Ketuk Tidak untuk semuanya";
  };
  const each = (line: (rule: SortingRule, some: readonly ShapeCard[]) => string) =>
    `${turns.map(({ rule, cards: some }, index) => `${index ? "Setelah aturannya berganti: " : ""}${line(rule, some)}`).join(". ")}.`;
  return [idea(level), each(clue), each(answers)];
}

// --- Urutan Cerita ---

export function storyHints(level: StoryLevel): CoachHints {
  const { choices, orders, pages, needed } = storyPuzzle(level);
  const quote = (id: string) => `“${choices.find((choice) => choice.id === id)!.text}”`;
  const order = orders[0];
  const open = pages.flatMap(({ text }, index) => text === undefined ? [index] : []);
  const outsider = choices.find(({ id }) => !orders.some((other) => other.includes(id)));
  const pageName = (slot: number) => pages[open[slot]].basket ? "keranjang" : `halaman ${open[slot] + 1}`;

  if (level.mode === "cause-effect") {
    // Causes and effects lie in pairs, so page 0 and 1 are the first pair.
    const pair = ([slot, page]: readonly number[]) => page % 2
      ? `${quote(order[slot])} terjadi karena “${level.steps[page - 1]}”.`
      : `${quote(order[slot])} membuat “${level.steps[page + 1]}”.`;
    return [
      "Baca satu akibat. Tanyakan: kejadian mana yang bisa membuatnya terjadi?",
      outsider ? `${quote(outsider.id)} tidak punya pasangan.` : "Baca lagi semua kartunya pelan-pelan.",
      open.map((page, slot) => pair([slot, page])).join(" "),
    ];
  }
  if (level.mode === "odd-one-out") {
    return [
      "Bayangkan ceritanya. Kejadian mana yang tidak diperlukan?",
      `“${level.steps[0]}” masih bagian dari cerita.`,
      `Geser ${quote(order[needed - 1])} ke keranjang.${needed > 1 ? ` Lalu urutkan: ${order.slice(0, -1).map(quote).join(", ")}.` : ""}`,
    ];
  }
  const answer = needed < level.steps.length || level.mode === "missing"
    ? `${order.map((id, slot) => `${quote(id)} untuk ${pageName(slot)}`).join(", lalu ")}.`
    : `Urutannya: ${order.map(quote).join(", lalu ")}.`;
  return [
    level.mode === "missing" ? "Baca kejadian sebelum dan sesudah tempat kosong. Apa yang terjadi di antaranya?"
      : level.mode === "merge" ? "Ikuti satu tokoh sampai selesai. Setelah itu, ikuti tokoh yang lain."
        : "Bayangkan kamu yang melakukannya. Apa yang harus terjadi paling dulu?",
    outsider ? `${quote(outsider.id)} bukan bagian dari cerita ini.` : `Mulai dari ${quote(order[0])}.`,
    answer,
  ];
}

// --- Dunia Tantangan ---

export const solveDetective = (level: DetectivePuzzle): Assignments => deduce(level)?.answer ?? {};

function detectiveHints(level: DetectiveLevel): CoachHints {
  const { steps, answer, lie } = deduce(level)!;
  const animal = (id: string) => level.animals.find((item) => item.id === id)!.label;
  const gets = (id: string) => `${animal(id)} mendapat ${lower(level.gifts.find((item) => item.id === answer[id])!.label)}`;
  const wears = (id: string) => `memakai ${lower(level.hats!.find((item) => item.id === answer[hatKey(id)])!.label)}`;
  const settled = steps.find((step) => step.settled.length)!.settled[0];
  const isAnimal = level.animals.some(({ id }) => id === settled);
  const owner = level.animals.find(({ id }) => hatKey(id) === settled);
  const clue = steps.find((step) => step.clue)?.clue ?? level.clues[0];
  return [
    lie ? "Satu petunjuk keliru. Cari dua petunjuk yang tidak bisa benar bersama." : `Mulai dari petunjuk ini: ${clueText(level, clue)}.`,
    lie ? `Petunjuk yang keliru: ${clueText(level, lie)}. Abaikan yang itu.` : `${isAnimal ? gets(settled) : `${owner!.label} ${wears(owner!.id)}`}. Itu sudah pasti.`,
    `${level.animals.map(({ id }) => level.hats ? `${gets(id)} dan ${wears(id)}` : gets(id)).join(". ")}.`,
  ];
}

function shapesHints(level: ShapesLevel): CoachHints {
  const poses = bestShapeSolution(level);
  const loose = level.pieces.length - (level.glued?.length ?? 0);
  const describe = ({ piece, turns, flipped, anchor }: ShapePose) => {
    const steps = [flipped ? "balik" : "", turns ? `putar ${turns} kali` : ""].filter(Boolean);
    return `${level.pieces[piece].label}: ${steps.length ? `${steps.join(", lalu ")} dari awal` : "langsung pasang"}, titiknya di ${lower(cellName(level, anchor))}`;
  };
  const idea = level.fromTop ? "Isi bagian paling bawah dulu. Keping yang di atas menutup jalan."
    : loose > poses.length ? "Tidak semua keping dipakai. Cari dulu keping yang cocok di bagian sempit."
    : loose > 1 ? "Mulai dari pojok atau bagian yang sempit. Biasanya cuma satu keping yang muat."
    : "Putar kepingnya sampai bentuknya sama dengan cetakan.";
  return [idea, `${describe(poses[0])}.`, `${poses.map(describe).join(". ")}.`];
}

function machineHints(level: MachineLevel): CoachHints {
  const { rules, task } = level;
  switch (task.direction) {
    case "predict": {
      const matching = rules.flatMap((rule, index) => ruleFits(rule, task.card) ? [index + 1] : []);
      return [
        `Kartunya bergambar ${machineCard(task.card.traits)}. Cocokkan dengan setiap aturan.`,
        matching.length ? `Aturan nomor ${join(matching)} cocok dengan kartu ini.` : "Tidak ada satu pun aturan yang cocok dengan kartu ini.",
        `Jawabannya ${describeSignals(machineResult(rules, task.card))}.`,
      ];
    }
    case "reverse": {
      const right = task.options.find((card) => sameSignals(machineResult(rules, card), task.result))!;
      const wrong = task.options.find((card) => card !== right)!;
      return [
        "Coba masukkan tiap kartu ke semua aturan. Reaksinya harus sama persis dengan hasil contoh.",
        `Kartu ${machineCard(wrong.traits)} salah, karena hasilnya ${describeSignals(machineResult(rules, wrong))}.`,
        `Pilih kartu yang bergambar ${machineCard(right.traits)}${right.traits.length === 1 ? " saja" : ""}.`,
      ];
    }
    case "change": {
      const { toy, steps } = task;
      const [first] = steps;
      const toys = runChanges(toy, steps);
      return [
        `Yang masuk ${describeToy(toy)}. Ikuti mesinnya dari nomor 1.`,
        toyPasses(toy, first.only)
          ? `Mesin 1: ${describeChange(first)}. Sekarang ada ${describeToy(changeToy(toy, first))}.`
          : `Mesin 1 tidak mengubah apa pun, karena ${describeToy(toy)} tidak cocok dengan syaratnya.`,
        `Hasil akhirnya ${describeToy(toys.at(-1)!)}.`,
      ];
    }
    case "secret": {
      const proof = proofCards(task)!;
      const secret = task.guesses[task.secret];
      return [
        "Coba kartu yang bisa membedakan dugaan. Dugaan yang tidak cocok dengan lampunya pasti salah.",
        `Coba kartu ${join(proof.map((card) => machineCard(task.tests[card].traits)), "lalu")}. Itu sudah cukup sebagai bukti.`,
        `Aturannya: lampu menyala kalau ${describeWhen(secret)}.`,
      ];
    }
    case "program": {
      const [order] = solvePrograms(task);
      const steps = order.map((block) => describeChange(task.blocks[block]));
      return [
        `Yang masuk ${describeToy(task.toy)}, dan harus jadi ${describeToy(task.goal)}. Cari dulu apa yang berubah.`,
        steps.length > 1 ? `Blok terakhir yang pas: ${steps.at(-1)}.` : "Cukup satu blok. Pilih yang membuat perubahan itu.",
        `Susun begini: ${steps.map((step, index) => `${index + 1}. ${step}`).join("; ")}.`,
      ];
    }
  }
}

function trainsHints(level: TrainsLevel): CoachHints {
  const name = (id: string) => level.cars.find((car) => car.id === id)!.label;
  const { clues } = level;
  const order = `Urutannya ${join(level.target.map(name))}`;
  if (level.move === "siding") {
    const steps = solveYard(level, startYard(level)) ?? [];
    const track = (to: number) => level.sidings!.length > 1 ? `rel simpan ${to + 1}` : "rel simpan";
    const describe = ({ car, to }: YardMove) => to === "train" ? `${name(car)} berangkat` : `${name(car)} ke ${track(to)}`;
    return [
      clues ? "Susun dulu urutannya dari petunjuk. Setelah itu baru pindahkan gerbongnya." : `Yang berangkat paling dulu ${name(level.target[0])}. Gerbong yang menghalangi bisa menunggu di rel simpan.`,
      `${clues ? `Yang paling depan ${name(level.target[0])}. ` : ""}Dari awal: ${describe(steps[0])}.`,
      `${clues ? `${order}. ` : ""}Dari awal: ${steps.map(describe).join(", lalu ")}.`,
    ];
  }
  const describe = ([first, second]: readonly [string, string]) => level.move === "turn" ? `putar dari ${name(first)} sampai ${name(second)}` : `tukar ${name(first)} dengan ${name(second)}`;
  const steps = solveTrains(level);
  return [
    clues ? "Susun dulu urutannya dari petunjuk. Setelah itu baru pindahkan gerbongnya."
      : level.move === "turn" ? "Bandingkan keretamu dengan contoh. Cari rombongan yang urutannya terbalik."
      : `Lihat contohnya. Urus dulu gerbong paling depan, yaitu ${name(level.target[0])}.`,
    `${clues ? `Yang paling depan ${name(level.target[0])}. ` : ""}Dari susunan awal, ${describe(steps[0])} dulu.`,
    `${clues ? `${order}. ` : ""}Dari susunan awal, ${steps.map(describe).join(", lalu ")}.`,
  ];
}

const DIRECTION = ["ke atas", "ke kanan", "ke bawah", "ke kiri"];

function gardenHints(level: GardenLevel): CoachHints {
  const routes = waterRoutes(level);
  const manyColors = new Set(routes.map(({ color }) => color)).size > 1;
  const isPurple = level.map.some((row) => row.includes("m"));
  const water = (color: (typeof routes)[number]["color"]) => manyColors ? color === "blue" ? "air biru" : "air merah muda" : "air";
  const way = ({ sides }: (typeof routes)[number]) =>
    sides.filter((side, index) => side !== sides[index - 1]).map((side) => DIRECTION[side]).join(", ");
  const ways = routes.map((route) => `${manyColors ? `${water(route.color)} ` : ""}${way(route)}`);
  return [
    isPurple ? "Bunga ungu butuh kedua warna air. Cari tempat keduanya bertemu."
      : manyColors ? "Setiap warna air punya jalannya sendiri. Kerjakan satu warna dulu."
      : "Mulai dari mata air. Pipa di sebelahnya harus menghadap ke mata air.",
    `Dari mata air, ${water(routes[0].color)} mengalir ${DIRECTION[routes[0].sides[0]]} dulu.`,
    `Jalan airnya: ${ways.join("; lalu ")}.`,
  ];
}

function starsHints(level: StarsLevel): CoachHints {
  const start = startStars(level);
  const { game, total, lastLoses } = level;
  const tell = ({ amount, at }: StarsMove) => {
    if (game === "piles") return `ambil ${amount} dari awan ${at + 1}`;
    if (game === "row") return `ambil bintang ${join(Array.from({ length: amount }, (_, index) => at + index + 1))} dari depan`;
    return `${game === "path" ? "terbang" : "ambil"} ${amount}`;
  };
  // With these amounts left, whoever has to move cannot win.
  const safe = game === "piles" || game === "row" ? [] : Array.from({ length: total - 1 }, (_, index) => index + 1)
    .filter((left) => !(game === "path" && level.special!.includes(left)) && !(game === "magic" && level.special!.includes(left + 1)))
    .filter((left) => !canWinStars(level, [left]));
  const good = goodStarsMoves(level, start);
  const [move] = good;
  const goal = game === "path" ? "Kamu ingin mendaratkan roket di bulan." : lastLoses ? "Kamu ingin Kiko yang mengambil bintang terakhir." : "Kamu ingin mengambil bintang terakhir.";
  const middle = safe.length ? game === "path"
    ? `Pijakan yang bagus untukmu: ${join(safe, "atau")} langkah sebelum bulan.`
    : `Setelah giliranmu, sisakan ${join(safe, "atau")} bintang untuk Kiko.`
    : game === "piles" ? "Dua awan yang isinya sama itu bagus untukmu. Apa pun langkah Kiko, tiru di awan satunya."
    : game === "row" ? "Dua potongan yang sama panjang itu bagus untukmu. Apa pun langkah Kiko, tiru di potongan satunya."
    : "Kamu bisa langsung menyelesaikannya.";
  const first = move ? `Di giliran pertama, ${tell(move)}.` : "Biarkan Kiko mulai dulu. Pemain pertama tidak punya langkah yang pasti menang di sini.";
  return [
    `${goal} Pikirkan dari akhir permainan, lalu mundur.`,
    middle,
    `${level.choosesFirst && move ? "Pilih kamu yang mulai. " : ""}${first}${safe.length && move ? ` Setelah itu, sisakan ${join(safe, "atau")} di setiap giliran.` : ""}`,
  ];
}

export function challengeHints(level: ChallengePuzzle): CoachHints {
  switch (level.kind) {
    case "detective": return detectiveHints(level);
    case "shapes": return shapesHints(level);
    case "machine": return machineHints(level);
    case "trains": return trainsHints(level);
    case "garden": return gardenHints(level);
    case "stars": return starsHints(level);
  }
}
