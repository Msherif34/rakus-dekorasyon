import { IMALAT as I } from "../../../tasarim-ayarlari.ts";
import type { TipTanimi } from "../turler.ts";
import { cekmeceSigar, dagit, rafSigar, toplam } from "../yapi.ts";

const ALT_ARALIK = 120, UST_ARALIK = 260, ASKI_BOSLUGU = 700;

export const vestiyer: TipTanimi = {
  id: "vestiyer",
  ad: "Vestiyer",
  hizmet: "Özel tasarım",
  aciklama: "Altta ayakkabılık, üstte açık askı",
  kapakTipleri: ["menteseli"],
  ustDolapOlur: false,
  not: "Alt bölüm 45 cm yüksekliğinde kapaklı dolaptır; üstü askı ve raf için açık kalır.",
  uret(t, y) {
    const en = t.en * 10, boy = t.boy * 10, derinlik = t.derinlik * 10, baza = I.baza.vestiyer, altBoy = I.vestiyer.altDolap;
    const { kapak, bolme, bolmeler } = y.bol(en, derinlik - I.arkalik - I.onYuz - I.onYuzPayi, "menteseli", t.kapak, t.bolme);
    const ortak = { en, derinlik, kapakTipi: "menteseli" as const, bolmeler };
    const ic = y.govde({ ...ortak, ad: "Alt dolap", onek: "a", boy: altBoy, y: 0, baza });
    const ust = y.govde({ ...ortak, ad: "Açık askı bölümü", onek: "u", boy: boy - altBoy, y: altBoy, baza: 0, altPanel: false });
    y.kutular = [{ ad: "Vestiyer", y: 0, en, boy, derinlik }];
    const y0 = baza + I.kenarBosluk, y1 = altBoy - I.kenarBosluk;

    const cKap = bolmeler.map(() => cekmeceSigar(y1 - y0));
    const cekmece = y.sayi("Çekmece sayısı", t.cekmece, 0, toplam(cKap), 1, "daha fazlası alt dolabın yüksekliğine sığmaz");
    const cS = dagit(cekmece.deger, cKap, true);
    const altlar = bolmeler.flatMap((b, i) => {
      const bos = y.onYuzler(`a${i}`, b, y0, y1, derinlik, en, cS[i], ic);
      return bos ? [{ k: `a${i}`, b, ...bos }] : [];
    });

    // Üst raflar tavandan aşağı dizilir; askı için en az 70 cm kalır.
    const H = ust.y1 - ust.y0, ustKap = bolmeler.map(() => Math.max(0, Math.floor((H - ASKI_BOSLUGU) / (UST_ARALIK + I.panel))));
    const altKap = altlar.map((a) => rafSigar(a.y1 - a.y0, ALT_ARALIK));
    const raf = y.sayi("Raf sayısı", t.raf, 0, toplam(ustKap) + toplam(altKap), toplam(ustKap.map((k) => Math.min(1, k))) + altKap.filter(Boolean).length, "askı için en az 70 cm boşluk kalmalı");
    const n = dagit(raf.deger, [...ustKap.map((k) => Math.min(1, k)), ...altKap, ...ustKap.map((k) => Math.max(0, k - 1))], true);
    // dagit eşit paylaştırırken önce ilk şapka rafları dolar.
    const B = bolmeler.length, A = altlar.length;
    altlar.forEach((a, i) => y.raflar(a.k, a.b, a.y0, a.y1, n[B + i], ic));
    bolmeler.forEach((b, i) => {
      const r = n[i] + n[B + A + i], k = `u${i}`;
      for (let j = 0; j < r; j++) y.raf(`${k}-r${j}`, b, ust.y1 - (j + 1) * (UST_ARALIK + I.panel), ust);
      const w = b.x1 - b.x0, ay = ust.y1 - r * (UST_ARALIK + I.panel) - 190;
      y.ekle({ k: `${k}-tahta`, ad: "Askı tahtası", adet: "aski-tahtasi", rol: "kapak", x: b.x0, y: ay, z: ust.z0, w, h: 100, d: I.panel });
      const kanca = Math.max(2, Math.round(w / 180));
      for (let j = 0; j < kanca; j++) y.ekle({ k: `${k}-kanca${j}`, ad: "Askı kancası", adet: "kanca", rol: "kulp", silindir: "z", x: b.x0 + (w * (j + 0.5)) / kanca - 9, y: ay + 41, z: ust.z0 + I.panel, w: 18, h: 18, d: 60 });
    });
    y.sehimDenetle(bolme.oneri, bolme.deger);
    return { kapak, bolme, raf, cekmece };
  },
};
