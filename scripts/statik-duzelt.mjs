// Windows'ta derlenen statik çıktıda Next.js ön yükleme dosyalarını "__next.takip/__PAGE__.txt" diye yazıyor,
// tarayıcı ise "__next.takip.__PAGE__.txt" istiyor. Beklenen adla birer kopya ekler; "npm run build" sonunda çalışır.
import { copyFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "../out");
let n = 0;
for (const f of await readdir(out, { recursive: true })) {
  const p = f.split(path.sep), i = p.findIndex((x) => x.startsWith("__next."));
  if (i < 0 || i === p.length - 1 || !f.endsWith(".txt")) continue;
  await copyFile(path.join(out, f), path.join(out, ...p.slice(0, i), p.slice(i).join(".")));
  n++;
}
console.log(`Statik çıktı hazır (${n} ön yükleme dosyası düzeltildi).`);
