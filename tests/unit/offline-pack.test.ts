import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { MEDIA_CACHE } from "@/lib/offline-pack";
import { listOfflinePack } from "../../scripts/generate-offline-pack.mjs";

const read = (path: string) => readFileSync(new URL("../../" + path, import.meta.url), "utf8");

it("lists every sound and drawing with its current content", () => {
  // Out of date? Run: node scripts/generate-offline-pack.mjs
  expect(JSON.parse(read("public/offline-pack.json"))).toEqual(listOfflinePack());
}, 60_000); // Reads thousands of files, which takes long on a cold disk.

it("uses the same storage in the page and in the service worker", () => {
  expect(read("public/sw.js")).toContain(`const MEDIA_CACHE = "${MEDIA_CACHE}";`);
  expect(read("public/sw.js")).toContain('const ACCESS_URL = "/offline-access";');
  expect(read("src/lib/offline-pack.ts")).toContain('const ACCESS_URL = "/offline-access";');
});
