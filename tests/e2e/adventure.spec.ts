import { expect, test, type Page } from "@playwright/test";
import { TARGET_BEGINNER_LEVELS } from "../../src/data/levels/beginner";

async function openWith(page: Page, path: string, progress: object, { paid = false, age = "7-8" as string | null } = {}) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: paid, hasActiveEntitlement: paid, planType: null },
  }));
  await page.addInitScript(([saved, group]) => {
    if (localStorage.getItem("tes-siap")) return;
    localStorage.setItem("tes-siap", "1");
    localStorage.setItem("logika_anak_progress_v1", saved!);
    if (group) localStorage.setItem("logika_age_group_v1", group);
  }, [JSON.stringify(progress), age]);
  await page.goto(path);
}

const levels = (count: number) => Array.from({ length: count }, (_, index) => index + 1);
const threeStars = (count: number) => Object.fromEntries(levels(count).map((level) => [level, 3]));

test("anak 5–6 tahun mendapat level pemula setelah memilih umur", async ({ page }) => {
  await openWith(page, "/play", {}, { age: null });
  await page.getByRole("button", { name: "Umur 5–6 tahun" }).click();
  await expect(page.getByRole("button", { name: /Umur 5–6 · Ganti/ })).toBeVisible();
  await page.getByRole("link", { name: "Mulai Main", exact: true }).click();
  await expect(page.getByRole("heading", { name: TARGET_BEGINNER_LEVELS[0].title })).toBeVisible();
  await page.goto("/play");
  await expect(page.getByRole("button", { name: /Umur 5–6 · Ganti/ })).toBeVisible();
});

test("Kiko memberi bantuan bertahap setelah dua kali salah", async ({ page }) => {
  await openWith(page, "/play/story", { completed: { story: [1] } });
  const wrong = page.getByRole("button", { name: "Minum airnya", exact: true });
  await wrong.click();
  await expect(page.getByText(/Bantuan Kiko/)).toHaveCount(0);
  await wrong.click();
  await expect(page.getByText("Bantuan Kiko 1/3")).toBeVisible();
  await page.getByRole("button", { name: "Bantu lagi, Kiko" }).click();
  await page.getByRole("button", { name: "Bantu lagi, Kiko" }).click();
  await expect(page.getByText("Bantuan Kiko 3/3")).toBeVisible();
  await expect(page.getByRole("button", { name: "Bantu lagi, Kiko" })).toHaveCount(0);
});

test("kartu cerita bergambar dan nama tombolnya tetap teks kartu", async ({ page }) => {
  await openWith(page, "/play/story", { completed: { story: [1] } });
  const card = page.getByRole("button", { name: "Tuang air ke gelas", exact: true });
  await expect(card.locator("[data-story-picture] > *")).toHaveCount(2);
  const sprite = await page.request.get("/icons/game/story.svg");
  expect(sprite.ok()).toBe(true);
  expect(sprite.headers()["content-type"]).toContain("svg");
});

test("kostum dari Rumah Kiko tetap dipakai dan yang terkunci tidak bisa dipilih", async ({ page }) => {
  await openWith(page, "/play", { completed: { maze: levels(5) }, starsByModule: { maze: { ...threeStars(5), 6: 3, 7: 3 } } });
  await page.getByRole("button", { name: "Buka Rumah Kiko" }).click();
  const house = page.getByRole("dialog", { name: "Rumah Kiko" });
  await expect(house.getByRole("button", { name: /Mahkota Emas/ })).toBeDisabled();
  await house.getByRole("button", { name: "Topi Petualang" }).click();
  await expect(house.getByRole("button", { name: "Topi Petualang" })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/play/story");
  await expect(page.locator("[data-costume=petualang]:visible")).toBeVisible();
});

test("menamatkan bab memberi stiker, akhir cerita, dan mengisi album", async ({ page }) => {
  const done = levels(25).filter((level) => level !== 5);
  await openWith(page, "/play/story", { completed: { story: done } }, { paid: true });
  for (const step of [0, 1, 2]) await page.locator(`[data-kiko-target="story-${step}"]`).click();
  const win = page.getByRole("dialog");
  await expect(win).toContainText("Stiker baru: Penjelajah Dunia, Bab 1");
  await expect(win.getByRole("button", { name: "Dengar akhir cerita" })).toBeVisible();

  await page.goto("/play");
  await page.getByRole("button", { name: "Album Stiker Kiko" }).click();
  const album = page.getByRole("dialog", { name: "Album Stiker Kiko" });
  await expect(album.getByRole("listitem", { name: "Bab 1, Hutan Kancil, sudah didapat" })).toHaveCount(1);
});

test("dialog petualangan tidak meluber di HP kecil", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openWith(page, "/play", { completed: { maze: levels(5) } });
  for (const name of ["Buka Rumah Kiko", "Album Stiker Kiko"]) {
    await page.getByRole("button", { name }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
    await dialog.getByRole("button", { name: "Tutup dialog" }).click();
  }
  await page.goto("/play/maze");
  await page.getByRole("button", { name: "Buka Peta Level" }).click();
  const map = page.getByRole("dialog", { name: "Peta Petualangan" });
  expect(await map.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
  await expect(map.locator("[aria-current=step]")).toBeInViewport();
});

test("harga tampil tanpa hitung mundur dan garansi 7 hari terlihat", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/garansi/i).first()).toBeVisible();
  await expect(page.getByText("Rp200.000")).toHaveCount(0);
  await expect(page.getByRole("timer")).toHaveCount(0);
});
