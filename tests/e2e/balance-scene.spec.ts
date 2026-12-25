import { expect, test, type Page } from "@playwright/test";
import { BALANCE_LEVELS } from "../../src/data/levels/balance";
import type { BalanceLevelConfig } from "../../src/lib/game-types";
import { tuning } from "../../src/lib/tuning/balance";

test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, serviceWorkers: "block" });

const choice = (page: Page, value: number) => page.getByRole("button", { name: `Pilih angka ${value}`, exact: true });
const block = (page: Page, value: number, side: "kiri" | "kanan") => page.getByRole("button", { name: `Balok ${value} di sisi ${side}` }).first();
const pan = (page: Page, side: "left" | "right") => page.locator(`[data-puzzle-drop="${side}"]`);
const stars = (page: Page, count = 3) => page.getByRole("img", { name: `Mendapatkan ${count} bintang` });

const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
/** The levels are generated, so a test asks for the kind of puzzle it needs. */
const find = (test: (level: BalanceLevelConfig) => boolean) => BALANCE_LEVELS.find(test)!;

/** Opens Timbangan Ajaib with every level before `level` done. */
async function openLevel(page: Page, level: number, age = "7-8") {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: null },
  }));
  const done = Array.from({ length: level - 1 }, (_, index) => index + 1);
  await page.addInitScript(([saved, group]) => {
    if (!localStorage.getItem("logika_anak_progress_v1")) localStorage.setItem("logika_anak_progress_v1", saved);
    localStorage.setItem("logika_audio_muted_v1", "1");
    localStorage.setItem("logika_age_group_v1", group);
  }, [JSON.stringify({ completed: { balance: done }, starsByModule: { balance: Object.fromEntries(done.map((id) => [id, 3])) } }), age]);
  await page.goto("/play/balance");
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText(`Lv ${level}`);
}

async function drag(page: Page, from: ReturnType<Page["locator"]>, to: ReturnType<Page["locator"]>) {
  const [a, b] = [(await from.boundingBox())!, (await to.boundingBox())!];
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
}

test("balok yang salah memiringkan timbangan lalu jatuh, yang benar melanjutkan sendiri", async ({ page }) => {
  const { id, left, rightFixed, choices } = find((level) => level.id > 2 && level.id < 25 && level.choices.at(-1)! > sum(level.left) - sum(level.rightFixed));
  await openLevel(page, id);
  const answer = left.reduce((a, b) => a + b) - rightFixed.reduce((a, b) => a + b);
  const heavy = choices.find((value) => value > answer)!;
  await drag(page, choice(page, heavy), pan(page, "right"));
  await expect(page.getByRole("main").getByRole("status")).toHaveText("Sisi kanan terlalu berat!");
  await choice(page, answer).click({ force: true });
  await expect(page.getByRole("main").getByRole("status")).toHaveText("Seret atau ketuk balok ke timbangan");
  await expect(page.getByText("Tempat kosong")).toHaveCount(1);
  await drag(page, choice(page, answer), pan(page, "right"));
  await expect(stars(page, 2)).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText(`Lv ${id + 1}`);
});

test("dua tempat kosong: balok masuk ke piringan tempat ia dijatuhkan dan bisa dilepas", async ({ page }) => {
  const level = BALANCE_LEVELS.find(({ slotSide }) => slotSide === "both")!;
  await openLevel(page, level.id);
  const [l, r] = [sum(level.left), sum(level.rightFixed)];
  const [a, b] = level.choices.flatMap((x) => level.choices.map((y) => [x, y])).find(([x, y]) => l + x === r + y)!;
  await drag(page, choice(page, b), pan(page, "right"));
  await expect(pan(page, "right").getByRole("button", { name: `Lepas angka ${b}` })).toBeVisible();
  await page.getByRole("button", { name: `Lepas angka ${b}` }).click();
  await expect(page.getByText("Tempat kosong")).toHaveCount(2);
  await drag(page, choice(page, b), pan(page, "right"));
  await choice(page, a).click();
  await expect(stars(page)).toBeVisible();
});

test("memindahkan balok dengan menyeret", async ({ page }) => {
  const half = ({ left, rightFixed }: BalanceLevelConfig) => (sum(left) - sum(rightFixed)) / 2;
  const level = find((item) => item.mode === "move" && item.left.includes(half(item)));
  await openLevel(page, level.id);
  await drag(page, block(page, half(level), "kiri"), pan(page, "right"));
  await expect(stars(page)).toBeVisible();
});

test("mengganti balok bisa dimulai dari balok lama atau balok baru", async ({ page }) => {
  const level = find((item) => item.mode === "replace" && item.replaceableSide === "right" && new Set(item.rightFixed).size === item.rightFixed.length);
  await openLevel(page, level.id);
  const missing = sum(level.left) - sum(level.rightFixed);
  const swaps = level.rightFixed.flatMap((old) => level.choices.map((next) => ({ old, next }))).filter(({ old, next }) => old !== next);
  const right = swaps.find(({ old, next }) => next - old === missing)!;
  const wrong = swaps.find(({ old, next }) => next - old !== missing)!;
  await choice(page, wrong.next).click();
  await block(page, wrong.old, "kanan").click();
  await expect(page.getByRole("main").getByRole("status")).toHaveText(`Sisi kanan terlalu ${wrong.next - wrong.old > missing ? "berat" : "ringan"}!`);
  await expect(page.getByRole("main").getByRole("status")).toHaveText("Ketuk balok yang mau diganti");
  await block(page, right.old, "kanan").click();
  await choice(page, right.next).click();
  await expect(stars(page, 2)).toBeVisible();
});

test("tebakan benda misterius ikut ditimbang", async ({ page }) => {
  const level = find((item) => item.mode === "mystery" && !item.mysteryCount && item.choices.at(-1)! > item.mysteryValue!);
  await openLevel(page, level.id);
  const guess = level.choices.at(-1)!;
  await choice(page, guess).click();
  await expect(page.getByRole("main").getByRole("status")).toHaveText(`Kalau ${guess}, sisi kiri jadi terlalu berat!`);
  await choice(page, level.mysteryValue!).click();
  await expect(stars(page, 2)).toBeVisible();
});

test("9+: benda misterius yang sama ada di kedua sisi dan semuanya ikut tebakan", async ({ page }) => {
  const level = BALANCE_LEVELS.map((stored) => tuning.forAge(stored, "9+")).find((item) => item.mode === "mystery" && item.mysteryCount?.[1])!;
  await openLevel(page, level.id, "9+");
  const [here, there] = level.mysteryCount!;
  await expect(page.getByText("Berapa berat satu")).toBeVisible();
  await expect(page.getByRole("img", { name: /misterius/ })).toHaveCount(here + there);
  const guess = level.choices.find((value) => value !== level.mysteryValue)!;
  const isHeavy = (guess - level.mysteryValue!) * (here - there) > 0;
  await choice(page, guess).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText(`sisi kiri jadi terlalu ${isHeavy ? "berat" : "ringan"}!`);
  await choice(page, level.mysteryValue!).click();
  await expect(stars(page, 2)).toBeVisible();
});

test("strategi bebas menerima pindah dan ganti tanpa memilih mode", async ({ page }) => {
  const half = ({ left, rightFixed }: BalanceLevelConfig) => (sum(left) - sum(rightFixed)) / 2;
  const level = find((item) => item.mode === "either" && item.replaceableSide === "right" && item.left.includes(half(item)));
  await openLevel(page, level.id);
  const old = level.rightFixed[0];
  const wrong = level.choices.find((value) => value !== old && value - old !== half(level) * 2)!;
  await drag(page, choice(page, wrong), block(page, old, "kanan"));
  await expect(page.getByRole("main").getByRole("status")).toHaveText(`Sisi kanan terlalu ${wrong - old > half(level) * 2 ? "berat" : "ringan"}!`);
  await block(page, half(level), "kiri").click();
  await page.getByRole("button", { name: "Pindahkan ke sisi kanan" }).click();
  await expect(stars(page, 2)).toBeVisible();
});
