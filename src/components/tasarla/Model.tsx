"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useAzHareket } from "@/lib/kancalar";
import { cm } from "@/lib/tasarim/bicim";
import { metinOzeti } from "@/lib/tasarim/motor";
import type { Gorunum, Sahne } from "@/lib/tasarim/sahne";
import type { Sonuc } from "@/lib/tasarim/turler";
import { Ikon } from "../Ikon";
import { OnCizim } from "./OnCizim";

const GORUNUMLER: { id: Gorunum; ad: string }[] = [
  { id: "kapali", ad: "Kapalı" },
  { id: "acik", ad: "Kapaklar açık" },
  { id: "kapaksiz", ad: "Kapaksız" },
];

export function Model({ s }: { s: Sonuc }) {
  const kap = useRef<HTMLDivElement>(null), etiket = useRef<(HTMLSpanElement | null)[]>([]), sahne = useRef<Sahne | null>(null);
  const sonS = useRef(s);
  const [durum, setDurum] = useState<"yukleniyor" | "hazir" | "yok">("yukleniyor"), [gorunum, setGorunum] = useState<Gorunum>("kapali");
  const sonG = useRef(gorunum), az = useAzHareket();

  // Üç boyut motoru ayrı pakettir, yalnızca burada yüklenir.
  useEffect(() => {
    let bitti = false;
    import("@/lib/tasarim/sahne").then(({ sahneKur }) => {
      if (bitti || !kap.current) return;
      const sh = sahneKur(kap.current, etiket.current.filter((e) => e !== null), { azHareket: az, kayip: (k) => setDurum(k ? "yok" : "hazir") });
      sahne.current = sh;
      sh.guncelle(sonS.current);
      sh.gorunum(sonG.current);
      setDurum("hazir");
    }).catch(() => { if (!bitti) setDurum("yok"); }); // WebGL yok ya da dosya indirilemedi
    return () => { bitti = true; sahne.current?.birak(); sahne.current = null; };
  }, [az]);
  useEffect(() => { sonS.current = s; sahne.current?.guncelle(s); }, [s]);
  useEffect(() => { sonG.current = gorunum; sahne.current?.gorunum(gorunum); }, [gorunum]);

  const tus = (e: KeyboardEvent) => {
    const sh = sahne.current;
    if (!sh || e.ctrlKey || e.metaKey || e.altKey) return;
    const is: Record<string, () => void> = {
      ArrowLeft: () => sh.dondur(-0.15, 0), ArrowRight: () => sh.dondur(0.15, 0), ArrowUp: () => sh.dondur(0, -0.1), ArrowDown: () => sh.dondur(0, 0.1),
      "+": () => sh.yakinlastir(0.87), "-": () => sh.yakinlastir(1.15), Home: () => sh.sifirla(),
    };
    if (is[e.key]) { e.preventDefault(); is[e.key](); }
  };
  const hazir = durum === "hazir", [ana, ust] = s.kutular;
  const etiketler = [`En ${cm(ana.en)} cm`, `Derinlik ${cm(ana.derinlik)} cm`, `Boy ${cm(ana.boy)} cm`, ust ? `Üst ${cm(ust.boy)} cm` : ""];
  const dugme = "flex size-11 items-center justify-center rounded-[10px] border border-krem/45 bg-gece/70 transition-colors hover:border-krem hover:bg-gece";

  return (
    <div className="relative size-full">
      <div
        ref={kap} data-durum={durum} role="group" tabIndex={hazir ? 0 : undefined} onKeyDown={tus}
        aria-label={`3D model: ${metinOzeti(s)}.${hazir ? " Ok tuşlarıyla döndürün, artı ve eksiyle yakınlaştırın." : ""}`}
        className={`relative size-full overflow-hidden focus-visible:!outline-offset-[-4px] ${hazir ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
        <div aria-hidden className={`pointer-events-none absolute inset-0 text-[0.875rem] font-semibold text-isik ${hazir ? "" : "hidden"}`}>
          {etiketler.map((e, i) => (
            <span key={i} ref={(el) => { etiket.current[i] = el; }} className="olcu-etiket invisible absolute left-0 top-0 whitespace-nowrap max-lg:text-[0.875rem] rounded-[6px] bg-gece/85 px-2 py-0.5 leading-snug">{e}</span>
          ))}
        </div>
        {!hazir && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-5 pb-4 pt-16">
            <OnCizim s={s} olculu className="min-h-0 w-full flex-1" />
            <p role="status" className="text-center text-[0.9375rem] text-kum">
              {durum === "yok" ? "Bu tarayıcıda 3D görünüm açılamadı. Önden çizim gösteriliyor; ölçü, tutar ve teklif çalışmaya devam eder." : "3D model hazırlanıyor"}
            </p>
          </div>
        )}
      </div>
      <div className={`sahne-arac pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 pb-3 lg:px-6 lg:pb-6 ${hazir ? "" : "invisible"}`}>
        <fieldset className="pointer-events-auto min-w-0">
          <legend className="sr-only">Modelin görünümü</legend>
          <div className="flex [&>label:first-child>span]:rounded-l-[10px] [&>label:last-child>span]:rounded-r-[10px]">
            {GORUNUMLER.map((g) => (
              <label key={g.id} className="relative -mr-px">
                <input type="radio" name="gorunum" value={g.id} checked={gorunum === g.id} onChange={() => setGorunum(g.id)} className="peer absolute inset-0 size-full cursor-pointer opacity-0" />
                <span className="flex min-h-11 items-center whitespace-nowrap border border-krem/45 bg-gece/70 px-2.5 text-[0.9375rem] transition-colors peer-checked:border-amber peer-checked:bg-amber peer-checked:font-semibold peer-checked:text-gece peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-isik sm:px-3.5">{g.ad}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="pointer-events-auto flex gap-2">
          <button type="button" aria-label="Uzaklaştır" title="Uzaklaştır" onClick={() => sahne.current?.yakinlastir(1.2)} className={`${dugme} max-sm:hidden`}><Ikon ad="eksi" /></button>
          <button type="button" aria-label="Yakınlaştır" title="Yakınlaştır" onClick={() => sahne.current?.yakinlastir(0.83)} className={`${dugme} max-sm:hidden`}><Ikon ad="arti" /></button>
          <button type="button" aria-label="Görünümü sıfırla" title="Görünümü sıfırla" onClick={() => sahne.current?.sifirla()} className={dugme}><Ikon ad="sifirla" /></button>
        </div>
      </div>
    </div>
  );
}
