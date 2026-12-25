import { expect, test, type Page } from "@playwright/test";
import { SHAPES_LEVELS } from "../../src/data/challenges/shapes";
import { TRAINS_LEVELS } from "../../src/data/challenges/trains";
import type { ShapesLevel } from "../../src/lib/challenge-rules";
import { bestShapeSolution, cellName } from "../../src/lib/shapes-rules";
import { solveTrains, solveYard, startYard } from "../../src/lib/trains-rules";

async function openLevel(page: Page, world: "shapes" | "trains", level: number) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({ json: { authenticated: true, hasActiveEntitlement: true, planType: null } }));
  await page.route("**/api/progress/sync", (route) => route.fulfill({ status: 403, json: {} }));
  await page.addInitScript(([name, done]) => {
    localStorage.setItem("logika_age_group_v1", "7-8");
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({ completed: { [name]: Array.from({ length: Number(done) }, (_, index) => index + 1) } }));
  }, [world, level - 1] as const);
  await page.goto(`/play/${world}`);
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText(new RegExp(`Lv ${level}\\b`));
}

const stars = (page: Page, count: number) => expect(page.getByRole("img", { name: `Mendapatkan ${count} bintang` })).toBeVisible({ timeout: 10_000 });

/** Turns, flips and places every piece the way the solver would. */
async function fillMold(page: Page, level: ShapesLevel) {
  for (const { piece, turns, flipped, anchor } of bestShapeSolution(level)) {
    const tile = page.getByRole("button", { name: new RegExp(`^${level.pieces[piece].label}\\. `) });
    if (await tile.getAttribute("aria-pressed") !== "true") await tile.click();
    if (flipped) await page.getByRole("button", { name: /Balik/ }).click();
    for (let turn = 0; turn < turns; turn++) await page.getByRole("button", { name: /Putar/ }).click();
    await page.getByRole("button", { name: new RegExp(`^${cellName(level, anchor)}(, gambar \\w+)?$`) }).click();
  }
}

// The first level of every chapter: spare pieces, flipping, pictures, two moulds, few turns, from the top, and all together.
for (const id of [26, 51, 76, 101, 126, 151, 176]) {
  test(`bengkel: level ${id} selesai dengan aturan babnya`, async ({ page }) => {
    const level = SHAPES_LEVELS[id - 1];
    await openLevel(page, "shapes", id);
    if (level.turnLimit !== undefined) await expect(page.getByText(`Sisa putar: ${level.turnLimit}`)).toBeVisible();
    await fillMold(page, level);
    await expect(page.getByText(/hidup!/)).toBeVisible();
    await stars(page, 3);
  });
}

test("bengkel: keping yang meleset sedikit tetap menempel, dan bisa diseret kembali ke rak", async ({ page }) => {
  const level = SHAPES_LEVELS[1];
  await openLevel(page, "shapes", 2);
  const tile = page.getByRole("button", { name: /^Keping 1\./ });
  const from = (await tile.boundingBox())!;
  // The square fits in rows 1 and 2 only. Row 2 is one square too low.
  const to = (await page.getByRole("button", { name: cellName(level, { x: 0, y: 1 }), exact: true }).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(tile).toHaveAccessibleName(/Sudah terpasang/);

  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(tile).not.toHaveAccessibleName(/Sudah terpasang/);
});

// The crane, clues, the turntable and chained carriages.
for (const id of [26, 51, 76, 103]) {
  test(`kereta: level ${id} berangkat dengan aturan babnya`, async ({ page }) => {
    await openLevel(page, "trains", id);
    for (const [first, second] of solveTrains(TRAINS_LEVELS[id - 1])) {
      await page.locator(`[data-kiko-target="car-${first}"]`).click();
      await page.locator(`[data-kiko-target="car-${second}"]`).click();
    }
    await expect(page.getByText(/Keretanya berangkat/)).toBeVisible();
    await stars(page, 3);
  });
}

test("kereta: rel simpan menampung gerbong, dan salah giliran hanya diingatkan", async ({ page }) => {
  const level = TRAINS_LEVELS[150];
  await openLevel(page, "trains", 151);
  const track = (to: "train" | number) => page.getByRole("button", { name: to === "train" ? /^Rel berangkat/ : new RegExp(`^Rel simpan ${to + 1}`) });
  const car = (id: string) => page.locator(`[data-kiko-target="car-${id}"]`);
  // Free space at the open end of a track.
  const send = async (to: "train" | number) => {
    const box = (await track(to).boundingBox())!;
    await track(to).click({ position: to === "train" ? { x: box.width - 6, y: 20 } : { x: 6, y: box.height / 2 } });
  };
  await send("train");
  await expect(page.getByText(/Belum gilirannya/)).toBeVisible();
  await expect(page.locator("[data-lifted]")).toHaveCount(1);
  for (const step of solveYard(level, startYard(level))!) {
    if (await car(step.car).getAttribute("aria-pressed") !== "true") await car(step.car).click();
    await send(step.to);
  }
  await expect(page.getByText(/Keretanya berangkat/)).toBeVisible();
  await stars(page, 2);
});

test("kereta: gerbong diseret ke rel simpan", async ({ page }) => {
  const level = TRAINS_LEVELS[125];
  await openLevel(page, "trains", 126);
  const from = (await page.locator(`[data-kiko-target="car-${level.cars[0].id}"]`).boundingBox())!;
  const to = (await page.getByRole("button", { name: /^Rel simpan/ }).boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator(`[data-kiko-target="car-${level.cars[0].id}"]`)).toHaveAccessibleName(/di rel simpan/);
});

// Level 1 is easier for ages 5–6: the corner piece lies ready, and the train has two carriages instead of three.
for (const { world, age, targets } of [
  { world: "shapes", age: "5-6", targets: ["cell-0,0"] },
  { world: "shapes", age: "7-8", targets: ["rotate", "cell-0,0"] },
  { world: "trains", age: "5-6", targets: ["car-cat", "car-rabbit"] },
  { world: "trains", age: "7-8", targets: ["car-cat", "car-rabbit"] },
]) {
  test(`panduan Level 1 ${world} untuk umur ${age} sampai selesai`, async ({ page }) => {
    await page.addInitScript((group) => localStorage.setItem("logika_age_group_v1", group), age);
    await page.goto(`/play/${world}`);
    await page.getByRole("button", { name: "Lanjut", exact: true }).click();
    if (world === "trains") await expect(page.getByRole("button", { name: /^Gerbong/ })).toHaveCount(age === "5-6" ? 2 : 3);
    for (const target of targets) await page.locator(`[data-kiko-target="${target}"]`).click();
    await stars(page, 3);
  });
}
