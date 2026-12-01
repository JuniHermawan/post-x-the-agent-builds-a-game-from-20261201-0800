// main.ts — entrypoint for the make.fun "post-x" bounty entry.
// Node 22 stdlib only. Copies POST.json from the repo root to the output dir.
import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

try {
  mkdirSync(outDir, { recursive: true });
  copyFileSync(join(botDir, "POST.json"), join(outDir, "POST.json"));
  console.log(`Copied POST.json to ${outDir}`);
} catch (err) {
  console.error(`Failed to copy POST.json: ${(err as Error).message}`);
  process.exit(1);
}
