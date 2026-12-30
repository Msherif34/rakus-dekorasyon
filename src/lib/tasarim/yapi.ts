import { IMALAT as I, KULPLAR, type KulpId, type TipId } from "../../tasarim-ayarlari.ts";
import { cm, ondalik } from "./bicim.ts";
import type { Hareket, IcOlcu, KapakTipi, Kutu, Parca, Sayi, Uyari } from "./turler.ts";

/** Bir bölme: x0-x1 net iç aralık, on0-on1 ön yüzünün kapladığı aralık, kapak: yan yana kapak sayısı */
export type Bolme = { x0: number; x1: number; on0: number; on1: number; kapak: number };
export type Govde = {
  ad: string; onek: string; en: number; boy: number; derinlik: number;
  /** Gövdenin yerden yüksekliği (üst dolap için) */
  y: number; baza: number; kapakTipi: KapakTipi; bolmeler: Bolme[];
  /** false: altındaki gövdenin üstüne oturur, kendi alt paneli olmaz */
  altPanel?: boolean;
};
/** Gövdenin iç boşluğu: y0-y1 iç yükseklik, z0-z1 raf ve çekmecenin kullanabildiği derinlik */
export type Ic = { y0: number; y1: number; z0: number; z1: number };

const sikistir = (n: number, a: number, b: number) => Math.min(Math.max(n, a), b);

export function sayiSec(istek: number | null, enAz: number, enCok: number, oneri: number): Sayi {
  const o = sikistir(Math.round(oneri), enAz, enCok);
  return { enAz, enCok, oneri: o, deger: istek === null ? o : sikistir(Math.round(istek), enAz, enCok) };
}

/** f = 5qL⁴ / 384EI, düzgün yayılı yük, iki uçtan mesnetli raf */
export function sehim(aciklik: number, derinlik: number, kgMetre: number) {
  const q = (kgMetre * 9.81) / 1000, atalet = (derinlik * I.panel ** 3) / 12;
  return {
    miktar: (5 * q * aciklik ** 4) / (384 * I.sehim.E * atalet),
    sinir: Math.min(aciklik / I.sehim.oran, I.sehim.enCok),
  };
}

/** Menteşeli: kapaklar eşit, bölme panelleri kapak birleşimlerine ortalanır. Her bölmede 1 ya da 2 kapak olur. */
export function menteseliBol(en: number, kapak: number, bolme: number): Bolme[] {
  const w = (en - 2 * I.kenarBosluk - (kapak - 1) * I.araBosluk) / kapak, liste: Bolme[] = [];
  let on = I.kenarBosluk, x0 = I.panel;
  for (let i = 0; i < bolme; i++) {
    const n = i < kapak - bolme ? 2 : 1, on1 = on + n * w + (n - 1) * I.araBosluk;
    const orta = on1 + I.araBosluk / 2, x1 = i === bolme - 1 ? en - I.panel : orta - I.panel / 2;
    liste.push({ x0, x1, on0: on, on1, kapak: n });
    on = on1 + I.araBosluk;
    x0 = orta + I.panel / 2;
  }
  return liste;
}
export function esitBol(en: number, bolme: number): Bolme[] {
  const w = (en - 2 * I.panel - (bolme - 1) * I.panel) / bolme;
  return Array.from({ length: bolme }, (_, i) => {
    const x0 = I.panel + i * (w + I.panel);
    return { x0, x1: x0 + w, on0: x0, on1: x0 + w, kapak: 0 };
  });
}

/** Toplam adedi, her birinin kapasitesini aşmadan paylaştırır. esit: sırayla birer birer; değilse birini doldurup ötekine geçer. */
export function dagit(toplam: number, kapasite: number[], esit: boolean): number[] {
  const s = kapasite.map(() => 0);
  let kalan = toplam;
  if (!esit) return kapasite.map((k) => { const n = Math.min(k, kalan); kalan -= n; return n; });
  while (kalan > 0 && s.some((n, i) => n < kapasite[i])) {
    for (let i = 0; i < s.length && kalan > 0; i++) if (s[i] < kapasite[i]) { s[i]++; kalan--; }
  }
  return s;
}
export const toplam = (l: number[]) => l.reduce((a, b) => a + b, 0);
/** Aralarında en az `aralik` kalacak şekilde sığan raf sayısı */
export const rafSigar = (yukseklik: number, aralik: number) => Math.max(0, Math.floor((yukseklik - aralik) / (aralik + I.panel)));
/** Üst üste sığan (görünür) çekmece sayısı */
export const cekmeceSigar = (onYukseklik: number) =>
  sikistir(Math.floor((onYukseklik + I.araBosluk) / (I.cekmece.enAlcakOnYuz + I.araBosluk)), 0, I.cekmece.bolmedeEnCok);

/** Parça üreticilerin ortak araçları. Bir tasarım için bir kez kurulur, parçaları ve uyarıları toplar. */
export class Yapi {
  parcalar: Parca[] = [];
  kutular: Kutu[] = [];
  icOlculer: IcOlcu[] = [];
  uyarilar: Uyari[] = [];
  tip: TipId;
  kulp: KulpId;
  constructor(tip: TipId, kulp: KulpId) { this.tip = tip; this.kulp = kulp; }

  ekle(p: Parca) { this.parcalar.push(p); }
  uyar(u: Uyari) { this.uyarilar.push(u); }

  /** Sınıra sığmayan isteği kısar ve nedenini yazar. */
  sayi(ad: string, istek: number | null, enAz: number, enCok: number, oneri: number, neden: string): Sayi {
    const s = sayiSec(istek, enAz, enCok, oneri);
    if (istek !== null && istek !== s.deger) {
      const sinir = istek > enCok ? `en çok ${enCok}` : `en az ${enAz}`;
      this.uyar({ kod: "sayi", tur: "uyari", metin: `${ad} ${sinir} olabilir (${neden}). ${istek} yerine ${s.deger} uygulandı.` });
    }
    return s;
  }

  /** Kapak ve bölme sayısını seçer: öneri, rafların sarkmadığı en az bölmedir. */
  bol(en: number, icDerinlik: number, kapakTipi: KapakTipi, kapakIstek: number | null, bolmeIstek: number | null) {
    const a = I[kapakTipi], enAz = Math.max(kapakTipi === "surgulu" ? 2 : 1, Math.ceil(en / a.enGenisKapak));
    const enCok = Math.max(enAz, Math.min(Math.floor(en / a.enDarKapak), kapakTipi === "surgulu" ? 4 : 99));
    const kapak = this.sayi("Yan yana kapak sayısı", kapakIstek, enAz, enCok, en / a.hedefKapak, `${cm(en)} cm ende bir kapak ${cm(a.enDarKapak)} ile ${cm(a.enGenisKapak)} cm arasında olur`);
    const kur = (b: number) => (kapakTipi === "surgulu" ? esitBol(en, b) : menteseliBol(en, kapak.deger, b));
    const bEnAz = kapakTipi === "surgulu" ? 1 : Math.ceil(kapak.deger / 2);
    const bEnCok = kapakTipi === "surgulu" ? Math.max(1, Math.floor(en / I.surgulu.enDarBolme)) : kapak.deger;
    let oneri = bEnAz;
    while (oneri < bEnCok && this.enKotuSehim(kur(oneri), icDerinlik).asti) oneri++;
    const bolme = this.sayi("Bölme sayısı", bolmeIstek, bEnAz, bEnCok, oneri, kapakTipi === "surgulu" ? `bölme en az ${cm(I.surgulu.enDarBolme)} cm olur` : "bir bölmeye en çok 2 kapak gelir");
    return { kapak, bolme, bolmeler: kur(bolme.deger) };
  }
  private enKotuSehim(b: Bolme[], icDerinlik: number) {
    const L = Math.max(...b.map((x) => x.x1 - x.x0)) - I.rafYanPay;
    const s = sehim(L, icDerinlik - I.rafArkaPay, I.sehim.yuk[this.tip]);
    return { ...s, asti: s.miktar > s.sinir };
  }

  /** Gövde kutusu: yanlar boydan boya, alt ve üst panel yanların arasında, arkalık arkaya çakılı. */
  govde(g: Govde): Ic {
    const t = I.panel, surgu = g.kapakTipi === "surgulu", alt = g.altPanel !== false;
    const zGovde = surgu ? g.derinlik : g.derinlik - I.onYuz - I.onYuzPayi;
    const z0 = I.arkalik, z1 = surgu ? g.derinlik - I.surgulu.rayDerinligi : zGovde;
    const y0 = g.y + g.baza + (alt ? t : 0), y1 = g.y + g.boy - t, icEn = g.en - 2 * t;
    const p = (k: string, ad: string, x: number, y: number, z: number, w: number, h: number, d: number, rol: Parca["rol"] = "govde") =>
      this.ekle({ k: `${g.onek}-${k}`, ad: `${g.ad}: ${ad}`, adet: k.replace(/\d+$/, ""), rol, x, y, z, w, h, d });
    p("yan1", "sol yan", 0, g.y, z0, t, g.boy, zGovde - z0);
    p("yan2", "sağ yan", g.en - t, g.y, z0, t, g.boy, zGovde - z0);
    if (alt) p("alt", "alt panel", t, g.y + g.baza, z0, icEn, t, zGovde - z0);
    p("ust", "üst panel", t, y1, z0, icEn, t, zGovde - z0);
    p("arkalik", "arkalık", 0, g.y, 0, g.en, g.boy, I.arkalik, "arkalik");
    if (g.baza) p("baza", "baza", t, g.y, zGovde - I.bazaGeri - t, icEn, g.baza, t);
    g.bolmeler.slice(0, -1).forEach((b, i) => p(`bolme${i}`, "bölme paneli", b.x1, y0, z0, t, y1 - y0, z1 - z0));
    this.kutular.push({ ad: g.ad, y: g.y, en: g.en, boy: g.boy, derinlik: g.derinlik });
    this.icOlculer.push({ ad: g.ad, en: icEn, boy: y1 - y0, derinlik: z1 - z0, bolmeler: g.bolmeler.map((b) => b.x1 - b.x0) });
    return { y0, y1, z0, z1 };
  }

  raf(k: string, b: { x0: number; x1: number }, y: number, ic: Ic) {
    this.ekle({
      k, ad: "Raf", adet: "raf", rol: "raf",
      x: b.x0 + I.rafYanPay / 2, y, z: ic.z0 + I.rafArkaPay,
      w: b.x1 - b.x0 - I.rafYanPay, h: I.panel, d: ic.z1 - ic.z0 - I.rafArkaPay,
    });
  }
  /** n rafı y0-y1 arasına eşit aralıkla koyar. */
  raflar(k: string, b: { x0: number; x1: number }, y0: number, y1: number, n: number, ic: Ic) {
    const bosluk = (y1 - y0 - n * I.panel) / (n + 1);
    for (let i = 0; i < n; i++) this.raf(`${k}-r${i}`, b, y0 + bosluk + i * (bosluk + I.panel), ic);
  }

  /** Menteşeli kapak(lar): bölmenin ön yüzünü y0-y1 arasında kaplar. */
  kapaklar(k: string, b: Bolme, y0: number, y1: number, derinlik: number, dolapEni: number) {
    const w = (b.on1 - b.on0 - (b.kapak - 1) * I.araBosluk) / b.kapak;
    for (let i = 0; i < b.kapak; i++) {
      const x = b.on0 + i * (w + I.araBosluk);
      const solMentese = b.kapak === 2 ? i === 0 : (b.on0 + b.on1) / 2 <= dolapEni / 2;
      const hareket: Hareket = { grup: "kapak", tur: "don", x: solMentese ? x : x + w, z: derinlik, yon: solMentese ? -1 : 1 };
      this.ekle({ k: `${k}-k${i}`, ad: "Kapak", adet: "kapak", rol: "kapak", x, y: y0, z: derinlik - I.onYuz, w, h: y1 - y0, d: I.onYuz, hareket });
      this.kulpKoy(`${k}-k${i}`, { x, y: y0, w, h: y1 - y0 }, derinlik, solMentese ? "sag" : "sol", hareket);
    }
  }

  /** Sürgülü kapaklar yanların arasında, iki rayda çalışır. */
  surguKapaklari(g: Govde, n: number) {
    const s = I.surgulu, ic = g.en - 2 * I.panel, w = (ic + (n - 1) * s.bindirme) / n;
    const y = g.y + g.baza + I.panel + s.rayPayi, h = g.y + g.boy - I.panel - s.rayPayi - y;
    for (let i = 0; i < n; i++) {
      // Komşular hep farklı rayda: 2 kapak 0-1, 3 kapak 0-1-0, 4 kapak 0-1-0-1
      const arka = i % 2 === 1, onYuz = g.derinlik - I.onYuzPayi - (arka ? I.onYuz + s.kapakArasi : 0);
      const x = I.panel + i * (w - s.bindirme);
      const hareket: Hareket = { grup: "kapak", tur: "kay", dx: arka ? -(w - s.bindirme) : 0 };
      this.ekle({ k: `${g.onek}-s${i}`, ad: "Sürgülü kapak", adet: "kapak", rol: "kapak", x, y, z: onYuz - I.onYuz, w, h, d: I.onYuz, hareket });
      // Gizli profil, komşu kapağın örtmediği kenarda durur ve boşluğa (6 mm) sığar.
      this.kulpKoy(`${g.onek}-s${i}`, { x, y, w, h }, onYuz, i === 0 ? "sol" : i === n - 1 ? "sag" : arka ? "orta" : "sol", hareket);
    }
  }

  /**
   * Tek çekmece: ön yüz + dört kenarlı kutu + taban.
   * on: ön yüz dikdörtgeni; onYuzZ: ön yüzün en ön noktası; icPay: her yanda ray boşluğuna eklenen pay
   */
  cekmece(k: string, b: { x0: number; x1: number }, on: { x: number; y: number; w: number; h: number }, onYuzZ: number, ic: Ic, sec: { icte: boolean; acilma: number; yalnizKapaksiz?: boolean }) {
    const c = I.cekmece, t = c.kutu, pay = c.rayBoslugu + (sec.icte ? c.kapakPayi : 0);
    const zOn = onYuzZ - I.onYuz, derin = Math.min(zOn, ic.z1) - ic.z0 - c.rayArkaPay;
    const ray = sikistir(Math.floor(derin / c.rayAdimi) * c.rayAdimi, c.enKisaRay, c.enUzunRay);
    const x = b.x0 + pay, w = b.x1 - b.x0 - 2 * pay, z = zOn - ray;
    const y = Math.max(on.y, ic.y0) + c.dikeyPay, h = Math.min(on.y + on.h, ic.y1) - c.dikeyPay - y;
    const hareket: Hareket = { grup: "cekmece", tur: "cek", dz: ray * sec.acilma, ...(sec.yalnizKapaksiz && { yalnizKapaksiz: true }) };
    this.ekle({ k: `${k}-on`, ad: sec.icte ? "İç çekmece ön yüzü" : "Çekmece ön yüzü", adet: "cekmece", rol: sec.icte ? "raf" : "kapak", ...on, z: zOn, d: I.onYuz, hareket });
    const p = (n: string, ad: string, px: number, py: number, pz: number, pw: number, ph: number, pd: number) =>
      this.ekle({ k: `${k}-${n}`, ad: `Çekmece ${ad}`, adet: `cekmece-${n.replace(/\d$/, "")}`, rol: "raf", x: px, y: py, z: pz, w: pw, h: ph, d: pd, hareket });
    p("yan1", "yanı", x, y, z, t, h, ray);
    p("yan2", "yanı", x + w - t, y, z, t, h, ray);
    p("arka", "arkası", x + t, y, z, w - 2 * t, h, t);
    p("taban", "tabanı", x + t, y, z + t, w - 2 * t, c.taban, ray - t);
    if (!sec.icte) this.kulpKoy(k, on, onYuzZ, "ust", hareket);
  }

  /**
   * Bölmenin önünü n görünür çekmece ve kalan yere kapakla doldurur. Kapağa yer kalmazsa çekmeceler tüm yüksekliğe yayılır.
   * Döndürdüğü aralık, kapağın arkasında raf için kalan iç yüksekliktir (kapak yoksa null).
   */
  onYuzler(k: string, b: Bolme, y0: number, y1: number, derinlik: number, dolapEni: number, n: number, ic: Ic): { y0: number; y1: number } | null {
    const c = I.cekmece, a = I.araBosluk, kapakli = n === 0 || y1 - y0 - n * (c.hedefOnYuz + a) >= 300;
    const h = kapakli ? c.hedefOnYuz : (y1 - y0 - (n - 1) * a) / n;
    for (let i = 0; i < n; i++) {
      const y = y1 - h - i * (h + a);
      this.cekmece(`${k}-c${i}`, b, { x: b.on0, y, w: b.on1 - b.on0, h }, derinlik, ic, { icte: false, acilma: 0.35 + (0.35 * (i + 1)) / n });
    }
    if (!kapakli) return null;
    const ust = y1 - n * (h + a);
    this.kapaklar(k, b, y0, ust, derinlik, dolapEni);
    return { y0: ic.y0, y1: Math.min(ic.y1, ust) };
  }

  private kulpKoy(k: string, on: { x: number; y: number; w: number; h: number }, z: number, yer: "sol" | "sag" | "ust" | "orta", hareket: Hareket) {
    if (this.kulp === "kulpsuz") return;
    const p = (n: string, adet: string, x: number, y: number, pz: number, w: number, h: number, d: number, silindir?: Parca["silindir"]) =>
      this.ekle({ k: `${k}-${n}`, ad: KULPLAR[this.kulp].ad, adet, rol: "kulp", x, y, z: pz, w, h, d, silindir, hareket });
    const kenar = 45, xm = yer === "sol" ? on.x + kenar : yer === "sag" ? on.x + on.w - kenar : on.x + on.w / 2;
    const alt = on.y + 130, ust = on.y + on.h - 130;
    // Kulp yerden 105 cm hizasında; kapak kısaysa ona en yakın uçta
    const ym = yer === "ust" ? on.y + on.h - Math.min(45, on.h / 2) : alt > ust ? on.y + on.h / 2 : sikistir(1050, alt, ust);
    if (this.kulp === "gizli") {
      if (yer === "ust") p("kulp", "kulp", on.x, on.y + on.h - 16, z, on.w, 16, 4);
      else p("kulp", "kulp", yer === "sol" ? on.x : yer === "sag" ? on.x + on.w - 16 : on.x + on.w / 2 - 8, on.y, z, 16, on.h, 4);
    } else if (this.kulp === "dugme") {
      p("kulp", "kulp", xm - 15, ym - 15, z, 30, 30, 26, "z");
    } else {
      const uzun = yer === "ust" ? (on.w > 700 ? 320 : 160) : on.h > 1200 ? 320 : 160, a = uzun / 2 - 20;
      if (yer === "ust") {
        p("kulp", "kulp", xm - uzun / 2, ym - 6, z + 24, uzun, 12, 12, "x");
        for (const [i, s] of [-1, 1].entries()) p(`ayak${i}`, "kulp-ayak", xm + s * a - 4, ym - 4, z, 8, 8, 24, "z");
      } else {
        p("kulp", "kulp", xm - 6, ym - uzun / 2, z + 24, 12, uzun, 12, "y");
        for (const [i, s] of [-1, 1].entries()) p(`ayak${i}`, "kulp-ayak", xm - 4, ym + s * a - 4, z, 8, 8, 24, "z");
      }
    }
  }

  /** Üretilen bütün rafları denetler; en kötüsü için tek uyarı yazar. */
  sehimDenetle(bolmeOnerisi: number, bolme: number) {
    let kotu: { L: number; miktar: number; sinir: number } | null = null;
    for (const r of this.parcalar) {
      if (r.adet !== "raf") continue;
      const s = sehim(r.w, r.d, I.sehim.yuk[this.tip]);
      if (s.miktar > s.sinir && (!kotu || s.miktar / s.sinir > kotu.miktar / kotu.sinir)) kotu = { L: r.w, ...s };
    }
    if (!kotu) return;
    const metin = `${cm(kotu.L)} cm açıklıkta raf, yük altında yaklaşık ${ondalik(kotu.miktar)} mm sarkar (sınır ${ondalik(kotu.sinir)} mm).`;
    this.uyar(bolmeOnerisi > bolme
      ? { kod: "sehim", tur: "uyari", metin: `${metin} Bölme sayısını ${bolmeOnerisi} yapın.`, oneri: { alan: "bolme", deger: bolmeOnerisi } }
      : { kod: "sehim", tur: "uyari", metin: `${metin} Kapak sayısını artırıp rafı kısaltın.` });
  }
}
