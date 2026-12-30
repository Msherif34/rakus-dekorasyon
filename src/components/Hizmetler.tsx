"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { teklifDoldur } from "@/lib/teklif";
import { HIZMETLER } from "@/lib/veri";
import { Ikon } from "./Ikon";

/** Yan yana sekiz levha: üzerine gelinen ya da odaklanan levha genişler. Dokunmatik ve dar ekranda liste. */
export function Hizmetler() {
  const [acik, setAcik] = useState(0);
  return (
    <section id="hizmetler" aria-labelledby="hiz-b" className="pb-[clamp(5rem,9vw,8.5rem)] pt-4">
      <div className="sar">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="hiz-b">Atölyeden ne çıkar?</h2>
          <div className="max-w-[42ch] text-kum"><p>Birini seçin, teklif formu ona göre hazırlansın. Fotoğraflar temsilidir.</p><Link href="/tasarla" className="inline-flex min-h-11 items-center font-semibold text-isik underline">Dolabınızı 3D tasarlayın</Link></div>
        </div>
        <ul className="levhalar">
          {HIZMETLER.map((h, i) => (
            <li key={h.ad} className="levha" data-acik={i === acik || undefined} onPointerEnter={(e) => { if (e.pointerType === "mouse") setAcik(i); }}>
              <a
                href="#teklif" onFocus={() => setAcik(i)} onClick={(e) => { e.preventDefault(); e.stopPropagation(); teklifDoldur({ hizmet: h.ad }); }}
                className="group relative grid h-full grid-cols-[7.5rem_1fr] overflow-hidden rounded-[2px] bg-kahve focus-visible:!outline-offset-[-3px] sm:grid-cols-[14rem_1fr] lg:[@media(hover:hover)]:block"
              >
                {/* Fotoğraf sabit ende durur: levha genişledikçe açılır, esnemez */}
                <span className="relative block min-h-32 overflow-hidden sm:min-h-40 lg:[@media(hover:hover)]:absolute lg:[@media(hover:hover)]:inset-y-0 lg:[@media(hover:hover)]:left-1/2 lg:[@media(hover:hover)]:w-[37rem] lg:[@media(hover:hover)]:-translate-x-1/2">
                  <Image src={`/img/${h.img}.jpg`} fill sizes="(min-width:1024px) 592px, (min-width:640px) 224px, 120px" alt="" className="object-cover" style={{ objectPosition: h.yer }} />
                </span>
                <span aria-hidden className="golge absolute inset-0 hidden bg-gece lg:[@media(hover:hover)]:block" />
                <span aria-hidden className="absolute inset-0 hidden bg-[linear-gradient(to_top,rgb(26_17_11/0.96),rgb(26_17_11/0.78)_26%,transparent_60%)] lg:[@media(hover:hover)]:block" />
                <span aria-hidden className="dik absolute inset-x-0 bottom-5 hidden justify-center whitespace-nowrap text-[1.125rem] font-semibold lg:[@media(hover:hover)]:flex"><span className="[writing-mode:vertical-rl] rotate-180">{h.ad}</span></span>
                <span className="bilgi relative flex flex-col justify-center gap-1 p-4 sm:p-6 lg:[@media(hover:hover)]:absolute lg:[@media(hover:hover)]:bottom-0 lg:[@media(hover:hover)]:left-0 lg:[@media(hover:hover)]:w-[30rem]">
                  <h3 className="text-[1.1875rem] lg:text-[1.625rem]">{h.ad}</h3>
                  <p className="text-[0.9375rem] leading-snug text-kum lg:max-w-[42ch] lg:text-base">{h.metin}</p>
                  <span className="mt-1.5 inline-flex items-center gap-2 font-semibold text-isik">Teklif al<Ikon ad="ok" className="size-5" /></span>
                </span>
                {/* LED: seçili levhanın altında yanar */}
                <span aria-hidden className={`led-cizgi absolute inset-x-0 bottom-0 hidden h-[3px] origin-left transition-transform duration-700 ease-yumusak lg:[@media(hover:hover)]:block ${i === acik ? "" : "scale-x-0 motion-reduce:scale-x-100 motion-reduce:opacity-0"}`} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
