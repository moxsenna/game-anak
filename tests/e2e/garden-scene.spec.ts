import { expect, test, type Page } from "@playwright/test";
import { GARDEN_LEVELS } from "../../src/data/challenges/garden";
import { drawnSolution, gardenTiles, type PipeTile } from "../../src/lib/garden-rules";

async function openLevel(page: Page, level: number) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({ json: { authenticated: true, hasActiveEntitlement: true, planType: null } }));
  await page.route("**/api/progress/sync", (route) => route.fulfill({ status: 403, json: {} }));
  await page.addInitScript((done) => {
    localStorage.setItem("logika_age_group_v1", "7-8");
    // Results of the retired Peta Pelangi must not get in the way.
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
      lastCompletedWorld: "rainbow",
      completed: { rainbow: [1, 2], garden: Array.from({ length: done }, (_, index) => index + 1) },
      starsByModule: { rainbow: { 1: 3, 2: 3 } },
    }));
  }, level - 1);
  await page.goto("/play/garden");
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText(new RegExp(`Lv ${level}\\b`));
}

const pipe = (page: Page, key: string) => page.locator(`[data-pipe="${key}"]`);
const valve = (page: Page) => page.getByRole("button", { name: "Buka Keran" });

async function solve(page: Page, level: number) {
  for (const [key, taps = 0] of Object.entries(drawnSolution(gardenTiles(GARDEN_LEVELS[level - 1])))) {
    for (let count = 0; count < taps; count++) await pipe(page, key).click();
  }
}

test("kebun: membuka keran terlalu cepat menghabiskan satu bintang, lalu air sampai ke bunga", async ({ page }) => {
  await openLevel(page, 2);
  await expect(page.getByText("Bunga: 0/1")).toBeVisible();
  await valve(page).click();
  await expect(page.getByText("Masih ada 1 bunga yang haus.")).toBeVisible();
  await expect(valve(page)).toBeEnabled();
  await solve(page, 2);
  await expect(page.getByText("Semua tersambung. Buka kerannya!")).toBeVisible();
  await expect(page.getByText("Bunga: 1/1")).toBeVisible();
  await valve(page).click();
  await expect(page.getByText("Kebunnya segar kembali!", { exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "Mendapatkan 2 bintang" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText("Lv 3");
});

test("kebun: pipa bisa diputar dengan keyboard dan disusun ulang", async ({ page }) => {
  await openLevel(page, 2);
  const tiles = gardenTiles(GARDEN_LEVELS[1]).filter((tile): tile is PipeTile => tile.type === "pipe");
  const first = tiles.find((tile) => tiles.some(({ x, y }) => x === tile.x + 1 && y === tile.y))!;
  const label = (await pipe(page, first.key).getAttribute("aria-label"))!;
  await pipe(page, first.key).focus();
  await page.keyboard.press("Enter");
  await expect(pipe(page, first.key)).not.toHaveAttribute("aria-label", label);
  await page.keyboard.press("ArrowRight");
  await expect(pipe(page, `${first.x + 1},${first.y}`)).toBeFocused();
  await page.getByRole("button", { name: "Susun Ulang" }).click();
  await expect(pipe(page, first.key)).toHaveAttribute("aria-label", label);
});

test("kebun: pipa berkarat diam dan kebunnya tetap bisa selesai", async ({ page }) => {
  test.slow();
  await openLevel(page, 60);
  const rusty = page.getByRole("button", { name: /berkarat/ }).first();
  const name = (await rusty.getAttribute("aria-label"))!;
  await rusty.click();
  await expect(page.getByText("Pipa ini berkarat, tidak bisa diputar.")).toBeVisible();
  await expect(rusty).toHaveAttribute("aria-label", name);
  await solve(page, 60);
  await valve(page).click();
  await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
});

test("kebun: putaran yang habis meminta anak mengulang", async ({ page }) => {
  const level = GARDEN_LEVELS.find(({ tapLimit }) => tapLimit)!;
  await openLevel(page, level.id);
  const free = gardenTiles(level).find((tile) => tile.type === "pipe" && !tile.fixed)!;
  for (let tap = 0; tap < level.tapLimit!; tap++) await pipe(page, free.key).click();
  await expect(page.getByText("Sisa putaran: 0")).toBeVisible();
  await pipe(page, free.key).click();
  await expect(page.getByText("Putarannya habis. Ketuk panah untuk mengulang.")).toBeVisible();
  await page.getByRole("button", { name: "Susun Ulang" }).click();
  await solve(page, level.id);
  await valve(page).click();
  await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
});

test("beranda tetap jalan dengan sisa progres Peta Pelangi", async ({ page }) => {
  await openLevel(page, 1);
  await page.goto("/play?dunia=tantangan");
  await expect(page.getByRole("link", { name: /Kebun Air/ })).toBeVisible();
  await expect(page.getByText("Peta Pelangi")).toHaveCount(0);
});
