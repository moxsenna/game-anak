import { expect, test, type Locator, type Page } from "@playwright/test";

async function centerOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Kontrol teka-teki tidak terlihat");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function skipGuide(page: Page) {
  await page.getByRole("button", { name: "Lewati panduan" }).click();
}

test("polyomino menampilkan bayangan dan membedakan posisi bentrok dari posisi pas", async ({ page }) => {
  await page.goto("/play/shapes");
  await skipGuide(page);

  const piece = page.getByRole("button", { name: /^Keping siku/ });
  const anchor = page.getByRole("button", { name: "Baris 1, kolom 1", exact: true });
  const board = page.getByRole("group", { name: "Cetakan" });
  const ghost = page.locator("[data-puzzle-dragging] > [aria-hidden=true]");

  async function dragToAnchor() {
    const from = await centerOf(piece);
    const to = await centerOf(anchor);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 8 });
    await expect(ghost).toBeVisible();
  }

  await dragToAnchor();
  await expect(anchor).toHaveAttribute("data-fit", "blocked");
  await page.mouse.up();
  await expect(ghost).toHaveCount(0);
  await expect(page.getByText(/Keping belum pas di cetakan/)).toBeVisible();

  const turn = page.getByRole("button", { name: /Putar/ });
  await expect(turn).toBeEnabled();
  await turn.press("Enter");
  await dragToAnchor();
  await expect(board.locator('[data-fit="fits"]')).toHaveCount(3);
  await page.mouse.up();
  await expect(page.getByRole("img", { name: "Mendapatkan 2 bintang" })).toBeVisible();
});

test("giliran Kiko menyelesaikan pengambilan bintang tanpa transisi dalam reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/play/stars");
  await skipGuide(page);

  await page.getByRole("button", { name: /Ambil 1/ }).press("Enter");
  await expect(page.getByRole("heading", { name: "0 bintang tersisa" })).toBeVisible();
  await expect(page.getByText("Kiko Menang", { exact: true })).toBeVisible();
  // Kiko answers at once, and nothing is left moving.
  expect(await page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === "running").length)).toBe(0);
  await expect(page.getByText(/Kiko:.*1/)).toBeVisible();
  await expect(page.getByText(/Kamu:.*1/)).toBeVisible();
});
