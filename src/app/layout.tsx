import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Kabuk } from "@/components/Kabuk";
import { RAKUS } from "@/config";
import "./globals.css";

const mona = Mona_Sans({ variable: "--font-mona", subsets: ["latin", "latin-ext"], axes: ["wdth"] });

const baslik = `${RAKUS.marka} | Ölçüye özel TV ünitesi, mutfak, gardırop`;
const aciklama = "TV ünitesi, duvar paneli, mutfak, gardırop, ofis mobilyası, vitrin, merdiven ve özel tasarım. İstediğiniz ölçüde, istediğiniz tasarımda imalat.";

export const metadata: Metadata = {
  metadataBase: RAKUS.siteUrl ? new URL(RAKUS.siteUrl) : undefined,
  title: { default: baslik, template: `%s | ${RAKUS.marka}` },
  description: aciklama,
  robots: RAKUS.demo ? { index: false, follow: false } : undefined,
  // "./" her sayfanın kendi adresine çevrilir; alt yol siteUrl içinden gelir.
  ...(RAKUS.siteUrl && { alternates: { canonical: "./" } }),
  openGraph: {
    type: "website", locale: "tr_TR", siteName: RAKUS.marka, title: baslik, description: aciklama,
    ...(RAKUS.siteUrl && { url: "./", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Ölçüye göre çizilen, LED ışıklı ceviz gardırop" }] }),
  },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#1a110b" };

export default function Kok({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={`${mona.variable} antialiased`}>
      <body>
        <a href="#icerik" className="fixed left-4 top-0 z-50 -translate-y-full bg-isik px-4 py-3 font-semibold text-gece focus:translate-y-4">İçeriğe geç</a>
        <Kabuk>{children}</Kabuk>
      </body>
    </html>
  );
}
