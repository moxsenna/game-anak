import { lookupGameAsset } from "@/components/game/assets/game-asset-registry";
import type { MazeLevel, ShapeCard, SortingLevel, StoryLevel } from "@/data/logic-levels";
import {
  cellKey,
  cellsAt,
  checkAssignments,
  filledCells,
  machineResult,
  nextRainbowTurn,
  rotatedPiece,
  sameSignals,
  winningStarMoves,
  type Cell,
  type ChallengePuzzle,
  type DetectiveLevel,
  type MachineLevel,
  type MachineSignal,
  type MapColor,
  type RainbowLevel,
  type ShapesLevel,
  type StarsLevel,
  type TrainsLevel,
} from "./challenge-rules";
import type { BalanceLevelConfig, PatternLevelConfig, PatternToken, TargetLevelConfig } from "./game-types";
import { comboSignature, evaluateTargetSelection } from "./target-selection";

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
  const { left, rightFixed: right, choices, mode = "fill", slotSide = "right", mysteryValue = 0 } = level;
  const [l, r] = [sum(left), sum(right)];
  const label = lower(assetLabel(level.mysteryLabel ?? "🎁"));
  const heavier = l > r ? "left" : "right";
  const gap = Math.abs(l - r);
  const compare = `Hitung dulu kedua sisi. Kiri ${l}, kanan ${r}. Sisi ${SIDE[heavier]} lebih berat ${gap}.`;

  if (mode === "mystery") {
    return [
      "Timbangannya sudah seimbang. Artinya jumlah kiri dan kanan sama.",
      left.length ? `Sisi kanan ${r}. Di kiri sudah ada ${l}. Sisanya adalah berat ${label}.` : `Sisi kanan berjumlah ${r}.`,
      `Berat ${label} adalah ${mysteryValue}.`,
    ];
  }
  if (mode === "two-scales") {
    const answer = slotSide === "left" ? r - l - mysteryValue : l + mysteryValue - r;
    return [
      `Pakai timbangan petunjuk di atas untuk mencari berat ${label}.`,
      `Berat ${label} adalah ${mysteryValue}. Sekarang samakan timbangan yang besar.`,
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

export interface TargetAnswer {
  indices: number[];
  signs: Record<number, 1 | -1>;
  blankValue: number | null;
}

/** All ways to reach `activeTarget`, shortest first and without repeated number combinations. */
export function solveTarget(level: TargetLevelConfig, activeTarget = level.target, excluded: readonly number[] = []): TargetAnswer[] {
  let answers: TargetAnswer[] = [{ indices: [], signs: {}, blankValue: null }];
  level.pool.forEach((_, index) => {
    if (excluded.includes(index)) return;
    answers = answers.flatMap((answer) => {
      const indices = [...answer.indices, index];
      return [
        answer,
        { ...answer, indices },
        ...(level.allowSubtract ? [{ ...answer, indices, signs: { ...answer.signs, [index]: -1 as const } }] : []),
      ];
    });
  });
  const blanks = level.blankCard ? level.blankChoices ?? [] : [null];
  const seen = new Set<string>();
  return answers
    .flatMap((answer) => blanks.map((blankValue) => ({ ...answer, blankValue })))
    .filter((answer) => evaluateTargetSelection(level, answer.indices, { ...answer, activeTarget }).isSolved)
    .sort((a, b) => a.indices.length - b.indices.length)
    .filter((answer) => {
      const signature = `${comboSignature(level.pool, answer.indices, answer.signs)}|${answer.blankValue}`;
      return !seen.has(signature) && Boolean(seen.add(signature));
    });
}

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
  const idea = mode === "mirror"
    ? "Cari bagian tengahnya. Sisi kanan adalah bayangan cermin dari sisi kiri."
    : mode === "dual-trait"
      ? "Lihat warnanya dulu saja. Setelah itu, lihat bentuknya saja."
      : typeof answer === "number"
        ? "Hitung selisih dua angka yang bersebelahan. Lihat apakah selisihnya berulang."
        : "Sebutkan kepingnya dari kiri dengan suara keras. Cari bagian yang berulang.";
  return [
    idea,
    level.stepClue ? `Setiap langkah berubah ${level.stepClue}.`
      : wrong === undefined ? `Keping pertama yang hilang adalah ${tokenName(answers[0])}.` : `Jawabannya bukan ${tokenName(wrong)}.`,
    answers.length > 1 ? `Isi berurutan dari kiri: ${join(answers.map(tokenName), "lalu")}.` : `Pilih ${name}.`,
  ];
}

// --- Jejak Kiko ---

const DIRECTIONS = [
  { dx: 0, dy: -1, arrow: "^", opposite: "v", name: "atas" },
  { dx: 0, dy: 1, arrow: "v", opposite: "^", name: "bawah" },
  { dx: -1, dy: 0, arrow: "<", opposite: ">", name: "kiri" },
  { dx: 1, dy: 0, arrow: ">", opposite: "<", name: "kanan" },
] as const;

/** Shortest list of arrow presses from start to flag, following every tile rule. */
export function solveMaze({ rows }: Pick<MazeLevel, "rows">): string[] {
  const flat = rows.join("");
  const required = flat.includes("2") ? 2 : flat.includes("1") ? 1 : 0;
  const needsKey = flat.includes("K");
  const startY = rows.findIndex((row) => row.includes("S"));
  const queue = [{ x: rows[startY].indexOf("S"), y: startY, key: false, door: false, stage: 0, bridges: [] as string[], path: [] as string[] }];
  const seen = new Set<string>();
  for (const state of queue) {
    const tile = rows[state.y][state.x];
    if (tile === "G") return state.path;
    const signature = [state.x, state.y, state.key, state.door, state.stage, [...state.bridges].sort().join(";")].join("|");
    if (seen.has(signature)) continue;
    seen.add(signature);
    const bridges = tile === "=" ? [...state.bridges, cellKey(state)] : state.bridges;
    for (const { dx, dy, arrow, opposite, name } of DIRECTIONS) {
      if ("^v<>".includes(tile) && tile !== arrow) continue;
      let { x, y } = state;
      let landing: string | undefined;
      do {
        const next = rows[y + dy]?.[x + dx];
        if (!next || next === "X" || next === opposite || bridges.includes(cellKey({ x: x + dx, y: y + dy }))
          || (next === "D" && !state.door) || (next === "G" && ((needsKey && !state.key) || state.stage < required))) break;
        x += dx;
        y += dy;
        landing = next;
      } while (landing === "I");
      if (landing === undefined) continue;
      const stage = landing === "1" ? Math.max(1, state.stage)
        : landing === "2" && (state.stage > 0 || !flat.includes("1")) ? 2 : state.stage;
      queue.push({ x, y, key: state.key || landing === "K", door: state.door || landing === "B", stage, bridges, path: [...state.path, name] });
    }
  }
  return [];
}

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
  const idea = flat.includes("1") || flat.includes("2") ? "Kunjungi pos bernomor secara berurutan dulu, baru ke bendera."
    : flat.includes("K") ? "Cari jalan ke kunci dulu, baru ke bendera."
      : flat.includes("B") ? "Injak tombol dulu supaya pintunya terbuka."
        : "Coba telusuri jalan dari bendera mundur ke Kiko dengan jarimu.";
  const part = path.slice(0, Math.max(1, Math.ceil(path.length / 3)));
  return [
    idea,
    `Dari titik mulai: ${describePath(part)}. Kalau tersesat, ketuk Ulangi Peta.`,
    `Jalan lengkap dari titik mulai: ${describePath(path)}.`,
  ];
}

// --- Gudang Bentuk ---

const cardName = ({ shape, color, size }: Partial<ShapeCard>) => [shape, color, size].filter(Boolean).join(" ");
const matches = (card: ShapeCard, rule: Partial<ShapeCard>) =>
  (!rule.shape || card.shape === rule.shape) && (!rule.color || card.color === rule.color) && (!rule.size || card.size === rule.size);

export function sortingHints(level: SortingLevel): CoachHints {
  const { mode, rule, excludeRule, cards, bins, stageTwoBins } = level;
  if (mode === "fix-wrong" && bins && level.preSorted) {
    const wrong = level.preSorted.filter(({ card, binIndex }) => !matches(card, bins[binIndex].rule));
    const home = (card: ShapeCard) => bins.find((bin) => matches(card, bin.rule))!.label;
    return [
      "Periksa satu kotak sampai selesai, baru pindah ke kotak berikutnya.",
      `Ada ${wrong.length} kartu yang salah tempat. Lihat kotak ${bins[wrong[0].binIndex].label}.`,
      `${wrong.map(({ card, binIndex }) => `Pindahkan ${cardName(card)} dari ${bins[binIndex].label} ke ${home(card)}`).join(". ")}.`,
    ];
  }
  if (bins?.length) {
    const place = (card: ShapeCard) => [bins, stageTwoBins]
      .flatMap((stage) => stage?.length ? [stage.find((bin) => matches(card, bin.rule))!.label] : []).join(", lalu ");
    return [
      stageTwoBins?.length ? "Kerjakan satu tahap dulu. Jangan pikirkan tahap kedua sebelum tahap pertama selesai." : "Lihat nama setiap kotak. Cari satu ciri kartu yang sama dengan nama kotak.",
      `Contohnya, kartu ${cardName(cards[0])} masuk ke ${place(cards[0])}.`,
      `${[...new Map(cards.map((card) => [cardName(card), `${upper(cardName(card))} ke ${place(card)}`])).values()].join(". ")}.`,
    ];
  }
  const accepted = (card: ShapeCard) => mode === "or"
    ? card.shape === rule.shape || card.color === rule.color || (rule.size !== undefined && card.size === rule.size)
    : matches(card, rule) && !(mode === "not" && excludeRule && matches(card, excludeRule));
  const yes = [...new Set(cards.filter(accepted).map(cardName))];
  const idea = mode === "or" ? "Cukup satu ciri yang cocok, jawabannya sudah Ya."
    : mode === "not" ? "Ada dua pertanyaan. Apakah kartunya cocok? Apakah kartunya termasuk yang dilarang?"
      : mode === "and" ? "Semua ciri harus cocok. Kalau satu saja beda, jawab Tidak."
        : mode === "infer" ? "Lihat kartu yang boleh masuk. Ciri apa yang sama pada semuanya?"
          : "Lihat satu ciri saja. Abaikan ciri yang lain.";
  const joiner = mode === "or" ? "atau" : "dan";
  const clue = `Yang dicari: ${join(Object.values(rule), joiner)}${mode === "not" && excludeRule ? `, tapi bukan ${join(Object.values(excludeRule))}` : ""}.`;
  return [
    idea,
    clue,
    yes.length ? `Ketuk Ya untuk ${join(yes)}. Yang lain Tidak.` : "Tidak ada kartu yang cocok. Ketuk Tidak untuk semuanya.",
  ];
}

// --- Urutan Cerita ---

export function storyHints(level: StoryLevel): CoachHints {
  const { steps, distractors = [] } = level;
  const quote = (text: string) => `“${text}”`;
  const mode = level.mode ?? (level.missingIndex !== undefined ? "missing" : "order");
  if ((mode === "missing" && level.missingIndex !== undefined) || mode === "cause-effect") {
    const answer = mode === "cause-effect" ? steps[0] : steps[level.missingIndex!];
    return [
      mode === "cause-effect" ? "Tanyakan: kejadian mana yang bisa membuat akibat ini terjadi?" : "Baca kejadian sebelum dan sesudah tempat kosong. Apa yang terjadi di antaranya?",
      distractors.length ? `Jawabannya bukan ${quote(distractors[0])}.` : "Baca lagi semua pilihannya pelan-pelan.",
      `Pilih ${quote(answer)}.`,
    ];
  }
  if (mode === "odd-one-out" && level.oddIndex !== undefined) {
    return [
      "Bayangkan ceritanya. Kejadian mana yang tidak diperlukan?",
      `${quote(steps.find((_, index) => index !== level.oddIndex)!)} masih bagian dari cerita.`,
      `Ketuk ${quote(steps[level.oddIndex])}.`,
    ];
  }
  const order = level.validOrders?.[0] ?? steps.map((_, index) => index);
  return [
    mode === "merge" ? "Ikuti satu tokoh sampai selesai. Setelah itu, ikuti tokoh yang lain." : "Bayangkan kamu yang melakukannya. Apa yang harus terjadi paling dulu?",
    `Mulai dari ${quote(steps[order[0]])}.`,
    `Urutannya: ${order.map((index) => quote(steps[index])).join(", lalu ")}.`,
  ];
}

// --- Dunia Tantangan ---

export function solveDetective(level: DetectiveLevel): Record<string, string> {
  function assign(position: number, chosen: Record<string, string>): Record<string, string> | null {
    if (position === level.animals.length) return checkAssignments(level, chosen) === "correct" ? chosen : null;
    for (const { id } of level.gifts) {
      if (Object.values(chosen).includes(id)) continue;
      const found = assign(position + 1, { ...chosen, [level.animals[position].id]: id });
      if (found) return found;
    }
    return null;
  }
  return assign(0, {}) ?? {};
}

function detectiveHints(level: DetectiveLevel): CoachHints {
  const answer = solveDetective(level);
  const animal = (id: string) => level.animals.find((item) => item.id === id)!.label;
  const gift = (id: string) => lower(level.gifts.find((item) => item.id === answer[id])!.label);
  const direct = level.clues.find(({ excludes }) => !excludes);
  const count = (id: string) => level.clues.filter((clue) => clue.animal === id).length;
  const first = direct?.animal ?? level.animals.map(({ id }) => id).sort((a, b) => count(b) - count(a))[0];
  return [
    direct ? `Mulai dari ${animal(first)}. Petunjuknya langsung menyebut hadiahnya.` : `Mulai dari ${animal(first)}. Petunjuknya paling banyak.`,
    `${animal(first)} mendapat ${gift(first)}. Hadiah itu tidak bisa dipakai hewan lain.`,
    `${level.animals.map(({ id }) => `${animal(id)} mendapat ${gift(id)}`).join(". ")}.`,
  ];
}

export interface ShapePlacement {
  piece: number;
  turns: number;
  anchor: Cell;
}

export function solveShapes(level: ShapesLevel): ShapePlacement[] {
  const target = filledCells(level.target);
  const keys = new Set(target.map(cellKey));
  function place(piece: number, occupied: ReadonlySet<string>): ShapePlacement[] | null {
    if (piece === level.pieces.length) return occupied.size === keys.size ? [] : null;
    for (let turns = 0; turns < 4; turns++) {
      const cells = rotatedPiece(level.pieces[piece].grid, turns);
      for (const anchor of target) {
        const covered = cellsAt(cells, anchor).map(cellKey);
        if (covered.some((key) => !keys.has(key) || occupied.has(key))) continue;
        const rest = place(piece + 1, new Set([...occupied, ...covered]));
        if (rest) return [{ piece, turns, anchor }, ...rest];
      }
    }
    return null;
  }
  return place(0, new Set()) ?? [];
}

function shapesHints(level: ShapesLevel): CoachHints {
  const placements = solveShapes(level);
  const describe = ({ piece, turns, anchor }: ShapePlacement) =>
    `${level.pieces[piece].label}: ${turns ? `putar ${turns} kali dari awal, ` : "tidak perlu diputar, "}titiknya di baris ${anchor.y + 1} kolom ${anchor.x + 1}`;
  return [
    level.pieces.length > 1 ? "Mulai dari pojok atau bagian yang sempit. Biasanya cuma satu keping yang muat." : "Putar kepingnya sampai bentuknya sama dengan cetakan.",
    `${describe(placements[0])}.`,
    `${placements.map(describe).join(". ")}.`,
  ];
}

const SIGNALS: Record<MachineSignal, string> = { lampu: "lampu menyala", bel: "bel berbunyi" };
const describeSignals = (signals: readonly MachineSignal[]) =>
  signals.length ? join(signals.map((signal) => SIGNALS[signal])) : "tidak ada reaksi";

function machineHints(level: MachineLevel): CoachHints {
  const { rules, task } = level;
  if (task.direction === "predict") {
    const matching = rules.flatMap((rule, index) => machineResult([rule], task.card).length ? [index + 1] : []);
    return [
      `Kartunya bergambar ${join(task.card.traits)}. Cocokkan dengan setiap aturan.`,
      matching.length ? `Aturan nomor ${join(matching)} cocok dengan kartu ini.` : "Tidak ada satu pun aturan yang cocok dengan kartu ini.",
      `Jawabannya ${describeSignals(machineResult(rules, task.card))}.`,
    ];
  }
  const right = task.options.find((card) => sameSignals(machineResult(rules, card), task.result))!;
  const wrong = task.options.find((card) => card !== right)!;
  return [
    "Coba masukkan tiap kartu ke semua aturan. Reaksinya harus sama persis dengan hasil contoh.",
    `Kartu ${join(wrong.traits)} salah, karena hasilnya ${describeSignals(machineResult(rules, wrong))}.`,
    `Pilih kartu yang bergambar ${join(right.traits)}${right.traits.length === 1 ? " saja" : ""}.`,
  ];
}

/** Neighbour swaps, from the starting order, that reach the target in the fewest moves. */
export function solveTrains(level: TrainsLevel): [string, string][] {
  const order = level.cars.map(({ id }) => id);
  const swaps: [string, string][] = [];
  level.target.forEach((id, position) => {
    for (let index = order.indexOf(id); index > position; index--) {
      swaps.push([order[index - 1], order[index]]);
      [order[index - 1], order[index]] = [order[index], order[index - 1]];
    }
  });
  return swaps;
}

function trainsHints(level: TrainsLevel): CoachHints {
  const name = (id: string) => level.cars.find((car) => car.id === id)!.label;
  const swaps = solveTrains(level);
  // Each passenger moves left in one go, so a long list of swaps becomes a few short steps.
  const shifts = new Map<string, number>();
  for (const [, moving] of swaps) shifts.set(moving, (shifts.get(moving) ?? 0) + 1);
  const [front, moving] = swaps[0];
  return [
    `Lihat contohnya. Urus dulu gerbong paling depan, yaitu ${name(level.target[0])}.`,
    `Dari susunan awal, tukar ${name(front)} dengan ${name(moving)} dulu.`,
    `Ulangi susunan. Geser ${[...shifts].map(([id, count]) => `${name(id)} ke kiri ${count} kali`).join(", lalu ")}.`,
  ];
}

const COLORS: Record<MapColor, string> = { red: "merah", yellow: "kuning", blue: "biru" };

export function solveRainbow(level: RainbowLevel): [region: string, color: MapColor][] {
  function paint(painting: Partial<Record<string, MapColor>>): [string, MapColor][] | null {
    const turn = nextRainbowTurn(level, painting);
    if (!turn) return [];
    for (const color of level.colors) {
      if (turn.usedColors.has(color)) continue;
      const rest = paint({ ...painting, [turn.region.id]: color });
      if (rest) return [[turn.region.id, color], ...rest];
    }
    return null;
  }
  return paint(Object.fromEntries(level.regions.map(({ id, fixed }) => [id, fixed]))) ?? [];
}

function rainbowHints(level: RainbowLevel): CoachHints {
  const colors = join(level.colors.map((color) => COLORS[color]));
  return [
    "Lihat semua petak yang sisinya menempel pada petak yang disorot. Sebutkan warnanya.",
    `Warna yang ada: ${colors}. Coret warna tetangganya, lalu pakai yang tersisa.`,
    `Salah satu caranya: ${solveRainbow(level).map(([id, color]) => `${id} ${COLORS[color]}`).join(", ")}.`,
  ];
}

function starsHints(level: StarsLevel): CoachHints {
  const { total, lastLoses } = level;
  // Leaving one of these amounts means Kiko cannot win.
  const safe = Array.from({ length: total - 1 }, (_, index) => index + 1)
    .filter((left) => winningStarMoves(level, left).length === 0);
  const [move] = winningStarMoves(level, total);
  const rule = lastLoses ? "Kamu ingin Kiko yang mengambil bintang terakhir." : "Kamu ingin mengambil bintang terakhir.";
  return [
    `${rule} Pikirkan dari akhir permainan, lalu mundur.`,
    safe.length ? `Setelah giliranmu, sisakan ${join(safe, "atau")} bintang untuk Kiko.` : `Kamu bisa langsung mengambil semua bintang.`,
    `Di giliran pertama, ambil ${move}.${total - move > 0 ? ` Setelah itu, sisakan ${join(safe, "atau")} bintang di setiap giliran.` : ""}`,
  ];
}

export function challengeHints(level: ChallengePuzzle): CoachHints {
  switch (level.kind) {
    case "detective": return detectiveHints(level);
    case "shapes": return shapesHints(level);
    case "machine": return machineHints(level);
    case "trains": return trainsHints(level);
    case "rainbow": return rainbowHints(level);
    case "stars": return starsHints(level);
  }
}
