import { expect, test } from "@playwright/test";
import { KIKO_WALKTHROUGHS } from "../../src/data/kiko-walkthroughs";

test.use({ hasTouch: true, viewport: { width: 360, height: 740 } });

for (const [mode, steps] of Object.entries(KIKO_WALKTHROUGHS)) {
  test(`panduan Kiko menyelesaikan Level 1 di ${mode}`, async ({ page }) => {
    await page.goto(`/play/${mode}`);
    const guide = page.getByRole("complementary", { name: "Panduan Kiko" });
    const highlighted = page.locator("[data-kiko-highlight]");
    const spotlight = page.locator("[data-kiko-spotlight]");

    for (const step of steps) {
      await expect(guide.getByRole("status")).toHaveText(step.message);
      await expect(spotlight).toBeVisible();
      if (step.kind === "clue") {
        const clues = page.locator(`[data-kiko-clue="${step.target}"][data-kiko-highlight]`);
        await expect(clues.first()).toBeVisible();
        await expect(page.locator("button[data-kiko-target][data-kiko-highlight]")).toHaveCount(0);
        await expect(clues).toHaveCount(step.target === "pattern-repeat" ? 3 : 1);
        await guide.getByRole("button", { name: "Lanjut", exact: true }).tap();
      } else {
        await expect(highlighted).toHaveAttribute("data-kiko-target", step.target);
        await expect(guide.getByRole("button", { name: "Lanjut", exact: true })).toHaveCount(0);
        await highlighted.tap();
      }
    }

    // Full-screen scenes show the stars themselves; the other worlds use the win dialog.
    const isScene = ["pattern", "balance", "target"].includes(mode);
    const result = isScene ? page.locator("#game-content") : page.getByRole("dialog");
    if (isScene) await expect(result.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
    else await expect(result).toContainText(/3 bintang/i);
    await result.getByRole("button", { name: /Lanjut/ }).click();
    await expect(spotlight).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText("Lv 2");
    await expect(guide).toHaveCount(0);
  });
}

test("pilihan di luar sorotan tidak mengubah papan dan melewati panduan menyimpan langkah", async ({ page }) => {
  await page.goto("/play/target");
  const guide = page.getByRole("complementary", { name: "Panduan Kiko" });
  const card4 = page.getByRole("button", { name: "Pilih kartu angka 4" });
  const card6 = page.locator('button[data-kiko-target="card-2"]');
  await expect(card6).toHaveAttribute("inert", "");
  await guide.getByRole("button", { name: "Lanjut", exact: true }).tap();
  await expect(card6).toHaveAttribute("inert", "");
  await card6.click({ force: true });
  await expect(card6).toHaveAttribute("aria-pressed", "false");
  await expect(guide.getByRole("status")).toContainText("kartu 4");
  await guide.getByRole("button", { name: "Lewati panduan" }).focus();
  await page.keyboard.press("Tab");
  await expect(card4).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(guide.getByRole("status")).toContainText("kartu 6");
  await expect(card6).toBeFocused();
  await guide.getByRole("button", { name: "Lewati panduan" }).click();
  await expect(guide).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Lepas kartu angka 4" })).toHaveAttribute("aria-pressed", "true");
  await card6.click();
  await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
});
