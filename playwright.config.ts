import { defineConfig } from "@playwright/test";

const port = 3100;
const baseURL = "http://localhost:" + port;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  use: { baseURL, actionTimeout: 10_000, channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: {
    command: "pnpm build && pnpm start --port " + port,
    url: baseURL,
    timeout: 240_000,
    env: { META_PIXEL_ID: "123456789", LOGIKO_E2E_BUILD: "1" },
  },
});
