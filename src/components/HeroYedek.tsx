"use client";
import { heroDolabi } from "@/lib/hero/geometri";
import { OnCizim } from "./tasarla/OnCizim";

/** WebGL yokken ölçü değiştirilirse: aynı ölçü motorundan önden çizim. Yalnızca o zaman yüklenir. */
export default function HeroYedek({ en, boy }: { en: number; boy: number }) {
  return <OnCizim s={heroDolabi(en, boy)} olculu className="absolute inset-[6%] size-[88%]" />;
}
