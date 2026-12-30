import type { KulpId, RenkId, TipId } from "../../tasarim-ayarlari.ts";

export type KapakTipi = "menteseli" | "surgulu";

/** Müşterinin seçimleri. Ölçüler cm. Sayılarda null = "öneriyi kullan". */
export type Tasarim = {
  tip: TipId;
  en: number; boy: number; derinlik: number;
  ustDolap: boolean; ustBoy: number; ustDerinlik: number;
  kapakTipi: KapakTipi;
  kapak: number | null; bolme: number | null; raf: number | null; cekmece: number | null;
  renk: RenkId; kulp: KulpId;
};

/** temsili: görünümü tamamlayan ama ölçüye ve tutara girmeyen parça (televizyon, tezgâh). */
export type Rol = "govde" | "kapak" | "arkalik" | "raf" | "kulp" | "temsili";

/** "Kapakları aç" görünümünde parçanın ne yapacağı. Kulp, kapağıyla aynı hareketi taşır. */
export type Hareket =
  | { grup: "kapak"; tur: "don"; x: number; z: number; yon: 1 | -1 }
  | { grup: "kapak"; tur: "kay"; dx: number }
  | { grup: "cekmece"; tur: "cek"; dz: number; yalnizKapaksiz?: boolean };

/**
 * Bütün değerler mm. x: soldan sağa, y: yerden yukarı, z: duvardan öne.
 * (x, y, z) parçanın sol-alt-arka köşesi, (w, h, d) boyutlarıdır.
 */
export type Parca = {
  k: string;
  ad: string;
  /** Sayım anahtarı: "raf", "kapak", "cekmece", "kulp"... Fiyat ve özet buradan sayar. */
  adet: string;
  rol: Rol;
  x: number; y: number; z: number;
  w: number; h: number; d: number;
  /** Silindirin ekseni; yoksa parça kutudur. */
  silindir?: "x" | "y" | "z";
  hareket?: Hareket;
};

export type Uyari = {
  kod: "sinir" | "sayi" | "sehim" | "surgu" | "kulp" | "sabitleme";
  tur: "uyari" | "bilgi";
  metin: string;
  oneri?: { alan: "bolme"; deger: number };
};

export type Olcu = { en: number; boy: number; derinlik: number };
/** Dış zarf: müşterinin girdiği ölçü (mm) */
export type Kutu = Olcu & { ad: string; y: number };
/** bolmeler: her bölmenin net iç eni (mm) */
export type IcOlcu = Olcu & { ad: string; bolmeler: number[] };
/** Bir seçeneğin izin verilen aralığı, önerisi ve uygulanan değeri */
export type Sayi = { enAz: number; enCok: number; oneri: number; deger: number };

export type Sonuc = {
  tasarim: Tasarim;
  kapakTipi: KapakTipi;
  kulp: KulpId;
  parcalar: Parca[];
  kutular: Kutu[];
  icOlculer: IcOlcu[];
  uyarilar: Uyari[];
  secenekler: { kapak: Sayi; bolme: Sayi; raf: Sayi; cekmece: Sayi };
};

/** Yeni dolap tipi eklemek için doldurulan tanım. */
export type TipTanimi = {
  id: TipId;
  ad: string;
  /** Ana sayfadaki hizmet adı */
  hizmet: string;
  aciklama: string;
  kapakTipleri: readonly KapakTipi[];
  ustDolapOlur: boolean;
  /** Modelde görünen temsili parçalar için dürüst not */
  not?: string;
  uret: (t: Tasarim, y: import("./yapi.ts").Yapi) => Sonuc["secenekler"];
};
