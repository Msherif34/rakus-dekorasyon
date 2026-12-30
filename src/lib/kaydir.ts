import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const lenisAyarla = (l: Lenis | null) => { lenis = l; };

export function git(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  // Üst menü payı globals.css içindeki scroll-padding-top değerinden gelir.
  if (lenis) lenis.scrollTo(el, { duration: 1.2 });
  else el.scrollIntoView();
}
