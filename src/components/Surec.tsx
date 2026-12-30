"use client";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useRef, useState } from "react";
import { ADIMLAR } from "@/lib/veri";
import { YUMUSAK } from "@/lib/hareket";

/* Bir dolabın keşiften teslime hali. s = o anki adım (0-5). */
const PARCA = [
  { x: 60, y: 60, w: 240, h: 200, dx: 0, dy: 0, r: 0, govde: true },
  { x: 64, y: 64, w: 75, h: 192, dx: -44, dy: -16, r: -5 },
  { x: 143, y: 64, w: 75, h: 92, dx: 0, dy: -44, r: 3 },
  { x: 143, y: 160, w: 75, h: 46, dx: -6, dy: 14, r: -3 },
  { x: 143, y: 210, w: 75, h: 46, dx: 8, dy: 40, r: 4 },
  { x: 222, y: 64, w: 74, h: 192, dx: 44, dy: -10, r: 5 },
];
const KULP = [[133, 150, 2.5, 26], [147, 100, 2.5, 26], [170, 166, 22, 2.5], [170, 216, 22, 2.5], [226, 150, 2.5, 26]];

function Sahne({ s }: { s: number }) {
  const ayrik = s === 2 || s === 3, renk = s < 2 ? "rgba(255,224,173,0)" : s === 2 ? "#dcb988" : "#8a5a3a", govde = s < 2 ? "rgba(255,224,173,0)" : s === 2 ? "#c9a271" : "#4d2e1b";
  const t = { duration: 0.9, ease: YUMUSAK };
  return (
    <svg viewBox="0 0 360 300" aria-hidden="true" className="block h-full w-full overflow-visible">
      <defs><radialGradient id="s-hale"><stop stopColor="#ffe0ad" stopOpacity=".75" /><stop offset=".55" stopColor="#ff9d3c" stopOpacity=".28" /><stop offset="1" stopColor="#ff9d3c" stopOpacity="0" /></radialGradient></defs>
      <motion.rect x="-40" y="-30" width="440" height="380" fill="url(#s-hale)" initial={false} animate={{ opacity: s >= 5 ? 1 : s === 4 ? 0.25 : 0 }} transition={{ duration: 1 }} />
      <path d="M10 262H350" stroke="#8a6a50" strokeWidth="2" />
      {/* Keşif: metre çizgileri ve priz */}
      <motion.g initial={false} animate={{ opacity: s < 2 ? 1 : 0.0 }} transition={t} stroke="#ffe0ad" fill="none" strokeWidth="1.6">
        <motion.path d="M60 40H300M60 33v14M300 33v14" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "100000px 0px 0px 0px" }} transition={{ duration: 1.4, ease: YUMUSAK }} />
        <motion.path d="M322 260V60M315 60h14M315 259h14" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "100000px 0px 0px 0px" }} transition={{ duration: 1.4, delay: 0.3, ease: YUMUSAK }} />
        <g fill="#ffe0ad" stroke="none" fontSize="15" fontWeight="600" textAnchor="middle"><text x="180" y="27">240 cm</text><text transform="translate(342 160) rotate(-90)">200 cm</text></g>
      </motion.g>
      <motion.g initial={false} animate={{ opacity: s === 0 ? 0.9 : 0 }} transition={t} stroke="#cbb8a4" fill="none" strokeWidth="1.6"><rect x="168" y="214" width="24" height="24" rx="3" /><path d="M176 226h.01M184 226h.01" strokeWidth="4" strokeLinecap="round" /></motion.g>
      {s >= 5 && <motion.rect x="57" y="57" width="246" height="205" rx="2" fill="#ffe0ad" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.6, 0, 1] }} transition={{ duration: 0.7, times: [0, 0.2, 0.4, 1] }} />}
      {PARCA.map((p, i) => (
        <motion.rect
          key={i} x={p.x} y={p.y} width={p.w} height={p.h} stroke="#ffe0ad" strokeWidth="1.4"
          initial={false}
          animate={{ x: ayrik ? p.dx : 0, y: ayrik ? p.dy : 0, rotate: ayrik ? p.r : 0, scale: p.govde && ayrik ? 0.94 : 1, opacity: s === 0 ? 0 : p.govde && ayrik ? 0.35 : 1, fill: p.govde ? govde : renk, strokeOpacity: s === 1 ? 1 : 0 }}
          transition={{ ...t, delay: i * 0.05 }}
        />
      ))}
      {KULP.map(([x, y, w, h], i) => (
        <motion.rect key={i} x={x} y={y} width={w} height={h} fill="#e8d5ae" initial={false} animate={{ opacity: s >= 4 ? 1 : 0 }} transition={{ duration: 0.4, delay: s >= 4 ? 0.5 + i * 0.07 : 0 }} />
      ))}
    </svg>
  );
}

export function Surec() {
  const liste = useRef<HTMLOListElement>(null), [adim, setAdim] = useState(0);
  const { scrollYProgress } = useScroll({ target: liste, offset: ["start 0.68", "end 0.68"] });
  const dolu = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  useMotionValueEvent(scrollYProgress, "change", (p) => setAdim(Math.min(5, Math.max(0, Math.floor(p * 6)))));
  return (
    <section id="surec" aria-labelledby="sur-b" className="bolum relative">
      <div aria-hidden className="cita absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)]" />
      <div className="sar relative grid gap-x-20 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="contents lg:block">
          <div className="lg:sticky lg:top-24">
            <h2 id="sur-b">Nasıl çalışıyoruz?</h2>
            <div><p className="mt-4 max-w-[48ch] text-[1.125rem] text-kum">Altı adım var ve her birinde neyin yapıldığını bilirsiniz.</p></div>
            <div className="mt-10 cam hidden h-[min(54svh,28rem)] px-10 py-9 lg:block"><Sahne s={adim} /></div>
          </div>
        </div>
        {/* Mobilde sahne üstte sabit kalır, adımlar altından akar */}
        <div className="sticky top-[4.5rem] z-10 cam -mx-2 mt-6 h-[34svh] px-5 py-5 lg:hidden"><Sahne s={adim} /></div>
        <ol ref={liste} className="relative mt-6 lg:mt-0">
          <span aria-hidden className="absolute inset-y-0 left-[0.6875rem] w-0.5 bg-krem/20" />
          <motion.span aria-hidden className="absolute inset-y-0 left-[0.6875rem] bg-isik shadow-[0_0_8px_rgb(255_180_84/0.9)] w-0.5 origin-top" style={{ scaleY: dolu }} />
          {ADIMLAR.map((a, i) => (
            <li key={a.ad} aria-current={i === adim ? "step" : undefined} className="relative flex min-h-[11.5rem] flex-col justify-center pl-12 lg:min-h-[15rem]">
              <span aria-hidden className={`absolute left-0 top-1/2 size-6 -translate-y-1/2 rounded-full border-2 transition-colors duration-500 ${i <= adim ? "border-isik bg-isik shadow-[0_0_18px_2px_rgb(255_180_84/0.6)]" : "border-krem/50 bg-gece"}`} />
              <h3 className={`genis text-[clamp(1.5rem,1.15rem+1.4vw,2.125rem)] transition-colors duration-500 ${i === adim ? "text-isik" : ""}`}>{a.ad}</h3>
              <p className="mt-2 max-w-[36ch] text-[1.0625rem] text-kum">{a.metin}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
