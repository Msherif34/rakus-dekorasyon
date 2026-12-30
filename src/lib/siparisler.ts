/** DEMO VERİSİ: gerçek müşteri ya da sipariş değildir. "asama" = sürmekte olan adım (0-5), 6 = teslim edildi. */
export const ASAMALAR = [
  { ad: "Keşif", acik: "Ölçü yerinde alınır, istekler not edilir.", bitti: "Ölçü yerinde alındı, istekler not edildi." },
  { ad: "Tasarım ve onay", acik: "Çizim hazırlanır, malzeme ve renk onayınıza sunulur.", bitti: "Çizim hazırlandı, malzeme ve renk onaylandı." },
  { ad: "Kesim", acik: "Parçalar onaylı ölçüye göre kesiliyor.", bitti: "Parçalar onaylı ölçüye göre kesildi." },
  { ad: "Boya ve cila", acik: "Yüzeyler boyanıyor, cilalanıyor ve kurumaya bırakılıyor.", bitti: "Yüzeyler boyandı, cilalandı ve kurudu." },
  { ad: "Montaj", acik: "Ekip evinize gelip kurulumu yapacak.", bitti: "Kurulum evinizde tamamlandı." },
  { ad: "Teslim", acik: "Son kontrol birlikte yapılır, iş teslim edilir.", bitti: "Son kontrol birlikte yapıldı, iş teslim edildi." },
];

export type MontajDurumu = "onay-bekliyor" | "onayli" | "oneri" | "tahmini" | "tamamlandi";
export type Montaj = { tarih: string; saat: string; durum: MontajDurumu };
export type Siparis = { is: string; olcu: string; asama: number; tarihler: string[]; montaj: Montaj };

export const SIPARISLER: Record<string, Siparis> = {
  "RK-1024": {
    is: "Ceviz gardırop", olcu: "285 × 240 cm", asama: 4,
    tarihler: ["2026-12-02", "2026-12-08", "2026-12-15", "2026-12-23", "2027-01-05", "2027-01-05"],
    montaj: { tarih: "2027-01-05", saat: "10.00 - 13.00", durum: "onay-bekliyor" },
  },
  "RK-1031": {
    is: "Mutfak dolabı", olcu: "330 × 230 cm", asama: 2,
    tarihler: ["2026-12-14", "2026-12-21", "2026-12-28", "2027-01-08", "2027-01-19", "2027-01-19"],
    montaj: { tarih: "2027-01-19", saat: "", durum: "tahmini" },
  },
  "RK-1009": {
    is: "TV ünitesi", olcu: "300 × 220 cm", asama: 6,
    tarihler: ["2026-11-03", "2026-11-07", "2026-11-13", "2026-11-20", "2026-11-27", "2026-11-27"],
    montaj: { tarih: "2026-11-27", saat: "", durum: "tamamlandi" },
  },
};

/** "1024", "rk 1024", "RK-1024" -> "RK-1024"; tanınmazsa null */
export function siparisNo(v: string) {
  const m = v.trim().toUpperCase().match(/^(?:RK)?[\s-]*(\d{4})$/);
  return m ? `RK-${m[1]}` : null;
}

export function tarihYaz(iso: string, gunlu = false) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("tr-TR", {
    day: "numeric", month: "long", year: "numeric", ...(gunlu && { weekday: "long" }),
  });
}
