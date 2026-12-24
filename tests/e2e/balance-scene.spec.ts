import { expect, test, type Page } from "@playwright/test";
import { BALANCE_LEVELS } from "../../src/data/levels/balance";

test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, serviceWorkers: "block" });

const config = (level: number) => BALANCE_LEVELS[level - 1];
const choice = (page: Page, value: number) => page.getByRole("button", { name: `Pilih angka ${value}`, exact: true });
const block = (page: Page, value: number, side: "kiri" | "kanan") => page.getByRole("button", { name: `Balok ${value} di sisi ${side}` }).first();
const pan = (page: Page, side: "left" | "right") => page.locator(`[data-puzzle-drop="${side}"]`);
const stars = (page: Page, count = 3) => page.getByRole("img", { name: `Mendapatkan ${count} bintang` });

/** Opens Timbangan Ajaib with every level before `level` done. */
async function openLevel(page: Page, level: number) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: null },
  }));
  const done = Array.from({ length: level - 1 }, (_, index) => index + 1);
  await page.addInitScript((saved) => {
    if (!localStorage.getItem("logika_anak_progress_v1")) localStorage.setItem("logika_anak_progress_v1", saved);
    localStorage.setItem("logika_audio_muted_v1", "1");
    localStorage.setItem("logika_age_group_v1", "7-8");
  }, JSON.stringify({ completed: { balance: done }, starsByModule: { balance: Object.fromEntries(done.map((id) => [id, 3])) } }));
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
  await openLevel(page, 3);
  const { left, rightFixed, choices } = config(3);
  const answer = left.reduce((a, b) => a + b) - rightFixed.reduce((a, b) => a + b);
  const heavy = choices.find((value) => value > answer)!;
  await drag(page, choice(page, heavy), pan(page, "right"));
  await expect(page.getByRole("status")).toHaveText("Sisi kanan terlalu berat!");
  await choice(page, answer).click({ force: true });
  await expect(page.getByRole("status")).toHaveText("Seret atau ketuk balok ke timbangan");
  await expect(page.getByText("Tempat kosong")).toHaveCount(1);
  await drag(page, choice(page, answer), pan(page, "right"));
  await expect(stars(page, 2)).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText("Lv 4");
});

test("dua tempat kosong: balok masuk ke piringan tempat ia dijatuhkan dan bisa dilepas", async ({ page }) => {
  const level = BALANCE_LEVELS.find(({ slotSide }) => slotSide === "both")!;
  await openLevel(page, level.id);
  const [l, r] = [level.left[0], level.rightFixed[0]];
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
  await openLevel(page, 77);
  // 12 + 5 and 7: moving the 5 makes both sides 12.
  await drag(page, block(page, 5, "kiri"), pan(page, "right"));
  await expect(stars(page)).toBeVisible();
});

test("mengganti balok bisa dimulai dari balok lama atau balok baru", async ({ page }) => {
  await openLevel(page, 102);
  // 9 + 9 and 9 + 5: the 5 has to become 9.
  await choice(page, 11).click();
  await block(page, 5, "kanan").click();
  await expect(page.getByRole("status")).toHaveText("Sisi kanan terlalu berat!");
  await expect(page.getByRole("status")).toHaveText("Ketuk balok yang mau diganti");
  await block(page, 5, "kanan").click();
  await choice(page, 9).click();
  await expect(stars(page, 2)).toBeVisible();
});

test("tebakan benda misterius ikut ditimbang", async ({ page }) => {
  await openLevel(page, 127);
  await choice(page, 8).click();
  await expect(page.getByRole("status")).toHaveText("Kalau 8, sisi kiri jadi terlalu berat!");
  await choice(page, 6).click();
  await expect(stars(page, 2)).toBeVisible();
});

test("strategi bebas menerima pindah dan ganti tanpa memilih mode", async ({ page }) => {
  await openLevel(page, 177);
  // 8 + 8 + 5 and 5 + 6: move the 5, or swap the 5 for a 15.
  await drag(page, choice(page, 13), block(page, 5, "kanan"));
  await expect(page.getByRole("status")).toHaveText("Sisi kanan terlalu ringan!");
  await block(page, 5, "kiri").click();
  await page.getByRole("button", { name: "Pindahkan ke sisi kanan" }).click();
  await expect(stars(page, 2)).toBeVisible();
});
