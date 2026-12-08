const { chromium } = require("@playwright/test");
const fs = require("node:fs/promises");
const path = require("node:path");

const project = __dirname;
const dimensions = { width: 840, height: 760 };
const local = "http://localhost:3000";
const screen = path.join(project, ".capture");
const mode = process.argv[2];

async function main() {
  await fs.mkdir(screen, { recursive: true });
  const browser = await chromium.launch({
    executablePath: path.join(process.env.LOCALAPPDATA, "ms-playwright", "chromium_headless_shell-1248", "chrome-headless-shell-win64", "chrome-headless-shell.exe"),
    args: ["--autoplay-policy=no-user-gesture-required"],
  });
  const actions = {
    target: async (page, click) => {
      await click(page.getByRole("button", { name: "Pilih kartu angka 4", exact: true }));
      await page.waitForTimeout(490);
      await click(page.getByRole("button", { name: "Pilih kartu angka 6", exact: true }));
    },
    pattern: async (page, click) => {
      const piece = page.getByRole("button", { name: /lingkaran biru|🔵/i }).last();
      await click(piece);
    },
    balance: async (page, click) => {
      await click(page.getByRole("button", { name: "Pilih angka 7", exact: true }));
    },
    maze: async (page, click) => {
      for (const direction of ["kanan", "bawah", "bawah", "kanan", "kanan", "bawah"]) {
        await click(page.getByRole("button", { name: new RegExp(direction, "i") }), false);
        await page.waitForTimeout(215);
      }
    },
    sorting: async (page, click) => {
      for (const answer of ["Ya", "Tidak", "Ya", "Tidak"]) {
        await click(page.getByRole("button", { name: answer, exact: true }));
        await page.waitForTimeout(315);
      }
    },
    story: async (page, click) => {
      for (const step of ["Tanam benih di tanah", "Siram benih dengan air", "Tunas mulai tumbuh"]) {
        await click(page.getByRole("button", { name: step, exact: true }));
        await page.waitForTimeout(340);
      }
    },
    menu: async (page) => {
      await page.mouse.wheel(0, 200);
      await page.waitForTimeout(350);
      await page.mouse.wheel(0, -200);
    },
  };

  async function record(slug) {
    const context = await browser.newContext({ viewport: dimensions, deviceScaleFactor: 1, serviceWorkers: "block" });
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const file = path.join(screen, slug + ".webm");
    let recording = false;
    try {
      await page.goto(local + (slug === "menu" ? "/play" : "/play/" + slug), { waitUntil: "load", timeout: 45000 });
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
      await page.getByRole("heading").first().waitFor();
      await page.waitForTimeout(420);
      if (slug !== "menu") {
        await page.evaluate(() => window.scrollTo(0, 100));
      }
      await page.waitForTimeout(250);
      const details = await page.locator("button:visible").evaluateAll(nodes => nodes.map(node => ({
        label: node.getAttribute("aria-label") || node.textContent.trim(),
        y: Math.round(node.getBoundingClientRect().top),
      })).filter(node => node.y > -45 && node.y < 850));
      console.log(slug, JSON.stringify(details.slice(0, 55)));
      await page.screenshot({ path: path.join(screen, slug + "-before.jpg"), quality: 85 });
      if (process.env.LOGIKO_INSPECT_ONLY) return;

      await page.screencast.start({ path: file, size: dimensions, quality: 90, fps: 30 });
      recording = true;
      await page.screencast.showActions({
        cursor: "none",
        duration: 420,
        style: {
          title: "display:none",
          highlight: "outline: 0; background: transparent",
          point: "width:38px;height:38px;background:#ffdf6b44;border:4px solid #fff;box-shadow:0 0 0 3px #482879;border-radius:50%",
        },
      });
      await page.waitForTimeout(slug === "menu" ? 520 : 620);
      await actions[slug](page, async (locator, scroll = true) => {
        if (scroll) await locator.scrollIntoViewIfNeeded();
        await locator.click({ timeout: 3500 });
      });
      const result = page.getByRole("dialog");
      if (slug !== "menu") {
        await result.waitFor({ timeout: 3200 });
        console.log(slug, (await result.innerText()).split("\n").slice(0, 6).join(" "));
      }
      await page.waitForTimeout(slug === "menu" ? 1600 : 1800);
      await page.screenshot({ path: path.join(screen, slug + "-after.jpg"), quality: 85 });
    } finally {
      if (recording) await page.screencast.stop().catch(console.warn);
      await context.close();
    }
  }

  try {
    const selection = mode ? mode.split(",") : Object.keys(actions);
    for (const result of await Promise.allSettled(selection.map(record))) {
      if (result.status === "rejected") {
        console.error(result.reason);
        process.exitCode = 1;
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });