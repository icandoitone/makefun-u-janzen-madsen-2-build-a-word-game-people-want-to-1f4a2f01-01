// Fuseword entry program: copies game/ and screenshots/ into the
// output directory and writes dossier.json with the house library.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

if (!existsSync(join(repoRoot, "game", "index.html"))) {
  throw new Error("game/index.html is missing from the repository");
}
if (!existsSync(join(repoRoot, "screenshots"))) {
  throw new Error("screenshots/ is missing from the repository");
}

mkdirSync(outputDir, { recursive: true });

for (const name of ["game", "screenshots"]) {
  const target = join(outputDir, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(repoRoot, name), target, { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log(`Wrote dossier.json (${dossier.length} bytes) for Fuseword.`);
