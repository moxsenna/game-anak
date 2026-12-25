import { expect, test, type Page } from "@playwright/test";
import { SORTING_LEVELS } from "../../src/data/levels/sorting";
import type { ShapeCard, SortingLevel } from "../../src/data/logic-levels";
import { cardName, crateFor, isAccepted, ruleAt, secondBins, yesNoQuestion } from "../../src/lib/sorting-rules";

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

const label = (card: Partial<ShapeCard>) => cardName(card).replace(/^./, (first) => first.toUpperCase());
const answer = (page: Page, level: SortingLevel, index: number) =>
  page.getByRole("button", { name: isAccepted(ruleAt(level, index), level.cards[index]) ? "Ya" : "Tidak", exact: true });

test("jawaban Ya atau Tidak yang keliru mempertahankan kartu sampai pemain menjawab tepat", async ({ page }) => {
  const [level, next] = SORTING_LEVELS;
  await openSortingLevel(page, 1);
  await page.getByRole("button", { name: "Lewati panduan" }).click();
  await expect(page.getByRole("group", { name: "Apakah kartu ini berbentuk lingkaran?" })).toBeVisible();

  await page.getByRole("button", { name: "Tidak", exact: true }).click();
  await expect(page.getByText(/Belum tepat/)).toBeVisible();
  await expect(page.getByText(`0 dari ${level.cards.length} kartu sudah dipilah`)).toBeVisible();
  await expect(page.getByText("Lingkaran biru", { exact: true })).toBeVisible();
  for (const index of level.cards.keys()) {
    await answer(page, level, index).click();
    if (index === 0) await expect(page.getByText(`1 dari ${level.cards.length} kartu sudah dipilah`)).toBeVisible();
  }

  await expect(page.getByRole("img", { name: "Mendapatkan 2 bintang" })).toBeVisible();
  await page.getByRole("button", { name: "Lanjut", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Apakah kartu ini berwarna merah?" })).toBeVisible();
  await expect(page.getByText(`0 dari ${next.cards.length} kartu sudah dipilah`)).toBeVisible();
});

test("aturan berganti di tengah jalan: papan baru dibacakan lewat fokus dan jawabannya ikut berubah", async ({ page }) => {
  const level = SORTING_LEVELS[15];
  const [change] = level.changes!;
  await openSortingLevel(page, 16);
  for (let index = 0; index < change.from; index++) await answer(page, level, index).press("Enter");
  await expect(page.getByText(/aturannya berganti! Baca papannya/)).toBeVisible();
  const board = page.getByRole("heading", { name: yesNoQuestion(change).question });
  await expect(board).toBeFocused();
  for (let index = change.from; index < level.cards.length; index++) await answer(page, level, index).click();
  // Without a mistake the next level starts by itself.
  await expect(page.getByRole("button", { name: "Buka Peta Level" })).toContainText("Lv 17");
});

test("pilah dua tahap mempertahankan kartu dan memindahkan fokus ke tahap berikutnya", async ({ page }) => {
  // Level 141 has a second choice that depends on the first crate.
  for (const id of [126, 141]) {
    const level = SORTING_LEVELS[id - 1];
    const card = level.cards[0];
    const first = crateFor(level.bins!, card);
    const second = secondBins(level, first)!;
    const home = crateFor(second, card);
    await openSortingLevel(page, id);
    await page.getByRole("button", { name: `Kotak ${level.bins![first].label}`, exact: true }).press("Enter");

    const secondStage = page.getByRole("heading", { name: /Tahap 2 dari 2/ });
    await expect(secondStage).toBeFocused();
    await expect(page.getByText(`Pilihan pertama · ${level.bins![first].label}`)).toBeVisible();
    await expect(page.getByText(label(card), { exact: true })).toBeVisible();
    await page.getByRole("button", { name: `Kotak ${second[home ? 0 : 1].label}`, exact: true }).click();
    await expect(page.getByText(/Belum tepat. Perhatikan/)).toBeVisible();
    await page.getByRole("button", { name: `Kotak ${second[home].label}`, exact: true }).click();
    await expect(page.getByRole("heading", { name: /Tahap 1 dari 2/ })).toBeVisible();
    await expect(page.getByText(`1 dari ${level.cards.length} kartu sudah dipilah`)).toBeVisible();
  }
});

test("memilih kotak asal tidak mencatat perpindahan atau mengurangi bintang", async ({ page }) => {
  const level = SORTING_LEVELS[150];
  const bins = level.bins!;
  const items = level.preSorted!;
  const wrong = items.filter(({ card, binIndex }) => crateFor(bins, card) !== binIndex);
  const right = items.find(({ card, binIndex }) => crateFor(bins, card) === binIndex)!;
  const send = (index: number) => page.getByRole("button", { name: `Pindahkan ke ${bins[index].label}`, exact: true });
  const shelf = (index: number) => page.getByRole("region", { name: `Kotak ${bins[index].label}`, exact: true });
  await openSortingLevel(page, 151);
  await expect(send(0)).toBeDisabled();
  await shelf(right.binIndex).getByRole("button", { name: label(right.card), exact: true }).first().click();
  await send(right.binIndex).click();
  await expect(page.getByText(/Kartu ini sudah di kotak yang tepat/)).toBeVisible();

  for (const [index, { card, binIndex }] of wrong.entries()) {
    await shelf(binIndex).getByRole("button", { name: label(card), exact: true }).first().click();
    if (index === 0) {
      await send(binIndex).click();
      await expect(page.getByText(/Itu kotak asalnya/)).toBeVisible();
      await expect(page.getByText(`0 dari ${wrong.length} kartu sudah dipindahkan`)).toBeVisible();
    }
    await send(crateFor(bins, card)).click();
  }
  await expect(page.getByText("Gudang sudah rapi!", { exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "Mendapatkan 3 bintang" })).toBeVisible();
});

test("tebak aturan menampilkan contoh, lalu menyebutkan aturannya di akhir", async ({ page }) => {
  const level = SORTING_LEVELS[175];
  await openSortingLevel(page, 176);
  await expect(page.getByRole("heading", { name: "Boleh masuk", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tidak boleh masuk", exact: true })).toBeVisible();
  await page.getByRole("button", { name: isAccepted(level, level.cards[0]) ? "Tidak" : "Ya", exact: true }).click();
  await expect(page.getByText(/Lihat contoh sekali lagi/)).toBeVisible();
  for (const index of level.cards.keys()) await answer(page, level, index).click();
  await expect(page.getByText(/^Aturannya: /)).toBeVisible();
});
