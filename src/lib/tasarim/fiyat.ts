import { FIYAT, KULPLAR, RENKLER } from "../../tasarim-ayarlari.ts";
import { m2, tl } from "./bicim.ts";
import { say } from "./motor.ts";
import type { Sonuc } from "./turler.ts";

export type Tutar = { kalemler: { ad: string; tutar: number }[]; toplam: number; alt: number; ust: number };

/** Tahmini tutar. Oranlı farklar (sürgü, renk) m² tutarı üzerinden hesaplanır. */
export function fiyatla(s: Sonuc): Tutar {
  const f = FIYAT, birim = f.m2[s.tasarim.tip], kalemler: Tutar["kalemler"] = [];
  const ekle = (ad: string, tutar: number) => { if (tutar > 0) kalemler.push({ ad, tutar }); };
  let yuz = 0;
  for (const k of s.kutular) {
    const alan = (k.en * k.boy) / 1e6;
    yuz += alan * birim;
    ekle(`${k.ad}, ${m2(alan)} × ${tl(birim)}`, alan * birim);
  }
  const renk = RENKLER[s.tasarim.renk], kulp = KULPLAR[s.kulp];
  const cekmece = say(s, "cekmece"), raf = say(s, "raf"), kulpN = say(s, "kulp");
  if (s.kapakTipi === "surgulu") ekle(`Sürgülü kapak, %${Math.round(f.surguluOrani * 100)}`, yuz * f.surguluOrani);
  ekle(`${renk.ad} renk farkı, %${Math.round(renk.fark * 100)}`, yuz * renk.fark);
  ekle(`${cekmece} çekmece × ${tl(f.cekmece)}`, cekmece * f.cekmece);
  ekle(`${raf} raf × ${tl(f.raf)}`, raf * f.raf);
  ekle(`${kulpN} ${kulp.ad.toLocaleLowerCase("tr")} × ${tl(kulp.fiyat)}`, kulpN * kulp.fiyat);
  const ara = kalemler.reduce((a, k) => a + k.tutar, 0);
  ekle("En az sipariş tutarına tamamlama", f.enAz - ara);
  const toplam = Math.max(ara, f.enAz), yuvarla = (n: number) => Math.round(n / f.yuvarla) * f.yuvarla;
  return { kalemler, toplam, alt: Math.max(f.enAz, yuvarla(toplam * (1 - f.aralik))), ust: yuvarla(toplam * (1 + f.aralik)) };
}

/** "42.500 – 51.900 TL" */
export const aralikYaz = (t: Tutar) => `${tl(t.alt).replace(" TL", "")} – ${tl(t.ust)}`;
