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

/** Kullanıcı hareketi azaltmak istiyor mu? (Sunucuda false, tarayıcıda gerçek değer.) */
export const useAzHareket = () => useSyncExternalStore(az.abone, az.oku, hayir);
export const useFare = () => useSyncExternalStore(fare.abone, fare.oku, hayir);
