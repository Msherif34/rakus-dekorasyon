"use client";
import { AnimatePresence, motion, useInView } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAzHareket } from "@/lib/kancalar";
import { YUMUSAK } from "@/lib/hareket";
import { yol } from "@/lib/yol";
import { Ikon } from "./Ikon";

const TARIH = ["2 Ara", "8 Ara", "15 Ara", "23 Ara", "5 Oca", "5 Oca"];
const AD = ["Keşif", "Tasarım ve onay", "Kesim", "Boya ve cila", "Montaj", "Teslim"];
/** Kareler: 0-3 aşamalar ilerler, 4 montaj onayı istenir, 5 onaylanır, 6 teslim. */
const SURE = [1300, 1300, 1300, 1500, 2600, 2200, 2800];

function Telefon() {
  const ref = useRef<HTMLDivElement>(null), gorunur = useInView(ref, { amount: 0.4 }), az = useAzHareket();
  const [kare, setKare] = useState(0), [secim, setSecim] = useState<boolean | null>(null);
  // Hareketi azalt: döngü kendiliğinden başlamaz, montaj onayı karesinde durur; isteyen düğmeyle oynatır.
  const dur = secim ?? az, k = az && secim === null ? 4 : kare;
  const gizli = az ? { opacity: 0 } : { y: "110%" }, yerinde = az ? { opacity: 1 } : { y: 0 };
  useEffect(() => {
    if (!gorunur || dur) return;
    const t = setTimeout(() => setKare((n) => (n + 1) % SURE.length), SURE[kare]);
    return () => clearTimeout(t);
  }, [kare, gorunur, dur]);
  const asama = k <= 4 ? k : k === 5 ? 4 : 6;
  return (
    <div ref={ref} className="mx-auto w-full max-w-[19.5rem]">
      <div role="img" aria-label="Uygulama örneği: ceviz gardırop keşiften teslime aşama aşama ilerliyor, montaj tarihi müşterinin onayıyla kesinleşiyor" className="relative rounded-[2.6rem] bg-[#0f0b09] p-3 shadow-[0_0_90px_-10px_rgb(255_160_60/0.45)] ring-1 ring-isik/30">
        <div aria-hidden className="relative h-[36.5rem] overflow-hidden rounded-[1.95rem] bg-gece">
          <div className="mx-auto mt-2.5 h-5 w-24 rounded-full bg-[#0f0b09]" />
          <div className="px-5 pt-4">
            <div className="flex justify-between text-sm font-medium text-kum"><span>RK-1024</span><span>Demo</span></div>
            <p className="mt-1 genis text-[1.5rem] leading-tight">Ceviz gardırop</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-krem/20"><motion.div className="led-cizgi h-full origin-left" initial={false} animate={{ scaleX: Math.min(1, (asama + 0.5) / 6) }} transition={{ duration: 0.9, ease: YUMUSAK }} /></div>
            <ul className="mt-4">
              {AD.map((a, i) => {
                const bitti = i < asama, simdi = i === asama;
                return (
                  <li key={a} className="relative flex h-[3.125rem] items-center gap-3">
                    {simdi && <motion.span layoutId="t-simdi" className="absolute -inset-x-2.5 inset-y-0.5 rounded-lg bg-amber/15" transition={{ duration: 0.6, ease: YUMUSAK }} />}
                    <span className={`relative grid size-6 place-items-center rounded-full border-2 transition-colors duration-500 ${bitti ? "border-amber bg-amber text-gece" : simdi ? "border-amber" : "border-krem/45"}`}>
                      {bitti && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 20 }}><Ikon ad="tik" className="size-4 [stroke-width:2.6]" /></motion.span>}
                    </span>
                    <span className={`relative flex-1 ${simdi ? "font-semibold" : ""}`}>{a}</span>
                    <span className="relative text-sm text-kum">{TARIH[i]}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <AnimatePresence mode="wait">
            {(k === 4 || k === 5) && (
              <motion.div key="montaj" initial={gizli} animate={yerinde} exit={gizli} transition={{ duration: 0.6, ease: YUMUSAK }} className="absolute inset-x-2.5 bottom-2.5 rounded-[1.4rem] bg-ceviz p-4">
                <p className="font-semibold">Montaj: 5 Ocak Salı</p>
                <motion.div className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-lg font-semibold text-gece" initial={false} animate={{ backgroundColor: k === 5 ? "#ffe0ad" : "#ffb454", scale: k === 5 ? [1, 0.94, 1] : 1 }} transition={{ duration: 0.4 }}>
                  {k === 5 ? <><Ikon ad="tik" className="size-5" />Tarih onaylandı</> : "Tarihi onayla"}
                </motion.div>
                <p className={`mt-2.5 text-center text-sm transition-opacity ${k === 5 ? "opacity-0" : ""}`}>Başka tarih öner</p>
              </motion.div>
            )}
            {k === 6 && (
              <motion.div key="teslim" initial={gizli} animate={yerinde} exit={gizli} transition={{ duration: 0.6, ease: YUMUSAK }} className="absolute inset-x-2.5 bottom-2.5 rounded-[1.4rem] bg-ceviz p-4">
                <p className="font-semibold text-isik">Teslim edildi</p><p className="mt-1 text-[0.9375rem]">Gardırobunuz yerinde. İyi günlerde kullanın.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <button type="button" onClick={() => { setKare(k); setSecim(!dur); }} className="mx-auto mt-4 flex min-h-11 items-center gap-2 px-3 text-[0.9375rem] font-medium"><Ikon ad={dur ? "oynat" : "duraklat"} className="size-5" />{dur ? "Animasyonu oynat" : "Animasyonu duraklat"}</button>
    </div>
  );
}

export function TakipTanit() {
  const yon = useRouter();
  const gonder = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    yon.push(`/takip?no=${encodeURIComponent(String(new FormData(e.currentTarget).get("no")))}`);
  };
  return (
    <section id="takip" aria-labelledby="tak-b" className="relative overflow-clip bg-kahve">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_70%_at_76%_50%,rgb(255_160_60/0.26),transparent_75%)] max-lg:bg-[radial-gradient(110%_40%_at_50%_78%,rgb(255_160_60/0.26),transparent_75%)]" />
      <div className="sar bolum relative grid items-center gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h2 id="tak-b">Siparişinizi telefonunuzdan takip edin</h2>
          <div><p className="mt-5 max-w-[48ch] text-[1.1875rem] text-kum">“Dolap ne oldu?” diye aramanıza gerek kalmaz. İşiniz hangi aşamadaysa telefonunuzdan görürsünüz.</p></div>
          <ul className="mt-9 max-w-[36rem]">
            {[["Aşama aşama durum", "Kesimde mi, boyada mı, montaja hazır mı?"], ["Atölyeden fotoğraf", "Dolabınızı eve gelmeden önce görün."], ["Montaj günü sizin onayınızla", "Uymazsa başka bir gün önerin."]].map(([b, m]) => (
              <li key={b}><div className="flex gap-4 border-t border-krem/25 py-4"><Ikon ad="tik" className="mt-0.5 size-6 text-isik" /><p><strong className="block font-semibold">{b}</strong><span className="text-kum">{m}</span></p></div></li>
            ))}
          </ul>
          <form data-wa-gizle action={yol("/takip/")} onSubmit={gonder} className="mt-6 max-w-[30rem]">
            <label htmlFor="k-no" className="mb-2 block font-semibold">Sipariş numarası</label>
            <div className="flex gap-2 max-[22rem]:flex-col"><input id="k-no" name="no" defaultValue="RK-1024" autoComplete="off" required className="alan-kutu min-w-0 flex-1" /><button className="dugme">Durumu gör</button></div>
            <p className="mt-2 text-[0.9375rem] text-kum">RK-1024 örnek bir numaradır, deneyebilirsiniz.</p>
          </form>
        </div>
        <div><Telefon /></div>
      </div>
    </section>
  );
}
