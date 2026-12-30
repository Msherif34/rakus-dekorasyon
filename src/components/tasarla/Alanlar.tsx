"use client";
import type { ReactNode } from "react";
import type { Sinir } from "@/tasarim-ayarlari";
import type { Sayi } from "@/lib/tasarim/turler";
import { Ikon } from "../Ikon";

const ODAK = "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-isik";

export function Adim({ no, ad, children }: { no: number; ad: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`adim-${no}`} className="border-t border-krem/15 py-8">
      <h2 id={`adim-${no}`} className="mb-5 !text-[1.625rem]">{no}. {ad}</h2>
      <div className="grid gap-6">{children}</div>
    </section>
  );
}

/** Ölçü: sayı alanı + kaydırıcı. metin yazılan ham değer, deger modelde geçerli olan son ölçüdür. */
export function OlcuAlani({ id, ad, metin, deger, sinir, hata, yaz }: { id: string; ad: string; metin: string; deger: number; sinir: Sinir; hata: string; yaz: (metin: string) => void }) {
  const [a, b] = sinir;
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="font-semibold">{ad} <span id={`${id}-sinir`} className="block text-[0.9375rem] font-normal text-kum">{a} ile {b} cm arası</span></label>
        <span className="relative w-32 flex-none">
          <input
            id={id} data-olcu type="text" inputMode="decimal" autoComplete="off" value={metin} onChange={(e) => yaz(e.target.value)}
            aria-invalid={hata ? true : undefined} aria-describedby={`${id}-sinir${hata ? ` ${id}-hata` : ""}`} className="alan-kutu !pr-11 text-right text-[1.1875rem] font-semibold"
          />
          <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-kum">cm</span>
        </span>
      </div>
      <input
        type="range" min={a} max={b} step={1} value={deger} onChange={(e) => yaz(e.target.value)} aria-label={`${ad} kaydırıcısı`} aria-valuetext={`${deger} santimetre`}
        className="surgu mt-1" style={{ "--dolu": `${((deger - a) / (b - a)) * 100}%` } as React.CSSProperties}
      />
      {hata && <p id={`${id}-hata`} role="alert" className="hata">{hata}</p>}
    </div>
  );
}

/** Eksi / artı düğmeli sayı. Elle değiştirilmediyse öneriyi izler. */
export function Sayac({ id, ad, s, elle, not, degis }: { id: string; ad: string; s: Sayi; elle: boolean; not?: string; degis: (n: number | null) => void }) {
  const d = "flex size-12 items-center justify-center transition-colors enabled:hover:bg-krem/10 disabled:text-krem/35 disabled:cursor-not-allowed";
  return (
    <div role="group" aria-labelledby={id}>
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0"><span id={id} className="font-semibold">{ad}</span>{not && <span className="block text-[0.9375rem] leading-snug text-kum">{not}</span>}</div>
        <div className="flex flex-none items-center rounded-[10px] border-[1.5px] border-krem/45 bg-krem/5">
          <button type="button" className={d} disabled={s.deger <= s.enAz} onClick={() => degis(s.deger - 1)} aria-label={`${ad}, azalt`}><Ikon ad="eksi" /></button>
          <output aria-live="polite" className="w-9 text-center text-[1.1875rem] font-semibold">{s.deger}</output>
          <button type="button" className={d} disabled={s.deger >= s.enCok} onClick={() => degis(s.deger + 1)} aria-label={`${ad}, artır`}><Ikon ad="arti" /></button>
        </div>
      </div>
      {elle && s.deger !== s.oneri && (
        <button type="button" onClick={() => degis(null)} className="flex min-h-11 items-center text-[0.9375rem] font-semibold text-isik underline">Önerilen sayıya dön ({s.oneri})</button>
      )}
    </div>
  );
}

export type Secim<T extends string> = { id: T; ad: string; renk?: string; kapali?: boolean };
/** Tek seçimli düğme sırası (radyo). renk verilirse örnek kare gösterir. */
export function Secenekler<T extends string>({ ad, isim, liste, secili, sec, not, sutun = "" }: { ad: string; isim: string; liste: Secim<T>[]; secili: T; sec: (id: T) => void; not?: string; sutun?: string }) {
  return (
    <fieldset className="min-w-0" aria-describedby={not ? `${isim}-not` : undefined}>
      <legend className="mb-2 font-semibold">{ad}</legend>
      <div className={`grid gap-2 ${sutun || "grid-cols-2"}`}>
        {liste.map((o) => (
          <label key={o.id} className="relative">
            <input type="radio" name={isim} value={o.id} checked={secili === o.id} disabled={o.kapali} onChange={() => sec(o.id)} className="peer absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed" />
            <span className={`flex h-full min-h-12 items-center gap-3 rounded-[10px] border-[1.5px] border-krem/45 bg-krem/5 px-3 py-2 leading-tight transition-colors peer-checked:border-amber peer-checked:bg-amber/15 peer-checked:font-semibold peer-disabled:border-krem/15 peer-disabled:bg-transparent peer-disabled:text-krem/50 ${ODAK}`}>
              {o.renk && <span aria-hidden className="size-8 flex-none rounded-[2px] border border-krem/25" style={{ background: o.renk }} />}
              {o.ad}
            </span>
          </label>
        ))}
      </div>
      {not && <p id={`${isim}-not`} className="mt-2 text-[0.9375rem] text-kum">{not}</p>}
    </fieldset>
  );
}
