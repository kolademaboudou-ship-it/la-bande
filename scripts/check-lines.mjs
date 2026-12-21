import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const MAX = 300;
const SRC = fileURLToPath(new URL("../src", import.meta.url));
const errors = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(full);
    } else if (/\.(ts|tsx|css|mjs)$/.test(entry.name)) {
      const content = await readFile(full, "utf-8");
      const lines = content.split("\n").length;
      if (lines > MAX) {
        errors.push(`${relative(SRC, full)} : ${lines} lignes (max ${MAX})`);
      }
    }
  }
}

await walk(SRC);

if (errors.length > 0) {
  console.error(`\n❌ Des fichiers dans src/ dépassent ${MAX} lignes :\n`);
  for (const e of errors) console.error(`  • ${e}`);
  console.error("");
  process.exit(1);
} else {
  console.log(`✅ Tous les fichiers de src/ font ${MAX} lignes ou moins.`);
}
