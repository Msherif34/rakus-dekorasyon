import { IMALAT as I } from "../../../tasarim-ayarlari.ts";
import type { TipTanimi } from "../turler.ts";
import { dagit, rafSigar, toplam, type Govde } from "../yapi.ts";

const RAF_ARALIK = 200, ASKI_YERI = 900, SAPKA = 330;

export const gardirop: TipTanimi = {
  id: "gardirop",
  ad: "Gardırop",
  hizmet: "Gardırop ve giyinme odası",
  aciklama: "Askı, raf ve kapak arkasında çekmece",
  kapakTipleri: ["menteseli", "surgulu"],
  ustDolapOlur: false,
  uret(t, y) {
    const en = t.en * 10, boy = t.boy * 10, derinlik = t.derinlik * 10, baza = I.baza.gardirop;
    let kapakTipi = t.kapakTipi;
    if (kapakTipi === "surgulu" && en < I.surgulu.enAzEn) {
      kapakTipi = "menteseli";
      y.uyar({ kod: "surgu", tur: "uyari", metin: `Sürgülü kapak için en, en az ${I.surgulu.enAzEn / 10} cm olmalı. Menteşeli kapak uygulandı.` });
    }
    const surgu = kapakTipi === "surgulu";
    const icDerinlik = derinlik - I.arkalik - (surgu ? I.surgulu.rayDerinligi : I.onYuz + I.onYuzPayi);
    const { kapak, bolme, bolmeler } = y.bol(en, icDerinlik, kapakTipi, t.kapak, t.bolme);
    const g: Govde = { ad: "Gardırop", onek: "g", en, boy, derinlik, y: 0, baza, kapakTipi, bolmeler };
    const ic = y.govde(g), H = ic.y1 - ic.y0, c = I.cekmece;

    // Çekmeceler ve fazladan raflar sağdaki bölmelerden başlar; soldakiler askıya kalır.
    const sag = bolmeler.map((_, i) => i).reverse();
    const cKap = sag.map(() => Math.min(c.bolmedeEnCok, Math.floor((H * 0.55) / c.icYukseklik)));
    const cekmece = y.sayi("Çekmece sayısı", t.cekmece, 0, toplam(cKap), 3, "daha fazlası iç yüksekliğe sığmaz");
    const cS = dagit(cekmece.deger, cKap, false);
    const taban = cS.map((n) => ic.y0 + (n ? n * c.icYukseklik + I.panel : 0));
    const rKap = taban.map((b) => rafSigar(ic.y1 - b, RAF_ARALIK));
    const raf = y.sayi("Raf sayısı", t.raf, 0, toplam(rKap), bolmeler.length + 3, `raflar arasında en az ${RAF_ARALIK / 10} cm kalmalı`);
    // Önce her bölmeye bir şapka rafı, kalanı sağdan doldur.
    const ilk = dagit(Math.min(raf.deger, sag.length), rKap.map((k) => Math.min(1, k)), true);
    const fazla = dagit(raf.deger - toplam(ilk), rKap.map((k, i) => k - ilk[i]), false);

    sag.forEach((bi, i) => {
      const b = bolmeler[bi], k = `g${bi}`, n = ilk[i] + fazla[i], pay = surgu ? 0 : c.kapakPayi;
      for (let j = 0; j < cS[i]; j++) {
        const on = { x: b.x0 + pay + 3, y: ic.y0 + j * c.icYukseklik + 3, w: b.x1 - b.x0 - 2 * (pay + 3), h: c.icYukseklik - I.araBosluk };
        y.cekmece(`${k}-c${j}`, b, on, ic.z1 - 2, ic, { icte: true, acilma: 0.7 - (0.45 * j) / cS[i], yalnizKapaksiz: surgu });
      }
      if (cS[i]) y.ekle({ k: `${k}-tabla`, ad: "Çekmece üst tablası", adet: "tabla", rol: "govde", x: b.x0, y: taban[i] - I.panel, z: ic.z0, w: b.x1 - b.x0, h: I.panel, d: ic.z1 - ic.z0 });
      const askili = n <= 1 && ic.y1 - SAPKA - taban[i] >= ASKI_YERI;
      if (n === 1 && askili) y.raf(`${k}-r0`, b, ic.y1 - SAPKA, ic);
      else y.raflar(k, b, taban[i], ic.y1, n, ic);
      if (askili) y.ekle({ k: `${k}-aski`, ad: "Askı borusu", adet: "aski", rol: "kulp", silindir: "x", x: b.x0, y: ic.y1 - (n ? SAPKA + 60 : 80), z: (ic.z0 + ic.z1) / 2 - 12, w: b.x1 - b.x0, h: 25, d: 25 });
      if (!surgu) y.kapaklar(k, b, baza + I.kenarBosluk, boy - I.kenarBosluk, derinlik, en);
    });
    if (surgu) y.surguKapaklari(g, kapak.deger);
    y.sehimDenetle(bolme.oneri, bolme.deger);
    return { kapak, bolme, raf, cekmece };
  },
};
