import { expect, test, type Page } from "@playwright/test";
import { TARGET_LEVELS } from "../../src/data/levels/target";
import type { TargetLevelConfig } from "../../src/lib/game-types";

test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, serviceWorkers: "block" });

const card = (page: Page, value: number) => page.getByRole("button", { name: `Pilih kartu angka ${value}`, exact: true });
const status = (page: Page) => page.getByRole("main").getByRole("status");
const stars = (page: Page, count = 3) => page.getByRole("img", { name: `Mendapatkan ${count} bintang` });
const map = (page: Page) => page.getByRole("button", { name: "Buka Peta Level" });

/** The levels are generated, so a test asks for the kind of puzzle it needs. */
function find<Found>(from: number, test: (level: TargetLevelConfig) => Found | undefined | false) {
  for (const level of TARGET_LEVELS.slice(from - 1)) {
    const found = test(level);
    if (found) return { ...level, found };
  }
  throw new Error(`Tidak ada level yang cocok mulai dari ${from}`);
}
/** All pairs of cards from a hand. */
const pairs = (pool: readonly number[]) => pool.flatMap((a) => pool.filter((b) => b !== a).map((b) => [a, b] as const));

/** Opens Target Angka with every level before `level` done. */
async function openLevel(page: Page, level: number) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: null },
  }));
  const done = Array.from({ length: level - 1 }, (_, index) => index + 1);
  await page.addInitScript((saved) => {
    if (!localStorage.getItem("logika_anak_progress_v1")) localStorage.setItem("logika_anak_progress_v1", saved);
    localStorage.setItem("logika_audio_muted_v1", "1");
    localStorage.setItem("logika_age_group_v1", "7-8");
  }, JSON.stringify({ completed: { target: done }, starsByModule: { target: Object.fromEntries(done.map((id) => [id, 3])) } }));
  await page.goto("/play/target");
  await expect(map(page)).toContainText(`Lv ${level}`);
}

async function dragToTower(page: Page, value: number) {
  const from = (await card(page, value).boundingBox())!;
  const to = (await page.locator('[data-puzzle-drop="tower"]').boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 3, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
}

test("kartu yang membuat menara terlalu tinggi jatuh, yang pas membuka peti dan melanjutkan sendiri", async ({ page }) => {
  const { id, target, found: [first, right, high] } = find(3, ({ target, pool }) => pairs(pool).filter(([a, b]) => a + b === target)
    .map(([a, b]) => [a, b, pool.find((value) => value !== a && a + value > target)!]).find((cards) => cards[2]));
  await openLevel(page, id);
  await dragToTower(page, first);
  await expect(status(page)).toHaveText(`Tinggi menara ${first} dari ${target}.`);
  await dragToTower(page, high);
  await expect(status(page)).toHaveText(`Kelebihan ${first + high - target}! Menaranya terlalu tinggi.`);
  await card(page, right).click({ force: true });
  await expect(status(page)).toHaveText(`Tinggi menara ${first} dari ${target}.`);
  await expect(card(page, high)).toHaveAttribute("aria-pressed", "false");
  await card(page, right).click();
  await expect(status(page)).toHaveText(`Tepat ${target}! Peti terbuka.`);
  await expect(stars(page, 2)).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(map(page)).toContainText(`Lv ${id + 1}`);
});

test("kartu bisa dilepas dari menara maupun dari tangan", async ({ page }) => {
  const { id, target, found: [a, b] } = find(3, ({ target, pool }) => pairs(pool).find(([a, b]) => a + b < target));
  await openLevel(page, id);
  await card(page, a).click();
  await card(page, b).click();
  await page.getByRole("button", { name: `Lepas angka ${a}`, exact: true }).click();
  await expect(status(page)).toHaveText(`Tinggi menara ${b} dari ${target}.`);
  await page.getByRole("button", { name: `Lepas kartu angka ${b}`, exact: true }).click();
  await expect(status(page)).toHaveText(`Susun menara setinggi ${target}!`);
});

test("jumlah kartu harus tepat", async ({ page }) => {
  const { id, target, found } = find(26, ({ target, pool, requiredCount }) => {
    const low = pairs(pool).find(([a, b]) => a + b < target);
    const right = pairs(pool).find(([a, b]) => a + b === target);
    return requiredCount === 2 && low && right && { low, right };
  });
  await openLevel(page, id);
  const [a, b] = found.low;
  await card(page, a).click();
  await card(page, b).click();
  await expect(status(page)).toHaveText(`Masih kurang ${target - a - b}. Coba kartu lain!`);
  await expect(status(page)).toHaveText(`Tinggi menara ${a} dari ${target}.`);
  await page.getByRole("button", { name: `Lepas kartu angka ${a}` }).click();
  for (const value of found.right) await card(page, value).click();
  await expect(stars(page, 2)).toBeVisible();
});

test("menara dimulai dari kartu awal", async ({ page }) => {
  const { id, target, fixedCards, found } = find(51, ({ target, pool, fixedCards }) => {
    if (fixedCards?.length !== 1) return undefined;
    return pairs(pool).find(([a, b]) => a + b + fixedCards[0] === target);
  });
  await openLevel(page, id);
  await expect(status(page)).toHaveText(`Menara sudah ${fixedCards![0]}. Naikkan sampai ${target}!`);
  for (const value of found) await card(page, value).click();
  await expect(stars(page)).toBeVisible();
});

test("kartu minus menurunkan Kiko dan melewati target bukan kesalahan", async ({ page }) => {
  const { id, target, found: [up, down] } = find(76, ({ target, pool, allowSubtract, requiredCount }) =>
    allowSubtract && !requiredCount && pairs(pool).find(([a, b]) => a - b === target));
  await openLevel(page, id);
  await card(page, up).click();
  await expect(status(page)).toHaveText(`Kelebihan ${up - target}. Pakai tombol − supaya turun.`);
  await page.getByRole("button", { name: "− Turun" }).click();
  await card(page, down).click();
  await expect(stars(page)).toBeVisible();
});

test("kartu kosong diisi, diganti, dan ikut dihitung", async ({ page }) => {
  const { id, target, blankChoices, found } = find(101, ({ target, pool, blankChoices, requiredCount }) =>
    !requiredCount && blankChoices?.map((blank) => ({ blank, cards: pairs(pool).find(([a, b]) => a + b + blank === target)! })).find(({ cards }) => cards));
  await openLevel(page, id);
  const fill = (value: number) => page.getByRole("button", { name: `Isi kartu kosong dengan ${value}`, exact: true });
  const other = blankChoices!.find((value) => value !== found.blank)!;
  await fill(other).click();
  await expect(status(page)).toHaveText(`Tinggi menara ${other} dari ${target}.`);
  await fill(found.blank).click();
  await expect(status(page)).toHaveText(`Tinggi menara ${found.blank} dari ${target}.`);
  for (const value of found.cards) await card(page, value).click();
  await expect(stars(page)).toBeVisible();
});

test("dua peti: jalan buntu dijelaskan dan bisa diulang tanpa mengurangi bintang", async ({ page }) => {
  // Two ways to the first chest, and only one of them leaves the right cards for the second.
  const { id, target, secondTarget, found } = find(126, ({ target, secondTarget, pool, requiredCount }) => {
    if (!secondTarget || requiredCount) return undefined;
    const groups = (cards: readonly number[]) => cards.reduce<number[][]>((all, value) => [...all, ...all.map((group) => [...group, value])], [[]]);
    const reach = (cards: readonly number[], goal: number) => groups(cards).filter((group) => group.reduce((a, b) => a + b, 0) === goal);
    const plans = reach(pool, target).map((first) => ({ first, second: reach(pool.filter((value) => !first.includes(value)), secondTarget)[0] }));
    const trap = plans.find(({ second }) => !second)?.first;
    const right = plans.find(({ second }) => second);
    return trap && right && { trap, right: right.first, second: right.second };
  });
  await openLevel(page, id);
  for (const value of found.trap) await card(page, value).click();
  await expect(status(page)).toHaveText(`Tepat ${target}! Peti terbuka.`);
  await expect(status(page)).toHaveText(`Sisanya tidak bisa jadi ${secondTarget}. Ulangi, ya!`);
  await expect(page.getByRole("button", { name: `Kartu angka ${found.trap[0]} sudah dipakai` })).toBeDisabled();
  await page.getByRole("button", { name: "Ulangi dari Peti 1" }).click();
  for (const value of found.right) await card(page, value).click();
  await expect(status(page)).toHaveText(`Sekarang susun menara setinggi ${secondTarget}!`);
  for (const value of found.second) await card(page, value).click();
  await expect(stars(page)).toBeVisible();
});

test("bonus hemat disebut saat kartunya sedikit", async ({ page }) => {
  const { id, target, found } = find(176, ({ target, pool, bonusMinCards, ...level }) =>
    bonusMinCards !== undefined && !level.requiredCount && !level.fixedCards && !level.blankCard && !level.secondTarget && pairs(pool).find(([a, b]) => a + b === target));
  await openLevel(page, id);
  for (const value of found) await card(page, value).click();
  await expect(status(page)).toHaveText(`Tepat ${target}! Peti terbuka. Bonus hemat tercapai!`);
});

for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
  test(`tangan terpenuh muat tanpa melebar di ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const level = TARGET_LEVELS.reduce((most, item) => item.pool.length > most.pool.length ? item : most);
    await openLevel(page, level.id);
    const boxes = await Promise.all(level.pool.map((value) => card(page, value).boundingBox()));
    expect(new Set(boxes.map((box) => Math.round(box!.y))).size).toBe(1);
    for (const box of boxes) expect(box!.width).toBeGreaterThanOrEqual(44);
    await expect(status(page)).toBeInViewport({ ratio: 1 });
  });
}
