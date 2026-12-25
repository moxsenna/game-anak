import { expect, test, type Page } from "@playwright/test";
import { TARGET_LEVELS } from "../../src/data/levels";
import { GAME_MODULE_IDS } from "../../src/lib/game-types";

async function openLevelMap(page: Page) {
  await page.getByRole("button", { name: "Buka Peta Level" }).click();
  const map = page.getByRole("dialog", { name: "Peta Petualangan" });
  await expect(map).toBeVisible();
  return map;
}

const GATE_EQUATION = /^(\d+) ([+×]) (\d+) = \?$/;

async function answerParentGate(page: Page) {
  const gate = page.getByRole("dialog", { name: "Khusus Ayah & Bunda" });
  const equation = await gate.getByText(GATE_EQUATION).textContent();
  const parts = equation?.match(GATE_EQUATION);
  if (!parts) throw new Error("Soal verifikasi tidak ditemukan");

  const answer = parts[2] === "×" ? Number(parts[1]) * Number(parts[3]) : Number(parts[1]) + Number(parts[3]);
  await gate.getByRole("button", { name: String(answer), exact: true }).click();
}

test("main level gratis, verifikasi orang tua, masuk, bayar, dan buka level 6", async ({ page }) => {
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
  await page.route("**/api/checkout/authorization", (route) => route.fulfill({ json: { proof: "test-proof" } }));
  await page.route("**/api/checkout", (route) => {
    expect(route.request().postDataJSON()).toEqual({ planType: "lifetime_49k", parentProof: "test-proof" });
    return route.fulfill({ json: { externalOrderId: "test-order" } });
  });
  await page.route("**/api/payments/orders/test-order", (route) => {
    paid = ++polls > 1;
    return route.fulfill({ json: { status: paid ? "paid" : "pending", externalOrderId: "test-order" } });
  });

  await page.goto("/");
  await page.getByRole("link", { name: "Coba 60 level gratis" }).click();
  await page.getByRole("link", { name: /Target Angka/ }).click();

  await page.getByRole("button", { name: "Lewati panduan" }).click();
  for (const [index, cards] of [[4, 6], [2, 10], [4, 8], [5, 8], [2, 12]].entries()) {
    await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText(`Lv ${index + 1}`);
    for (const value of cards) await page.getByRole("button", { name: "Pilih kartu angka " + value, exact: true }).click();
    await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
    // The gifts at 5 and 10 stars open the dialog; the other levels move on by themselves.
    if (index === 1 || index === 3) await page.getByRole("button", { name: /Lanjut Level Berikutnya/ }).click();
  }
  // Level 6 is locked, so the game waits for a decision instead of moving on.
  await expect(page.getByText("Hebat! Tepat Sasaran!")).toBeVisible();
  await page.getByRole("button", { name: /Lanjut Level Berikutnya/ }).click();

  const handoff = page.getByRole("dialog", { name: "Level 6 terkunci" });
  await handoff.getByRole("link", { name: "Pilih dunia lain" }).click();
  await expect(page).toHaveURL(/\/play#worlds-heading$/);
  await expect(handoff).toBeHidden();
  const worlds = page.getByRole("region", { name: "Pilih Dunia" });
  await expect(worlds.getByRole("link", { name: /Target Angka/ })).toContainText("Ulangi level gratis");
  await expect(worlds.getByRole("link", { name: /Jembatan Pola/ })).toContainText("5 level gratis tersisa");
  await expect(page.getByRole("link", { name: "Coba Dunia Lain", exact: true })).toHaveAttribute("href", "/play/maze");
  await worlds.getByRole("link", { name: /Jembatan Pola/ }).click();
  await expect(page).toHaveURL(/\/play\/pattern$/);
  const patternMap = await openLevelMap(page);
  await expect(patternMap.getByRole("button", { name: "Pilih Level 1", exact: true })).toBeEnabled();
  await patternMap.getByRole("button", { name: "Tutup dialog" }).click();
  await page.getByRole("link", { name: "Kembali ke Menu" }).click();
  await worlds.getByRole("link", { name: /Target Angka/ }).click();
  await (await openLevelMap(page)).getByRole("button", { name: "Buka akses Level 6" }).click();
  await handoff.getByRole("button", { name: "Untuk orang tua" }).click();
  await page.getByPlaceholder("email@contoh.com").fill("parent@example.org");
  await page.getByPlaceholder("Minimal 8 karakter").fill("password-khusus-tes");
  await page.getByRole("button", { name: "Masuk & Lanjutkan" }).click();
  await expect(page.getByRole("dialog", { name: "Buka semua level Logiko" })).toContainText("Level 6");
  await page.getByRole("button", { name: "Bayar Rp49.000 dengan QRIS" }).click();

  await expect(page.getByRole("heading", { name: "Menunggu Konfirmasi QRIS" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Pembayaran QRIS Berhasil!" })).toBeVisible();
  await page.getByText("Mulai Bermain Sekarang", { exact: false }).click();
  await expect(page.getByRole("link", { name: "Lanjut Main", exact: true })).toHaveAttribute("href", "/play/target");
  await page.getByRole("link", { name: /Target Angka/ }).click();
  await expect(page.getByRole("heading", { name: TARGET_LEVELS[5].title!, exact: true })).toBeVisible();
});

test("setelah semua level gratis selesai, pemain bisa memilih dunia untuk bermain ulang", async ({ page }) => {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: false, hasActiveEntitlement: false, planType: null },
  }));
  await page.addInitScript((modules) => {
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
      completed: Object.fromEntries(modules.map((module) => [module, [1, 2, 3, 4, 5]])),
    }));
  }, [...GAME_MODULE_IDS]);

  await page.goto("/play");
  await page.getByRole("link", { name: "Pilih Dunia", exact: true }).click();
  await expect(page).toHaveURL(/\/play#worlds-heading$/);
  const target = page.getByRole("link", { name: /Target Angka/ });
  await expect(target).toContainText("Ulangi level gratis");
  await target.click();
  await (await openLevelMap(page)).getByRole("button", { name: "Pilih Level 5", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Sampai di Puncak" })).toBeVisible();
});

test("Peta Petualangan menampilkan progres, berpindah bab, dan memilih level", async ({ page }) => {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: null },
  }));
  await page.addInitScript(() => {
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
      completed: { target: Array.from({ length: 26 }, (_, index) => index + 1) },
    }));
  });

  await page.goto("/play/target");
  const pill = page.getByRole("button", { name: "Buka Peta Level" });
  await expect(pill).toContainText("Bab 2 · Lv 27");
  await expect(page.getByRole("progressbar", { name: "Progres Bab 2" })).toHaveAttribute("aria-valuenow", "1");

  const map = await openLevelMap(page);
  const chapter2 = map.getByRole("tab", { name: "Bab 2" });
  await expect(chapter2).toHaveAttribute("aria-selected", "true");
  await expect(map.getByRole("tabpanel").getByRole("button")).toHaveCount(25);
  await expect(map.getByRole("button", { name: "Pilih Level 27", exact: true })).toHaveAttribute("aria-current", "step");
  await expect(map.getByRole("button", { name: /Level 28 terkunci/ })).toBeDisabled();

  await chapter2.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(map.getByRole("tab", { name: "Bab 1" })).toBeFocused();
  await expect(map.getByRole("tabpanel", { name: "Bab 1" })).toBeVisible();
  await map.getByRole("button", { name: "Pilih Level 5", exact: true }).click();
  await expect(map).toBeHidden();
  await expect(pill).toHaveText(/Bab 1 · Lv 5/);
  await expect(page.getByRole("heading", { name: "Sampai di Puncak" })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Progres Bab 1" })).toHaveAttribute("aria-valuenow", "25");

  await pill.click();
  await page.keyboard.press("Escape");
  await expect(map).toBeHidden();
  await expect(pill).toBeFocused();
});

test("pilihan 30 hari tetap terpilih setelah sesi habis dan QRIS gagal", async ({ page }) => {
  let attempts = 0;
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: false, planType: null },
  }));
  await page.route("**/api/profiles/consent", (route) => route.fulfill({ json: { enabled: false } }));
  await page.route("**/api/auth/sign-in/email", (route) => route.fulfill({
    json: { user: { id: "test-parent", email: "parent@example.org" } },
  }));
  await page.route("**/api/checkout/authorization", (route) => route.fulfill({
    json: route.request().method() === "GET" ? { hasPin: true } : { proof: "test-proof" },
  }));
  await page.route("**/api/checkout", (route) => {
    if (++attempts === 1) {
      expect(route.request().postDataJSON()).toEqual({ planType: "monthly_40k", parentPin: "123456" });
      return route.fulfill({ status: 401, body: "Session ended" });
    }
    expect(route.request().postDataJSON()).toEqual({ planType: "monthly_40k", parentProof: "test-proof" });
    return route.fulfill({ status: 502, json: { error: "QRIS sedang tidak tersedia." } });
  });

  await page.goto("/checkout?paket=30-hari");
  const openPaywall = page.getByRole("button", { name: "Lanjut dengan paket pilihan" });
  await openPaywall.click();
  const monthly = page.getByRole("radio", { name: /Akses 30 hari/ });
  const lifetime = page.getByRole("radio", { name: /Akses selamanya/ });
  await expect(monthly).toBeChecked();
  await monthly.focus();
  await page.keyboard.press("ArrowUp");
  await expect(lifetime).toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(monthly).toBeChecked();
  const pay = page.getByRole("button", { name: "Bayar Rp40.000 dengan QRIS" });
  await pay.click();
  await page.getByLabel("PIN (6 angka)", { exact: true }).fill("123456");
  await pay.click();
  await expect(page.getByText(/Sesi Anda habis/)).toBeVisible();
  await page.getByLabel("Email", { exact: true }).fill("parent@example.org");
  await page.getByLabel("Kata Sandi", { exact: true }).fill("password-khusus-tes");
  await page.getByRole("button", { name: "Masuk & Lanjutkan" }).click();
  await expect(monthly).toBeChecked();
  expect(attempts).toBe(1);
  await pay.click();
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveText("QRIS sedang tidak tersedia.");
  await expect(pay).toBeEnabled();
  await expect(monthly).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(openPaywall).toBeFocused();
});

test("akun dengan akses aktif kembali ke level yang dibuka tanpa checkout", async ({ page }) => {
  let signedIn = false;
  let checks = 0;
  let checkoutRequests = 0;
  await page.route("**/api/entitlements/me", (route) => {
    if (signedIn && ++checks === 1) return route.fulfill({ status: 503, json: {} });
    return route.fulfill({
      json: { authenticated: signedIn, hasActiveEntitlement: signedIn, planType: signedIn ? "lifetime_49k" : null },
    });
  });
  await page.route("**/api/auth/sign-in/email", (route) => {
    signedIn = true;
    return route.fulfill({ json: { user: { id: "test-parent", email: "parent@example.org" } } });
  });
  await page.route("**/api/checkout", (route) => {
    checkoutRequests += 1;
    return route.fulfill({ status: 500, json: {} });
  });
  await page.route("**/api/progress/sync", (route) => route.fulfill({ status: 403, json: {} }));
  await page.addInitScript(() => {
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({ completed: { target: [1, 2, 3, 4, 5, 6] } }));
  });

  await page.goto("/play/target");
  await (await openLevelMap(page)).getByRole("button", { name: "Buka akses Level 6" }).click();
  await page.getByRole("button", { name: "Untuk orang tua" }).click();
  await page.getByLabel("Email", { exact: true }).fill("parent@example.org");
  await page.getByLabel("Kata Sandi", { exact: true }).fill("password-khusus-tes");
  await page.getByRole("button", { name: "Masuk & Lanjutkan" }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toHaveText("Status akses belum bisa diperiksa. Coba lagi.");
  await page.getByRole("button", { name: "Periksa lagi" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: TARGET_LEVELS[5].title!, exact: true })).toBeVisible();
  expect(checkoutRequests).toBe(0);
});

for (const hasPin of [false, true]) {
  test(hasPin ? "PIN terlupa dapat diatur ulang dengan kata sandi" : "akun yang sudah masuk membuat PIN sebelum QRIS", async ({ page }) => {
    let checkoutRequests = 0;
    await page.route("**/api/entitlements/me", (route) => route.fulfill({
      json: { authenticated: true, hasActiveEntitlement: false, planType: null },
    }));
    await page.route("**/api/profiles/consent", (route) => route.fulfill({ json: { enabled: false } }));
    await page.route("**/api/checkout/authorization", (route) => {
      if (route.request().method() === "GET") return route.fulfill({ json: { hasPin } });
      const body = route.request().postDataJSON();
      expect(body.newPin).toBe("516294");
      return body.password === "password-khusus-tes"
        ? route.fulfill({ json: { proof: "pin-setup-proof" } })
        : route.fulfill({ status: 403, json: { error: "Kata sandi akun orang tua tidak sesuai." } });
    });
    await page.route("**/api/checkout", (route) => {
      checkoutRequests += 1;
      const body = route.request().postDataJSON();
      if (body.parentPin === "111111") return route.fulfill({ status: 403, json: { error: "PIN orang tua tidak sesuai." } });
      expect(body).toEqual({ planType: "lifetime_49k", parentProof: "pin-setup-proof" });
      return route.fulfill({ status: 502, json: { error: "QRIS sedang tidak tersedia." } });
    });

    await page.goto("/checkout");
    await page.getByRole("button", { name: "Pilih paket akses" }).click();
    const pay = page.getByRole("button", { name: "Bayar Rp49.000 dengan QRIS" });
    await pay.click();
    if (hasPin) {
      await page.getByLabel("PIN (6 angka)", { exact: true }).fill("111111");
      await pay.click();
      await expect(page.getByRole("dialog").getByRole("alert")).toHaveText("PIN orang tua tidak sesuai.");
      await page.getByRole("button", { name: "Lupa PIN?" }).click();
    }

    const setup = page.getByRole("dialog", { name: hasPin ? "Atur ulang PIN" : "Buat PIN orang tua" });
    const password = setup.getByLabel("Kata sandi akun orang tua");
    await setup.getByLabel("PIN baru (6 angka)").fill("516294");
    await setup.getByLabel("Ulangi PIN").fill("516294");
    await password.fill("password-salah");
    await setup.getByRole("button", { name: "Simpan PIN" }).click();
    await expect(setup.getByRole("alert")).toHaveText("Kata sandi akun orang tua tidak sesuai.");
    expect(checkoutRequests).toBe(hasPin ? 1 : 0);

    await password.fill("password-khusus-tes");
    await setup.getByRole("button", { name: "Simpan PIN" }).click();
    await expect(page.getByRole("dialog", { name: "Buka semua level Logiko" })).toBeVisible();
    expect(checkoutRequests).toBe(hasPin ? 1 : 0);
    await pay.click();
    await expect(page.getByRole("dialog").getByRole("alert")).toHaveText("QRIS sedang tidak tersedia.");
  });
}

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
  await page.getByRole("link", { name: "Pilih akses selamanya" }).click();
  await expect(page).toHaveURL(/\/checkout\?paket=selamanya$/);
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  expect(pixelRequests).toBe(1);

  await page.getByRole("link", { name: "Mulai bermain" }).click();
  await expect(page).toHaveURL(/\/play$/);
  await page.getByRole("link", { name: /Target Angka/ }).click();
  await expect(page.getByRole("heading", { name: TARGET_LEVELS[0].title!, exact: true })).toBeVisible();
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
    const map = await openLevelMap(page);
    await expect(map.getByRole("button", { name: "Pilih Level 1", exact: true })).toBeVisible();
    await map.getByRole("button", { name: "Tutup dialog" }).click();
    await page.getByRole("button", { name: "Matikan suara" }).click();
    await page.getByRole("button", { name: "Aktifkan suara" }).click();
    await expect(page.getByRole("button", { name: "Matikan suara" })).toBeVisible();
    const homeIcon = page.getByRole("link", { name: "Kembali ke Menu" }).locator('img[src$=".webp"]');
    await expect(homeIcon).toHaveJSProperty("naturalWidth", 128);
    if (slug === "target") {
      await page.getByRole("button", { name: "Lewati panduan" }).click();
      await page.getByRole("button", { name: "Pilih kartu angka 4", exact: true }).click();
      await page.getByRole("button", { name: "Pilih kartu angka 6", exact: true }).click();
      await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Tangga Pertama" })).toBeVisible();
    }
    expect(await page.evaluate((clip) => fetch(clip).then((response) => response.ok, () => false), `/audio/narration/${slug}-1.mp3`)).toBe(true);
    await page.getByRole("link", { name: "Kembali ke Menu" }).click();
    await expect(page).toHaveURL("/play");
    await expect(page.getByRole("heading", { name: "Pilih Dunia" })).toBeVisible();
  }

  await page.goto("/play/machine");
  const rule = page.getByText("Panel Aturan Mesin", { exact: true });
  await expect(rule.locator('img[src$=".webp"]')).toHaveJSProperty("naturalWidth", 128);
  await expect(page.locator('main img[src$="/1f343.webp"]').first()).toHaveJSProperty("naturalWidth", 128);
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
      completed: Object.fromEntries(modules.map((module) => [module, [1, 2, 3, 4, 5]])),
    }));
  }, worlds);

  for (const world of worlds) {
    await page.goto("/play/" + world);
    const map = await openLevelMap(page);
    await expect(map.getByRole("button", { name: "Pilih Level 5", exact: true })).toBeEnabled();
    const locked = map.getByRole("button", { name: "Buka akses Level 6" });
    await expect(locked).toBeVisible();
    await expect(locked).not.toHaveAttribute("aria-current", "step");
    await locked.click();
    await expect(page.getByRole("dialog", { name: "Level 6 terkunci" })).toBeVisible();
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
  await answerParentGate(page);
  const disable = page.getByRole("button", { name: "Matikan sinkronisasi" });
  await expect(disable).toBeVisible();
  expect(enabled).toBe(true);

  await page.reload();
  await expect(disable).toBeVisible();
  await disable.click();
  await expect(enable).toBeVisible();
  expect(enabled).toBe(false);
});


test("status QRIS dapat diperiksa setelah layanan pulih atau orang tua masuk kembali", async ({ page }) => {
  await page.clock.install();
  let replies = 0;
  await page.route("**/api/payments/orders/order-recovery", (route) => {
    replies += 1;
    if (replies <= 3) return route.fulfill({ status: 503, json: {} });
    if (replies === 4) return route.fulfill({ status: 401, json: {} });
    return route.fulfill({ json: { status: "paid", checkoutUrl: null } });
  });
  await page.route("**/api/auth/sign-in/email", (route) => route.fulfill({
    json: { user: { id: "test-parent", email: "parent@example.org" } },
  }));
  await page.goto("/payment/return?external_order_id=order-recovery");
  await expect.poll(() => replies).toBe(1);
  await page.clock.runFor(3200);
  await expect.poll(() => replies).toBe(2);
  await page.clock.runFor(3200);
  await expect(page.getByRole("heading", { name: "Status pembayaran belum bisa diperiksa" })).toBeVisible();
  await page.getByRole("button", { name: "Periksa lagi" }).click();
  await page.getByRole("button", { name: "Masuk ke akun orang tua" }).click();
  await page.getByLabel("Email", { exact: true }).fill("parent@example.org");
  await page.getByLabel("Kata Sandi", { exact: true }).fill("password-khusus-tes");
  await page.getByRole("button", { name: "Masuk & Lanjutkan" }).click();
  await expect(page.getByRole("heading", { name: "Pembayaran QRIS Berhasil!" })).toBeVisible();
  await expect(page).toHaveURL(/external_order_id=order-recovery$/);
});

test("progres offline tersinkron setelah koneksi pulih tanpa muat ulang", async ({ page, context }) => {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: false, planType: null },
  }));
  const entries: unknown[] = [];
  await page.route("**/api/progress/sync", (route) => {
    if (route.request().method() === "POST") {
      entries.push(...route.request().postDataJSON().entries);
      return route.fulfill({ json: { ok: true } });
    }
    return route.fulfill({ json: { completed: {}, starsByModule: {} } });
  });
  const initialized = page.waitForResponse((response) => response.url().endsWith("/api/progress/sync"));
  await page.goto("/play/target");
  await initialized;
  await context.setOffline(true);
  await page.getByRole("button", { name: "Lewati panduan" }).click();
  await page.getByRole("button", { name: "Pilih kartu angka 4" }).click();
  await page.getByRole("button", { name: "Pilih kartu angka 6" }).click();
  await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
  expect(entries).toHaveLength(0);
  await context.setOffline(false);
  await expect.poll(() => entries).toContainEqual({ module: "target", levelNumber: 1, stars: 3 });
  await expect(page).toHaveURL(/\/play\/target$/);
});

test("profil anak bisa ditambah, dipilih, dan dihapus dengan progres terpisah", async ({ page }) => {
  const parentUserId = "test-parent";
  const first = { id: "first", parentUserId, nickname: "Ayu", avatarId: "kiko", age: 7, createdAt: "2026-01-01" };
  const second = { ...first, id: "second", nickname: "Bima", avatarId: "owl" };
  let profiles = [first];
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: false, planType: null },
  }));
  await page.route(/\/api\/profiles(?:\?.*)?$/, async (route) => {
    const request = route.request();
    if (request.method() === "POST") {
      const profile = { ...second, ...request.postDataJSON() };
      profiles = [...profiles, profile];
      return route.fulfill({ status: 201, json: { profile } });
    }
    if (request.method() === "DELETE") {
      const id = new URL(request.url()).searchParams.get("id");
      profiles = profiles.filter((profile) => profile.id !== id);
      return route.fulfill({ json: { ok: true } });
    }
    return route.fulfill({ json: { profiles } });
  });
  await page.route(/\/api\/progress\/sync(?:\?.*)?$/, (route) => route.fulfill({ status: 403, json: {} }));
  await page.addInitScript(() => {
    localStorage.setItem("logika_anak_progress_v1:first", JSON.stringify({
      completed: { target: [1] },
      starsByModule: { target: { 1: 3 } },
    }));
  });

  await page.goto("/play");
  await page.getByRole("button", { name: "Ganti profil (Ayu)" }).click();
  const dialog = page.getByRole("dialog", { name: "Profil Anak" });
  await dialog.getByLabel("Nama Panggilan").fill("Bima");
  await dialog.getByRole("button", { name: "Burung Hantu" }).click();
  await dialog.getByRole("button", { name: "Tambah Profil", exact: true }).click();
  await expect(dialog.getByText("Bima", { exact: true })).toBeVisible();
  await dialog.getByRole("button", { name: "Tutup dialog" }).click();
  await expect(page.getByLabel("0 Bintang", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Ganti profil (Bima)" }).click();
  await dialog.getByRole("button", { name: "Pilih", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByLabel("3 Bintang", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Ganti profil (Ayu)" }).click();
  await dialog.getByRole("button", { name: "Hapus profil Bima" }).click();
  await expect(dialog.getByText("Bima", { exact: true })).toBeHidden();
  await dialog.getByRole("button", { name: "Tutup dialog" }).click();
  await expect(page.getByLabel("3 Bintang", { exact: true })).toBeVisible();
});
