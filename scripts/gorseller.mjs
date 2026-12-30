// public/img/*.jpg dosyalarından WebP boyutları üretir. "npm run dev" ve "npm run build" öncesinde çalışır.
import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const kaynak = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/img");
const hedef = path.join(kaynak, "opt");
const BOYUTLAR = [320, 480, 640, 1000]; // next.config.ts ile aynı olmalı

await mkdir(hedef, { recursive: true });
const zaman = (f) => stat(f).then((s) => s.mtimeMs, () => 0);
const dosyalar = (await readdir(kaynak)).filter((f) => f.endsWith(".jpg"));
let n = 0;
await Promise.all(
  dosyalar.flatMap((f) =>
    BOYUTLAR.map(async (w) => {
      const giris = path.join(kaynak, f);
      const cikis = path.join(hedef, `${f.slice(0, -4)}-${w}.webp`);
      if ((await zaman(cikis)) >= (await zaman(giris))) return;
      await sharp(giris).resize({ width: w, withoutEnlargement: true }).webp({ quality: 76 }).toFile(cikis);
      n++;
    }),
  ),
);
console.log(`Görseller hazır (${dosyalar.length} fotoğraf, ${n} yeni dosya).`);
