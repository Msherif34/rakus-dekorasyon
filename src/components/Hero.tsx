"use client";
import Link from "next/link";
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAzHareket } from "@/lib/kancalar";
import type { HeroSahnesi } from "@/lib/hero/sahne";
import { teklifDoldur } from "@/lib/teklif";
import { yol } from "@/lib/yol";
import { OLCU_SINIRLARI, type Sinir } from "@/tasarim-ayarlari";
import { Ikon } from "./Ikon";

const HeroYedek = lazy(() => import("./HeroYedek"));
/** Satırın eni yazının genişlik ekseniyle ayarlanır: iki satır da aynı ölçüde biter. */
const SATIRLAR: [string, number][] = [["Duvarınız kaç santimse,", 90], ["mobilyanız o kadar.", 120]];
const CIZGI_SURESI = 1750; // globals.css: son çizginin bitişi

function Surgu({ id, ad, deger, sinir: [min, max], degis }: { id: string; ad: string; deger: number; sinir: Sinir; degis: (n: number) => void }) {
  return (
    <div className="min-w-0">
      <div className="flex justify-between font-semibold"><label htmlFor={id}>{ad}</label><output htmlFor={id} className="">{deger} cm</output></div>
      <input id={id} type="range" min={min} max={max} step={5} value={deger} onChange={(e) => degis(+e.target.value)} aria-valuetext={`${deger} santimetre`} className="surgu" style={{ "--dolu": `${((deger - min) / (max - min)) * 100}%` } as CSSProperties} />
    </div>
  );
}

/** cizgi: derlemede hesaplanan ışık çizgileri (sunucu bileşeni) */
export function Hero({ cizgi, ilk, etiketYeri }: { cizgi: ReactNode; ilk: { en: number; boy: number }; etiketYeri: CSSProperties[] }) {
  const [olcu, setOlcu] = useState(ilk), [durum, setDurum] = useState<"cizgi" | "hazir" | "yok">("cizgi"), az = useAzHareket();
  const kap = useRef<HTMLDivElement>(null), kadraj = useRef<HTMLDivElement>(null), etiket = useRef<(HTMLSpanElement | null)[]>([]);
  const sahne = useRef<HeroSahnesi | null>(null), sonOlcu = useRef(olcu);
  const sinir = OLCU_SINIRLARI.gardirop, degisti = olcu.en !== ilk.en || olcu.boy !== ilk.boy;

  // Üç boyut motoru ayrı pakettir: sayfa yüklendikten sonra, tarayıcı boştayken iner.
  useEffect(() => {
    let bitti = false, bekle = 0, bos = 0;
    const yukle = async () => {
      try {
        const { heroKur } = await import("@/lib/hero/sahne");
        if (bitti || !kap.current || !kadraj.current) return;
        const sh = await heroKur({ kap: kap.current, kadraj: kadraj.current, etiketler: etiket.current.filter((e) => e !== null), azHareket: az, ...sonOlcu.current, kayip: (k) => setDurum(k ? "yok" : "hazir") });
        if (bitti) { sh.birak(); return; }
        sahne.current = sh;
        // Işık çizgileri tamamlanmadan ahşap başlamasın
        bekle = window.setTimeout(() => { sh.olcu(sonOlcu.current.en, sonOlcu.current.boy); sh.basla(); setDurum("hazir"); }, az ? 0 : Math.max(0, CIZGI_SURESI - performance.now()));
      } catch { if (!bitti) setDurum("yok"); } // WebGL yok ya da dosya indirilemedi
    };
    const basla = () => { if ("requestIdleCallback" in window) bos = requestIdleCallback(() => void yukle(), { timeout: 1500 }); else bekle = setTimeout(yukle, 300) as unknown as number; };
    if (document.readyState === "complete") basla(); else window.addEventListener("load", basla, { once: true });
    return () => {
      bitti = true;
      window.removeEventListener("load", basla);
      clearTimeout(bekle);
      if (bos) cancelIdleCallback(bos);
      sahne.current?.birak(); sahne.current = null;
    };
  }, [az]);
  useEffect(() => { sonOlcu.current = olcu; sahne.current?.olcu(olcu.en, olcu.boy); }, [olcu]);

  const hazir = durum === "hazir", yedek = durum === "yok";
  return (
    <section aria-labelledby="hero-b" className="relative overflow-clip">
      {/* Üç boyut gelene kadar aynı duvarın sade hâli */}
      <div aria-hidden className="absolute inset-0">
        <div className="cita absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,#000_60%,transparent_92%)]" />
        <div className={`absolute inset-0 bg-[radial-gradient(42%_58%_at_72%_50%,rgb(255_160_60/0.30),transparent_75%)] max-lg:bg-[radial-gradient(95%_30%_at_50%_64%,rgb(255_160_60/0.30),transparent_75%)] transition-opacity duration-1000 ${yedek ? "" : "opacity-25"}`} />
        <div ref={kap} className={`absolute inset-0 bg-gece transition-opacity duration-500 ${hazir ? "" : "opacity-0"}`} />
        {/* Metnin arkasında duvar hep koyu kalır */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(26_17_11/0.9),rgb(26_17_11/0.55)_38%,transparent_58%)] max-lg:bg-[linear-gradient(to_bottom,rgb(26_17_11/0.92),rgb(26_17_11/0.6)_38%,transparent_55%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_top,var(--color-gece),transparent)]" />
      </div>

      <div className="sar relative grid items-center gap-x-6 pt-24 lg:min-h-[min(calc(100svh-7rem),52rem)] lg:grid-cols-[minmax(0,11fr)_minmax(0,13fr)] lg:pt-20">
        <div className="@container lg:pb-6">
          <h1 id="hero-b" className="olcu-baslik">
            {SATIRLAR.map(([m, g], i) => <span key={m} style={{ fontStretch: `${g}%` }}>{m}{i < SATIRLAR.length - 1 && " "}</span>)}
          </h1>
          <p className="mt-6 max-w-[42ch] text-kum lg:text-[1.125rem]">
            TV ünitesinden mutfağa, duvar panelinden merdivene; istediğiniz ölçüde, istediğiniz tasarımda yapıyoruz. Ölçüyü yerinde biz alıyoruz.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#teklif" className="dugme max-sm:flex-auto max-sm:px-3">Ücretsiz keşif iste</a>
            <a href="#calismalar" className="dugme cizgi max-sm:flex-auto max-sm:px-3">Çalışmalara bak</a>
          </div>
        </div>

        <div role="img" aria-label={`${olcu.en} cm eninde, ${olcu.boy} cm boyunda, içi LED ışıklı ceviz gardırop`} className="mx-auto w-full max-w-[34rem] max-lg:mt-4 lg:max-w-[min(100%,calc((100svh-9rem)*1.12),50rem)]">
          <div ref={kadraj} data-durum={durum} className="hero-kadraj relative aspect-[1.12]">
            <div className={`absolute inset-0 transition-opacity duration-700 ${durum === "cizgi" ? "" : "opacity-0"}`}>{cizgi}</div>
            {yedek && (degisti ? <Suspense><HeroYedek {...olcu} /></Suspense>
              // eslint-disable-next-line @next/next/no-img-element -- yalnızca WebGL yokken istenen tek boyutlu dosya
              : <img src={yol("/hero-dolap.webp")} alt="" className="absolute inset-0 size-full hero-yedek" />)}
            <noscript>
              {/* eslint-disable-next-line @next/next/no-img-element -- betik kapalıyken gösterilen durağan hâl */}
              <img src={yol("/hero-dolap.webp")} alt="" className="absolute inset-0 size-full hero-yedek" />
            </noscript>
            {!(yedek && degisti) && [`${olcu.en} cm`, `${olcu.boy} cm`].map((m, i) => (
              <span key={i} ref={(el) => { etiket.current[i] = el; }} style={etiketYeri[i]} className="hc-etiket absolute -translate-1/2 whitespace-nowrap rounded-[6px] bg-gece/85 px-2 text-[0.9375rem] font-semibold text-isik">{m}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="sar relative pb-14 max-lg:mt-2 lg:-mt-2">
        <div role="group" aria-label="Dolabı kendi ölçünüze getirin" className="cam grid items-center gap-x-8 gap-y-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto] lg:px-7">
          <Surgu id="c-en" ad="En" deger={olcu.en} sinir={sinir.en} degis={(en) => setOlcu((o) => ({ ...o, en }))} />
          <Surgu id="c-boy" ad="Boy" deger={olcu.boy} sinir={sinir.boy} degis={(boy) => setOlcu((o) => ({ ...o, boy }))} />
          <button type="button" className="dugme" onClick={() => teklifDoldur({ hizmet: "Gardırop ve giyinme odası", en: olcu.en, boy: olcu.boy })}>Bu ölçüyle teklif al</button>
          <Link href="/tasarla" className="dugme cizgi">Dolabını 3D tasarla<Ikon ad="kup" /></Link>
        </div>
      </div>
    </section>
  );
}
