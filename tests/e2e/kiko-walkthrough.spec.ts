import { expect, test } from "@playwright/test";
import { KIKO_WALKTHROUGHS } from "../../src/data/kiko-walkthroughs";

test.use({ hasTouch: true, viewport: { width: 360, height: 740 } });

for (const [mode, steps] of Object.entries(KIKO_WALKTHROUGHS)) {
  test(`panduan Kiko menyelesaikan Level 1 di ${mode}`, async ({ page }) => {
    await page.goto(`/play/${mode}`);
    const guide = page.getByRole("complementary", { name: "Panduan Kiko" });
    const target = page.locator("button[data-kiko-highlight]");
    const spotlight = page.locator("[data-kiko-spotlight]");

    for (const step of steps) {
      await expect(guide.getByRole("status")).toHaveText(step.message);
      await expect(target).toHaveAttribute("data-kiko-target", step.target);
      await expect(spotlight).toBeVisible();
      await target.tap();
    }

    const result = page.getByRole("dialog");
    await expect(result).toContainText(/3 bintang/i);
    await expect(guide).toHaveCount(0);
    await expect(spotlight).toHaveCount(0);
    await result.getByRole("button", { name: /Lanjut/ }).click();
    await expect(page.getByRole("button", { name: "Pilih Level 2", exact: true })).toHaveAttribute("aria-current", "step");
    await expect(guide).toHaveCount(0);
  });
}

test("pilihan di luar sorotan tidak mengubah papan dan melewati panduan menyimpan langkah", async ({ page }) => {
  await page.goto("/play/target");
  const guide = page.getByRole("complementary", { name: "Panduan Kiko" });
  const card4 = page.getByRole("button", { name: "Pilih kartu angka 4" });
  const card6 = page.getByRole("button", { name: "Pilih kartu angka 6" });
  await card6.click();
  await expect(card6).toHaveAttribute("aria-pressed", "false");
  await expect(guide.getByRole("status")).toContainText("kartu 4");
  await card4.press("Enter");
  await expect(guide.getByRole("status")).toContainText("kartu 6");
  await expect(card6).toBeFocused();
  await guide.getByRole("button", { name: "Lewati panduan" }).click();
  await expect(guide).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Lepas kartu angka 4" })).toHaveAttribute("aria-pressed", "true");
  await card6.click();
  await expect(page.getByRole("dialog")).toContainText(/3 bintang/i);
});
