"use client";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { WA_GENEL } from "@/config";
import { YUMUSAK } from "@/lib/hareket";
import { useAzHareket } from "@/lib/kancalar";
import { Ikon } from "./Ikon";

/** Hero geçilince gelir; form alanlarını ve iletişim bölümünü örtmesin diye [data-wa-gizle] görünürken çekilir. */
export function WaDugme() {
  const [acik, setAcik] = useState(false), { scrollY } = useScroll(), az = useAzHareket();
  // Hareketi azalt: Motion transform'u bir anda uygular; çıkarken düğme sıçramasın diye yalnızca solar.
  const gizli = az ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.9 };
  useMotionValueEvent(scrollY, "change", (y) => {
    const ortuyor = [...document.querySelectorAll("[data-wa-gizle]")].some((el) => {
      const r = el.getBoundingClientRect();
      return r.top < innerHeight * 0.95 && r.bottom > innerHeight * 0.6;
    });
    setAcik(y > innerHeight * 0.7 && !ortuyor);
  });
  return (
    <AnimatePresence>
      {acik && (
        <motion.a
          href={WA_GENEL} target="_blank" rel="noopener" aria-label="WhatsApp’tan yaz"
          initial={gizli} animate={{ opacity: 1, y: 0, scale: 1 }} exit={gizli}
          transition={{ duration: 0.5, ease: YUMUSAK }} whileHover={{ y: -3 }} whileTap={{ scale: 0.95 }}
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 flex h-14 min-w-14 items-center justify-center gap-2.5 rounded-full bg-wa font-semibold text-white shadow-[0_12px_28px_-8px_rgb(0_0_0/0.55)] md:bottom-6 md:right-6 md:px-6"
        >
          <Ikon ad="wa" className="size-7" /><span className="hidden md:inline">WhatsApp’tan yaz</span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
