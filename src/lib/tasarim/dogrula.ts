import type { Sinir } from "../../tasarim-ayarlari.ts";

export const sinirMetni = (ad: string, [a, b]: Sinir) => `${ad} ${a} ile ${b} cm arasında olmalı.`;

/** Yazılan ölçüyü okur (virgül ya da nokta). Hatada ne yapılacağını söyleyen metin döner. */
export function olcuOku(metin: string, ad: string, sinir: Sinir, ornek: number): { deger: number; hata: "" } | { deger: null; hata: string } {
  const m = metin.trim();
  if (!m) return { deger: null, hata: `${ad} boş kaldı. Santimetre olarak yazın, ör. ${ornek}.` };
  if (!/^-?\d+([.,]\d+)?$/.test(m)) return { deger: null, hata: `${ad} için yalnızca sayı yazın, ör. ${ornek} ya da ${ornek},5.` };
  const n = Math.round(Number(m.replace(",", ".")) * 10) / 10;
  return n >= sinir[0] && n <= sinir[1] ? { deger: n, hata: "" } : { deger: null, hata: sinirMetni(ad, sinir) };
}
