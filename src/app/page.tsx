import { Alt } from "@/components/Alt";
import { Atolye } from "@/components/Atolye";
import { Galeri } from "@/components/Galeri";
import { Hero } from "@/components/Hero";
import { ETIKET_YERI, HERO_OLCU, HeroCizgi } from "@/components/HeroCizgi";
import { Hizmetler } from "@/components/Hizmetler";
import { Instagram } from "@/components/Instagram";
import { Iletisim, Sss } from "@/components/SssIletisim";
import { Surec } from "@/components/Surec";
import { TakipTanit } from "@/components/TakipTanit";
import { Teklif } from "@/components/Teklif";
import { UstMenu } from "@/components/UstMenu";
import { WaDugme } from "@/components/WaDugme";
import { RAKUS } from "@/config";
import { HIZMETLER } from "@/lib/veri";

/** Yalnızca doğrulanmış bilgiler; telefon ve site adresi config dosyasında doluysa eklenir. */
const isletme = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: RAKUS.marka,
  description: RAKUS.bio,
  address: { "@type": "PostalAddress", streetAddress: RAKUS.adres.sokak, addressLocality: RAKUS.adres.sehir, postalCode: RAKUS.adres.postaKodu, addressCountry: "TR" },
  sameAs: [RAKUS.instagram.url],
  makesOffer: HIZMETLER.map((h) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: h.ad } })),
  ...(RAKUS.telefon && { telephone: RAKUS.telefon }),
  ...(RAKUS.siteUrl && { url: RAKUS.siteUrl }),
};

export default function AnaSayfa() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(isletme).replace(/</g, "\\u003c") }} />
      <UstMenu />
      <main id="icerik" tabIndex={-1}>
        <Hero cizgi={<HeroCizgi />} ilk={HERO_OLCU} etiketYeri={ETIKET_YERI} />
        <Atolye />
        <Hizmetler />
        <Galeri />
        <Surec />
        <TakipTanit />
        <Instagram />
        <Teklif />
        <Sss />
        <Iletisim />
      </main>
      <Alt />
      <WaDugme />
    </>
  );
}
