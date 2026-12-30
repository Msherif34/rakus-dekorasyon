"use client";
import { useSyncExternalStore } from "react";

function medya(sorgu: string) {
  return {
    abone: (f: () => void) => {
      const m = window.matchMedia(sorgu);
      m.addEventListener("change", f);
      return () => m.removeEventListener("change", f);
    },
    oku: () => window.matchMedia(sorgu).matches,
  };
}
const az = medya("(prefers-reduced-motion: reduce)");
const fare = medya("(hover: hover) and (pointer: fine)");
const hayir = () => false;

/**
 * "Hareketi azalt" açık mı? Anlamı: YER DEĞİŞTİREN hareket yok (kayma, büyüme, kamera bakışı, kendiliğinden dönen döngü).
 * "Animasyon yok" demek değildir: opaklık, renk, ışık, çizgi çizimi ve 3D açılış çalışır. CSS karşılığı: globals.css sonu.
 * (Sunucuda false, tarayıcıda gerçek değer.)
 */
export const useAzHareket = () => useSyncExternalStore(az.abone, az.oku, hayir);
export const useFare = () => useSyncExternalStore(fare.abone, fare.oku, hayir);
