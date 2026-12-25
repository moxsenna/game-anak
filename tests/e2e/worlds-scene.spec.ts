import { expect, test, type Locator, type Page } from "@playwright/test";
import { CHALLENGE_WORLDS } from "../../src/data/challenge-worlds";
import { MAZE_LEVELS } from "../../src/data/levels/maze";
import { SORTING_LEVELS } from "../../src/data/levels/sorting";
import { allAnswers, brokenClues, hatKey } from "../../src/lib/detective-rules";
import { STORY_LEVELS } from "../../src/data/levels/story";
import { solveTrains } from "../../src/lib/trains-rules";
import { crateFor } from "../../src/lib/sorting-rules";
import { solveMaze } from "../../src/lib/maze-rules";
import { machineResult, sameSignals } from "../../src/lib/machine-rules";
import { GAME_MODULE_IDS, type GameModuleId } from "../../src/lib/game-types";

async function openLevel(page: Page, world: GameModuleId, level: number) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: null },
  }));
  await page.route("**/api/progress/sync", (route) => route.fulfill({ status: 403, json: {} }));
  await page.addInitScript(([name, done]) => {
    localStorage.setItem("logika_age_group_v1", "7-8");
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({ completed: { [name]: Array.from({ length: Number(done) }, (_, index) => index + 1) } }));
  }, [world, level - 1] as const);
  await page.goto(`/play/${world}`);
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText(new RegExp(`Lv ${level}\\b`));
}

const stars = (page: Page, count: number) => expect(page.getByRole("img", { name: `Mendapatkan ${count} bintang` })).toBeVisible({ timeout: 10_000 });

const KEY_OF: Record<string, string> = { atas: "ArrowUp", bawah: "ArrowDown", kiri: "ArrowLeft", kanan: "ArrowRight" };

/** The middle of the tile next to Kiko, or `far` tiles away. */
async function tileFrom(page: Page, direction: string, far = 1) {
  const box = (await page.locator(`[data-kiko-target="${direction}"]`).boundingBox())!;
  const [dx, dy] = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[direction]!;
  return { x: box.x + box.width / 2 + dx * box.width * (far - 1), y: box.y + box.height / 2 + dy * box.height * (far - 1) };
}

test("labirin: menabrak tidak dihukum, ketukan dan gambar jalan menggerakkan Kiko sampai peti terbuka", async ({ page }) => {
  // Level 3 is a ring around a pond, with Kiko at the bottom.
  await openLevel(page, "maze", 3);
  const place = page.getByText(/^Kiko di baris/);
  await expect(place).toContainText("Kiko di baris 5, kolom 3.");
  await page.keyboard.press("ArrowUp");
  await expect(page.getByText("Di situ tidak ada jalan. Coba arah lain.")).toBeVisible();

  const tap = await tileFrom(page, "ArrowLeft", 2);
  await page.mouse.click(tap.x, tap.y);
  await expect(place).toContainText("baris 5, kolom 1.");

  const kiko = await tileFrom(page, "ArrowUp", 0);
  const corner = await tileFrom(page, "ArrowUp", 3);
  await page.mouse.move(kiko.x, kiko.y);
  await page.mouse.down();
  await page.mouse.move(corner.x, corner.y, { steps: 12 });
  await expect(place).toContainText("baris 5, kolom 1.");
  await page.mouse.up();
  await expect(place).toContainText("baris 2, kolom 1.");
  await expect(page.getByRole("img", { name: "Buah terkumpul: 1 dari 3" })).toBeVisible();

  await page.getByRole("button", { name: "Ulangi" }).click();
  await expect(place).toContainText("baris 5, kolom 3.");
  for (const name of solveMaze(MAZE_LEVELS[2])) await page.keyboard.press(KEY_OF[name]);
  await expect(page.getByText("Hore, peti hartanya terbuka!")).toBeVisible();
  // Without a mistake the next level starts by itself, sometimes before the stars could be seen here.
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText("Lv 4");
});

test("labirin: kehabisan tenaga mengurangi bintang dan mengembalikan Kiko ke awal", async ({ page }) => {
  const level = MAZE_LEVELS.find(({ energy }) => energy !== undefined)!;
  await openLevel(page, "maze", level.id);
  const place = page.getByText(/^Kiko di baris/);
  const start = (await place.textContent())!.split(".")[0];
  const open = (await place.textContent())!.match(/Ke (atas|kiri|bawah|kanan): bisa lewat/)![1];
  const back = { atas: "bawah", bawah: "atas", kiri: "kanan", kanan: "kiri" }[open]!;
  for (let step = 0; step < level.energy!; step++) await page.keyboard.press(KEY_OF[step % 2 ? back : open]);
  await expect(page.getByText(/Kiko kehabisan tenaga/)).toBeVisible();
  await expect(page.getByText("Ketuk petak, atau gambar jalan dengan jari")).toBeVisible();
  await expect(place).toContainText(start);
  for (const name of solveMaze(level)) await page.keyboard.press(KEY_OF[name]);
  await stars(page, 2);
});

test("labirin: ular mengagetkan Kiko, lalu Kiko mundur selangkah", async ({ page }) => {
  // Walk through the map as if the snake were not there until it bites.
  const level = MAZE_LEVELS[150];
  const naive = solveMaze({ rows: level.rows.map((row) => row.replace(/[HU]/g, ".")) });
  await openLevel(page, "maze", 151);
  for (const name of naive) {
    await page.keyboard.press(KEY_OF[name]);
    if (await page.getByText(/bertemu ular/).isVisible()) break;
  }
  await expect(page.getByText(/bertemu ular/)).toBeVisible();
  await expect(page.getByText("Tunggu ularnya menjauh, baru lewat.")).toBeVisible();
});

test("kereta: jatah habis mengembalikan susunan awal, lalu urutan tepat memberangkatkan kereta", async ({ page }) => {
  const level = CHALLENGE_WORLDS.trains.levels[2];
  await openLevel(page, "trains", 3);
  const car = (id: string) => page.locator(`[data-kiko-target="car-${id}"]`);
  const [first, second] = level.cars.map(({ id }) => id);
  for (let swap = 0; swap < level.moveLimit; swap++) {
    await car(first).click();
    await car(second).click();
  }
  await expect(page.getByText(/Jatah tukar habis/)).toBeVisible();
  await expect(page.getByText(`Sisa tukar: ${level.moveLimit}`)).toBeVisible();
  await expect(car(first)).toHaveAccessibleName(/urutan 1/);

  for (const [left, right] of solveTrains(level)) {
    await car(left).click();
    await car(right).click();
  }
  await expect(page.getByText(/Keretanya berangkat/)).toBeVisible();
  await stars(page, 2);
});

test("kereta: gerbong bisa diseret ke sebelahnya", async ({ page }) => {
  await openLevel(page, "trains", 3);
  const cars = page.getByRole("button", { name: /^Gerbong/ });
  const [from, to] = [(await cars.nth(0).boundingBox())!, (await cars.nth(1).boundingBox())!];
  await page.mouse.move(from.x + from.width / 2, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + 20, { steps: 6 });
  await page.mouse.up();
  await expect(cars.nth(0)).toHaveAccessibleName(/urutan 2/);
});

test("mesin: kartu yang salah menunjukkan reaksinya sendiri", async ({ page }) => {
  const level = CHALLENGE_WORLDS.machine.levels.find(({ task }) => task.direction === "reverse")!;
  if (level.task.direction !== "reverse") throw new Error("Level terbalik tidak ada");
  const { options, result } = level.task;
  const right = options.findIndex((card) => sameSignals(machineResult(level.rules, card), result));
  await openLevel(page, "machine", level.id);
  const cards = page.getByRole("group", { name: "Pilih kartu masuk" }).getByRole("button");
  await cards.nth(right === 0 ? 1 : 0).click();
  await expect(page.getByText(/^Kartu itu membuat:/)).toBeVisible();
  await cards.nth(right).click();
  await expect(page.getByText("Reaksi mesinnya tepat!")).toBeVisible();
  await stars(page, 2);
});

test("gudang: kartu bisa diseret ke kotak", async ({ page }) => {
  const level = SORTING_LEVELS[37];
  await openLevel(page, "sorting", 38);
  const { label } = level.bins![crateFor(level.bins!, level.cards[0])];
  const card = (await page.locator('[data-puzzle-drag="card"]').boundingBox())!;
  const crate = (await page.getByRole("button", { name: `Kotak ${label}`, exact: true }).boundingBox())!;
  await page.mouse.move(card.x + 40, card.y + 40);
  await page.mouse.down();
  await page.mouse.move(crate.x + crate.width / 2, crate.y + crate.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText(`1 dari ${level.cards.length} kartu sudah dipilah`)).toBeVisible();
  await expect(page.getByText(`Pas! Kartu masuk ke kotak ${label}.`)).toBeVisible();
});

/** Drags the middle of one element to the middle of another. */
async function drag(page: Page, from: Locator, to: Locator) {
  const [a, b] = [(await from.boundingBox())!, (await to.boundingBox())!];
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
}

test("cerita: kartu diseret, ditukar, dan dikembalikan; hanya kartu yang salah keluar dari buku", async ({ page }) => {
  // The first story with four pages.
  const { steps } = STORY_LEVELS[10];
  await openLevel(page, "story", 11);
  const book = page.getByRole("list", { name: "Urutan ceritamu" });
  const card = (step: number) => page.locator(`[data-kiko-target="story-${step}"]`);
  const pageAt = (index: number) => book.getByRole("listitem").nth(index);

  // A tap only reads the card aloud.
  await card(0).click();
  await expect(card(0)).toHaveAttribute("aria-pressed", "true");
  await expect(book).not.toContainText(steps[0]);

  for (const step of [0, 2, 1]) await drag(page, card(step), pageAt([0, 2, 1].indexOf(step)));
  await expect(pageAt(1)).toContainText(steps[2]);
  await drag(page, card(2), page.getByRole("group", { name: "Kartu kejadian" }));
  await expect(book).not.toContainText(steps[2]);
  await drag(page, card(2), pageAt(1));
  await drag(page, card(3), pageAt(3));
  await page.getByRole("button", { name: "Periksa", exact: true }).click();
  await expect(page.getByText("Belum urut. Yang benar tetap di buku.")).toBeVisible();
  await expect(book).not.toContainText(steps[1]);
  await expect(pageAt(0)).toContainText("sudah benar");
  await expect(pageAt(3)).toContainText("sudah benar");

  // Dropping a card on a filled page swaps the two.
  await drag(page, card(2), pageAt(1));
  await drag(page, card(1), pageAt(2));
  await drag(page, card(2), pageAt(2));
  await expect(book.getByRole("listitem")).toHaveText(steps.map((step) => new RegExp(step)));
  await page.getByRole("button", { name: "Periksa", exact: true }).click();
  await page.getByRole("button", { name: "Lewati cerita" }).click();
  await stars(page, 2);
});

test("cerita: bisa disusun dengan keyboard", async ({ page }) => {
  await openLevel(page, "story", 4);
  for (const step of [0, 1, 2]) {
    await page.locator(`[data-kiko-target="story-${step}"]`).press("Enter");
    await page.getByRole("button", { name: `Halaman ${step + 1}, kosong` }).press("Enter");
    await expect(page.locator(`[data-kiko-target="story-${step}"]`)).toBeFocused();
  }
  await page.getByRole("button", { name: "Periksa", exact: true }).press("Enter");
  await page.getByRole("button", { name: "Lewati cerita" }).press("Enter");
  await stars(page, 3);
});

test("cerita: kartu yang tidak nyambung masuk keranjang dan sisanya diurutkan", async ({ page }) => {
  const { steps } = STORY_LEVELS[75];
  await openLevel(page, "story", 76);
  await drag(page, page.locator('[data-kiko-target="story-x0"]'), page.getByRole("button", { name: "Keranjang, kosong" }));
  for (const step of steps.keys()) {
    await drag(page, page.locator(`[data-kiko-target="story-${step}"]`), page.getByRole("button", { name: `Halaman ${step + 1}, kosong` }));
  }
  await page.getByRole("button", { name: "Periksa", exact: true }).click();
  await expect(page.getByText("Betul! Sekarang ceritanya nyambung.")).toBeVisible();
  await page.getByRole("button", { name: "Lewati cerita" }).click();
  await stars(page, 3);
});

test("cerita: tiap sebab dipasangkan dengan akibatnya", async ({ page }) => {
  await openLevel(page, "story", 51);
  const causes = page.getByRole("button", { name: "Sebab, kosong" });
  await expect(causes).toHaveCount(2);
  // The second pair first, so that filling one page does not change which one is meant.
  await drag(page, page.locator('[data-kiko-target="story-2"]'), causes.nth(1));
  await drag(page, page.locator('[data-kiko-target="story-0"]'), causes.first());
  await page.getByRole("button", { name: "Periksa", exact: true }).click();
  await expect(page.getByText("Sebab dan akibatnya cocok!")).toBeVisible();
});

test("detektif: petunjuk yang belum cocok ditandai dan hadiah bisa diganti", async ({ page }) => {
  const level = CHALLENGE_WORLDS.detective.levels[1];
  await openLevel(page, "detective", 2);
  const give = async (order: readonly string[]) => {
    for (const [index, { id }] of level.animals.entries()) {
      await page.locator(`[data-kiko-target="gift-${order[index]}"]`).click();
      await page.locator(`[data-kiko-target="animal-${id}"]`).click();
    }
    await page.getByRole("button", { name: "Periksa Hadiah" }).click();
  };
  await page.getByRole("button", { name: "Periksa Hadiah" }).click();
  await expect(page.getByText("Bagikan hadiah ke semua hewan dulu ya.")).toBeVisible();
  const [answer] = allAnswers(level);
  const right = level.animals.map(({ id }) => answer[id]!);
  const wrong = [right[1], right[0], ...right.slice(2)];
  const broken = brokenClues(level, Object.fromEntries(level.animals.map(({ id }, index) => [id, wrong[index]])));
  await give(wrong);
  await expect(page.getByRole("listitem").filter({ hasText: "Belum cocok." })).toHaveCount(broken.length);
  await expect(page.getByRole("button", { name: "Periksa Hadiah" })).toBeEnabled();
  await give(right);
  await expect(page.getByText("Semua hadiah sampai ke pemiliknya!")).toBeVisible();
  await stars(page, 2);
});

test("detektif: tiap hewan mendapat hadiah dan topi, diseret atau dengan keyboard", async ({ page }) => {
  const level = CHALLENGE_WORLDS.detective.levels[100];
  await openLevel(page, "detective", 101);
  const [answer] = allAnswers(level);
  for (const { id } of level.animals) {
    const animal = page.locator(`[data-kiko-target="animal-${id}"]`);
    await drag(page, page.locator(`[data-kiko-target="gift-${answer[id]}"]`), animal);
    await expect(animal).not.toHaveAccessibleName(/Topi/);
    await page.locator(`[data-kiko-target="gift-${answer[hatKey(id)]}"]`).press("Enter");
    await animal.press("Enter");
    await expect(animal).toHaveAccessibleName(/hadiah .+, Topi .+/);
  }
  await page.getByRole("button", { name: "Periksa Hadiah" }).click();
  await stars(page, 3);
});

test("detektif: satu petunjuk boleh keliru", async ({ page }) => {
  const level = CHALLENGE_WORLDS.detective.levels[150];
  await openLevel(page, "detective", 151);
  await expect(page.getByText("1 petunjuk keliru")).toBeVisible();
  const [answer] = allAnswers(level);
  for (const { id } of level.animals) {
    await page.locator(`[data-kiko-target="gift-${answer[id]}"]`).click();
    await page.locator(`[data-kiko-target="animal-${id}"]`).click();
  }
  await page.getByRole("button", { name: "Periksa Hadiah" }).click();
  await stars(page, 3);
});

test("bintang: kalah bisa main lagi dan pilihan terkunci selama giliran Kiko", async ({ page }) => {
  await openLevel(page, "stars", 4);
  const take = (amount: number) => page.locator(`[data-kiko-target="take-${amount}"]`);
  await expect(page.getByRole("heading", { name: "4 bintang tersisa" })).toBeVisible();
  await take(2).click();
  await expect(take(1)).toBeDisabled();
  await expect(page.getByText("Kiko Menang", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Main Lagi/ }).click();
  await take(1).click();
  await expect(page.getByText(/Giliranmu!$/)).toBeVisible();
  const left = Number((await page.getByRole("heading", { name: /bintang tersisa/ }).textContent())!.split(" ")[0]);
  await take(left).click();
  await expect(page.getByText("Kamu Menang!", { exact: true })).toBeVisible();
  await stars(page, 2);
});

for (const world of GAME_MODULE_IDS) {
  test(`adegan ${world} memenuhi layar dan muat ke samping di HP kecil`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", ({ message }) => errors.push(message));
    await page.setViewportSize({ width: 360, height: 640 });
    await openLevel(page, world, 12);
    await expect(page.locator(`[data-scene-backdrop="${world}"]`)).toBeVisible();
    for (const [width, height] of [[360, 640], [320, 568], [390, 844]]) {
      await page.setViewportSize({ width, height });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
      const content = (await page.locator("#game-content").boundingBox())!;
      expect(content.y + content.height).toBeGreaterThanOrEqual(height - 21);
    }
    expect(errors).toEqual([]);
  });
}
