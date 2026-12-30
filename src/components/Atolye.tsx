import Image from "next/image";
import { RAKUS } from "@/config";

/** İşletmenin kendi sözü, atölye fotoğrafının üstünde. */
export function Atolye() {
  return (
    <section aria-label="Atölyenin sözü" className="bolum !pt-[clamp(3rem,6vw,5rem)]">
      <div className="sar grid items-end md:grid-cols-12">
        <div className="relative aspect-[5/4] overflow-hidden rounded-[2px] md:col-span-8 md:col-start-5 md:row-start-1 md:aspect-[16/9]">
          <Image src="/img/atolye-2.jpg" fill sizes="(min-width:768px) 62vw, 92vw" className="object-cover" alt="Ahşabı ıskarpelayla işleyen eller" />
          <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(26_17_11/0.55),transparent_45%)] max-md:bg-[linear-gradient(to_top,rgb(26_17_11/0.6),transparent_45%)]" />
        </div>
        <blockquote className="cam relative z-10 -mt-12 mr-5 p-6 md:col-span-7 md:col-start-1 md:row-start-1 md:mb-10 md:mr-0 md:mt-0 md:p-10">
          <p className="genis text-[clamp(1.625rem,1rem+2.6vw,3rem)] !leading-[1.12] text-balance">{RAKUS.bio}</p>
          <footer className="mt-5 text-kum">{RAKUS.marka}, <a className="underline hover:text-isik" href={RAKUS.instagram.url} target="_blank" rel="noopener">Instagram profilinden</a></footer>
        </blockquote>
      </div>
    </section>
  );
}
