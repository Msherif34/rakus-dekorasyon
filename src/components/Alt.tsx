import Link from "next/link";
import { RAKUS } from "@/config";
import { Marka } from "./UstMenu";

export function Alt({ sayfa = "ana" }: { sayfa?: "ana" | "takip" | "tasarla" | "yok" }) {
  const k = sayfa === "ana" ? "" : "/";
  const bag = "inline-flex min-h-11 items-center hover:underline";
  return (
    <footer data-wa-gizle className="relative border-t border-krem/15">
      <div className="sar grid gap-10 pb-14 pt-14 md:grid-cols-[1fr_auto]">
        <div><Marka className="[&>span:first-child]:text-[2.5rem]" /><p className="mt-5 max-w-[36ch] text-kum">{RAKUS.bio}</p></div>
        <nav aria-label="Alt menü" className="grid grid-cols-2 gap-x-10 md:justify-items-start">
          <Link className={bag} href={`${k}#hizmetler`}>Hizmetler</Link>
          <Link className={bag} href={`${k}#calismalar`}>Çalışmalarımız</Link>
          <Link className={bag} href={`${k}#surec`}>Nasıl çalışıyoruz</Link>
          <Link className={bag} href="/tasarla">Dolabını tasarla</Link>
          <Link className={bag} href="/takip">Sipariş takibi</Link>
          <Link className={bag} href={`${k}#sss`}>Sık sorulanlar</Link>
          <a className={bag} href={RAKUS.instagram.url} target="_blank" rel="noopener">Instagram</a>
        </nav>
        {RAKUS.demo && <p className="max-w-[80ch] border-t border-krem/15 pt-6 text-[0.9375rem] text-kum md:col-span-2">Bu site bir tasarım önerisidir. Fotoğraflar temsilidir (Unsplash); köşeli parantezli ve noktalı altı çizili bilgiler yer tutucudur.</p>}
      </div>
    </footer>
  );
}
