import { IMALAT as I } from "../../../tasarim-ayarlari.ts";
import type { TipTanimi } from "../turler.ts";
import { cekmeceSigar, dagit, rafSigar, toplam } from "../yapi.ts";

const ALT_ARALIK = 120, KULE_ARALIK = 220;

export const tv: TipTanimi = {
  id: "tv",
  ad: "TV ünitesi",
  hizmet: "TV ünitesi",
  aciklama: "Alçak ünite ya da panelli duvar ünitesi",
  kapakTipleri: ["menteseli"],
  ustDolapOlur: false,
  not: `Boy ${I.tv.alcakSinir / 10} cm’yi geçince alt dolabın üstüne duvar paneli ve açık raf kulesi eklenir. Televizyon temsilidir.`,
  uret(t, y) {
    const en = t.en * 10, boy = t.boy * 10, derinlik = t.derinlik * 10, baza = I.baza.tv;
    const yuksek = boy > I.tv.alcakSinir, altBoy = yuksek ? I.tv.altDolap : boy;
    const { kapak, bolme, bolmeler } = y.bol(en, derinlik - I.arkalik - I.onYuz - I.onYuzPayi, "menteseli", t.kapak, t.bolme);
    const ic = y.govde({ ad: yuksek ? "Alt dolap" : "TV ünitesi", onek: "a", en, boy: altBoy, derinlik, y: 0, baza, kapakTipi: "menteseli", bolmeler });
    const y0 = baza + I.kenarBosluk, y1 = altBoy - I.kenarBosluk;

    const cKap = bolmeler.map(() => cekmeceSigar(y1 - y0));
    const cekmece = y.sayi("Çekmece sayısı", t.cekmece, 0, toplam(cKap), 2, "daha fazlası alt dolabın yüksekliğine sığmaz");
    const cS = dagit(cekmece.deger, cKap, true);
    type Alan = { k: string; b: { x0: number; x1: number }; y0: number; y1: number; ic: typeof ic; aralik: number };
    const alanlar: Alan[] = bolmeler.flatMap((b, i) => {
      const bos = y.onYuzler(`a${i}`, b, y0, y1, derinlik, en, cS[i], ic);
      return bos ? [{ k: `a${i}`, b, ic, ...bos, aralik: ALT_ARALIK }] : [];
    });

    if (yuksek) {
      const p = I.panel, H = boy - altBoy, kule = Math.min(450, Math.max(260, en * 0.2)), pEn = en - kule;
      const kd = Math.min(derinlik - I.onYuz - I.onYuzPayi, I.tv.kuleDerinlik), kx = en - kule;
      // Duvar paneli: aralarında ince derz olan dikey levhalar
      const n = Math.max(3, Math.round(pEn / 400)), a = I.araBosluk, w = (pEn - (n - 1) * a) / n;
      for (let i = 0; i < n; i++) y.ekle({ k: `panel${i}`, ad: "Duvar paneli", adet: "panel", rol: "kapak", x: i * (w + a), y: altBoy, z: 0, w, h: H, d: p });
      const g = (k: string, ad: string, x: number, gy: number, z: number, gw: number, h: number, d: number, rol: "govde" | "arkalik" = "govde") =>
        y.ekle({ k: `kule-${k}`, ad: `Raf kulesi: ${ad}`, adet: `kule-${k.replace(/\d$/, "")}`, rol, x, y: gy, z, w: gw, h, d });
      g("arkalik", "arkalık", kx, altBoy, 0, kule, H, I.arkalik, "arkalik");
      g("yan1", "sol yan", kx, altBoy, I.arkalik, p, H, kd - I.arkalik);
      g("yan2", "sağ yan", en - p, altBoy, I.arkalik, p, H, kd - I.arkalik);
      g("ust", "üst panel", kx + p, boy - p, I.arkalik, kule - 2 * p, p, kd - I.arkalik);
      const kic = { y0: altBoy, y1: boy - p, z0: I.arkalik, z1: kd };
      alanlar.unshift({ k: "kule", b: { x0: kx + p, x1: en - p }, y0: kic.y0, y1: kic.y1, ic: kic, aralik: KULE_ARALIK });
      y.icOlculer.push({ ad: "Raf kulesi", en: kule - 2 * p, boy: kic.y1 - kic.y0, derinlik: kd - I.arkalik, bolmeler: [kule - 2 * p] });
      y.kutular[0] = { ad: "TV ünitesi", y: 0, en, boy, derinlik };
      const tw = Math.min(pEn * 0.72, 1450, (H * 0.8) / 0.57), th = tw * 0.57;
      y.ekle({ k: "tv", ad: "Televizyon (temsili)", adet: "temsili", rol: "temsili", x: (pEn - tw) / 2, y: altBoy + (H - th) / 2, z: p + 20, w: tw, h: th, d: 35 });
    }
    // Kule dolmadan alt dolaba raf konmaz.
    const rKap = alanlar.map((a) => rafSigar(a.y1 - a.y0, a.aralik));
    const oneri = yuksek ? Math.min(rKap[0], Math.round((boy - altBoy) / 380)) : rKap.filter(Boolean).length;
    const raf = y.sayi("Raf sayısı", t.raf, 0, toplam(rKap), oneri, "daha fazlası kullanışlı aralık bırakmaz");
    const kuleN = yuksek ? Math.min(raf.deger, rKap[0]) : 0;
    const altS = dagit(raf.deger - kuleN, yuksek ? rKap.slice(1) : rKap, true);
    (yuksek ? [kuleN, ...altS] : altS).forEach((n, i) => { const a = alanlar[i]; y.raflar(a.k, a.b, a.y0, a.y1, n, a.ic); });
    y.sehimDenetle(bolme.oneri, bolme.deger);
    return { kapak, bolme, raf, cekmece };
  },
};
