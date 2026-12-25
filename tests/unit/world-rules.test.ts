import { describe, expect, it } from "vitest";
import { MAZE_LEVELS } from "@/data/levels/maze";
import { STORY_LEVELS } from "@/data/levels/story";
import { levelsForAge } from "@/data/levels-for-age";
import { AGE_GROUPS } from "@/lib/age-group";
import { isGoalLocked, isMazeStuck, shortWalk, snakesAt, solveMaze, startMaze, stepMaze, type MazeState } from "@/lib/maze-rules";
import type { ShapeCard, SortingRule } from "@/data/logic-levels";
import { readPuzzle } from "@/lib/sorting-codes";
import { crateAxis, crateFor, isAccepted, matchesRule, ruleAt, secondBins, traitsOf, yesNoQuestion } from "@/lib/sorting-rules";
import { nearestFirst } from "@/lib/tuning/maze";
import { judgeStory, storyPuzzle } from "@/lib/story-rules";

const STEPS: Record<string, { dx: number; dy: number }> = {
  atas: { dx: 0, dy: -1 }, bawah: { dx: 0, dy: 1 }, kiri: { dx: -1, dy: 0 }, kanan: { dx: 1, dy: 0 },
};
const toStep = (name: string) => STEPS[Object.keys(STEPS).find((key) => name.includes(key))!];

function walk(rows: readonly string[], names: string) {
  let state: MazeState = startMaze(rows);
  const notes: string[] = [];
  for (const name of names.split(" ")) {
    const move = stepMaze(rows, state, toStep(name));
    if (move.blocked !== undefined) return { state, notes, blocked: move.blocked };
    state = move.state;
    if (move.note) notes.push(move.note);
  }
  return { state, notes };
}

describe("aturan labirin", () => {
  it.each(AGE_GROUPS.flatMap((age) => levelsForAge("maze", age).map((level) => [level.id, age, level] as const)))("Level %i untuk umur %s bisa selesai lewat jalan dari petunjuk Kiko", (_, age, level) => {
    const path = solveMaze(level);
    expect(path.length).toBeGreaterThan(0);
    let state = startMaze(level.rows);
    path.forEach((name, index) => {
      const move = stepMaze(level.rows, state, toStep(name));
      if (move.blocked !== undefined) throw new Error(`Langkah ${index + 1}: ${move.blocked}`);
      state = move.state;
      expect(move.bitten).toBe(false);
      expect(move.atGoal).toBe(index === path.length - 1);
    });
    expect(state.steps).toBe(path.length);
    expect(isGoalLocked(level.rows, state)).toBe(false);
    if (level.energy !== undefined) expect(level.energy - path.length).toBeGreaterThanOrEqual(age === "9+" ? 2 : 4);
  });

  it("umur 5–6 boleh mengambil yang terdekat dulu, umur 9+ harus merencanakan urutannya", () => {
    for (const { id, rows, energy = Infinity } of levelsForAge("maze", "5-6")) {
      const steps = nearestFirst(rows);
      expect(steps, `Level ${id}`).not.toBeNull();
      expect(steps, `Level ${id}`).toBeLessThanOrEqual(energy);
    }
    for (const { id, rows } of levelsForAge("maze", "9+").slice(5)) {
      expect((nearestFirst(rows) ?? 99) - solveMaze({ rows }).length, `Level ${id}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("semua peta berbeda, punya buah, dan memakai hal baru di babnya", () => {
    expect(new Set(MAZE_LEVELS.map(({ rows }) => rows.join("/"))).size).toBe(200);
    const news = [/F/, /K/, /D/, /[<>^v]/, /=/, /I/, /[HU12]/, /[KDI=HU12<>^v]/];
    for (const { id, rows } of MAZE_LEVELS) {
      expect(rows.join(""), `Level ${id}`).toMatch(/F/);
      expect(rows.join(""), `Level ${id}`).toMatch(news[Math.ceil(id / 25) - 1]);
      expect(new Set(rows.map((row) => row.length)).size, `Level ${id}`).toBe(1);
    }
  });

  it("semak, ujung pulau, dan pagar tertutup menahan Kiko", () => {
    expect(walk(["SX", ".G"], "kanan").blocked).toContain("tidak ada jalan");
    expect(walk(["SX", ".G"], "atas").blocked).toContain("ujung pulau");
    expect(walk(["SDG"], "kanan").blocked).toContain("Pagar");
    expect(walk(["BSDG"], "kiri kanan kanan").state).toMatchObject({ x: 2, doorOpen: true, steps: 3 });
  });

  it("peti terkunci sampai buah, kunci, dan lentera selesai", () => {
    expect(walk(["FSG"], "kanan").blocked).toContain("1 buah");
    expect(walk(["FSG"], "kiri kanan kanan").state).toMatchObject({ x: 2, fruits: ["0,0"] });
    expect(walk(["KSG"], "kanan").blocked).toContain("kunci");
    expect(walk(["KSG"], "kiri kanan kanan").state).toMatchObject({ x: 2, hasKey: true });
    expect(walk(["S2.1G"], "kanan").notes).toEqual(["Lentera 2 belum bisa menyala. Lentera 1 dulu!"]);
    expect(walk(["1S.2G"], "kiri kanan kanan kanan kanan").state).toMatchObject({ x: 4, post: 2 });
  });

  it("jembatan runtuh setelah dilewati, es meluncurkan Kiko, dan panah hanya satu arah", () => {
    expect(walk(["S=G"], "kanan").state.collapsed).toEqual([]);
    expect(walk(["S=.G"], "kanan kanan kiri").blocked).toContain("runtuh");
    expect(walk(["SII.G"], "kanan").state).toMatchObject({ x: 3, steps: 1 });
    expect(walk(["SIIX", "..G."], "kanan").state).toMatchObject({ x: 2 });
    expect(walk(["S<G"], "kanan").blocked).toContain("melawan");
    expect(walk(["S>G", "..."], "kanan bawah").blocked).toContain("satu arah");
  });

  it("tahu kapan jalannya habis, supaya anak tidak terjebak diam-diam", () => {
    const rows = ["FS=.G"];
    const state = walk(rows, "kanan kanan").state;
    expect(isMazeStuck(rows, startMaze(rows))).toBe(false);
    expect(isMazeStuck(rows, state)).toBe(true);
  });

  it("ular merayap satu petak setiap langkah dan mengagetkan Kiko kalau bertemu atau berpapasan", () => {
    const rows = ["S....", "XH..X", "G...X"];
    expect([0, 1, 2, 3, 4].map((steps) => snakesAt(rows, steps)[0].x)).toEqual([1, 2, 3, 2, 1]);
    const meet = stepMaze(rows, { ...startMaze(rows), x: 2, y: 0 }, { dx: 0, dy: 1 });
    expect(meet).toMatchObject({ bitten: true });
    const pass = stepMaze(rows, { ...startMaze(rows), x: 2, y: 1 }, { dx: -1, dy: 0 });
    expect(pass).toMatchObject({ bitten: true });
    expect(stepMaze(rows, { ...startMaze(rows), x: 1, y: 0 }, { dx: 0, dy: 1 })).toMatchObject({ bitten: false });
  });

  it("ketukan hanya mengantar Kiko ke petak yang dekat, tanpa menyeberangi jembatan sendiri", () => {
    const rows = ["S.....G"];
    expect(shortWalk(rows, startMaze(rows), { x: 4, y: 0 }, 4)).toHaveLength(4);
    expect(shortWalk(rows, startMaze(rows), { x: 5, y: 0 }, 4)).toBeNull();
    expect(shortWalk(["S=.G"], startMaze(["S=.G"]), { x: 2, y: 0 }, 4)).toBeNull();
    expect(shortWalk(["S=.G"], startMaze(["S=.G"]), { x: 1, y: 0 }, 4)).toHaveLength(1);
  });
});

describe("aturan gudang", () => {
  const all = AGE_GROUPS.flatMap((age) => levelsForAge("sorting", age).map((level) => ({ level, name: `Level ${level.id}, umur ${age}` })));

  it("setiap kartu cocok dengan tepat satu kotak di setiap tahap", () => {
    for (const { level, name } of all) level.cards.forEach((card, index) => {
      const rule = ruleAt(level, index);
      if (!rule.bins) return;
      const first = crateFor(rule.bins, card);
      for (const [bins, home] of [[rule.bins, first], [secondBins(rule, first), 0]] as const) {
        if (!bins) continue;
        expect(home, name).toBeGreaterThanOrEqual(0);
        const named = bins.filter((bin) => traitsOf(bin.rule).length && matchesRule(card, bin.rule));
        // "Lainnya" is only for cards without a crate of their own.
        expect(named.length, name).toBe(traitsOf(bins[crateFor(bins, card)].rule).length ? 1 : 0);
      }
    });
  });

  it("setiap aturan Ya atau Tidak memerlukan kedua jawaban", () => {
    for (const { level, name } of all) {
      const starts = [0, ...(level.changes ?? []).map(({ from }) => from)];
      starts.forEach((start, index) => {
        const rule = ruleAt(level, start);
        if (rule.bins) return;
        expect(new Set(level.cards.slice(start, starts[index + 1]).map((card) => isAccepted(rule, card))).size, name).toBe(2);
      });
    }
  });

  it("aturan yang berganti mengubah jawaban sedikitnya satu kartu", () => {
    for (const { level, name } of all) for (const [index, change] of (level.changes ?? []).entries()) {
      const before = ruleAt(level, change.from - 1);
      const cards = level.cards.slice(change.from, level.changes![index + 1]?.from);
      const answer = (rule: SortingRule, card: ShapeCard) => rule.bins ? rule.bins[crateFor(rule.bins, card)]?.label : String(isAccepted(rule, card));
      expect(cards.some((card) => answer(before, card) !== answer(change, card)), name).toBe(true);
    }
  });

  it("contoh di Tebak Aturan sesuai aturannya dan tidak menyisakan tebakan lain", () => {
    const values = { shape: ["lingkaran", "segitiga", "persegi", "bintang"], color: ["merah", "biru", "hijau", "kuning"], size: ["kecil", "sedang", "besar"], pattern: ["polos", "bergaris", "bertitik"] };
    const one = Object.entries(values).flatMap(([trait, names]) => names.map((name) => ({ [trait]: name }) as Partial<ShapeCard>));
    const guesses = [...one, ...one.flatMap((a) => one.filter((b) => Object.keys(a)[0] < Object.keys(b)[0]).map((b) => ({ ...a, ...b })))];
    for (const { level, name } of all) {
      if (!level.examples) continue;
      for (const { card, accepted } of level.examples) expect(isAccepted(level, card), name).toBe(accepted);
      for (const rule of guesses) {
        if (level.examples.some(({ card, accepted }) => matchesRule(card, rule) !== accepted)) continue;
        for (const card of level.cards) expect(matchesRule(card, rule), `${name}: ${JSON.stringify(rule)}`).toBe(isAccepted(level, card));
      }
    }
  });

  it("membaca kode level", () => {
    expect(readPuzzle("=l lu smc /#m,* pk")).toMatchObject({
      mode: "binary", rule: { shape: "lingkaran" },
      cards: [{ shape: "lingkaran", color: "biru" }, { shape: "segitiga", color: "merah", size: "kecil" }, { shape: "persegi", color: "kuning" }],
      changes: [{ from: 2, mode: "three-bins", bins: [{ label: "Merah" }, { label: "Lainnya", rule: {} }] }],
    });
    expect(readPuzzle("?!l-r lmo+ lmr-")).toMatchObject({ mode: "infer", excludeRule: { pattern: "bergaris" }, examples: [{ accepted: true }, { accepted: false }] });
    expect(readPuzzle("~l,s lm1")).toMatchObject({ mode: "fix-wrong", preSorted: [{ binIndex: 1 }] });
    const branch = readPuzzle("#m,u>l,s;c,g lmc sug");
    expect(secondBins(branch, crateFor(branch.bins!, branch.cards[1]))?.map(({ label }) => label)).toEqual(["Kecil", "Besar"]);
  });

  it("menyebut ciri pembeda kotak hanya kalau cirinya satu", () => {
    expect(crateAxis([{ label: "Merah", rule: { color: "merah" } }])).toBe("warna");
    expect(crateAxis([{ label: "Segitiga merah", rule: { color: "merah", shape: "segitiga" } }])).toBeUndefined();
    expect(yesNoQuestion({ mode: "or", rule: { shape: "segitiga", color: "biru" } }).question).toBe("Apakah kartu ini berbentuk segitiga atau berwarna biru?");
  });
});

describe("aturan cerita", () => {
  it.each(AGE_GROUPS)("semua level untuk umur %s bisa selesai dan punya pilihan yang salah", (age) => {
    for (const level of levelsForAge("story", age)) {
      const puzzle = storyPuzzle(level);
      const ids = puzzle.choices.map(({ id }) => id);
      const open = puzzle.layout === "basket" ? 1 : puzzle.pages.filter(({ text }) => text === undefined).length;
      expect(puzzle.needed, `Level ${level.id}`).toBe(open);
      expect(puzzle.orders.length, `Level ${level.id}`).toBeGreaterThan(0);
      expect(ids.some((id) => puzzle.orders.every(([first]) => first !== id)), `Level ${level.id}`).toBe(true);
      expect(new Set(ids).size, `Level ${level.id}`).toBe(ids.length);
      expect(ids.length, `Level ${level.id}`).toBeLessThanOrEqual(7);
      for (const order of puzzle.orders) {
        expect(new Set(order).size).toBe(puzzle.needed);
        expect(ids).toEqual(expect.arrayContaining([...order]));
        expect(judgeStory(puzzle, order, order.map(() => false))).not.toContain(false);
      }
    }
  });

  it("kartu yang benar tetap di halamannya dan urutan sah yang terdekat dipakai", () => {
    const puzzle = storyPuzzle({ ...STORY_LEVELS[0], steps: ["a", "b", "c", "d"] });
    expect(judgeStory(puzzle, ["0", "2", "1", "3"], [false, false, false, false])).toEqual([true, false, false, true]);
    const free = storyPuzzle({ ...STORY_LEVELS[0], steps: ["a", "b", "c", "d"], mode: "multi-valid", validOrders: [[0, 1, 2, 3], [0, 2, 1, 3]] });
    expect(judgeStory(free, ["0", "2", "1", "3"], [false, false, false, false])).not.toContain(false);
    expect(judgeStory(free, ["0", "2", "3", "1"], [true, true, false, false])).toEqual([true, true, false, false]);
  });

  it("dua tokoh boleh bergantian, tetapi masing-masing punya urutannya sendiri", () => {
    const { orders } = storyPuzzle({ ...STORY_LEVELS[0], mode: "merge", steps: ["a1", "a2", "b1", "akhir"], branches: [{ actor: "A", steps: ["a1", "a2"] }, { actor: "B", steps: ["b1"] }] });
    expect(orders.map((order) => order.join(""))).toEqual(["0123", "0213", "2013"]);
  });

  it("semua sebab dijawab sekaligus, dan salah satu kartu masuk keranjang", () => {
    const pairs = storyPuzzle({ ...STORY_LEVELS[0], mode: "cause-effect", steps: ["s1", "a1", "s2", "a2"], given: [1, 3], distractors: ["x"] });
    expect(pairs.pages.map(({ label, text }) => `${label}:${text ?? "?"}`)).toEqual(["Sebab:?", "Akibat:a1", "Sebab:?", "Akibat:a2"]);
    expect(pairs.orders).toEqual([["0", "2"]]);
    const odd = storyPuzzle({ ...STORY_LEVELS[0], mode: "odd-one-out", steps: ["a", "b"], distractors: ["x", "y"] });
    expect(odd.orders).toEqual([["0", "1", "x0"], ["0", "1", "x1"]]);
  });
});
