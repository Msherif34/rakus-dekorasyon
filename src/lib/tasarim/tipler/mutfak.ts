import { IMALAT as I } from "../../../tasarim-ayarlari.ts";
import type { TipTanimi } from "../turler.ts";
import { cekmeceSigar, dagit, rafSigar, toplam } from "../yapi.ts";

const RAF_ARALIK = 200;

export const mutfak: TipTanimi = {
  id: "mutfak",
  ad: "Mutfak",
  hizmet: "Mutfak dolabı",
  aciklama: "Alt dolap, isterseniz üst dolap",
  kapakTipleri: ["menteseli"],
  ustDolapOlur: true,
  not: "Boy, tezgâhsız dolap ölçüsüdür. Tezgâh temsilidir; ölçüye ve tutara dahil değildir.",
  uret(t, y) {
    const en = t.en * 10, boy = t.boy * 10, derinlik = t.derinlik * 10, baza = I.baza.mutfak, on = I.onYuz + I.onYuzPayi, m = I.mutfak;
    // Üst dolap daha sığdır; bölme önerisi raf için en elverişsiz derinliğe göre yapılır.
    const enSig = t.ustDolap ? Math.min(derinlik, t.ustDerinlik * 10) : derinlik;
    const { kapak, bolme, bolmeler } = y.bol(en, enSig - I.arkalik - on, "menteseli", t.kapak, t.bolme);
    const ic = y.govde({ ad: "Alt dolap", onek: "a", en, boy, derinlik, y: 0, baza, kapakTipi: "menteseli", bolmeler });
    const y0 = baza + I.kenarBosluk, y1 = boy - I.kenarBosluk;

    const sag = bolmeler.map((_, i) => i).reverse(), cKap = sag.map(() => cekmeceSigar(y1 - y0));
    const cekmece = y.sayi("Çekmece sayısı", t.cekmece, 0, toplam(cKap), 3, "daha fazlası alt dolabın yüksekliğine sığmaz");
    const cS = dagit(cekmece.deger, cKap, false);
    const alanlar = sag.flatMap((bi, i) => {
      const bos = y.onYuzler(`a${bi}`, bolmeler[bi], y0, y1, derinlik, en, cS[i], ic);
      return bos ? [{ k: `a${bi}`, b: bolmeler[bi], ic, ...bos }] : [];
    });
    if (t.ustDolap) {
      const uy = boy + m.tezgah + m.tezgahUstDolapArasi, uBoy = t.ustBoy * 10, uDer = t.ustDerinlik * 10;
      const uic = y.govde({ ad: "Üst dolap", onek: "u", en, boy: uBoy, derinlik: uDer, y: uy, baza: 0, kapakTipi: "menteseli", bolmeler });
      bolmeler.forEach((b, i) => {
        y.kapaklar(`u${i}`, b, uy + I.kenarBosluk, uy + uBoy - I.kenarBosluk, uDer, en);
        alanlar.push({ k: `u${i}`, b, ic: uic, y0: uic.y0, y1: uic.y1 });
      });
    }
    const rKap = alanlar.map((a) => rafSigar(a.y1 - a.y0, RAF_ARALIK));
    const raf = y.sayi("Raf sayısı", t.raf, 0, toplam(rKap), rKap.filter(Boolean).length, `raflar arasında en az ${RAF_ARALIK / 10} cm kalmalı`);
    dagit(raf.deger, rKap, true).forEach((n, i) => { const a = alanlar[i]; y.raflar(a.k, a.b, a.y0, a.y1, n, a.ic); });

    y.ekle({ k: "tezgah", ad: "Tezgâh (temsili)", adet: "temsili", rol: "temsili", x: 0, y: boy, z: 0, w: en, h: m.tezgah, d: derinlik + m.tezgahTasma });
    y.sehimDenetle(bolme.oneri, bolme.deger);
    return { kapak, bolme, raf, cekmece };
  },
};
