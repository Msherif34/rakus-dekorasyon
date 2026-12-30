"use client";
import { MotionConfig } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { lenisAyarla } from "@/lib/kaydir";
import { useAzHareket, useFare } from "@/lib/kancalar";

/** Hareket ayarları ve (yalnızca fareli cihazlarda) yumuşak kaydırma. */
export function Kabuk({ children }: { children: ReactNode }) {
  const az = useAzHareket(), fare = useFare();
  useEffect(() => {
    if (az || !fare) return;
    let bitti = false, birak = () => {};
    import("lenis").then(({ default: Lenis }) => {
      if (bitti) return;
      const l = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true });
      lenisAyarla(l);
      birak = () => { l.destroy(); lenisAyarla(null); };
    });
    return () => { bitti = true; birak(); };
  }, [az, fare]);
  // "user": hareketi azalt açıkken Motion transform ve yerleşim hareketini anında bitirir, opaklık ve renk yine canlanır.
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
