import { expect, test, type Page } from "@playwright/test";
import { PATTERN_LEVELS } from "../../src/data/levels/pattern";
import { AGE_GROUPS } from "../../src/lib/age-group";
import { tuning } from "../../src/lib/tuning/pattern";
import { getGameAssetLabel } from "../../src/components/game/assets/game-asset-icon";

test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, serviceWorkers: "block" });

/** Opens Jembatan Pola with every level before `level` done. */
async function openLevel(page: Page, level: number, paid = true, age = "7-8", replace = false) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: paid, hasActiveEntitlement: paid, planType: null },
  }));
  const done = Array.from({ length: level - 1 }, (_, index) => index + 1);
  await page.addInitScript(([saved, group, fresh]) => {
    if (fresh || !localStorage.getItem("logika_anak_progress_v1")) localStorage.setItem("logika_anak_progress_v1", saved);
    localStorage.setItem("logika_audio_muted_v1", "1");
    localStorage.setItem("logika_age_group_v1", group);
  }, [JSON.stringify({ completed: { pattern: done }, starsByModule: { pattern: Object.fromEntries(done.map((id) => [id, 3])) } }), age, replace ? "1" : ""]);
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
  await expect(page.getByRole("main").getByRole("status")).toHaveText("Jembatan tersambung. Kiko menyeberang!");
  await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: title(4) })).toBeVisible();
});

test("keping salah jatuh, tempatnya kosong lagi, dan bintang berkurang", async ({ page }) => {
  await openLevel(page, 3);
  const { answer, choices } = config(3);
  await dragToBridge(page, choices.find((choice) => choice !== answer)!);
  await expect(page.getByRole("main").getByRole("status")).toContainText("kepingnya jatuh");
  // Nothing can be placed while the piece falls.
  await piece(page, answer).click({ force: true });
  await expect(page.getByRole("main").getByRole("status")).toHaveText("Seret atau ketuk keping ke jembatan");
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
  await expect(page.getByRole("main").getByRole("status")).toContainText("kepingnya jatuh");
  await expect(page.getByRole("main").getByRole("status")).toHaveText("Seret atau ketuk keping ke jembatan");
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
  await expect(page.getByRole("main").getByRole("status")).toContainText("sudah benar");
  await expect(page.getByRole("main").getByRole("status")).toContainText("Ketuk keping yang salah");
  await bridgeTiles.nth(wrongIndex!).click();
  await piece(page, answer).click();
  await expect(page.getByRole("img", { name: /bintang$/ })).toBeVisible();
});

test("jalur bercabang tidak membocorkan jawabannya", async ({ page }) => {
  await openLevel(page, 176);
  const { answer, branches, sequence } = config(176);
  // The planks stay blank until the right path is chosen.
  await expect(page.locator('[class*="plank"]')).toHaveText(sequence.map(() => ""));
  const right = branches!.findIndex((branch) => JSON.stringify(branch.sequence) === JSON.stringify(sequence));
  await page.getByRole("button", { name: /^Jalur/ }).nth(right === 0 ? 1 : 0).click();
  await expect(page.getByRole("main").getByRole("status")).toContainText("belum cocok");
  await expect(page.getByRole("main").getByRole("status")).toHaveText("Pilih jalur yang cocok");
  await page.getByRole("button", { name: /^Jalur/ }).nth(right).click();
  await piece(page, answer).click();
  await expect(page.getByRole("img", { name: /bintang$/ })).toBeVisible();
});

test("9+: cermin ajaib menambah angka dan aturannya tertulis di papan", async ({ page }) => {
  const level = PATTERN_LEVELS.map((stored) => tuning.forAge(stored, "9+")).find(({ mirrorAdd }) => mirrorAdd)!;
  await openLevel(page, level.id, true, "9+");
  await expect(page.getByText(`kanan = kiri + ${level.mirrorAdd}`)).toBeVisible();
  for (const answer of level.answers ?? [level.answer]) await piece(page, answer).click();
  await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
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

for (const [width, height] of [[360, 740], [360, 640], [320, 568]]) {
  for (const age of AGE_GROUPS) {
    test(`semua keping bisa diketuk di ${width}x${height} untuk umur ${age}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const levels = PATTERN_LEVELS.map((stored) => tuning.forAge(stored, age));
      const fullest = (list: typeof levels) => list.reduce((most, item) =>
        item.sequence.length + item.choices.length * 10 + (item.branches?.length ?? 0) * 100 > most.sequence.length + most.choices.length * 10 + (most.branches?.length ?? 0) * 100 ? item : most);
      // Level 1 with its guide open, then the fullest level of the picture, number, mirror and branch chapters.
      const crowded = [levels[0], ...[0, 3, 4, 7].map((chapter) => fullest(levels.slice(chapter * 25 + 1, chapter * 25 + 25)))];
      for (const level of crowded) {
        await page.goto("about:blank");
        await openLevel(page, level.id, true, age, true);
        if (level.branches) {
          const right = level.branches.findIndex((branch) => JSON.stringify(branch.sequence) === JSON.stringify(level.sequence));
          await page.getByRole("button", { name: /^Jalur/ }).nth(right).click();
        }
        for (const choice of level.choices) {
          // The page can still settle after loading, so measure again until it holds.
          await expect(async () => {
            await piece(page, choice).scrollIntoViewIfNeeded({ timeout: 2000 });
            const problem = await piece(page, choice).evaluate((button) => {
              const box = button.getBoundingClientRect();
              const planks = [...document.querySelectorAll("[class*='plank']")].map((plank) => plank.getBoundingClientRect().bottom);
              if (box.top < Math.max(...planks)) return "tertutup jembatan";
              if (box.left < 0 || box.right > innerWidth || box.width < 44 || box.height < 44) return "terlalu kecil atau keluar layar";
              // While the guide is open the other pieces are inert, so only their place can be checked.
              if (button.closest("[inert]") || document.querySelector("[data-kiko-spotlight]")) return "";
              const cover = [[0.5, 0.5], [0.2, 0.15], [0.8, 0.15], [0.2, 0.85], [0.8, 0.85]]
                // The round Next.js button only exists on the development server.
                .map(([x, y]) => document.elementsFromPoint(box.left + box.width * x, box.top + box.height * y).find(({ localName }) => localName !== "nextjs-portal"))
                .find((element) => !element || !button.contains(element));
              return cover === undefined ? "" : `tertutup ${cover?.outerHTML.slice(0, 120)}`;
            });
            expect(problem, `Level ${level.id}, keping ${choice}`).toBe("");
          }).toPass({ timeout: 8000 });
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `Level ${level.id}`).toBeLessThanOrEqual(0);
      }
    });
  }
}
