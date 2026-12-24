import { expect, test, type Page } from "@playwright/test";
import { TARGET_LEVELS } from "../../src/data/levels/target";

test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, serviceWorkers: "block" });

const card = (page: Page, value: number) => page.getByRole("button", { name: `Pilih kartu angka ${value}`, exact: true });
const status = (page: Page) => page.getByRole("status");
const stars = (page: Page, count = 3) => page.getByRole("img", { name: `Mendapatkan ${count} bintang` });
const map = (page: Page) => page.getByRole("button", { name: "Buka Peta Level" });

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
  await openLevel(page, 3);
  // 15 from 2, 4, 5, 6, 8.
  await dragToTower(page, 4);
  await expect(status(page)).toHaveText("Tinggi menara 4 dari 15.");
  await dragToTower(page, 5);
  await card(page, 8).click();
  await expect(status(page)).toHaveText("Kelebihan 2! Menaranya terlalu tinggi.");
  await card(page, 6).click({ force: true });
  await expect(status(page)).toHaveText("Tinggi menara 9 dari 15.");
  await expect(card(page, 8)).toHaveAttribute("aria-pressed", "false");
  await card(page, 6).click();
  await expect(status(page)).toHaveText("Tepat 15! Peti terbuka.");
  await expect(stars(page, 2)).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(map(page)).toContainText("Lv 4");
});

test("kartu bisa dilepas dari menara maupun dari tangan", async ({ page }) => {
  await openLevel(page, 3);
  await card(page, 4).click();
  await card(page, 5).click();
  await page.getByRole("button", { name: "Lepas angka 4", exact: true }).click();
  await expect(status(page)).toHaveText("Tinggi menara 5 dari 15.");
  await page.getByRole("button", { name: "Lepas kartu angka 5", exact: true }).click();
  await expect(status(page)).toHaveText("Susun menara setinggi 15!");
});

test("jumlah kartu harus tepat", async ({ page }) => {
  await openLevel(page, 29);
  // Two cards for 21: 6, 8, 9, 12, 13.
  await card(page, 6).click();
  await card(page, 8).click();
  await expect(status(page)).toHaveText("Masih kurang 7. Coba kartu lain!");
  await expect(status(page)).toHaveText("Tinggi menara 6 dari 21.");
  await page.getByRole("button", { name: "Lepas kartu angka 6" }).click();
  await card(page, 8).click();
  await card(page, 13).click();
  await expect(stars(page, 2)).toBeVisible();
});

test("menara dimulai dari kartu awal", async ({ page }) => {
  await openLevel(page, 54);
  await expect(status(page)).toHaveText("Menara sudah 8. Naikkan sampai 20!");
  await card(page, 5).click();
  await card(page, 7).click();
  await expect(stars(page)).toBeVisible();
});

test("kartu minus menurunkan Kiko dan melewati target bukan kesalahan", async ({ page }) => {
  await openLevel(page, 79);
  // 13 - 4 = 9.
  await card(page, 13).click();
  await expect(status(page)).toHaveText("Kelebihan 4. Pakai tombol − supaya turun.");
  await page.getByRole("button", { name: "− Turun" }).click();
  await card(page, 4).click();
  await expect(stars(page)).toBeVisible();
});

test("kartu kosong diisi, diganti, dan ikut dihitung", async ({ page }) => {
  await openLevel(page, 104);
  // 22 from 5, 6, 8, 12 and a blank card of 3, 4 or 7.
  const fill = (value: number) => page.getByRole("button", { name: `Isi kartu kosong dengan ${value}`, exact: true });
  await fill(3).click();
  await expect(status(page)).toHaveText("Tinggi menara 3 dari 22.");
  await fill(4).click();
  await expect(status(page)).toHaveText("Tinggi menara 4 dari 22.");
  await card(page, 6).click();
  await card(page, 12).click();
  await expect(stars(page)).toBeVisible();
});

test("dua peti: jalan buntu dijelaskan dan bisa diulang tanpa mengurangi bintang", async ({ page }) => {
  await openLevel(page, 129);
  // 13, then 15, from 4, 5, 7, 8, 9, 10. After 5 + 8 the rest cannot make 15.
  await card(page, 5).click();
  await card(page, 8).click();
  await expect(status(page)).toHaveText("Tepat 13! Peti terbuka.");
  await expect(status(page)).toHaveText("Sisanya tidak bisa jadi 15. Ulangi, ya!");
  await expect(page.getByRole("button", { name: "Kartu angka 5 sudah dipakai" })).toBeDisabled();
  await page.getByRole("button", { name: "Ulangi dari Peti 1" }).click();
  await card(page, 4).click();
  await card(page, 9).click();
  await expect(status(page)).toHaveText("Sekarang susun menara setinggi 15!");
  await card(page, 5).click();
  await card(page, 10).click();
  await expect(stars(page)).toBeVisible();
});

test("bonus hemat disebut saat kartunya sedikit", async ({ page }) => {
  await openLevel(page, 179);
  await card(page, 12).click();
  await card(page, 16).click();
  await expect(status(page)).toHaveText("Tepat 28! Peti terbuka. Bonus hemat tercapai!");
});

for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
  test(`tangan terpenuh muat tanpa melebar di ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const level = TARGET_LEVELS.find(({ pool }) => pool.length === 7)!;
    await openLevel(page, level.id);
    const boxes = await Promise.all(level.pool.map((value) => card(page, value).boundingBox()));
    expect(new Set(boxes.map((box) => Math.round(box!.y))).size).toBe(1);
    for (const box of boxes) expect(box!.width).toBeGreaterThanOrEqual(44);
    await expect(status(page)).toBeInViewport({ ratio: 1 });
  });
}
