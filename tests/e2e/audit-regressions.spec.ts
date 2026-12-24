import { expect, test, type Page } from "@playwright/test";

async function chooseCards(page: Page, numbers: number[]) {
  for (const number of numbers) {
    await page.getByRole("button", { name: `Pilih kartu angka ${number}`, exact: true }).click();
  }
}

test("kombinasi duplikat di Level 151 tidak mengunci kartu atau menghapus kombinasi pertama", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
      completed: { target: Array.from({ length: 150 }, (_, index) => index + 1) },
    }));
  });
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: "lifetime_49k" },
  }));
  await page.route("**/api/progress/sync", (route) => route.fulfill({ status: 403, json: {} }));

  await page.goto("/play/target");
  await expect(page.getByRole("heading", { name: "Dua Cara ke 14" })).toBeVisible();
  await chooseCards(page, [2, 12]);
  await expect(page.getByRole("status")).toHaveText("Susun menara setinggi 14!");
  await chooseCards(page, [2, 12]);
  await expect(page.getByText("Kombinasi angka ini sudah ditemukan. Coba kombinasi lain!")).toBeVisible();
  await expect(page.getByText("Kombinasi: 1 / 2")).toBeVisible();
  await expect(page.getByText("Tepat 14! Peti terbuka.")).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText("Susun menara setinggi 14!");
  await chooseCards(page, [4, 10]);
  await expect(page.getByText("Tepat 14! Peti terbuka.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText("Lv 152");
});

test("izin di checkout memindahkan progres tamu ke profil pertama dan mengunggahnya satu kali", async ({ page }) => {
  let authenticated = false;
  let enabled = false;
  const profile = { id: "ayu", parentUserId: "parent", nickname: "Ayu", avatarId: "kiko", age: 7, createdAt: "" };
  const sibling = { ...profile, id: "bima", nickname: "Bima" };
  const uploads: string[] = [];

  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated, hasActiveEntitlement: false, planType: null },
  }));
  await page.route("**/api/profiles/consent", (route) => {
    if (route.request().method() === "POST") enabled = route.request().postDataJSON().enabled;
    return route.fulfill({ json: { enabled } });
  });
  await page.route("**/api/profiles", (route) => route.fulfill({ json: { profiles: [profile, sibling] } }));
  await page.route(/\/api\/progress\/sync(?:\?.*)?$/, (route) => {
    const request = route.request();
    if (!enabled) return route.fulfill({ status: authenticated ? 403 : 401, json: {} });
    if (request.method() === "POST") {
      const { profileId, entries } = request.postDataJSON();
      expect(entries).toEqual([{ module: "target", levelNumber: 1, stars: 3 }]);
      uploads.push(profileId);
      return route.fulfill({ json: { ok: true } });
    }
    const profileId = new URL(request.url()).searchParams.get("profileId") ?? profile.id;
    const saved = uploads.includes(profileId);
    return route.fulfill({ json: {
      profileId,
      completed: saved ? { target: [1] } : {},
      starsByModule: saved ? { target: { 1: 3 } } : {},
    } });
  });

  await page.goto("/play/target");
  await page.getByRole("button", { name: "Lewati panduan" }).click();
  await chooseCards(page, [4, 6]);
  await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
  authenticated = true;
  await page.goto("/checkout");
  await page.getByRole("button", { name: "Saya setuju, aktifkan sinkronisasi" }).click();
  const gate = page.getByRole("dialog", { name: "Khusus Ayah & Bunda" });
  const operands = await gate.locator("legend").innerText();
  const [left, right] = operands.match(/\d+/g)!.map(Number);
  await gate.getByRole("button", { name: String(left * right), exact: true }).click();
  await expect.poll(() => uploads).toEqual([profile.id]);

  await page.goto("/play");
  await expect(page.getByLabel("3 Bintang", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Ganti profil (Ayu)" }).click();
  const profiles = page.getByRole("dialog", { name: "Profil Anak" });
  await profiles.getByRole("button", { name: "Pilih", exact: true }).click();
  await expect(page.getByRole("button", { name: "Ganti profil (Bima)" })).toBeVisible();
  await expect(page.getByLabel("0 Bintang", { exact: true })).toBeVisible();
  expect(uploads).toEqual([profile.id]);
});

test("pesanan menunggu tetap menyediakan tautan QRIS setelah pemeriksaan dijeda", async ({ page }) => {
  await page.addInitScript(() => {
    const schedule = window.setTimeout.bind(window);
    Object.defineProperty(window, "setTimeout", {
      value(handler: TimerHandler, delay?: number, ...args: unknown[]) {
        return schedule(handler, delay === 3000 ? 15 : delay, ...args);
      },
    });
  });
  let checks = 0;
  await page.route("**/api/payments/orders/pending-order", (route) => {
    checks += 1;
    return route.fulfill({ json: { status: "pending", checkoutUrl: "/contoh-qris" } });
  });
  await page.goto("/payment/return?order_id=pending-order");
  await expect(page.getByRole("heading", { name: "Pemeriksaan otomatis dijeda" })).toBeVisible();
  expect(checks).toBe(21);
  await expect(page.getByRole("link", { name: "Buka Halaman Pembayaran QRIS" })).toHaveAttribute("href", "/contoh-qris");
});

test("pemain dapat menyimpan ulang progres yang tertahan sebelum memuat ulang", async ({ page }) => {
  await page.addInitScript(() => {
    const save = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("logika_anak_progress_v1") && sessionStorage.getItem("allow-progress-save") !== "true") {
        throw new DOMException("Test progress quota", "QuotaExceededError");
      }
      return save.call(this, key, value);
    };
  });
  await page.route("**/api/progress/sync", (route) => route.fulfill({ status: 401, json: {} }));
  await page.goto("/play/target");
  await page.getByRole("button", { name: "Lewati panduan" }).click();
  await chooseCards(page, [4, 6]);
  const result = page.locator("body");
  await expect(result.getByRole("alert").filter({ hasText: "Progres" })).toContainText("Progres belum tersimpan");
  await page.evaluate(() => sessionStorage.setItem("allow-progress-save", "true"));
  await result.getByRole("button", { name: "Coba simpan lagi" }).click();
  await expect(result.getByRole("alert").filter({ hasText: "Progres" })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText("Lv 2");
});

test("entri lama di luar katalog dibersihkan tanpa menghambat unggahan level yang sah", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("logika_active_profile_v1", JSON.stringify({ id: "ayu", nickname: "Ayu" }));
    localStorage.setItem("logika_anak_progress_v1:ayu", JSON.stringify({
      completed: { target: [1], trains: [26] },
      starsByModule: { target: { 1: 3 }, trains: { 26: 2 } },
    }));
  });
  const upload = page.waitForRequest((request) =>
    request.url().endsWith("/api/progress/sync") && request.method() === "POST");
  await page.route(/\/api\/progress\/sync(?:\?.*)?$/, (route) => route.fulfill({
    json: route.request().method() === "POST" ? { ok: true } : {
      profileId: "ayu",
      completed: {},
      starsByModule: {},
      validLevels: { target: [1, 2], trains: [25] },
    },
  }));
  await page.goto("/play/target");
  expect((await upload).postDataJSON()).toEqual({
    profileId: "ayu",
    entries: [{ module: "target", levelNumber: 1, stars: 3 }],
  });
  const cached = await page.evaluate(() => JSON.parse(localStorage.getItem("logika_anak_progress_v1:ayu")!));
  expect(cached.completed.trains).toEqual([]);
  expect(cached.starsByModule.trains).toEqual({});
});

test("tab Tantangan dipulihkan saat kembali dari Peta Pelangi", async ({ page }) => {
  await page.goto("/play");
  const challenge = page.getByRole("tab", { name: /Tantangan/ });
  await challenge.click();
  await expect(page).toHaveURL(/\/play\?dunia=tantangan$/);
  await page.getByRole("link", { name: /Peta Pelangi/ }).click();
  await expect(page).toHaveURL(/\/play\/rainbow$/);
  await page.goBack();
  await expect(challenge).toHaveAttribute("aria-selected", "true");
  await page.getByRole("link", { name: /Peta Pelangi/ }).click();
  await page.getByRole("link", { name: "Kembali ke Menu" }).click();
  await expect(challenge).toHaveAttribute("aria-selected", "true");
});

test("tautan tab Tantangan tetap bisa dibuka offline", async ({ context, page }) => {
  await page.goto("/play");
  await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20_000 });
  await context.setOffline(true);
  await page.goto("/play?dunia=tantangan");
  await expect(page.getByRole("tab", { name: /Tantangan/ })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("link", { name: /Peta Pelangi/ }).click();
  await expect(page).toHaveURL(/\/play\/rainbow$/);
  await page.getByRole("link", { name: "Kembali ke Menu" }).click();
  await expect(page.getByRole("tab", { name: /Tantangan/ })).toHaveAttribute("aria-selected", "true");
});

test("label Pemain tetap utuh pada layar 320 piksel", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/play");
  const label = page.getByRole("button", { name: "Ganti profil (Pemain)" }).getByText("Pemain", { exact: true });
  await expect(label).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await label.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
});
