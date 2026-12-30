"use client";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { RAKUS } from "@/config";
import { teklifDoldur } from "@/lib/teklif";
import { ISLER, KATEGORILER, type Is, type Kategori } from "@/lib/veri";
import { YUMUSAK } from "@/lib/hareket";
import { useAzHareket } from "@/lib/kancalar";
import { Ikon } from "./Ikon";
import { Pencere } from "./Pencere";

const katAdi = (k: Kategori) => KATEGORILER.find((x) => x.id === k)?.ad ?? "";
const katHizmeti = (k: Kategori) => { const c = KATEGORILER.find((x) => x.id === k); return c && "hizmet" in c ? c.hizmet : undefined; };

function Isik({ liste, sira, git, kapat }: { liste: Is[]; sira: number; git: (n: number) => void; kapat: () => void }) {
  const [yon, setYon] = useState(1), az = useAzHareket();
  const yanda = (x: number) => (az ? { opacity: 0 } : { opacity: 0, x, scale: 0.97 });
  const is = liste[sira], cok = liste.length > 1;
  const kaydir = (d: number) => { if (!cok) return; setYon(d); git((sira + d + liste.length) % liste.length); };
  return (
    <Pencere etiket="Büyük görsel" kapat={kapat} className="text-krem">
      <motion.div
        className="flex h-full flex-col bg-[#120b07]"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") kaydir(1); if (e.key === "ArrowLeft") kaydir(-1); }}
      >
        <div className="sar flex h-16 flex-none items-center justify-between">
          <span className="" aria-live="polite">{sira + 1} / {liste.length}</span>
          <button type="button" autoFocus onClick={kapat} className="flex min-h-11 items-center gap-2 px-1 font-semibold">Kapat <Ikon ad="kapat" /></button>
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden" onClick={(e) => { if (e.target === e.currentTarget) kapat(); }}>
          <AnimatePresence initial={false} custom={yon} mode="popLayout">
            <motion.div
              key={is.img} custom={yon}
              variants={{ gir: (y: number) => yanda(90 * y), dur: { opacity: 1, x: 0, scale: 1 }, cik: (y: number) => yanda(-90 * y) }}
              initial="gir" animate="dur" exit="cik" transition={{ duration: 0.5, ease: YUMUSAK }}
              drag={cok ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.35}
              onDragEnd={(_, b) => { if (Math.abs(b.offset.x) > 70 || Math.abs(b.velocity.x) > 500) kaydir(b.offset.x < 0 ? 1 : -1); }}
              className="absolute inset-x-5 inset-y-0 mx-auto max-w-[62rem]"
            >
              <Image src={`/img/${is.img}.jpg`} fill sizes="(min-width:1040px) 990px, 92vw" alt={is.alt} draggable={false} className="object-contain" />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="sar flex flex-none flex-wrap items-center justify-between gap-x-8 gap-y-4 py-5">
          <div><p className="genis text-2xl">{is.ad}</p><p className="text-kum">{katAdi(is.kat)}. Fotoğraf temsilidir.</p></div>
          <div className="flex flex-wrap gap-3">
            {cok && <>
              <button type="button" aria-label="Önceki görsel" onClick={() => kaydir(-1)} className="dugme cizgi !px-3.5"><Ikon ad="sol" /></button>
              <button type="button" aria-label="Sonraki görsel" onClick={() => kaydir(1)} className="dugme cizgi !px-3.5"><Ikon ad="ok" /></button>
            </>}
            <button type="button" className="dugme !px-5" onClick={() => { kapat(); setTimeout(() => teklifDoldur({ hizmet: katHizmeti(is.kat), not: `Sitedeki "${is.ad}" örneğine benzer bir iş istiyorum.` }), 380); }}>Buna benzer iste</button>
          </div>
        </div>
      </motion.div>
    </Pencere>
  );
}

export function Galeri() {
  const [kat, setKat] = useState<Kategori>("hepsi"), [acik, setAcik] = useState<number | null>(null), [ilk, setIlk] = useState(true), az = useAzHareket();
  const liste = kat === "hepsi" ? ISLER : ISLER.filter((i) => i.kat === kat);
  return (
    <section id="calismalar" aria-labelledby="cal-b" className="bolum border-t border-krem/15">
      <div className="sar">
        <div className="grid items-end gap-x-12 gap-y-4 lg:grid-cols-2">
          <h2 id="cal-b">Çalışmalarımız</h2>
          <div><p className="max-w-[56ch]">Buradaki fotoğraflar temsilidir; yerlerine atölyenin kendi işleri gelecek. Gerçek işler şimdilik <a className="font-semibold underline hover:decoration-2" href={RAKUS.instagram.url} target="_blank" rel="noopener">Instagram hesabında</a>.</p></div>
        </div>
        <div role="group" aria-label="Kategoriye göre filtrele" className="mt-9 flex flex-wrap gap-x-1 gap-y-1">
          {KATEGORILER.map((k) => (
            <button key={k.id} type="button" aria-pressed={kat === k.id} onClick={() => { setIlk(false); setKat(k.id); }} className={`relative min-h-11 px-4 font-medium transition-colors duration-300 ${kat === k.id ? "font-semibold text-isik" : "hover:text-isik"}`}>
              {kat === k.id && <motion.span layoutId="filtre-zemin" className="led-cizgi absolute inset-x-4 bottom-0.5 h-0.5" transition={{ duration: 0.5, ease: YUMUSAK }} />}
              <span className="relative">{k.ad}</span>
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">{liste.length} görsel gösteriliyor</p>
        <ul className="relative mt-7 grid grid-flow-dense auto-rows-[clamp(8.5rem,22vw,15rem)] grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:auto-rows-[clamp(11rem,16vw,14.5rem)]">
          <AnimatePresence mode="popLayout">
            {liste.map((is, i) => (
              <motion.li
                key={is.img} layout className={is.h > is.w ? "row-span-2" : ""}
                initial={ilk ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, ...(!az && { scale: 0.9 }), transition: { duration: 0.25 } }}
                transition={{ duration: 0.55, ease: YUMUSAK }}
              >
                <button type="button" onClick={() => setAcik(i)} aria-label={`${is.ad}, büyüt`} className="group relative block size-full overflow-hidden rounded-[2px] bg-kahve text-left">
                  <Image src={`/img/${is.img}.jpg`} fill sizes="(min-width:1280px) 310px, (min-width:1024px) 24vw, (min-width:768px) 32vw, 46vw" alt={is.alt} className="object-cover" />
                  <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(26_17_11/0.9),rgb(26_17_11/0.72)_5rem,transparent_7.25rem)]" />
                  {/* LED çerçeve: üzerine gelince ya da odaklanınca yanar */}
                  <span aria-hidden className="absolute inset-0 opacity-0 shadow-[inset_0_0_0_2px_#ffe0ad,inset_0_0_34px_rgb(255_160_60/0.55)] transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />
                  <span className="absolute inset-x-0 bottom-0 p-3 leading-tight md:p-4">
                    <strong className="block text-[0.9375rem] font-semibold md:text-[1.0625rem]">{is.ad}</strong>
                    <span className="mt-0.5 block text-sm text-kum">{katAdi(is.kat)}</span>
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
      <AnimatePresence>
        {acik !== null && <Isik key="isik" liste={liste} sira={acik} git={setAcik} kapat={() => setAcik(null)} />}
      </AnimatePresence>
    </section>
  );
}
