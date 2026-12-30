import { yol } from "./yol";

/** /img/tv-1.jpg + 480 -> /img/opt/tv-1-480.webp (dosyaları scripts/gorseller.mjs üretir); alt yolu da ekler */
export default function yukleyici({ src, width }: { src: string; width: number }) {
  const ad = src.replace(/^\/img\//, "").replace(/\.jpg$/, "");
  return yol(`/img/opt/${ad}-${width}.webp`);
}
