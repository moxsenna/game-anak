import { expect, test, type Page } from "@playwright/test";
import { getWalkthrough } from "../../src/data/kiko-walkthroughs";

test.use({ hasTouch: true, viewport: { width: 360, height: 740 }, serviceWorkers: "block" });

/** Records which instruction actually starts playing, in order. */
async function trackNarration(page: Page) {
  await page.addInitScript(() => {
    const played: string[] = [];
    const names = new WeakMap<object, string>();
    Object.assign(window, { played });
    const { arrayBuffer } = Response.prototype;
    Response.prototype.arrayBuffer = async function () {
      const data = await arrayBuffer.call(this);
      names.set(data, new URL(this.url).pathname.split("/").at(-1)!);
      return data;
    };
    const { decodeAudioData } = AudioContext.prototype;
    AudioContext.prototype.decodeAudioData = async function (data: ArrayBuffer) {
      const name = names.get(data);
      const buffer = await decodeAudioData.call(this, data);
      if (name) names.set(buffer, name);
      return buffer;
    };
    const { start } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const name = this.buffer && names.get(this.buffer);
      if (name && !this.loop) played.push(name);
      return start.apply(this, args);
    };
  });
  return () => page.evaluate(() => (window as unknown as { played: string[] }).played);
}

test("Kiko membacakan panduan, petunjuk, dan level berikutnya", async ({ page }) => {
  const played = await trackNarration(page);
  await page.goto("/play/balance");
  const guide = page.getByRole("complementary", { name: "Panduan Kiko" });

  await expect.poll(async () => (await played()).at(-1)).toBe("balance-panduan-1.mp3");
  await guide.getByRole("button", { name: "Dengar lagi kata Kiko" }).tap();
  await expect.poll(async () => (await played()).filter((name) => name === "balance-panduan-1.mp3").length).toBeGreaterThan(1);
  await guide.getByRole("button", { name: "Lanjut", exact: true }).tap();
  await expect.poll(async () => (await played()).at(-1)).toBe("balance-panduan-2.mp3");
  await guide.getByRole("button", { name: "Lewati panduan" }).tap();
  await expect.poll(async () => (await played()).at(-1)).toBe("balance-1.mp3");

  await page.locator('button[data-kiko-target="weight-7"]').tap();
  await page.getByRole("button", { name: "Lanjut", exact: true }).tap();
  // The praise finishes before the next instruction begins.
  await expect.poll(async () => (await played()).at(-1)).toBe("balance-2.mp3");
  expect((await played()).at(-2)).toBe("kamu-hebat.mp3");

  await page.getByRole("button", { name: "Dengar lagi petunjuk" }).tap();
  await expect.poll(async () => (await played()).slice(-2)).toEqual(["balance-2.mp3", "balance-2.mp3"]);
});

test("instruksi tidak berbunyi saat suara dimatikan", async ({ page }) => {
  const played = await trackNarration(page);
  await page.addInitScript(() => localStorage.setItem("logika_audio_muted_v1", "1"));
  await page.goto("/play/story");
  await expect(page.getByRole("button", { name: "Dengar lagi kata Kiko" })).toBeDisabled();
  await page.getByRole("button", { name: "Lanjut", exact: true }).tap();
  await expect(page.getByRole("status").filter({ hasText: getWalkthrough("story", "7-8")[1].message })).toBeVisible();
  expect(await played()).toEqual([]);
});

async function unlockBab1(page: Page) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: "lifetime_49k" },
  }));
  await page.addInitScript(() => localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
    completed: { maze: [1, 2, 3, 4, 5] },
  })));
}

test("level berbayar di Bab 1 ikut dibacakan", async ({ page }) => {
  const played = await trackNarration(page);
  await unlockBab1(page);
  await page.goto("/play/maze");
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText("Lv 6");
  await expect.poll(async () => (await played()).at(-1)).toBe("maze-6.mp3");
});

test.describe("penyimpanan offline", () => {
  test.use({ serviceWorkers: "allow" });

  for (const paid of [true, false]) {
    test(`narasi level berbayar ${paid ? "tersimpan" : "tidak diunduh"} untuk pemain ${paid ? "dengan akses penuh" : "gratis"}`, async ({ page, context }) => {
      if (paid) await unlockBab1(page);
      await page.goto("/play");
      await page.evaluate(() => navigator.serviceWorker.ready);
      const stored = (level: number) => page.evaluate(async (url) => Boolean(await caches.match(url)), `/audio/narration/stars-${level}.mp3`);
      await expect.poll(() => stored(1)).toBe(true);
      if (paid) {
        await expect.poll(() => stored(25), { timeout: 30_000 }).toBe(true);
        await context.setOffline(true);
        expect(await page.evaluate(() => fetch("/audio/narration/stars-25.mp3").then(({ ok }) => ok, () => false))).toBe(true);
      } else {
        await page.waitForTimeout(1_500);
        expect(await stored(25)).toBe(false);
      }
    });
  }
});
