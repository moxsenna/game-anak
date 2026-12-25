import { expect, test, type Page } from "@playwright/test";
import { GAME_MODULE_IDS } from "../../src/lib/game-types";

test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

const PLAYED = Array.from({ length: 30 }, (_, index) => index + 1);

async function openWithFullAccess(page: Page) {
  await page.addInitScript(({ worlds, played }) => {
    localStorage.setItem("logika_age_group_v1", "7-8");
    if (!localStorage.getItem("logika_anak_progress_v1")) {
      localStorage.setItem("logika_anak_progress_v1", JSON.stringify({ completed: Object.fromEntries(worlds.map((world) => [world, played])) }));
    }
  }, { worlds: [...GAME_MODULE_IDS], played: PLAYED });
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: "lifetime_49k", validUntil: null },
  }));
  await page.route("**/api/profiles", (route) => route.fulfill({ status: 403, json: {} }));
  await page.route(/\/api\/progress\/sync/, (route) => route.fulfill({ status: 403, json: {} }));
  await page.goto("/play");
}

test.describe.configure({ timeout: 240_000 });

test("pembeli mengunduh semua permainan lalu bermain tanpa internet", async ({ page, context }) => {
  await openWithFullAccess(page);
  await page.getByRole("button", { name: "Unduh untuk main tanpa internet" }).click({ timeout: 30_000 });
  const parent = page.getByRole("dialog", { name: "Pojok Orang Tua" });
  await parent.getByRole("button", { name: /^Unduh semua/ }).click();
  await expect(parent.getByRole("progressbar")).toBeVisible();
  // A lost connection stops the download, and it goes on by itself.
  await context.setOffline(true);
  await expect(parent.getByRole("alert")).toContainText("Unduhan terhenti");
  await context.setOffline(false);
  await expect(parent.getByText("Siap dimainkan tanpa internet")).toBeVisible({ timeout: 150_000 });
  const stored = await page.evaluate(async () => {
    const pack: Record<string, unknown> = await (await fetch("/offline-pack.json")).json();
    const cache = await caches.open("logika-media-v1");
    const urls = new Set((await cache.keys()).map(({ url }) => new URL(url).pathname));
    return Object.keys(pack).filter((url) => !urls.has(url)).length;
  });
  expect(stored).toBe(0);

  await context.setOffline(true);
  const missing: string[] = [];
  // The game never needs its own API offline, and Next.js only asks for a page it does not have.
  page.on("requestfailed", (request) => {
    const url = new URL(request.url());
    if (!url.pathname.startsWith("/api/") && !url.searchParams.has("_rsc") && request.failure()?.errorText !== "net::ERR_ABORTED") missing.push(url.pathname);
  });
  // More than a month without internet does not end lifetime access.
  await page.evaluate(() => {
    const key = "logika_entitlement_cache_v1";
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)!), cachedAt: Date.now() - 90 * 24 * 60 * 60 * 1000 }));
  });
  for (const world of GAME_MODULE_IDS) {
    await page.goto("/play/" + world);
    await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText("Lv 31");
    await expect.poll(() => page.locator("main img").evaluateAll((images) => (images as HTMLImageElement[])
      .filter((image) => image.loading !== "lazy" && !(image.complete && image.naturalWidth)).map((image) => image.src))).toEqual([]);
  }
  expect(missing).toEqual([]);
  await page.goto("/play");
  await expect(page.getByRole("heading", { name: "Pilih Dunia" })).toBeVisible();
  await page.getByRole("button", { name: "Pojok Orang Tua" }).click();
  await expect(parent.getByText("Siap dimainkan tanpa internet")).toBeVisible();
});

test("pemasangan halaman yang terputus diulang tanpa memuat ulang", async ({ page }) => {
  // Stands in for an installation that the browser gave up on.
  await page.addInitScript(() => {
    const register = ServiceWorkerContainer.prototype.register;
    let calls = 0;
    ServiceWorkerContainer.prototype.register = function (...args) {
      return ++calls === 1 ? Promise.reject(new TypeError("Installation failed")) : register.apply(this, args);
    };
  });
  await openWithFullAccess(page);
  await page.getByRole("button", { name: "Unduh untuk main tanpa internet" }).click({ timeout: 30_000 });
  const parent = page.getByRole("dialog", { name: "Pojok Orang Tua" });
  await parent.getByRole("button", { name: /^Unduh semua/ }).click();
  await expect(parent.getByText("Siap dimainkan tanpa internet")).toBeVisible({ timeout: 150_000 });
  expect(await page.evaluate(() => caches.match("/play/garden").then(Boolean))).toBe(true);
});

test("unduhan yang gagal saat tetap online dicoba lagi sendiri", async ({ page }) => {
  await page.addInitScript(() => {
    const load = window.fetch.bind(window);
    window.fetch = (input, init) => sessionStorage.getItem("broken") && String(input).startsWith("/images/story/")
      ? Promise.reject(new TypeError("Connection reset")) : load(input, init);
  });
  await openWithFullAccess(page);
  await page.getByRole("button", { name: "Unduh untuk main tanpa internet" }).click({ timeout: 30_000 });
  const parent = page.getByRole("dialog", { name: "Pojok Orang Tua" });
  await page.evaluate(() => sessionStorage.setItem("broken", "1"));
  await parent.getByRole("button", { name: /^Unduh semua/ }).click();
  await expect(parent.getByRole("alert")).toContainText("Unduhan terhenti", { timeout: 150_000 });
  await page.evaluate(() => sessionStorage.removeItem("broken"));
  await expect(parent.getByRole("progressbar")).toBeVisible({ timeout: 15_000 });
});

test("pembeli yang bermain lagi hampir tidak memanggil server", async ({ page }) => {
  await openWithFullAccess(page);
  await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30_000 });
  await expect(page.getByRole("button", { name: "Unduh untuk main tanpa internet" })).toBeVisible();
  // Fills the storage with the page data of the hub and one world.
  await page.reload();
  await page.getByRole("link", { name: /Target Angka/ }).click();
  await expect(page).toHaveURL(/\/play\/target$/);
  await page.getByRole("link", { name: "Kembali ke Menu" }).click();
  await expect(page.getByRole("heading", { name: "Pilih Dunia" })).toBeVisible();
  await page.waitForLoadState("networkidle");

  const calls: string[] = [];
  page.on("response", (response) => {
    const { pathname, search } = new URL(response.url());
    if (pathname.startsWith("/api/") || (pathname.startsWith("/play") && !response.fromServiceWorker())) calls.push(pathname + search);
  });
  await page.reload();
  await page.getByRole("link", { name: /Target Angka/ }).click();
  await expect(page).toHaveURL(/\/play\/target$/);
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText("Lv 31");
  await page.getByRole("link", { name: "Kembali ke Menu" }).click();
  await expect(page.getByRole("heading", { name: "Pilih Dunia" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(calls).toEqual([]);
});

test("akses berbayar tetap terbuka saat sesi masuk habis, tetapi tidak saat akses dicabut", async ({ page }) => {
  let reply = { authenticated: false, hasActiveEntitlement: false, planType: null };
  await openWithFullAccess(page);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("logika_entitlement_cache_v1"))).not.toBeNull();
  await page.route("**/api/entitlements/me", (route) => route.fulfill({ json: reply }));
  const checkedDaysAgo = (days: number) => page.evaluate((age) => {
    const key = "logika_entitlement_cache_v1";
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)!), cachedAt: Date.now() - age }));
  }, days * 24 * 60 * 60 * 1000);
  const level = page.getByRole("button", { name: "Buka Peta Level" });

  await checkedDaysAgo(10);
  let checked = page.waitForResponse("**/api/entitlements/me");
  await page.goto("/play/target");
  await checked;
  await expect(level).toContainText("Lv 31");

  reply = { ...reply, authenticated: true };
  checked = page.waitForResponse("**/api/entitlements/me");
  await page.reload();
  await checked;
  await expect(level).not.toContainText("Lv 31");
});
