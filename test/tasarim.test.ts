import assert from "node:assert/strict";
import { test } from "node:test";
import { waLink } from "../src/config.ts";
import { olcuOku } from "../src/lib/tasarim/dogrula.ts";
import { aralikYaz, fiyatla } from "../src/lib/tasarim/fiyat.ts";
import { mesajYaz, teklifBaglantisi } from "../src/lib/tasarim/mesaj.ts";
import { metinOzeti, say, uret, yeniTasarim } from "../src/lib/tasarim/motor.ts";
import { TIPLER } from "../src/lib/tasarim/tipler/index.ts";
import type { Parca, Sonuc, Tasarim } from "../src/lib/tasarim/turler.ts";
import { sehim } from "../src/lib/tasarim/yapi.ts";
import { FIYAT, IMALAT, KULPLAR, OLCU_SINIRLARI, RENKLER, UST_DOLAP, type KulpId, type TipId } from "../src/tasarim-ayarlari.ts";

const TIP = Object.keys(TIPLER) as TipId[];
const yap = (tip: TipId, ek: Partial<Tasarim> = {}) => uret({ ...yeniTasarim(tip), ...ek });
const yakin = (a: number, b: number, m?: string) => assert.ok(Math.abs(a - b) < 0.01, `${m ?? ""} ${a} != ${b}`);
const PAY = 0.01;

/** Parçalar dış zarfın içinde mi, birbirine giriyor mu? Kulp ve temsili parçalar zarfın dışına taşabilir. */
function geometriDenetle(s: Sonuc, ad: string) {
  const kati = s.parcalar.filter((p) => p.rol !== "temsili");
  assert.equal(new Set(s.parcalar.map((p) => p.k)).size, s.parcalar.length, `${ad}: anahtarlar tekil olmalı`);
  for (const p of s.parcalar) assert.ok(p.w > 0 && p.h > 0 && p.d > 0, `${ad}: ${p.k} boyutu pozitif olmalı (${p.w}, ${p.h}, ${p.d})`);
  for (const p of kati.filter((x) => !x.hareket || x.rol !== "kulp")) {
    const icinde = s.kutular.some((k) => p.x >= -PAY && p.x + p.w <= k.en + PAY && p.y >= k.y - PAY && p.y + p.h <= k.y + k.boy + PAY && p.z >= -PAY && p.z + p.d <= k.derinlik + PAY);
    assert.ok(icinde, `${ad}: ${p.k} dış zarfın dışında`);
  }
  const gir = (a: Parca, b: Parca) =>
    a.x + a.w > b.x + PAY && b.x + b.w > a.x + PAY && a.y + a.h > b.y + PAY && b.y + b.h > a.y + PAY && a.z + a.d > b.z + PAY && b.z + b.d > a.z + PAY;
  for (let i = 0; i < kati.length; i++) for (let j = i + 1; j < kati.length; j++) {
    assert.ok(!gir(kati[i], kati[j]), `${ad}: ${kati[i].k} ile ${kati[j].k} çakışıyor`);
  }
}

test("iç ölçü = dış ölçü - paneller - baza", () => {
  const s = yap("gardirop", { en: 240, boy: 220, derinlik: 60 }), ic = s.icOlculer[0];
  yakin(ic.en, 2400 - 2 * 18);
  yakin(ic.boy, 2200 - 2 * 18 - 80);
  yakin(ic.derinlik, 600 - 8 - 18 - 2);
  // Bölmeler + aradaki paneller iç eni verir
  yakin(ic.bolmeler.reduce((a, b) => a + b, 0) + (ic.bolmeler.length - 1) * 18, ic.en);
});

test("sürgülü kapak: iç derinlikten ray, kapak eninden bindirme payı", () => {
  const s = yap("gardirop", { en: 240, kapakTipi: "surgulu", kapak: 2 }), k = s.parcalar.filter((p) => p.adet === "kapak");
  assert.equal(s.kapakTipi, "surgulu");
  yakin(s.icOlculer[0].derinlik, 600 - 8 - 90);
  yakin(k[0].w, (2364 + 30) / 2);
  yakin(k[0].x + k[0].w - k[1].x, IMALAT.surgulu.bindirme, "bindirme");
});

test("kapak aralıkları: dışta 2 mm, arada 3 mm", () => {
  const k = yap("gardirop", { en: 240, kapak: 4 }).parcalar.filter((p) => p.adet === "kapak").sort((a, b) => a.x - b.x);
  assert.equal(k.length, 4);
  yakin(k[0].x, 2);
  yakin(k[3].x + k[3].w, 2398);
  for (let i = 1; i < 4; i++) yakin(k[i].x - k[i - 1].x - k[i - 1].w, 3);
});

test("çekmece kutusu her yanda 12,5 mm ray boşluğu bırakır", () => {
  const s = yap("mutfak", { cekmece: 1 }), y = s.parcalar.filter((p) => p.adet === "cekmece-yan");
  const son = s.icOlculer[0].bolmeler.at(-1)!;
  yakin(y[1].x + y[1].w - y[0].x, son - 25);
});

test("bütün tiplerde parçalar zarfa sığar ve çakışmaz", () => {
  let n = 0;
  for (const tip of TIP) {
    const o = OLCU_SINIRLARI[tip];
    for (const en of [o.en[0], o.varsayilan.en, 177.5, 100, o.en[1]]) for (const boy of [o.boy[0], o.varsayilan.boy, 91, o.boy[1]]) for (const derinlik of o.derinlik) {
      if (en < o.en[0] || en > o.en[1] || boy < o.boy[0] || boy > o.boy[1]) continue;
      for (const kapakTipi of TIPLER[tip].kapakTipleri) for (const kulp of Object.keys(KULPLAR) as KulpId[]) for (const adet of [null, 0, 1, 3, 999]) {
        const s = yap(tip, { en, boy, derinlik, kapakTipi, kulp, raf: adet, cekmece: adet, ustBoy: UST_DOLAP.boy[n % 2], ustDerinlik: UST_DOLAP.derinlik[n % 2] });
        geometriDenetle(s, `${tip} ${en}x${boy}x${derinlik} ${kapakTipi} ${kulp} ${adet}`);
        assert.equal(say(s, "raf"), s.secenekler.raf.deger, `${tip} raf sayısı`);
        assert.equal(say(s, "cekmece"), s.secenekler.cekmece.deger, `${tip} çekmece sayısı`);
        n++;
      }
    }
    for (let kapak = 1; kapak < 14; kapak++) for (let bolme = 1; bolme < 14; bolme++) geometriDenetle(yap(tip, { kapak, bolme }), `${tip} k${kapak} b${bolme}`);
  }
  assert.ok(n > 500);
});

test("açılış ayarlarında uyarı yok, yalnızca bilgi", () => {
  for (const tip of TIP) assert.deepEqual(yap(tip).uyarilar.filter((u) => u.tur === "uyari"), [], tip);
});

test("önerilen bölme sayısıyla hiçbir ende sehim uyarısı çıkmaz", () => {
  for (const tip of TIP) for (let en = OLCU_SINIRLARI[tip].en[0]; en <= OLCU_SINIRLARI[tip].en[1]; en += 5) for (const kapakTipi of TIPLER[tip].kapakTipleri) {
    for (const derinlik of OLCU_SINIRLARI[tip].derinlik) assert.ok(!yap(tip, { en, derinlik, kapakTipi, ustDerinlik: 30, raf: 99 }).uyarilar.some((u) => u.kod === "sehim"), `${tip} ${en} ${kapakTipi}`);
  }
});

test("sınır dışı ölçü Türkçe uyarı verir ve model sınırda kalır", () => {
  const s = yap("gardirop", { en: 500 });
  assert.equal(s.uyarilar.find((u) => u.kod === "sinir")?.metin, "En 60 ile 400 cm arasında olmalı.");
  assert.equal(s.kutular[0].en, 4000);
  assert.ok(yap("mutfak", { ustBoy: 20 }).uyarilar.some((u) => u.metin === "Üst dolap boyu 60 ile 90 cm arasında olmalı."));
  assert.equal(yap("gardirop", { en: Number.NaN }).kutular[0].en, 600);
});

test("ölçü alanı: sınır, boş, sayı değil, ondalık", () => {
  const oku = (m: string) => olcuOku(m, "En", [60, 400], 240);
  assert.equal(oku("59").hata, "En 60 ile 400 cm arasında olmalı.");
  assert.equal(oku("-100").hata, "En 60 ile 400 cm arasında olmalı.");
  assert.match(oku("  ").hata, /boş kaldı/);
  for (const m of ["abc", "24o", "1e2", "1.2.3", "240 cm"]) assert.match(oku(m).hata, /yalnızca sayı/, m);
  assert.equal(oku("240,5").deger, 240.5);
  assert.equal(oku("240.5").deger, 240.5);
  assert.equal(oku("400").deger, 400);
});

test("fazla çekmece ve raf sınırlanır, nedeni yazılır", () => {
  const s = yap("tv", { boy: 40, cekmece: 50 });
  assert.equal(s.secenekler.cekmece.deger, s.secenekler.cekmece.enCok);
  assert.match(s.uyarilar.find((u) => u.kod === "sayi")!.metin, /^Çekmece sayısı en çok \d+ olabilir .*sığmaz/);
});

test("sehim: 5qL⁴/384EI ve min(L/360, 3 mm)", () => {
  const s = sehim(1000, 300, 15);
  yakin(s.miktar, (5 * 0.14715 * 1000 ** 4) / (384 * 2750 * ((300 * 18 ** 3) / 12)));
  yakin(s.sinir, 1000 / 360);
  assert.equal(sehim(2000, 300, 15).sinir, 3);
});

test("uzun raf sehim uyarısı verir ve bölme önerir", () => {
  const s = yap("gardirop", { en: 300, kapakTipi: "surgulu", bolme: 1 }), u = s.uyarilar.find((x) => x.kod === "sehim");
  assert.ok(u?.oneri && u.oneri.deger > 1);
  assert.ok(!yap("gardirop", { en: 300, kapakTipi: "surgulu", bolme: u.oneri.deger }).uyarilar.some((x) => x.kod === "sehim"));
});

test("sürgülü kapak: dar dolapta ve çıkıntılı kulpta düzeltme", () => {
  const dar = yap("gardirop", { en: 90, kapakTipi: "surgulu" });
  assert.equal(dar.kapakTipi, "menteseli");
  assert.ok(dar.uyarilar.some((u) => u.kod === "surgu"));
  const kulp = yap("gardirop", { kapakTipi: "surgulu", kulp: "cubuk" });
  assert.equal(kulp.kulp, "gizli");
  assert.ok(kulp.uyarilar.some((u) => u.kod === "kulp"));
});

test("fiyat: m² + ekler", () => {
  const s = yap("gardirop", { en: 200, boy: 200, kapakTipi: "surgulu", kapak: 2, renk: "beyaz", kulp: "gizli", raf: 4, cekmece: 2 }), t = fiyatla(s);
  const yuz = 4 * FIYAT.m2.gardirop;
  yakin(t.toplam, yuz * (1 + 0.12 + 0.05) + 2 * 900 + 4 * 250 + 2 * 150);
  yakin(t.kalemler.reduce((a, k) => a + k.tutar, 0), t.toplam, "döküm toplamı");
  assert.equal(aralikYaz(t), "40.700 – 49.700 TL");
  assert.equal(RENKLER.beyaz.fark, 0.05);
});

test("fiyat: mutfakta üst dolap kendi ön yüzüyle eklenir, en az tutar uygulanır", () => {
  const ortak = { en: 200, boy: 90, raf: 0, cekmece: 0, kulp: "kulpsuz" } as const;
  yakin(fiyatla(yap("mutfak", { ...ortak, ustDolap: false })).toplam, 1.8 * 11000);
  yakin(fiyatla(yap("mutfak", { ...ortak, ustDolap: true, ustBoy: 60 })).toplam, (1.8 + 1.2) * 11000);
  const az = fiyatla(yap("tv", { en: 120, boy: 40, raf: 0, cekmece: 0, kulp: "kulpsuz" }));
  assert.equal(az.toplam, 7500);
  assert.equal(az.alt, 7500);
});

test("WhatsApp mesajı bütün seçimleri taşır ve doğru kodlanır", () => {
  const s = yap("mutfak", { en: 300, renk: "mese", kulp: "dugme" }), m = mesajYaz(s, "");
  for (const x of ["Tip: Mutfak", "300 × 85 × 60 cm", "Üst dolap: 300 × 70 × 35 cm", "İç ölçü", "296,4 × ", "menteşeli", `Raf: ${say(s, "raf")}`, "Çekmece: 3", "Renk: Meşe", "Kulp: Düğme kulp", aralikYaz(fiyatla(s)), "tahminidir"]) assert.ok(m.includes(x), x);
  assert.ok(!m.includes("http"));
  assert.ok(mesajYaz(s, "https://ornek.com/").endsWith("https://ornek.com/tasarla/"));
  assert.equal(new URL(teklifBaglantisi(s)).searchParams.get("text"), mesajYaz(s));
  const ozel = "Çığ & şöför %50 #1 + ü";
  assert.equal(new URL(waLink(ozel)).searchParams.get("text"), ozel);
});

test("metin özeti", () => {
  assert.equal(metinOzeti(yap("gardirop", { en: 240, boy: 220, derinlik: 60, kapak: 4, raf: 3, cekmece: 0 })), "240 × 220 × 60 cm gardırop, 4 kapak, 3 raf, 0 çekmece");
});
