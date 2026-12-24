import { expect, test, type Page } from "@playwright/test";
import { PATTERN_LEVELS } from "../../src/data/levels/pattern";
import { getGameAssetLabel } from "../../src/components/game/assets/game-asset-icon";

test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, serviceWorkers: "block" });

/** Opens Jembatan Pola with every level before `level` done. */
async function openLevel(page: Page, level: number, paid = true) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: paid, hasActiveEntitlement: paid, planType: null },
  }));
  const done = Array.from({ length: level - 1 }, (_, index) => index + 1);
  await page.addInitScript((saved) => {
    if (!localStorage.getItem("logika_anak_progress_v1")) localStorage.setItem("logika_anak_progress_v1", saved);
    localStorage.setItem("logika_audio_muted_v1", "1");
    localStorage.setItem("logika_age_group_v1", "7-8");
  }, JSON.stringify({ completed: { pattern: done }, starsByModule: { pattern: Object.fromEntries(done.map((id) => [id, 3])) } }));
  await page.goto("/play/pattern");
  await expect(page.getByRole("heading", { name: title(level) })).toBeVisible();
}

const config = (level: number) => PATTERN_LEVELS[level - 1];
const title = (level: number) => config(level).title!;
const piece = (page: Page, value: string | number) => page.locator(`button[data-kiko-target="piece-${value}"]`);

async function dragToBridge(page: Page, value: string | number) {
  const from = (await piece(page, value).boundingBox())!;
  const bridge = (await page.locator('[data-puzzle-drop="bridge"]').boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(bridge.x + bridge.width / 2, bridge.y + bridge.height - 30, { steps: 8 });
  await page.mouse.up();
}

test("jawaban benar membuat Kiko menyeberang lalu level berikutnya mulai sendiri", async ({ page }) => {
  await openLevel(page, 3);
  await dragToBridge(page, config(3).answer);
  await expect(page.getByRole("status")).toHaveText("Jembatan tersambung. Kiko menyeberang!");
  await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: title(4) })).toBeVisible();
});

test("keping salah jatuh, tempatnya kosong lagi, dan bintang berkurang", async ({ page }) => {
  await openLevel(page, 3);
  const { answer, choices } = config(3);
  await dragToBridge(page, choices.find((choice) => choice !== answer)!);
  await expect(page.getByRole("status")).toContainText("kepingnya jatuh");
  // Nothing can be placed while the piece falls.
  await piece(page, answer).click({ force: true });
  await expect(page.getByRole("status")).toHaveText("Seret atau ketuk keping ke jembatan");
  await expect(page.getByText("Tempat kosong")).toHaveCount(1);
  await piece(page, answer).click();
  await expect(page.getByRole("img", { name: "Mendapatkan 2 bintang" })).toBeVisible();
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await expect(page.getByRole("heading", { name: title(4) })).toBeVisible();
});

test("dua celah: keping yang benar tetap terpasang saat yang salah jatuh", async ({ page }) => {
  const level = PATTERN_LEVELS.find(({ answers }) => answers?.length === 2 && answers[0] !== answers[1])!;
  await openLevel(page, level.id);
  const [first, second] = level.answers!;
  await piece(page, first).click();
  await expect(page.getByRole("button", { name: `Lepas keping ${getGameAssetLabel(first)}` })).toBeVisible();
  await piece(page, level.choices.find((choice) => choice !== second)!).click();
  await expect(page.getByRole("status")).toContainText("kepingnya jatuh");
  await expect(page.getByRole("status")).toHaveText("Seret atau ketuk keping ke jembatan");
  await expect(page.getByText("Tempat kosong")).toHaveCount(1);
  await piece(page, second).click();
  await expect(page.getByRole("img", { name: /bintang$/ })).toBeVisible();
});

test("keping pengganggu harus ditemukan sebelum diganti", async ({ page }) => {
  await openLevel(page, 152);
  const { answer, wrongIndex, sequence } = config(152);
  const bridgeTiles = page.locator('[class*="bridge"] > button');
  await expect(bridgeTiles).toHaveCount(sequence.length);
  await bridgeTiles.nth(wrongIndex === 0 ? 1 : 0).click();
  await expect(page.getByRole("status")).toContainText("sudah benar");
  await expect(page.getByRole("status")).toContainText("Ketuk keping yang salah");
  await bridgeTiles.nth(wrongIndex!).click();
  await piece(page, answer).click();
  await expect(page.getByRole("img", { name: /bintang$/ })).toBeVisible();
});

test("jalur bercabang tidak membocorkan jawabannya", async ({ page }) => {
  await openLevel(page, 176);
  const { answer, branches, sequence } = config(176);
  const bridge = page.locator('[class*="bridge"]').first();
  await expect(bridge).toHaveText("");
  const right = branches!.findIndex((branch) => JSON.stringify(branch.sequence) === JSON.stringify(sequence));
  await page.getByRole("button", { name: /^Jalur/ }).nth(right === 0 ? 1 : 0).click();
  await expect(page.getByRole("status")).toContainText("belum cocok");
  await expect(page.getByRole("status")).toHaveText("Pilih jalur yang cocok");
  await page.getByRole("button", { name: /^Jalur/ }).nth(right).click();
  await piece(page, answer).click();
  await expect(page.getByRole("img", { name: /bintang$/ })).toBeVisible();
});

test("jendela hadiah hanya muncul saat bab selesai atau level berikutnya terkunci", async ({ page }) => {
  await openLevel(page, 5, false);
  for (const answer of config(5).answers ?? [config(5).answer]) await piece(page, answer).click();
  await expect(page.getByRole("dialog", { name: "Hebat! Jembatan Tersambung!" })).toBeVisible();
});

test("bab selesai tetap dirayakan dengan jendela hadiah", async ({ page }) => {
  await openLevel(page, 25);
  for (const answer of config(25).answers ?? [config(25).answer]) await piece(page, answer).click();
  await expect(page.getByRole("dialog").getByText(/Bab 1/).first()).toBeVisible();
});
