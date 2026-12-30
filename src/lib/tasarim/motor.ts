import { IMALAT as I, KULPLAR, OLCU_SINIRLARI, UST_DOLAP, type Sinir, type TipId } from "../../tasarim-ayarlari.ts";
import { cm } from "./bicim.ts";
import { sinirMetni } from "./dogrula.ts";
import { TIPLER } from "./tipler/index.ts";
import type { Sonuc, Tasarim } from "./turler.ts";
import { Yapi } from "./yapi.ts";

/** Tipin açılış tasarımı: sayılar öneriden gelir. */
export function yeniTasarim(tip: TipId): Tasarim {
  return {
    tip, ...OLCU_SINIRLARI[tip].varsayilan,
    ustDolap: TIPLER[tip].ustDolapOlur, ustBoy: UST_DOLAP.varsayilan.boy, ustDerinlik: UST_DOLAP.varsayilan.derinlik,
    kapakTipi: "menteseli", kapak: null, bolme: null, raf: null, cekmece: null,
    renk: "ceviz", kulp: "cubuk",
  };
}

/** Tek doğruluk kaynağı: 3D model, tutar ve WhatsApp mesajı yalnızca bu çıktıyı okur. Saf fonksiyon, birim mm. */
export function uret(istek: Tasarim): Sonuc {
  const tip = TIPLER[istek.tip], s = OLCU_SINIRLARI[istek.tip];
  const kapakTipi = tip.kapakTipleri.includes(istek.kapakTipi) ? istek.kapakTipi : tip.kapakTipleri[0];
  const t: Tasarim = { ...istek, kapakTipi, ustDolap: istek.ustDolap && tip.ustDolapOlur };
  const y = new Yapi(t.tip, t.kulp);

  const sinirla = (ad: string, alan: "en" | "boy" | "derinlik" | "ustBoy" | "ustDerinlik", sinir: Sinir) => {
    const v = t[alan];
    if (v >= sinir[0] && v <= sinir[1]) return;
    t[alan] = Number.isFinite(v) ? Math.min(Math.max(v, sinir[0]), sinir[1]) : sinir[0];
    y.uyar({ kod: "sinir", tur: "uyari", metin: sinirMetni(ad, sinir) });
  };
  sinirla("En", "en", s.en);
  sinirla("Boy", "boy", s.boy);
  sinirla("Derinlik", "derinlik", s.derinlik);
  if (t.ustDolap) {
    sinirla("Üst dolap boyu", "ustBoy", UST_DOLAP.boy);
    sinirla("Üst dolap derinliği", "ustDerinlik", UST_DOLAP.derinlik);
  }

  // Sürgülü kapaklar üst üste geçer: öne taşan kulp olmaz.
  const surguOlur = t.kapakTipi === "surgulu" && t.en * 10 >= I.surgulu.enAzEn;
  if (surguOlur && KULPLAR[t.kulp].cikinti) {
    y.kulp = "gizli";
    y.uyar({ kod: "kulp", tur: "uyari", metin: `${KULPLAR[t.kulp].ad}, sürgülü kapakların üst üste geçmesini engeller. Gizli profil uygulandı.` });
  }
  const secenekler = tip.uret(t, y);

  const ana = y.kutular[0];
  if (ana.boy > I.devrilme.boy && ana.boy / ana.derinlik > I.devrilme.oran) {
    y.uyar({ kod: "sabitleme", tur: "bilgi", metin: `${cm(ana.boy)} cm boyundaki dolap, devrilmemesi için montajda duvara sabitlenir.` });
  }
  return {
    tasarim: t, kapakTipi: surguOlur ? "surgulu" : "menteseli", kulp: y.kulp,
    parcalar: y.parcalar, kutular: y.kutular, icOlculer: y.icOlculer, uyarilar: y.uyarilar, secenekler,
  };
}

export const say = (s: Sonuc, adet: string) => s.parcalar.reduce((n, p) => n + (p.adet === adet ? 1 : 0), 0);

/** Ekran okuyucu ve özet için: "240 × 220 × 60 cm gardırop, 5 kapak, 6 raf, 3 çekmece" */
export function metinOzeti(s: Sonuc) {
  const k = s.kutular, ad = TIPLER[s.tasarim.tip].ad;
  const dis = `${cm(k[0].en)} × ${cm(k[0].boy)} × ${cm(k[0].derinlik)} cm ${ad === "TV ünitesi" ? ad : ad.toLocaleLowerCase("tr")}`;
  const ust = k[1] ? `, ${cm(k[1].boy)} cm boyunda üst dolap` : "";
  return `${dis}${ust}, ${say(s, "kapak")} kapak, ${say(s, "raf")} raf, ${say(s, "cekmece")} çekmece`;
}
