// Runs a TypeScript script with the "@/" paths from tsconfig.json: node scripts/run-ts.mjs scripts/<name>.ts
import { resolve } from "node:path";
import { createJiti } from "jiti";

const script = process.argv[2];
if (!script) throw new Error("Usage: node scripts/run-ts.mjs <script.ts>");
await createJiti(import.meta.url, { tsconfigPaths: true }).import(resolve(script));
