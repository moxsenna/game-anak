import { expect, test } from "@playwright/test";

test("main level gratis, verifikasi orang tua, masuk, bayar, dan buka level 4", async ({ page }) => {
  let authenticated = false;
  let paid = false;
  let polls = 0;
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated, hasActiveEntitlement: paid, planType: paid ? "lifetime_49k" : null },
  }));
  await page.route("**/api/progress/sync", (route) => route.fulfill({ status: 403, json: {} }));
  await page.route("**/api/auth/sign-in/email", (route) => {
    authenticated = true;
    return route.fulfill({ json: { user: { id: "test-parent", email: "parent@example.org" } } });
  });
  await page.route("**/api/checkout", (route) => {
    expect(route.request().postDataJSON()).toEqual({ planType: "lifetime_49k" });
    return route.fulfill({ json: { externalOrderId: "test-order" } });
  });
  await page.route("**/api/payments/orders/test-order", (route) => {
    paid = ++polls > 1;
    return route.fulfill({ json: { status: paid ? "paid" : "pending", externalOrderId: "test-order" } });
  });

  await page.goto("/");
  await page.getByRole("link", { name: "Coba 18 level gratis" }).click();
  await page.getByRole("link", { name: /Target Angka/ }).click();

  for (const cards of [[4, 6], [4, 8], [4, 5, 6]]) {
    for (const value of cards) await page.getByRole("button", { name: "Pilih kartu angka " + value, exact: true }).click();
    await expect(page.getByText("Hebat! Tepat Sasaran!")).toBeVisible();
    await page.getByRole("button", { name: /Lanjut Level Berikutnya/ }).click();
  }

  await expect(page.getByText("Khusus Ayah & Bunda")).toBeVisible();
  await page.getByRole("button", { name: "19", exact: true }).click();
  await page.getByPlaceholder("email@contoh.com").fill("parent@example.org");
  await page.getByPlaceholder("Minimal 8 karakter").fill("password-khusus-tes");
  await page.getByRole("button", { name: "Masuk & Lanjutkan" }).click();
  await page.getByRole("button", { name: "Buka Akses Sekarang (QRIS)" }).click();

  await expect(page.getByRole("heading", { name: "Menunggu Konfirmasi QRIS" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Pembayaran QRIS Berhasil!" })).toBeVisible();
  await page.getByText("Mulai Bermain Sekarang", { exact: false }).click();
  await page.getByRole("link", { name: /Target Angka/ }).click();
  await expect(page.getByText("Langkah Pertama ke 14")).toBeVisible();
});

test("Meta hanya aktif setelah persetujuan di halaman orang tua", async ({ page }) => {
  let pixelRequests = 0;
  await page.route("https://connect.facebook.net/**", async (route) => {
    pixelRequests += 1;
    await route.fulfill({ contentType: "application/javascript", body: "" });
  });
  await page.goto("/");
  const consent = page.getByRole("checkbox");
  await expect(consent).not.toBeChecked();
  expect(pixelRequests).toBe(0);

  await consent.check();
  await expect.poll(() => pixelRequests).toBe(1);
  await page.getByRole("link", { name: "Lihat paket" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  expect(pixelRequests).toBe(1);

  await page.getByRole("link", { name: "Mulai bermain" }).click();
  await expect(page).toHaveURL(/\/play$/);
  await page.getByRole("link", { name: /Target Angka/ }).click();
  await expect(page.getByText("Pasangan Angka 10")).toBeVisible();
  expect(await page.evaluate(() => "fbq" in window)).toBe(false);
  expect(pixelRequests).toBe(1);
});

test("keenam dunia yang belum pernah dibuka tersedia offline", async ({ page, context }) => {
  await page.goto("/play");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (navigator.serviceWorker.controller) return;
    await new Promise<void>((resolve) => navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), { once: true }));
  });
  await context.setOffline(true);

  for (const [slug, title] of [
    ["target", "Target Angka"], ["balance", "Timbangan Ajaib"], ["pattern", "Jembatan Pola"],
    ["maze", "Jejak Kiko"], ["sorting", "Gudang Bentuk"], ["story", "Urutan Cerita"],
  ]) {
    await page.getByRole("link", { name: new RegExp(title) }).click();
    await expect(page).toHaveURL("/play/" + slug);
    await expect(page.getByRole("button", { name: "Pilih Level 1" })).toBeVisible();
    if (slug === "target") {
      await page.getByRole("button", { name: "Pilih kartu angka 4", exact: true }).click();
      await page.getByRole("button", { name: "Pilih kartu angka 6", exact: true }).click();
      await expect(page.getByText("Hebat! Tepat Sasaran!")).toBeVisible();
      await page.getByRole("button", { name: /Lanjut Level Berikutnya/ }).click();
      await expect(page.getByRole("heading", { name: "Rahasia Angka 12" })).toBeVisible();
    }
    await page.getByRole("link", { name: "Kembali ke Menu" }).click();
    await expect(page).toHaveURL("/play");
    await expect(page.getByRole("heading", { name: "Pilih Dunia" })).toBeVisible();
  }
});

test("kebijakan publik tersedia dan preview tertutup di build produksi", async ({ request }) => {
  for (const route of ["/privacy", "/terms", "/refund", "/support"]) {
    expect((await request.get(route)).status()).toBe(200);
  }
  for (const route of ["/preview", "/preview/komponen"]) {
    expect((await request.get(route)).status()).toBe(404);
  }
});

test("muat ulang tetap mengunci level berbayar untuk akun tanpa akses", async ({ page }) => {
  const worlds = ["target", "balance", "pattern", "maze", "sorting", "story"];
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: false, hasActiveEntitlement: false, planType: null },
  }));
  await page.addInitScript((modules) => {
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
      completed: Object.fromEntries(modules.map((module) => [module, [1, 2, 3]])),
    }));
  }, worlds);

  for (const world of worlds) {
    await page.goto("/play/" + world);
    const locked = page.getByRole("button", { name: "Buka akses Level 4" });
    await expect(locked).toBeVisible();
    await expect(locked).not.toHaveAttribute("aria-current", "step");
    await locked.click();
    await expect(page.getByRole("dialog", { name: "Khusus Ayah & Bunda" })).toBeVisible();
    await page.getByRole("button", { name: "Tutup dialog" }).click();
  }
});

test("orang tua dapat mengaktifkan dan mencabut izin sinkronisasi", async ({ page }) => {
  let enabled = false;
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: false, planType: null },
  }));
  await page.route("**/api/profiles/consent", (route) => {
    if (route.request().method() === "POST") enabled = route.request().postDataJSON().enabled;
    return route.fulfill({ json: { enabled } });
  });

  await page.goto("/checkout");
  const enable = page.getByRole("button", { name: "Saya setuju, aktifkan sinkronisasi" });
  await enable.click();
  await page.getByRole("button", { name: "19", exact: true }).click();
  const disable = page.getByRole("button", { name: "Matikan sinkronisasi" });
  await expect(disable).toBeVisible();
  expect(enabled).toBe(true);

  await page.reload();
  await expect(disable).toBeVisible();
  await disable.click();
  await expect(enable).toBeVisible();
  expect(enabled).toBe(false);
});
