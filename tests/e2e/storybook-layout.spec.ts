import { expect, test } from "@playwright/test";

test("peta dunia memenuhi layar dan menampilkan tujuan bermain aktual", async ({ page }) => {
  await page.setViewportSize({ width: 374, height: 750 });
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: false, hasActiveEntitlement: false, planType: null },
  }));
  await page.addInitScript(() => {
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
      completed: { balance: [1, 2, 3] },
      starsByModule: { balance: { 1: 3, 2: 3, 3: 3 } },
      lastCompletedWorld: "balance",
    }));
    localStorage.setItem("logika_age_group_v1", "7-8");
  });

  await page.goto("/play");
  const worlds = page.getByRole("region", { name: "Pilih Dunia" });
  const cta = page.getByRole("link", { name: "Lanjut Main", exact: true });
  await expect(cta).toContainText("Timbangan · Lv 4");
  await expect(cta).toHaveAttribute("href", "/play/balance");
  const cards = worlds.getByRole("link");
  await expect(cards).toHaveCount(12);
  await expect(cards.nth(0)).toHaveAccessibleName(/Timbangan Ajaib/);
  await expect(cards.nth(1)).toHaveAccessibleName(/Jembatan Pola/);
  await expect(cards.nth(2)).toHaveAccessibleName(/Target Angka/);
  await expect(worlds.locator("[aria-current=step]")).toHaveAccessibleName(/Timbangan Ajaib/);
  expect((await worlds.boundingBox())?.width).toBe(374);
  const play = (await cta.boundingBox())!;
  expect(play.height).toBeGreaterThanOrEqual(64);
  // The play button stays under the thumb while the map scrolls.
  await cards.nth(11).scrollIntoViewIfNeeded();
  expect((await cta.boundingBox())!.y).toBeCloseTo(play.y, 0);

  await cta.click();
  const menu = page.getByRole("link", { name: "Kembali ke Menu" });
  const map = page.getByRole("button", { name: "Buka Peta Level" });
  const stars = page.locator("header [aria-label='9 Bintang']");
  await expect(map).toContainText("Bab 1 · Lv 4");
  await expect(stars).toBeVisible();
  expect((await menu.boundingBox())!.x).toBeLessThan((await map.boundingBox())!.x);
  expect((await map.boundingBox())!.x).toBeLessThan((await stars.boundingBox())!.x);

  await page.setViewportSize({ width: 320, height: 681 });
  const compactMap = (await map.boundingBox())!;
  expect(compactMap.height).toBeGreaterThanOrEqual(44);
  expect(compactMap.x + compactMap.width).toBeLessThan((await stars.boundingBox())!.x);
});


test("kemenangan dan papan Timbangan punya ruang di sekitar isi dan kontrol", async ({ page }) => {
  await page.setViewportSize({ width: 419, height: 681 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
      completed: { balance: [1, 2, 3] },
      // Three more stars open a present, which is when the win dialog appears.
      starsByModule: { balance: { 1: 3, 2: 3, 3: 3 } },
    }));
  });
  await page.goto("/play/balance");
  await page.getByRole("button", { name: "Pilih angka 5", exact: true }).click();
  const win = page.getByRole("dialog", { name: /Timbangan Seimbang/ });
  await expect(win.getByRole("img", { name: "Mendapatkan 3 bintang" }).locator('img[src$=".webp"]')).toHaveCount(3);
  const next = win.getByRole("button", { name: "Lanjut ke Level 5" });
  const replay = win.getByRole("button", { name: "Mainkan Ulang Level Ini" });
  const card = (await win.boundingBox())!;
  const nextBox = (await next.boundingBox())!;
  const replayBox = (await replay.boundingBox())!;
  expect(nextBox.x - card.x).toBeGreaterThanOrEqual(19);
  expect(replayBox.y - nextBox.y - nextBox.height).toBeGreaterThanOrEqual(10);
  expect(card.y + card.height - replayBox.y - replayBox.height).toBeGreaterThanOrEqual(19);

  await next.click();
  await expect(page.getByRole("heading", { name: "Sedikit Lagi" })).toBeVisible();
  const hint = page.getByText("Sisi kiri beratnya 16, sisi kanan baru 7. Kurang berapa?");
  expect(await hint.evaluate(el => getComputedStyle(el.parentElement!).paddingInlineStart)).toBe("14px");
  const weight = page.locator("[data-balance-weights] > div > *").first();
  await expect(weight).toBeVisible();
  expect((await weight.boundingBox())!.height).toBeGreaterThanOrEqual(54);
});

test("kereta tujuh gerbong muat di layar sempit tanpa digulir ke samping", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 681 });
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: null },
  }));
  await page.addInitScript(() => {
    localStorage.setItem("logika_age_group_v1", "9+");
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
      completed: { trains: Array.from({ length: 49 }, (_, index) => index + 1) },
    }));
  });
  await page.goto("/play/trains");
  await expect(page.getByRole("heading", { name: "Stasiun Dermaga Terakhir" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);

  const boxes = [...await page.getByRole("button", { name: /^Gerbong/ }).all(), ...await page.getByRole("region", { name: "Urutan Tujuan" }).getByRole("listitem").all()];
  expect(boxes.length).toBeGreaterThanOrEqual(14);
  for (const box of boxes) {
    const { x, width } = (await box.boundingBox())!;
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + width).toBeLessThanOrEqual(320);
    expect(width).toBeGreaterThanOrEqual(24);
  }
});

test("semua ubin Timbangan terlihat saat piringan miring dan jawaban berubah", async ({ page }) => {
  await page.setViewportSize({ width: 419, height: 681 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: null },
  }));
  await page.addInitScript(() => {
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
      completed: { balance: Array.from({ length: 31 }, (_, index) => index + 1).filter((level) => level !== 10) },
    }));
  });

  await page.goto("/play/balance");
  await expect(page.getByRole("heading", { name: "Bekal Piknik" })).toBeVisible();
  const arena = page.locator("[data-balance-arena]");

  async function checkPanBounds(count: number) {
    const terms = arena.locator("[data-balance-weights] > div");
    await expect(terms).toHaveCount(count);
    const clearance = await arena.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return Array.from(element.querySelectorAll("[data-balance-weights] > div")).map((term) => {
        const item = term.getBoundingClientRect();
        return Math.min(item.top - bounds.top, bounds.bottom - item.bottom,
          item.left - bounds.left, bounds.right - item.right);
      });
    });
    expect(Math.min(...clearance)).toBeGreaterThanOrEqual(4);
  }

  for (const width of [419, 320]) {
    await page.setViewportSize({ width, height: 681 });
    await checkPanBounds(6);
    await page.getByRole("button", { name: "Pilih angka 17", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("terlalu");
    await checkPanBounds(6);
    // The wrong block falls off by itself.
    await expect(page.getByRole("status")).toHaveText("Seret atau ketuk balok ke timbangan");
  }

  const map = page.getByRole("button", { name: "Buka Peta Level" });
  await map.click();
  const dialog = page.getByRole("dialog", { name: "Peta Petualangan" });
  await dialog.getByRole("tab", { name: "Bab 2" }).click();
  await dialog.getByRole("button", { name: "Pilih Level 31", exact: true }).click();
  await expect(map).toContainText("Lv 31");
  expect(await arena.locator("[data-balance-weights] > div").count()).toBeGreaterThan(4);
  await checkPanBounds(await arena.locator("[data-balance-weights] > div").count());
});
