"use client";
import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { RAKUS } from "@/config";
import { useAzHareket } from "@/lib/kancalar";
import { Ikon } from "./Ikon";

const SIRA = [
  ["tv-2", "panel-2", "mutfak-1", "vitrin-1", "ofis-1", "merdiven-2", "gardirop-1", "ozel-1", "tv-3", "panel-1"],
  ["merdiven-1", "ofis-2", "tv-1", "gardirop-2", "vestiyer-1", "mutfak-2", "atolye-2", "vitrin-2", "panel-1", "ozel-1"],
];
function Serit({ gorseller, x }: { gorseller: string[]; x: MotionValue<string> }) {
  return (
    <motion.div style={{ x }} className="flex w-max gap-3 md:gap-4">
      {gorseller.map((g, i) => (
        <span key={i} className="relative block size-[clamp(8.5rem,19vw,17rem)] flex-none overflow-hidden rounded-[2px]">
          <Image src={`/img/${g}.jpg`} fill sizes="(min-width:1440px) 272px, 19vw" alt="" className="object-cover" />
        </span>
      ))}
    </motion.div>
  );
}

export function Instagram() {
  const ref = useRef<HTMLElement>(null), az = useAzHareket(), ig = RAKUS.instagram;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const sola = useTransform(scrollYProgress, [0, 1], az ? ["-6%", "-6%"] : ["0%", "-22%"]);
  const saga = useTransform(scrollYProgress, [0, 1], az ? ["-12%", "-12%"] : ["-24%", "-2%"]);
  return (
    <section ref={ref} id="instagram" aria-labelledby="ig-b" className="bolum overflow-clip">
      <div className="sar mb-12 flex flex-wrap items-end justify-between gap-x-12 gap-y-7">
        <div className="max-w-[44rem]">
          <h2 id="ig-b">{`Instagram’da ${ig.paylasim} paylaşım`}</h2>
          <div><p className="mt-4 text-[1.125rem] text-kum">Atölyenin gerçek işleri @{ig.ad} hesabında. {ig.takipci} kişi takip ediyor ({ig.tarih}). Aşağıdaki görseller temsilidir.</p></div>
        </div>
        <div><a href={ig.url} target="_blank" rel="noopener" className="dugme cizgi"><Ikon ad="ig" />Instagram’da gör</a></div>
      </div>
      <div aria-hidden className="grid gap-3 md:gap-4"><Serit gorseller={SIRA[0]} x={sola} /><Serit gorseller={SIRA[1]} x={saga} /></div>
    </section>
  );
}
