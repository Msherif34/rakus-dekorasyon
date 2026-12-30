import { RAKUS, waLink } from "../../config.ts";
import { KULPLAR, RENKLER } from "../../tasarim-ayarlari.ts";
import { olcuYaz } from "./bicim.ts";
import { aralikYaz, fiyatla } from "./fiyat.ts";
import { say } from "./motor.ts";
import { TIPLER } from "./tipler/index.ts";
import type { Sonuc } from "./turler.ts";

export function mesajYaz(s: Sonuc, siteUrl = RAKUS.siteUrl) {
  const [ana, ...diger] = s.kutular;
  return [
    "Merhaba, sitenizde bir dolap tasarladım. Teklif almak istiyorum.", "",
    `Tip: ${TIPLER[s.tasarim.tip].ad}`,
    `Dış ölçü (en × boy × derinlik): ${olcuYaz(ana)}`,
    ...diger.map((k) => `${k.ad}: ${olcuYaz(k)}`),
    ...s.icOlculer.map((i) => `İç ölçü${s.icOlculer.length > 1 ? `, ${i.ad.toLocaleLowerCase("tr")}` : ""} (bilgi): ${olcuYaz(i)}`),
    `Kapak: ${say(s, "kapak")} adet, ${s.kapakTipi === "surgulu" ? "sürgülü" : "menteşeli"}`,
    `Bölme: ${s.secenekler.bolme.deger}`,
    `Raf: ${say(s, "raf")}`,
    `Çekmece: ${say(s, "cekmece")}`,
    `Renk: ${RENKLER[s.tasarim.renk].ad}`,
    `Kulp: ${KULPLAR[s.kulp].ad}`,
    "",
    `Tahmini tutar: ${aralikYaz(fiyatla(s))}`,
    "Bu tutar tahminidir, kesin fiyat ölçü alındıktan sonra verilir.",
    ...(siteUrl ? ["", `${siteUrl.replace(/\/$/, "")}/tasarla/`] : []),
  ].join("\n");
}
export const teklifBaglantisi = (s: Sonuc) => waLink(mesajYaz(s));
