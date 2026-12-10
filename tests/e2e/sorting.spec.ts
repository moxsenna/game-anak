import { expect, test, type Page } from "@playwright/test";

async function openSortingLevel(page: Page, level: number) {
  await page.route("**/api/entitlements/me", (route) => route.fulfill({
    json: { authenticated: true, hasActiveEntitlement: true, planType: null },
  }));
  await page.addInitScript((levelNumber) => {
    localStorage.setItem("logika_anak_progress_v1", JSON.stringify({
      completed: { sorting: Array.from({ length: levelNumber - 1 }, (_, index) => index + 1) },
    }));
  }, level);
  await page.goto("/play/sorting");
  const pill = page.getByRole("button", { name: "Buka Peta Level" });
  await expect(pill).toContainText(new RegExp("Lv " + level + "\\b"));
}

test("jawaban Ya atau Tidak yang keliru mempertahankan kartu sampai pemain menjawab tepat", async ({ page }) => {
  await openSortingLevel(page, 1);
  await page.getByRole("button", { name: "Lewati panduan" }).click();
  const choices = page.getByRole("group", { name: "Apakah kartu ini berbentuk lingkaran?" });
  const yes = choices.getByRole("button", { name: "Ya", exact: true });
  const no = choices.getByRole("button", { name: "Tidak", exact: true });

  await no.click();
  await expect(page.getByText(/Belum tepat/)).toBeVisible();
  await expect(page.getByText("0 dari 4 kartu sudah dipilah")).toBeVisible();
  await expect(page.getByText("Lingkaran biru", { exact: true })).toBeVisible();
  await yes.click();
  await expect(page.getByText("1 dari 4 kartu sudah dipilah")).toBeVisible();
  await no.click();
  await yes.click();
  await no.click();

  await expect(page.getByRole("dialog")).toContainText("Kamu meraih 2 bintang");
  await page.getByRole("button", { name: "Lanjut ke Level 2" }).click();
  await expect(page.getByRole("heading", { name: "Apakah kartu ini berwarna merah?" })).toBeVisible();
  await expect(page.getByText("0 dari 5 kartu sudah dipilah")).toBeVisible();
});

test("pilah dua tahap mempertahankan kartu dan memindahkan fokus ke tahap berikutnya", async ({ page }) => {
  await openSortingLevel(page, 126);
  await page.getByRole("button", { name: "Kotak Segitiga", exact: true }).press("Enter");

  const secondStage = page.getByRole("heading", { name: /Tahap 2 dari 2.*ukuran/ });
  await expect(secondStage).toBeFocused();
  await expect(page.getByText("Pilihan pertama · Segitiga")).toBeVisible();
  await expect(page.getByText("Segitiga merah kecil", { exact: true })).toBeVisible();
  await expect(page.getByText("0 dari 5 kartu sudah dipilah")).toBeVisible();
  await page.getByRole("button", { name: "Kotak Besar", exact: true }).click();
  await expect(secondStage).toBeVisible();
  await expect(page.getByText(/Perhatikan ukuran pada kartu/)).toBeVisible();
  await page.getByRole("button", { name: "Kotak Kecil", exact: true }).click();

  await expect(page.getByRole("heading", { name: /Tahap 1 dari 2.*bentuk/ })).toBeVisible();
  await expect(page.getByText("1 dari 5 kartu sudah dipilah")).toBeVisible();
});

test("memilih kotak asal tidak mencatat perpindahan atau mengurangi bintang", async ({ page }) => {
  await openSortingLevel(page, 151);
  const card = page.getByRole("button", { name: "Persegi biru kecil", exact: true });
  const sameBasket = page.getByRole("button", { name: "Pindahkan ke Lingkaran", exact: true });
  await expect(sameBasket).toBeDisabled();
  await page.getByRole("button", { name: "Lingkaran biru sedang", exact: true }).click();
  await sameBasket.click();
  await expect(page.getByText(/Kartu ini sudah di kotak yang tepat/)).toBeVisible();

  await card.click();
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await sameBasket.click();
  await expect(page.getByText(/Itu kotak asalnya/)).toBeVisible();
  await expect(page.getByText("0 dari 1 kartu sudah dipindahkan")).toBeVisible();
  await page.getByRole("button", { name: "Pindahkan ke Persegi", exact: true }).click();

  const result = page.getByRole("dialog");
  await expect(result).toContainText("Gudang Sudah Rapi!");
  await expect(result).toContainText("Kamu meraih 3 bintang");
});

test("tebak aturan menampilkan contoh dan pilihan sebelum kartu dinilai", async ({ page }) => {
  await openSortingLevel(page, 176);
  await expect(page.getByRole("heading", { name: "Boleh masuk", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tidak boleh masuk", exact: true })).toBeVisible();

  const choices = page.getByRole("group", { name: "Kartu ini boleh masuk?" });
  await choices.getByRole("button", { name: "Tidak", exact: true }).click();
  await expect(page.getByText(/Lihat contoh sekali lagi/)).toBeVisible();
  await choices.getByRole("button", { name: "Ya", exact: true }).click();
  await expect(page.getByText("1 dari 5 kartu sudah dipilah")).toBeVisible();
});
