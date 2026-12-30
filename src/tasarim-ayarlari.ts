/**
 * "Dolabını Tasarla" sayfasının tek ayar dosyası.
 *
 * Bu fiyatlar ÖRNEKTİR, işletme onaylamadı. Yayına geçmeden önce işletmeyle birlikte doldurun.
 *
 * Müşterinin girdiği ölçüler cm, buradaki imalat değerleri mm'dir.
 */

export type TipId = "gardirop" | "mutfak" | "tv" | "vestiyer";
export type RenkId = "ceviz" | "mese" | "antrasit" | "krem" | "beyaz";
export type KulpId = "kulpsuz" | "gizli" | "cubuk" | "dugme";
export type Sinir = readonly [enAz: number, enCok: number];

/** Dış ölçü sınırları ve açılış ölçüleri (cm). */
export const OLCU_SINIRLARI: Record<TipId, { en: Sinir; boy: Sinir; derinlik: Sinir; varsayilan: { en: number; boy: number; derinlik: number } }> = {
  gardirop: { en: [60, 400], boy: [180, 280], derinlik: [50, 70], varsayilan: { en: 240, boy: 220, derinlik: 60 } },
  mutfak: { en: [60, 500], boy: [80, 95], derinlik: [55, 65], varsayilan: { en: 300, boy: 85, derinlik: 60 } },
  tv: { en: [120, 450], boy: [40, 270], derinlik: [30, 55], varsayilan: { en: 300, boy: 220, derinlik: 40 } },
  vestiyer: { en: [60, 250], boy: [100, 240], derinlik: [30, 45], varsayilan: { en: 140, boy: 210, derinlik: 38 } },
};

/** Mutfak üst dolabı (cm). Eni alt dolapla aynıdır. */
export const UST_DOLAP: { boy: Sinir; derinlik: Sinir; varsayilan: { boy: number; derinlik: number } } = {
  boy: [60, 90],
  derinlik: [30, 40],
  varsayilan: { boy: 70, derinlik: 35 },
};

/** Örnek fiyatlar (TL). İşletme onaylamadı. */
export const FIYAT = {
  /** Ön yüz (en × boy) m² fiyatı */
  m2: { gardirop: 9000, mutfak: 11000, tv: 8500, vestiyer: 8000 } as Record<TipId, number>,
  /** Oranlar m² tutarına uygulanır (0.12 = %12). */
  surguluOrani: 0.12,
  cekmece: 900,
  raf: 250,
  enAz: 7500,
  /** Gösterilen aralık: tutar ± %10 */
  aralik: 0.1,
  /** Aralığın uçları bu tutara yuvarlanır. */
  yuvarla: 100,
};

/**
 * damar: ahşap damarının görünürlüğü (0-1). fark: m² tutarına eklenen oran.
 * on/govde/ic/kulp: kapak, gövde, iç yüzey ve kulp rengi.
 */
export const RENKLER: Record<RenkId, { ad: string; on: string; govde: string; ic: string; kulp: string; damar: number; fark: number }> = {
  ceviz: { ad: "Ceviz", on: "#8a5a3a", govde: "#75492d", ic: "#a5764f", kulp: "#e2cda3", damar: 1, fark: 0 },
  mese: { ad: "Meşe", on: "#cda06a", govde: "#ba8c57", ic: "#dcb887", kulp: "#33302c", damar: 0.8, fark: 0 },
  antrasit: { ad: "Antrasit", on: "#55575c", govde: "#47494e", ic: "#8b8d92", kulp: "#e2cda3", damar: 0.12, fark: 0.05 },
  krem: { ad: "Krem", on: "#f3ead9", govde: "#e3d8c3", ic: "#efe6d5", kulp: "#33302c", damar: 0.06, fark: 0.05 },
  beyaz: { ad: "Beyaz", on: "#fbfbf9", govde: "#ececea", ic: "#f4f4f2", kulp: "#33302c", damar: 0, fark: 0.05 },
};

/** fiyat: kulp başına (TL). cikinti: kapağın önüne taşar; sürgülü kapakta kullanılamaz. */
export const KULPLAR: Record<KulpId, { ad: string; fiyat: number; cikinti: boolean }> = {
  kulpsuz: { ad: "Kulpsuz (itmeli)", fiyat: 0, cikinti: false },
  gizli: { ad: "Gizli profil", fiyat: 150, cikinti: false },
  cubuk: { ad: "Çubuk kulp", fiyat: 120, cikinti: true },
  dugme: { ad: "Düğme kulp", fiyat: 60, cikinti: true },
};

/** İmalat değerleri (mm). Gerekçeleri README'nin "Ölçü kuralları" bölümünde. */
export const IMALAT = {
  /** Gövde, raf ve bölme paneli */
  panel: 18,
  /** Arkalık, gövdenin arkasına çakılır (kanala girmez). */
  arkalik: 8,
  /** Kapak ve çekmece ön yüzü */
  onYuz: 18,
  /** Kapağın arkası ile gövde arasındaki tampon payı */
  onYuzPayi: 2,
  /** Ön yüzlerin dış kenar boşluğu ve iki ön yüz arasındaki boşluk */
  kenarBosluk: 2,
  araBosluk: 3,
  /** Raf: iki yandan toplam pay ve arkalıktan uzaklık */
  rafYanPay: 2,
  rafArkaPay: 10,
  /** Baza tahtasının gövde önünden geriye çekilmesi */
  bazaGeri: 50,
  baza: { gardirop: 80, mutfak: 100, tv: 60, vestiyer: 80 } as Record<TipId, number>,
  menteseli: { enDarKapak: 300, enGenisKapak: 600, hedefKapak: 500 },
  surgulu: {
    /** Bu enin altında sürgülü kapak yapılmaz */
    enAzEn: 1000,
    enDarKapak: 500, enGenisKapak: 1200, hedefKapak: 900,
    /** Komşu kapakların üst üste binmesi */
    bindirme: 30,
    /** Rayların ön tarafta kapladığı derinlik */
    rayDerinligi: 90,
    /** Üst ve alt ray için kapak boyundan düşülen pay (her uçta) */
    rayPayi: 6,
    /** Öndeki ve arkadaki kapak arasındaki boşluk */
    kapakArasi: 6,
    enDarBolme: 400,
  },
  cekmece: {
    /** Ray boşluğu, her yanda */
    rayBoslugu: 12.5,
    kutu: 15, taban: 8,
    /** Kutunun, ön yüzün altından ve üstünden kısalığı */
    dikeyPay: 15,
    rayAdimi: 50, enKisaRay: 250, enUzunRay: 600, rayArkaPay: 10,
    enAlcakOnYuz: 140, hedefOnYuz: 180, bolmedeEnCok: 4,
    /** Kapak arkasındaki (iç) çekmecelerde, açık kapağa sürtmemesi için her yandan ek pay */
    kapakPayi: 12,
    icYukseklik: 200,
  },
  /** Raf sehimi: melamin kaplı yonga levha. Sınır = min(açıklık / 360, 3 mm). */
  sehim: {
    E: 2750, oran: 360, enCok: 3,
    /** Rafın metresine düşen varsayılan yük (kg) */
    yuk: { gardirop: 15, mutfak: 30, tv: 20, vestiyer: 15 } as Record<TipId, number>,
  },
  /** Bu boyun üstünde ve boy/derinlik oranında dolap duvara sabitlenir. */
  devrilme: { boy: 1000, oran: 2.5 },
  mutfak: { tezgah: 38, tezgahTasma: 20, tezgahUstDolapArasi: 600 },
  /** Bu boya kadar alçak ünite; üstünde alt dolap + duvar paneli + raf kulesi */
  tv: { alcakSinir: 900, altDolap: 450, kuleDerinlik: 300 },
  vestiyer: { altDolap: 450 },
};
