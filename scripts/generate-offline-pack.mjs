// Lists the sounds and drawings that a paying family downloads for offline play: node scripts/generate-offline-pack.mjs
// Runs before every build. It needs no packages.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));
const FOLDERS = [["/audio/narration/", ".mp3"], ["/images/story/", ".webp"]];

/** Every file with a fingerprint of its content and its size, so that a new release only downloads what changed. */
export function listOfflinePack() {
  return Object.fromEntries(FOLDERS.flatMap(([folder, extension]) =>
    readdirSync(PUBLIC_DIR + folder).filter((file) => file.endsWith(extension)).sort().map((file) => {
      const content = readFileSync(PUBLIC_DIR + folder + file);
      return [folder + file, [createHash("sha256").update(content).digest("hex").slice(0, 10), content.length]];
    })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pack = listOfflinePack();
  writeFileSync(PUBLIC_DIR + "/offline-pack.json", JSON.stringify(pack) + "\n");
  const files = Object.values(pack);
  console.log(`Paket offline: ${files.length} berkas, ${(files.reduce((sum, [, size]) => sum + size, 0) / 1e6).toFixed(1)} MB.`);
}
