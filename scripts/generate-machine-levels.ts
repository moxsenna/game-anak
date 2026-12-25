import { writeFileSync } from "node:fs";
import type { AgeGroup } from "../src/lib/age-group";
import {
  changeToy, machineResult, proofCards, ruleFits, runChanges, runProgram, sameSignals, sameToy, solvePrograms, toyPasses,
  type MachineCard, type MachineChange, type MachinePuzzle, type MachineRule, type MachineShape, type MachineSignal, type MachineToy, type MachineTrait, type ToyTest,
} from "../src/lib/machine-rules";
import { machineDifficulty } from "../src/lib/tuning/machine";
import { assertUnique, growCurve, pairHints, type Random } from "./level-curve";

/** Writes src/data/challenges/machine.ts. Run: pnpm generate:machine */

const TITLES = [
  // Bab 1: kalau - maka
  "Daun Ajaib", "Lampu atau Bel", "Kartu Pertama", "Mesin Bangun Tidur", "Kartu Masuk", "Gambar dan Garis", "Baut Kecil", "Mesin Penurut", "Reaksi Mesin", "Cek Satu per Satu",
  "Tombol Rahasia", "Tuas Ajaib", "Mesin Berdering", "Mesin di Malam Hari", "Aturan Bertambah", "Kartu yang Hilang", "Siapa yang Masuk", "Jejak Reaksi", "Cari Kartunya", "Tebak dari Hasil",
  "Mesin Taman", "Panel Penuh", "Reaksi Berantai", "Mesin Pagi Hari", "Juara Kalau Maka",
  // Bab 2: dan / atau
  "Dua Syarat", "Ini atau Itu", "Harus Lengkap", "Salah Satu Cukup", "Kata Kecil Penting", "Pasangan Gambar", "Dan atau Atau", "Syarat Ganda", "Kartu Lengkap", "Pilih Salah Satu",
  "Syarat yang Kurang", "Lengkap Semua", "Mesin Pemilih", "Salah Satu Saja", "Dua Pintu Mesin", "Kartu yang Cocok", "Balik ke Awal", "Pasangan yang Pas", "Bukti dari Lampu", "Kartu Kembar Beda",
  "Mesin Dua Kunci", "Syarat Bertumpuk", "Kata Penghubung", "Mesin Teliti", "Juara Dan Atau",
  // Bab 3: bukan
  "Kata Bukan", "Ada Kecualinya", "Yang Tidak Boleh", "Mesin Pemilih-milih", "Tanda Silang", "Tanpa yang Itu", "Bukan yang Itu", "Mesin Menolak", "Kartu Polos", "Awas Kata Bukan",
  "Larangan Kecil", "Hanya yang Polos", "Bukan Bukan", "Mesin Pilih Kasih", "Tidak Termasuk", "Kartu Terlarang", "Siapa yang Ditolak", "Cari yang Boleh", "Polos atau Bergaris", "Penjaga Mesin",
  "Banyak Larangan", "Mesin Cerewet", "Syarat Terbalik", "Teka-teki Bukan", "Juara Kata Bukan",
  // Bab 4: mundur
  "Mesin Mundur", "Pesta Mesin", "Dari Hasil ke Kartu", "Detektif Mesin", "Siapa Penyebabnya", "Jejak Mesin", "Tanda-tanda", "Kartu Tersangka", "Coret yang Salah", "Bukti Terakhir",
  "Mundur Pelan-pelan", "Reaksi Rahasia", "Kartu Penyamar", "Mesin Misterius", "Lampu Petunjuk", "Banyak Tersangka", "Tinggal Satu", "Kartu Misterius", "Suara di Kejauhan", "Hasil yang Sama",
  "Ruang Bukti", "Aturan Bertumpuk", "Kasus Mesin Besar", "Detektif Kiko", "Juara Mundur",
  // Bab 5: mesin pengubah
  "Mesin Pengubah", "Tambah Sedikit", "Kecil atau Besar", "Ganti Gambar", "Pabrik Mainan", "Pabrik Ajaib", "Mesin Sulap", "Makin Banyak", "Tambah Lalu Ubah", "Mesin Ramah",
  "Mesin Kecil", "Ukuran dan Jumlah", "Hitung Lagi", "Pabrik Pagi", "Urutan Itu Penting", "Pilih yang Keluar", "Mirip tapi Beda", "Hitung Sampai Akhir", "Perubahan Beruntun", "Mesin Pengganda",
  "Pabrik Sibuk", "Ubah Sekali Lagi", "Ubah Semuanya", "Pabrik Raksasa", "Juara Pengubah",
  // Bab 6: mesin berderet
  "Mesin Berderet", "Kalau Cocok Saja", "Mesin yang Memilih", "Lewat atau Berubah", "Ban Berjalan", "Hanya yang Cocok", "Mesin Terlewati", "Syarat di Tengah", "Kalau Sudah Berubah", "Deret Mesin",
  "Oper ke Mesin Berikutnya", "Berubah di Jalan", "Pintu Bersyarat", "Lewat Sini", "Rangkaian Pabrik", "Jalan Panjang Mainan", "Ikuti Perubahannya", "Mesin Pengecoh", "Syarat Beruntun", "Hasil Tak Terduga",
  "Deret Panjang", "Pabrik Bercabang", "Kereta Mesin", "Pabrik Malam", "Juara Deret Mesin",
  // Bab 7: aturan rahasia
  "Aturan Rahasia", "Coba Dulu", "Lampu Berahasia", "Kotak Tertutup", "Kartu Percobaan", "Ilmuwan Kecil", "Bukti Pertama", "Tebakan Cerdas", "Nyala atau Mati", "Cari Polanya",
  "Percobaan Jitu", "Dugaan yang Gugur", "Mesin Bisu", "Dua Dugaan", "Laboratorium Kiko", "Kartu Penentu", "Hemat Percobaan", "Rahasia Mesin Tua", "Rahasia Lampu", "Rahasia Kartu",
  "Rahasia Berlapis", "Ilmuwan Teliti", "Kunci Terakhir", "Rahasia Terbesar", "Juara Rahasia",
  // Bab 8: program
  "Susun Programnya", "Blok Pertama", "Perintah Kiko", "Mesin Buatanku", "Urutan yang Pas", "Resep Mesin", "Blok yang Tepat", "Tambah atau Lipat", "Tukar Urutan", "Pabrik Impian",
  "Satu Blok Pengecoh", "Rencana Berlangkah", "Insinyur Kecil", "Dari Ini Jadi Itu", "Program Kiko", "Pilih Bloknya", "Blok Tak Terpakai", "Program Hemat", "Syarat dalam Program", "Coba Lalu Perbaiki",
  "Program Panjang", "Insinyur Kepala", "Mesin Serba Bisa", "Ujian Insinyur", "Raja Mesin",
];

const HINTS = [
  pairHints([
    "Baca aturan mesin dari atas.", "Lihat gambar pada kartunya.", "Satu kartu bisa cocok dengan lebih dari satu aturan.", "Ada kartu yang tidak membuat apa pun terjadi.", "Aturan yang tidak cocok dilewati saja.",
  ], [
    "Lalu cek satu per satu.", "Cocokkan dengan setiap aturan.", "Jangan lupa aturan paling bawah.", "Tunjuk aturannya dengan jarimu.", "Pelan-pelan saja, mesinnya sabar.",
  ]),
  pairHints([
    "Kata dan berarti semua gambarnya harus ada.", "Kata atau berarti salah satu saja sudah cukup.", "Cari kata dan atau kata atau di setiap aturan.", "Satu gambar saja belum tentu cukup.", "Baca aturan sampai selesai.",
  ], [
    "Cocokkan dengan kartunya.", "Lalu lihat gambar kartunya lagi.", "Kerjakan satu aturan dulu.", "Hitung syarat yang terpenuhi.", "Kata kecil bisa mengubah hasilnya.",
  ]),
  pairHints([
    "Kata bukan berarti gambar itu tidak boleh ada.", "Gambar yang dicoret membuat aturannya batal.", "Kartu polos sering lolos dari kata bukan.", "Cari dulu gambar yang dilarang.", "Aturan dengan kata bukan perlu dibaca dua kali.",
  ], [
    "Periksa kartunya dengan teliti.", "Setelah itu cek aturan lainnya.", "Bagian lain aturannya juga harus cocok.", "Tanyakan, apakah gambar itu ada?", "Jangan tertukar dengan yang boleh.",
  ]),
  pairHints([
    "Sekarang hasilnya sudah diketahui.", "Kita bekerja mundur dari hasil mesin.", "Setiap kartu adalah tersangka.", "Reaksinya harus sama persis.", "Lihat reaksi yang tidak muncul juga.",
  ], [
    "Coret kartu yang tidak mungkin.", "Coba kartunya satu per satu di kepalamu.", "Mulai dari aturan yang pasti dipakai.", "Kartu dengan reaksi tambahan bukan jawabannya.", "Bandingkan dua kartu yang mirip.",
  ]),
  pairHints([
    "Mesin ini mengubah mainan yang masuk.", "Lihat jumlah, ukuran, dan gambarnya.", "Tanda kali dua berarti jumlahnya dua kali lipat.", "Tanda panah berarti gambarnya berganti.", "Ada pilihan yang hampir benar.",
  ], [
    "Kerjakan dari mesin nomor satu.", "Bayangkan mainannya setelah tiap mesin.", "Hanya yang tertulis yang berubah.", "Hitung dengan jarimu kalau perlu.", "Cocokkan semuanya sebelum memilih.",
  ]),
  pairHints([
    "Mainan lewat dari satu mesin ke mesin berikutnya.", "Mesin dengan kata kalau hanya bekerja pada mainan yang cocok.", "Mainan yang tidak cocok lewat tanpa berubah.", "Mainan bisa berubah di tengah jalan.", "Mesin berikutnya melihat mainan yang sudah berubah.",
  ], [
    "Catat hasil tiap mesin di kepalamu.", "Tanyakan syaratnya di setiap mesin.", "Ikuti nomor mesinnya.", "Jangan melompati satu mesin pun.", "Mulai lagi dari depan kalau bingung.",
  ]),
  pairHints([
    "Aturannya disembunyikan.", "Jadilah ilmuwan dan coba kartunya.", "Lampu mati juga memberi petunjuk.", "Pilih kartu yang bisa membedakan dugaan.", "Satu kartu bisa menggugurkan banyak dugaan.",
  ], [
    "Coba kartu, lalu coret dugaan yang salah.", "Bandingkan kartu yang nyala dan yang mati.", "Jangan menebak sebelum punya bukti.", "Cari dugaan yang cocok dengan semua bukti.", "Pilih kartu percobaan dengan cermat.",
  ]),
  pairHints([
    "Sekarang kamu yang menyusun mesinnya.", "Lihat apa yang masuk dan harus jadi apa.", "Urutan blok bisa mengubah hasilnya.", "Tidak semua blok harus dipakai.", "Kalau hasilnya meleset, perhatikan di langkah mana.",
  ], [
    "Ketuk blok untuk memasangnya.", "Bandingkan jumlahnya dulu.", "Coba pikirkan mundur dari hasilnya.", "Jalankan, lihat, lalu perbaiki.", "Cari blok yang pasti dibutuhkan.",
  ]),
].flat();

const SHAPES: readonly MachineShape[] = ["daun", "bintang", "bulan", "bunga"];
const MARKS = ["garis", "titik"] as const satisfies readonly MachineTrait[];
const isShape = (trait: MachineTrait) => (SHAPES as readonly MachineTrait[]).includes(trait);
const card = (traits: readonly MachineTrait[]): MachineCard => ({ id: traits.join("-"), traits });
const size = (age: AgeGroup, young: number, middle: number, old: number) => age === "5-6" ? young : age === "7-8" ? middle : old;

function make(random: Random, chapter: number, place: number, age: AgeGroup): MachinePuzzle | null {
  const { int, pick, shuffle, chance } = random;
  const shapes = shuffle(SHAPES).slice(0, size(age, 2, 3, 4));
  const words: readonly MachineTrait[] = [...shapes, ...MARKS];
  const cards = shapes.flatMap((shape) => [card([shape]), ...MARKS.map((mark) => card([shape, mark]))]);
  const single = (signal: MachineSignal): MachineRule => ({ traits: [pick(words)], signal });
  const double = (signal: MachineSignal): MachineRule => chance(.5)
    ? { traits: [pick(shapes), pick(MARKS)], signal }
    : { traits: shuffle(words).slice(0, 2), signal, match: "any" };
  const negative = (signal: MachineSignal): MachineRule => {
    const without = pick(words);
    if (chance(.35)) return { traits: [], without, signal };
    const trait = isShape(without) ? pick(MARKS) : pick(shapes);
    return { traits: [trait], without, signal };
  };
  const ruleWords = ({ traits, without, match }: MachineRule) => JSON.stringify([traits.toSorted(), without, match]);

  /** Chapters 1 to 4: rules with a lamp, a bell and a balloon. */
  function ruleMachine(special: ((signal: MachineSignal) => MachineRule)[], isReverse: boolean): MachinePuzzle | null {
    const signals: MachineSignal[] = chapter === 4 || (age === "9+" && (chapter > 1 || place > 0)) ? ["lampu", "bel", "balon"] : ["lampu", "bel"];
    const isLate = chapter < 4 && place > 10;
    const count = int(size(age, 1, 2, 3), size(age, isLate ? 3 : 2, isLate ? 4 : 3, 4));
    const rules = shuffle(Array.from({ length: count }, (_, index) => {
      const signal = signals[index] ?? pick(signals);
      return index === 0 || chance(.45) ? pick(special)(signal) : single(signal);
    }));
    if (new Set(rules.map(ruleWords)).size < count) return null;
    // Every rule must do something for some card, and not for all of them.
    if (rules.some((rule) => cards.every((item) => ruleFits(rule, item)) || !cards.some((item) => ruleFits(rule, item)))) return null;
    const used = signals.filter((signal) => rules.some((rule) => rule.signal === signal));
    if (isReverse) {
      const right = pick(cards);
      const result = machineResult(rules, right);
      const others = shuffle(cards.filter((item) => !sameSignals(machineResult(rules, item), result)));
      const options = shuffle([right, ...others.slice(0, size(age, int(1, 2), int(2, 3), int(3, 5)))]);
      if (!result.length && chance(.6)) return null;
      return options.length < size(age, 2, 3, 4) ? null : { rules, task: { direction: "reverse", result, options } };
    }
    const input = pick(cards);
    const right = machineResult(rules, input);
    if (!right.length && chance(.5)) return null;
    const known = age === "9+" ? signals : [...new Set([...used, "lampu"] as MachineSignal[])];
    const all = known.reduce<MachineSignal[][]>((sets, signal) => [...sets, ...sets.map((set) => [...set, signal])], [[]]);
    const others = shuffle(all.filter((set) => !sameSignals(set, right))).slice(0, size(age, int(1, 2), 3, int(3, 5)));
    const options = [right, ...others].toSorted((a, b) => a.length - b.length || signals.indexOf(a[0]) - signals.indexOf(b[0]));
    return { rules, task: { direction: "predict", card: input, options } };
  }

  const toy = (): MachineToy => ({ shape: pick(shapes), big: chance(.5), count: int(1, size(age, 3, 4, 5)) });
  const change = (): MachineChange => {
    switch (pick(["add", "add", "double", "size", "shape"] as const)) {
      case "add": return { kind: "add", by: age !== "5-6" && chance(.35) ? -int(1, 2) : int(1, size(age, 2, 3, 4)) };
      case "double": return { kind: "double" };
      case "size": return { kind: "size" };
      case "shape": return { kind: "shape", to: pick(shapes) };
    }
  };
  const test = (): ToyTest => {
    const kind = int(0, age === "5-6" ? 1 : 2);
    return kind === 0 ? { shape: pick(shapes) } : kind === 1 ? { big: chance(.5) } : { min: int(3, 6) };
  };
  const most = size(age, 6, 10, 14);
  /** Every step does what its sign says, and the numbers stay countable. */
  const isClean = (start: MachineToy, steps: readonly MachineChange[]) => runChanges(start, steps).every((now, index) => {
    const step = steps[index];
    if (now.count > most) return false;
    if (!step) return true;
    if (step.kind === "add" && now.count + step.by < 1) return false;
    return !toyPasses(now, step.only) || !sameToy(changeToy(now, step), now);
  });

  function changeMachine(conditional: boolean): MachinePuzzle | null {
    const count = conditional ? size(age, place < 8 ? 1 : 2, place < 10 ? 2 : 3, place < 6 ? 2 : place < 18 ? 3 : 4) : size(age, place < 10 ? 1 : int(1, 2), place < 8 ? int(1, 2) : place < 17 ? 2 : 3, place < 8 ? 2 : place < 16 ? 3 : 4);
    const steps = Array.from({ length: count }, (_, index) => ({ ...change(), ...(conditional && (index === 0 || chance(.6)) ? { only: test() } : {}) }));
    const [first, ...rest] = steps;
    const line = count > 1 ? [...rest.slice(0, 1), first, ...rest.slice(1)] : steps;
    const start = toy();
    if (!isClean(start, line)) return null;
    if (line.some((step, index) => index > 0 && JSON.stringify(step) === JSON.stringify(line[index - 1]))) return null;
    const toys = runChanges(start, line);
    const end = toys.at(-1)!;
    if (sameToy(end, start) && !conditional) return null;
    // Wrong answers are what comes out after a real slip: a step forgotten, a condition ignored, or one miscounted.
    const slips = [
      ...line.map((_, index) => runChanges(start, line.filter((_, other) => other !== index)).at(-1)!),
      ...line.map((_, index) => runChanges(start, line.map((step, other) => other === index ? { ...step, only: undefined } : step)).at(-1)!),
      runChanges(start, line.toReversed()).at(-1)!,
      { ...end, big: !end.big }, { ...end, count: end.count + 1 }, { ...end, count: end.count - 1 }, { ...end, shape: pick(shapes) },
    ].filter((slip) => slip.count > 0 && slip.count <= most && !sameToy(slip, end));
    const others = slips.filter((slip, index) => slips.findIndex((other) => sameToy(other, slip)) === index).slice(0, size(age, int(1, 2), 3, int(3, 5)));
    if (others.length < size(age, 1, 3, 3)) return null;
    return { rules: [], task: { direction: "change", toy: start, steps: line, options: shuffle([end, ...others]) } };
  }

  function secretMachine(): MachinePuzzle | null {
    const kinds = place < 5 && age === "5-6" ? [single] : place < 10 ? [single, double] : place < 15 ? [single, negative] : [single, double, negative];
    const guesses = Array.from({ length: size(age, int(2, 3), int(3, 4), int(4, 5)) }, () => pick(kinds)("lampu"));
    if (new Set(guesses.map(ruleWords)).size < guesses.length) return null;
    const tests = shuffle(cards).slice(0, size(age, int(2, 4), int(3, 5), int(4, 6)));
    const task = { direction: "secret" as const, tests, guesses, secret: int(0, guesses.length - 1) };
    const proof = proofCards(task);
    if (!proof || !tests.some((item) => ruleFits(guesses[task.secret], item)) || tests.every((item) => ruleFits(guesses[task.secret], item))) return null;
    const spare = age === "9+" ? int(0, 1) : 1;
    const isShort = age !== "5-6" && place >= 10 && proof.length + spare < tests.length;
    return { rules: [], task: isShort ? { ...task, tries: proof.length + spare } : task };
  }

  function programMachine(): MachinePuzzle | null {
    const slots = size(age, place < 5 ? 1 : 2, place < 15 ? 2 : 3, place < 10 ? 3 : int(3, 4));
    const blocks = Array.from({ length: Math.max(2, slots + size(age, int(0, 1), int(0, 2), int(0, 2))) }, () => ({ ...change(), ...(place >= 15 && chance(.25) ? { only: test() } : {}) }));
    if (blocks.length > 5 || new Set(blocks.map((block) => JSON.stringify(block))).size < blocks.length) return null;
    const start = toy();
    const order = shuffle(blocks.map((_, index) => index)).slice(0, slots);
    const steps = order.map((index) => blocks[index]);
    const goal = runChanges(start, steps).at(-1)!;
    if (!isClean(start, steps) || sameToy(start, goal)) return null;
    const task = { direction: "program" as const, toy: start, goal, blocks, slots };
    const solutions = solvePrograms(task);
    if (solutions.some((solution) => runProgram(task, solution).some(({ count }) => count > most))) return null;
    if (solutions.length * 2 > (blocks.length === slots ? 2 : 4) * slots) return null;
    return { rules: [], task };
  }

  // Levels 16 to 20 of the first chapters ask it the other way around.
  const isReverse = place >= 15 && place < 20;
  switch (chapter) {
    case 1: return ruleMachine([single], isReverse);
    case 2: return ruleMachine([double], isReverse);
    case 3: return ruleMachine([negative], isReverse);
    case 4: return ruleMachine(place < 5 ? [single] : place < 12 ? [double] : [double, negative], true);
    case 5: return changeMachine(false);
    case 6: return changeMachine(true);
    case 7: return secretMachine();
    default: return programMachine();
  }
}

const leaf = card(["daun"]);
const first = (rules: readonly MachineRule[], input: MachineCard, options: readonly (readonly MachineSignal[])[]): MachinePuzzle => ({ rules, task: { direction: "predict", card: input, options } });
const leafLight: MachineRule = { traits: ["daun"], signal: "lampu" };

assertUnique("Judul", TITLES);
assertUnique("Petunjuk", HINTS);
const curve = growCurve<MachinePuzzle>({
  seed: 5077,
  make,
  score: machineDifficulty,
  fixed: {
    1: {
      "5-6": first([leafLight], leaf, [["lampu"], []]),
      "7-8": first([leafLight, { traits: ["bintang"], signal: "bel" }], leaf, [[], ["lampu"], ["bel"]]),
      "9+": first([leafLight, { traits: ["bintang"], signal: "bel" }, { traits: ["titik"], signal: "bel" }], card(["daun", "garis"]), [[], ["lampu"], ["bel"], ["lampu", "bel"]]),
    },
  },
  ranges: {
    "5-6": [[3.1, 7.4], [4.5, 8.8], [5, 9.8], [5.4, 10.6], [6, 11.3], [7.2, 15], [8.5, 16.5], [9, 19.5]],
    "7-8": [[5.7, 9.6], [7.1, 13.5], [7.9, 15], [8.4, 17], [8.9, 18.2], [11.9, 23.5], [12.5, 25], [14, 31]],
    "9+": [[7.6, 11.1], [9, 16], [10, 18], [11, 24], [12, 25], [15, 32], [17, 33], [19, 36.5]],
  },
});

for (const puzzles of Object.values(curve)) for (const { task } of puzzles) {
  if (task.direction === "reverse" && task.options.some(({ id }, index) => task.options.findIndex((other) => other.id === id) !== index)) throw new Error("Kartu kembar");
}

const line = (index: number) => `  ${JSON.stringify({ id: index + 1, title: TITLES[index], hint: HINTS[index], ...curve["7-8"][index], ages: { "5-6": curve["5-6"][index], "9+": curve["9+"][index] } })},`;
writeFileSync("src/data/challenges/machine.ts", `import type { MachineLevel } from "@/lib/machine-rules";

/** Made by scripts/generate-machine-levels.ts. Every field is explained in machine-rules.ts. */
const LEVELS: readonly Omit<MachineLevel, "kind">[] = [
${TITLES.map((_, index) => line(index)).join("\n")}
];

export const MACHINE_LEVELS: MachineLevel[] = LEVELS.map((level) => ({ kind: "machine", ...level }));
`);
console.log("200 level Mesin Kalau-Maka ditulis.");
