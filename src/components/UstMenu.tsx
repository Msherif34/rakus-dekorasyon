"use client";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { RAKUS, WA_GENEL } from "@/config";
import { YUMUSAK } from "@/lib/hareket";
import { useAzHareket } from "@/lib/kancalar";
import { Ikon } from "./Ikon";
import { Pencere } from "./Pencere";

const BAGLAR = [
  { ad: "Hizmetler", yol: "#hizmetler" },
  { ad: "Çalışmalarımız", yol: "#calismalar" },
  { ad: "Nasıl çalışıyoruz", yol: "#surec" },
  { ad: "Dolabını tasarla", yol: "/tasarla" },
  { ad: "Sipariş takibi", yol: "/takip" },
  { ad: "İletişim", yol: "#iletisim" },
];

export function Marka({ className = "" }: { className?: string }) {
  return (
    <span className={`block leading-none ${className}`}>
      <span className="block text-[1.625rem] font-bold tracking-[-0.03em] [font-stretch:125%] leading-none">{RAKUS.kisaAd}</span>
      <span className="mt-1.5 block whitespace-nowrap text-[0.8125rem] font-medium leading-tight opacity-80">{RAKUS.alan}</span>
    </span>
  );
}

export function UstMenu({ sayfa = "ana" }: { sayfa?: "ana" | "takip" | "tasarla" | "yok" }) {
  const [indi, setIndi] = useState(false), [acik, setAcik] = useState(false), az = useAzHareket();
  const { scrollY, scrollYProgress } = useScroll();
  const serit = useSpring(scrollYProgress, { stiffness: 160, damping: 30 });
  useMotionValueEvent(scrollY, "change", (y) => setIndi(y > 24));
  // Ekran büyürse açık kalan mobil menüyü kapat.
  useEffect(() => {
    const m = window.matchMedia("(min-width: 1024px)"), f = () => m.matches && setAcik(false);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  const yol = (y: string) => (y.startsWith("#") && sayfa !== "ana" ? `/${y}` : y);

  return (
    <header className="fixed inset-x-0 top-0 z-40 text-krem">
      <div className={`absolute inset-0 border-b border-krem/10 bg-gece transition-opacity duration-500 ${indi || sayfa === "tasarla" ? "opacity-100" : "opacity-0"}`} />
      <motion.div aria-hidden className="led-cizgi absolute inset-x-0 bottom-0 h-0.5 origin-left" style={{ scaleX: serit }} />
      <div className="sar relative flex h-[4.5rem] items-center justify-between gap-4">
        <Link href="/" aria-label={`${RAKUS.marka}, ana sayfa`} className="py-2"><Marka /></Link>
        <nav aria-label="Ana menü" className="hidden items-center gap-4 whitespace-nowrap lg:flex lg:max-xl:text-[0.9375rem] xl:gap-7">
          {BAGLAR.map((b) => {
            const burada = b.yol === `/${sayfa}`;
            return (
              <Link key={b.ad} href={yol(b.yol)} aria-current={burada ? "page" : undefined} className="group relative flex min-h-11 items-center font-medium">
                {b.ad}
                <span aria-hidden className={`absolute inset-x-0 bottom-1.5 h-0.5 origin-left bg-amber transition-transform duration-500 ease-yumusak group-hover:scale-x-100 ${burada ? "" : "scale-x-0 motion-reduce:scale-x-100 motion-reduce:opacity-0 motion-reduce:group-hover:opacity-100"}`} />
              </Link>
            );
          })}
          <Link href={yol("#teklif")} className="dugme !min-h-11 !px-5 !py-2">Teklif al</Link>
        </nav>
        <button type="button" onClick={() => setAcik(true)} aria-expanded={acik} aria-haspopup="dialog" className="flex min-h-11 items-center gap-3 px-1 font-semibold lg:hidden">
          Menü
          <span aria-hidden className="grid w-6 gap-[7px]"><i className="h-0.5 bg-current" /><i className="h-0.5 bg-current" /></span>
        </button>
      </div>

      <AnimatePresence>
        {acik && (
          <Pencere key="menu" etiket="Menü" kapat={() => setAcik(false)} className="text-krem">
            {/* Çıtalar tek tek inip duvarı kaplar (hareketi azalt: yerinde belirir) */}
            <div aria-hidden className="absolute inset-0 flex">
              {Array.from({ length: 8 }, (_, i) => (
                <motion.i key={i} className="-mr-px flex-1 origin-top border-r border-gece bg-kahve" initial={az ? { opacity: 0 } : { scaleY: 0 }} animate={az ? { opacity: 1 } : { scaleY: 1 }} exit={az ? { opacity: 0 } : { scaleY: 0 }} transition={{ duration: 0.5, delay: i * 0.035, ease: YUMUSAK }} />
              ))}
            </div>
            <motion.div className="relative flex h-full flex-col overflow-y-auto" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
              <div className="sar flex h-[4.5rem] flex-none items-center justify-between">
                <Marka />
                <button type="button" onClick={() => setAcik(false)} className="flex min-h-11 items-center gap-2 px-1 font-semibold">Kapat <Ikon ad="kapat" /></button>
              </div>
              <nav aria-label="Mobil menü" className="sar flex flex-1 flex-col justify-center py-6">
                {BAGLAR.map((b, i) => (
                  <motion.div key={b.ad} initial={{ opacity: 0, x: -28 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.24 + i * 0.06, duration: 0.6, ease: YUMUSAK }}>
                    <Link href={yol(b.yol)} onClick={() => setAcik(false)} aria-current={b.yol === `/${sayfa}` ? "page" : undefined} className="block border-b border-krem/15 py-3.5 genis text-[clamp(1.5rem,6.8vw,2.25rem)] leading-tight aria-[current]:text-isik">{b.ad}</Link>
                  </motion.div>
                ))}
              </nav>
              <div className="sar grid gap-3 pb-8 sm:grid-cols-2">
                <Link href={yol("#teklif")} onClick={() => setAcik(false)} className="dugme">Teklif al</Link>
                <a href={WA_GENEL} target="_blank" rel="noopener" className="dugme cizgi"><Ikon ad="wa" />WhatsApp’tan yaz</a>
              </div>
            </motion.div>
          </Pencere>
        )}
      </AnimatePresence>
    </header>
  );
}
