/**
 * İşletme bilgileri: tek değiştirilecek yer burası.
 * Boş bırakılan alanlar sitede yer tutucu olarak, noktalı altı çizili görünür.
 */
export const RAKUS = {
  marka: "Rakus Dekorasyon",
  kisaAd: "Rakus",
  alan: "Mobilya • Dekorasyon • İnşaat",
  bio: "İmalatlarımız istenilen ölçüde ve tasarımda yapılmaktadır.",

  /** ör. "905XXXXXXXXX" (ülke kodlu, yalnızca rakam). Boşken WhatsApp kişiyi kullanıcıya seçtirir. */
  whatsapp: "",
  /** ör. "0 5XX XXX XX XX" */
  telefon: "",
  /** ör. "Pazartesi - Cumartesi, 09.00 - 19.00" */
  saatler: "",

  adres: {
    sokak: "Kemal Türkler Mahallesi, Ziverbey Sokak No:7",
    sehir: "İstanbul",
    postaKodu: "34785",
  },

  instagram: {
    url: "https://www.instagram.com/rakusdekorasyon/",
    ad: "rakusdekorasyon",
    paylasim: "229",
    takipci: "4.161",
    tarih: "Aralık 2026",
  },

  /** Yayın adresi, ör. "https://www.alanadi.com". Boşken paylaşım görseli (og:image) eklenmez. */
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "",

  /** true iken arama motorlarına kapalıdır ve altta "tasarım önerisi" notu görünür. */
  demo: true,

  /** İşletmenin netleştireceği bilgiler. Doldurulunca SSS'deki yer tutucuların yerine geçer. */
  bekleyen: {
    ucretsizKesifOnaylandi: false,
    hizmetBolgesi: "",
    teslimSuresi: "",
    garanti: "",
    odeme: "",
  },
};

export const ADRES = `${RAKUS.adres.sokak}, ${RAKUS.adres.sehir} ${RAKUS.adres.postaKodu}`;
export const HARITA = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADRES)}`;

export function waLink(mesaj: string) {
  return `https://wa.me/${RAKUS.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(mesaj)}`;
}
export const WA_GENEL = waLink("Merhaba, mobilya yaptırmak istiyorum. Bilgi alabilir miyim?");
