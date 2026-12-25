import { expect, test } from "@playwright/test";
import { getWalkthrough } from "../../src/data/kiko-walkthroughs";
import { levelsForAge } from "../../src/data/levels-for-age";
import { AGE_GROUPS } from "../../src/lib/age-group";
import { GAME_MODULE_IDS } from "../../src/lib/game-types";
import { solveMaze } from "../../src/lib/maze-rules";
import { isAccepted } from "../../src/lib/sorting-rules";

test.use({ hasTouch: true, viewport: { width: 360, height: 740 } });

for (const [mode, age] of GAME_MODULE_IDS.flatMap((world) => AGE_GROUPS.map((group) => [world, group] as const))) {
  test(`panduan Kiko cocok dengan Level 1 di ${mode} untuk umur ${age}`, async ({ page }) => {
    await page.addInitScript((group) => localStorage.setItem("logika_age_group_v1", group), age);
    const steps = getWalkthrough(mode, age);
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
        await expect(highlighted).not.toHaveAttribute("aria-disabled", "true");
        await highlighted.tap();
      }
    }

    if (age === "9+") {
      // The oldest only see how the board works and solve the level themselves.
      await expect(guide).toHaveCount(0);
      return;
    }

    // The guide shows the first card. The child does the rest of the story.
    if (mode === "story") {
      for (const card of levelsForAge("story", age)[0].steps.keys().drop(1).filter((step) => !levelsForAge("story", age)[0].given?.includes(step))) {
        await page.locator(`[data-kiko-target="story-${card}"]`).tap();
        await page.locator(`[data-kiko-target="slot-${card}"]`).tap();
      }
      await page.getByRole("button", { name: "Periksa", exact: true }).tap();
      await page.getByRole("button", { name: "Lewati cerita" }).tap();
    }

    if (mode === "maze") {
      const keys: Record<string, string> = { atas: "ArrowUp", bawah: "ArrowDown", kiri: "ArrowLeft", kanan: "ArrowRight" };
      for (const name of solveMaze(levelsForAge("maze", age)[0]).slice(2)) await page.keyboard.press(keys[name]);
    }
    if (mode === "sorting") {
      const level = levelsForAge("sorting", age)[0];
      for (const card of level.cards.slice(2)) await page.locator(`[data-kiko-target="${isAccepted(level, card) ? "yes" : "no"}"]`).tap();
    }

    // The scene shows the stars itself, without a dialog.
    const result = page.locator("#game-content");
    await expect(result.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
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
