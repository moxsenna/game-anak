import { expect, test, type Page } from "@playwright/test";
import { MACHINE_LEVELS } from "../../src/data/challenges/machine";
import { STARS_LEVELS } from "../../src/data/challenges/stars";
import { proofCards, solvePrograms } from "../../src/lib/machine-rules";
import { starsMoves, startStars } from "../../src/lib/stars-rules";

test.use({ contextOptions: { reducedMotion: "reduce" }, viewport: { width: 390, height: 844 } });

async function openLevel(page: Page, world: "machine" | "stars", level: number) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({ json: { authenticated: true, hasActiveEntitlement: true, planType: null } }));
  await page.route("**/api/progress/sync", (route) => route.fulfill({ status: 403, json: {} }));
  await page.addInitScript(([name, done]) => {
    localStorage.setItem("logika_age_group_v1", "7-8");
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({ completed: { [name]: Array.from({ length: Number(done) }, (_, index) => index + 1) } }));
  }, [world, level - 1] as const);
  await page.goto(`/play/${world}`);
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText(new RegExp(`Lv ${level}\\b`));
}

const stars = (page: Page, count: number) => expect(page.getByRole("img", { name: `Mendapatkan ${count} bintang` })).toBeVisible();

test("mesin: kartu percobaan membuka aturan rahasia", async ({ page }) => {
  const level = MACHINE_LEVELS.find(({ task }) => task.direction === "secret")!;
  if (level.task.direction !== "secret") throw new Error("Tidak ada aturan rahasia");
  await openLevel(page, "machine", level.id);
  const guesses = page.getByRole("group", { name: "Tebak aturan rahasia" }).getByRole("button");
  await guesses.nth(level.task.secret).click();
  await expect(page.getByText("Masukkan kartu dulu supaya kamu punya bukti.")).toBeVisible();
  for (const card of proofCards(level.task)!) await page.getByRole("group", { name: "Kartu percobaan" }).getByRole("button").nth(card).click();
  await expect(page.getByText(/lampu (menyala!|tetap mati\.)$/)).toBeVisible();
  await guesses.nth(level.task.secret).click();
  await stars(page, 3);
});

test("mesin: program dipasang, dilepas, dan dijalankan dengan keyboard", async ({ page }) => {
  const level = MACHINE_LEVELS.find(({ task }) => task.direction === "program")!;
  if (level.task.direction !== "program") throw new Error("Tidak ada program");
  await openLevel(page, "machine", level.id);
  const blocks = page.getByRole("group", { name: "Blok perintah" }).getByRole("button");
  const start = page.getByRole("button", { name: /Jalankan/ });
  await start.press("Enter");
  await expect(page.getByText("Isi dulu semua tempat yang kosong.")).toBeVisible();
  const [order] = solvePrograms(level.task);
  await blocks.nth(order[0]).press("Enter");
  await expect(blocks.nth(order[0])).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /^Lepas dari tempat 1/ }).press("Enter");
  await expect(blocks.nth(order[0])).toHaveAttribute("aria-pressed", "false");
  for (const block of order) await blocks.nth(block).press("Enter");
  await start.press("Enter");
  await stars(page, 3);
});

test("bintang: ambil dari awan yang dipilih", async ({ page }) => {
  const level = STARS_LEVELS.find(({ game }) => game === "piles")!;
  await openLevel(page, "stars", level.id);
  const clouds = page.getByRole("group", { name: "Awan bintang" }).getByRole("button");
  await clouds.nth(1).click();
  await expect(clouds.nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Ambil 1", exact: true }).click();
  await expect(page.getByText(/^Kamu: *1$/)).toBeVisible();
  await expect(clouds.nth(1)).not.toHaveAccessibleName(`Awan 2, ${level.piles![1]} bintang`);
});

test("bintang: hanya bintang bersebelahan yang bisa dipilih bersama", async ({ page }) => {
  const level = STARS_LEVELS.find(({ game, special }) => game === "row" && !special)!;
  await openLevel(page, "stars", level.id);
  const row = page.getByRole("group", { name: "Barisan bintang" }).getByRole("button");
  await row.nth(0).click();
  await row.nth(1).click();
  await expect(page.getByRole("button", { name: "Ambil 2", exact: true })).toBeVisible();
  await row.nth(3).click();
  await expect(row.nth(0)).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Ambil 1", exact: true }).click();
  await expect(row.nth(3)).toHaveAccessibleName("Tempat 4 kosong");
});

test("bintang: roket terbang ke bulan dan giliran pertama bisa dipilih", async ({ page }) => {
  const level = STARS_LEVELS.find(({ game }) => game === "path")!;
  await openLevel(page, "stars", level.id);
  const { amount } = starsMoves(level, startStars(level))[0];
  await page.getByRole("button", { name: `Terbang ${amount}`, exact: true }).click();
  await expect(page.getByRole("heading", { name: `${level.total} langkah ke bulan` })).toHaveCount(0);
});

test("bintang: Kiko boleh mulai dulu", async ({ page }) => {
  const level = STARS_LEVELS.find(({ choosesFirst, game }) => choosesFirst && !game)!;
  await openLevel(page, "stars", level.id);
  await page.getByRole("button", { name: "Kiko dulu" }).click();
  await expect(page.getByText(/^Kiko mengambil \d+\. Tersisa/)).toBeVisible();
  await expect(page.getByText(/^Kiko: *[1-9]/)).toBeVisible();
});
