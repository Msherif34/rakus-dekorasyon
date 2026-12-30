// GitHub Pages derlemesi: alt yolu ve yayın adresini verip "npm run build" adımlarını çalıştırır.
// Başka bir depo için iki değişken dışarıdan verilebilir.
import { spawnSync } from "node:child_process";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = {
  ...process.env,
  NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH || "/rakus-dekorasyon",
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "https://msherif34.github.io/rakus-dekorasyon",
};
for (const adim of [["scripts/gorseller.mjs"], ["node_modules/next/dist/bin/next", "build"], ["scripts/statik-duzelt.mjs"]]) {
  const { status } = spawnSync(process.execPath, adim, { cwd: kok, env, stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);
}
// Bu dosya olmazsa GitHub Pages "_next" klasörünü yayınlamaz.
await writeFile(path.join(kok, "out/.nojekyll"), "");
console.log(`GitHub Pages çıktısı hazır: out/ (${env.NEXT_PUBLIC_SITE_URL}/)`);
