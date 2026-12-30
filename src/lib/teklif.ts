import { git } from "./kaydir";

export type TeklifBilgisi = { hizmet?: string; en?: number; boy?: number; not?: string };
const OLAY = "rakus:teklif";

/** Seçimi forma taşır ve forma kaydırır. */
export function teklifDoldur(b: TeklifBilgisi) {
  window.dispatchEvent(new CustomEvent(OLAY, { detail: b }));
  git("teklif");
}
export function teklifDinle(f: (b: TeklifBilgisi) => void) {
  const d = (e: Event) => f((e as CustomEvent<TeklifBilgisi>).detail);
  window.addEventListener(OLAY, d);
  return () => window.removeEventListener(OLAY, d);
}
