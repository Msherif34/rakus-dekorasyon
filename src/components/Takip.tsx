"use client";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ASAMALAR, SIPARISLER, siparisNo, tarihYaz, type Montaj } from "@/lib/siparisler";
import { YUMUSAK } from "@/lib/hareket";
import { Ikon } from "./Ikon";

function bul(deger: string) {
  const no = siparisNo(deger);
  if (no && SIPARISLER[no]) return { no, hata: "" };
  return {
    no: null,
    hata: !deger.trim() ? "Sipariş numaranızı yazın."
      : no ? `${no} numaralı bir sipariş bulamadık. Numarayı kontrol edin ya da bize yazın.`
        : "Sipariş numarası RK-1024 biçiminde olmalı.",
  };
}
const yarin = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const METIN: Record<Montaj["durum"], [string, string]> = {
  "onay-bekliyor": ["Montaj tarihiniz", "Bu gün size uyuyor mu? Uymuyorsa başka bir gün önerin."],
  onayli: ["Montaj tarihiniz onaylandı", "Ekip bu tarihte kapınızda olacak."],
  oneri: ["Önerdiğiniz tarih", "Öneriniz atölyeye iletilecek; kesinleşince burada görünecek."],
  tahmini: ["Tahmini montaj tarihi", "Boya ve cila bitince tarih onayınıza açılır."],
  tamamlandi: ["Montaj yapıldı", "İşiniz teslim edildi. İyi günlerde kullanın."],
};

function MontajKutusu({ m, degis }: { m: Montaj; degis: (m: Montaj | null) => void }) {
  const [form, setForm] = useState(false), [hata, setHata] = useState("");
  const baslik = useRef<HTMLHeadingElement>(null), tarih = useRef<HTMLInputElement>(null);
  const [ad, aciklama] = METIN[m.durum], degisti = m.durum === "onayli" || m.durum === "oneri";
  const uygula = (y: Montaj | null) => { setForm(false); setHata(""); degis(y); baslik.current?.focus({ preventScroll: true }); };
  const oner = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const v = new FormData(e.currentTarget), t = String(v.get("tarih"));
    if (!t || t < yarin()) { setHata(t ? "Yarından itibaren bir gün seçin." : "Size uyan günü seçin."); tarih.current?.focus(); return; }
    uygula({ tarih: t, saat: String(v.get("saat")), durum: "oneri" });
  };
  return (
    <section aria-labelledby="m-baslik" className="relative overflow-hidden rounded-[2px] bg-[#573521] p-6 sm:p-8">
      <motion.div aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_0%,rgb(255_160_60/0.32),transparent)]" initial={false} animate={{ opacity: m.durum === "onayli" ? 1 : 0.35 }} transition={{ duration: 0.8 }} />
      <div className="relative">
        <h2 id="m-baslik" ref={baslik} tabIndex={-1} className="!text-[1.25rem] !font-semibold !tracking-normal [font-stretch:100%]">{ad}</h2>
        <motion.div key={m.durum + m.tarih} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: YUMUSAK }}>
          <p className="mt-3 genis text-[clamp(1.75rem,1.4rem+1.4vw,2.375rem)] leading-tight">{tarihYaz(m.tarih, true)}</p>
          {m.saat && <p className="mt-2 text-[1.125rem] font-semibold">Saat {m.saat}</p>}
          <p className="mt-3 text-[#eadccb]">{aciklama}</p>
        </motion.div>
        {m.durum === "onay-bekliyor" && (
          <div className="mt-6 grid gap-3">
            <button type="button" className="dugme" onClick={() => uygula({ ...m, durum: "onayli" })}><Ikon ad="tik" />Montaj tarihini onayla</button>
            <button type="button" className="dugme cizgi" aria-expanded={form} aria-controls="oneri-form" onClick={() => setForm(!form)}>Başka tarih öner</button>
          </div>
        )}
        <AnimatePresence>
          {form && (
            <motion.form id="oneri-form" noValidate onSubmit={oner} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="mt-5 grid gap-2">
              <label htmlFor="o-tarih" className="font-semibold">Size uyan gün</label>
              <input ref={tarih} autoFocus id="o-tarih" name="tarih" type="date" min={yarin()} aria-invalid={hata ? true : undefined} aria-describedby="o-hata" className="alan-kutu" />
              <p id="o-hata" role="alert" className="hata">{hata}</p>
              <label htmlFor="o-saat" className="mt-2 font-semibold">Saat aralığı</label>
              <select id="o-saat" name="saat" className="alan-kutu"><option>10.00 - 13.00</option><option>13.00 - 16.00</option><option>16.00 - 19.00</option></select>
              <button className="dugme mt-3">Tarihi öner</button>
            </motion.form>
          )}
        </AnimatePresence>
        {degisti && <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4"><p className="text-[0.9375rem]">Demo: gerçek bildirim gönderilmedi.</p><button type="button" onClick={() => uygula(null)} className="min-h-11 font-semibold underline">Geri al</button></div>}
      </div>
    </section>
  );
}

function Sonuc({ no, montaj, degis }: { no: string; montaj: Montaj; degis: (m: Montaj | null) => void }) {
  const s = SIPARISLER[no], bitti = s.asama > 5;
  const durum = bitti ? "Teslim edildi" : s.asama === 4 ? "Montaja hazır" : `Şu an: ${ASAMALAR[s.asama].ad}`;
  return (
    <motion.div key={no} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: YUMUSAK }}>
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5 border-b border-krem/15 pb-8">
        <h2 id="s-baslik" tabIndex={-1}>{s.is}</h2>
        <dl className="flex flex-wrap gap-x-10 gap-y-3">{[["Sipariş", no], ["Ölçü", s.olcu], ["Durum", durum]].map(([a, d]) => <div key={a}><dt className="text-[0.9375rem] text-kum">{a}</dt><dd className="font-semibold">{d}</dd></div>)}</dl>
      </div>
      <div className="mt-10 grid items-start gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="lg:sticky lg:top-28 lg:order-2"><MontajKutusu m={montaj} degis={degis} /></div>
        <section aria-label="Aşamalar">
          <ol className="relative">
            <span aria-hidden className="absolute bottom-8 left-[0.9375rem] top-4 w-0.5 bg-krem/15" />
            <motion.span aria-hidden className="absolute bottom-8 left-[0.9375rem] top-4 w-0.5 bg-amber origin-top" initial={{ scaleY: 0 }} animate={{ scaleY: Math.min(1, s.asama / 5) }} transition={{ duration: 1.6, delay: 0.25, ease: YUMUSAK }} />
            {ASAMALAR.map((a, i) => {
              const hal = i < s.asama ? "bitti" : i === s.asama ? "simdi" : "sirada";
              return (
                <motion.li key={a.ad} aria-current={hal === "simdi" ? "step" : undefined} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.15 + i * 0.12, ease: YUMUSAK }} className="relative pb-9 pl-14 last:pb-0">
                  <span aria-hidden className={`absolute left-0 top-0 grid size-8 place-items-center rounded-full border-2 ${hal === "bitti" ? "border-amber bg-amber text-gece" : hal === "simdi" ? "border-amber bg-gece" : "border-krem/45 bg-gece"}`}>
                    {hal === "bitti" ? <Ikon ad="tik" className="size-5 [stroke-width:2.2]" /> : hal === "simdi" && <i className="size-3 rounded-full bg-amber" />}
                  </span>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4"><h3>{a.ad}</h3><span className={`text-[0.9375rem] font-semibold ${hal === "simdi" ? "text-isik" : "text-kum"}`}>{hal === "bitti" ? "Tamamlandı" : hal === "simdi" ? (i === 4 ? (montaj.durum === "onayli" ? "Tarih onaylandı" : "Tarih onayı") : "Sürüyor") : "Sırada"}</span></div>
                  <time dateTime={s.tarihler[i]} className="text-[0.9375rem] text-kum">{hal !== "bitti" && "Planlanan: "}{tarihYaz(s.tarihler[i])}</time>
                  <p className="mt-1.5">{hal === "bitti" ? a.bitti : a.acik}</p>
                  <p className="mt-3 flex min-h-14 items-center gap-3 rounded-[4px] border border-dashed border-krem/45 px-4 py-2 text-[0.9375rem] text-kum"><Ikon ad="kamera" />{hal === "sirada" || (hal === "simdi" && i === 4) ? "Aşama başlayınca fotoğraf eklenecek" : `${a.ad} fotoğrafı (yer tutucu)`}</p>
                </motion.li>
              );
            })}
          </ol>
        </section>
      </div>
    </motion.div>
  );
}

export function TakipEkrani({ ilk }: { ilk: string | null }) {
  const [deger, setDeger] = useState(ilk ?? "");
  const [sonuc, setSonuc] = useState(() => (ilk === null ? { no: null, hata: "" } : bul(ilk)));
  const [montajlar, setMontajlar] = useState<Record<string, Montaj>>({});
  const alan = useRef<HTMLInputElement>(null), odak = useRef(false);
  const no = sonuc.no;
  useEffect(() => {
    if (!odak.current || !no) return;
    odak.current = false;
    document.getElementById("s-baslik")?.focus();
  }, [no, sonuc]);
  const ara = (v: string) => {
    const s = bul(v);
    odak.current = true;
    setDeger(s.no ?? v);
    setSonuc(s);
    if (!s.no) alan.current?.focus();
  };
  return (
    <>
      <div className="relative overflow-clip">
        <div aria-hidden className="cita absolute inset-0" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_90%_at_80%_100%,rgb(255_160_60/0.32),transparent_70%)]" />
        <div className="sar relative grid items-end gap-x-16 gap-y-9 pb-12 pt-32 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pb-16 lg:pt-40">
          <div>
            <h1 className="text-[clamp(2.5rem,1.4rem+4vw,4.5rem)]">Mobilyanız hangi aşamada?</h1>
            <p className="mt-5 max-w-[52ch] text-kum"><strong className="mr-1 rounded-[6px] bg-isik px-2 py-0.5 text-gece">Demo</strong> Buradaki siparişler örnektir, hiçbir bilgi atölyeye iletilmez.</p>
          </div>
          <form noValidate onSubmit={(e) => { e.preventDefault(); ara(deger); }}>
            <label htmlFor="siparis-no" className="mb-2 block font-semibold">Sipariş numarası</label>
            <div className="flex gap-2 max-[22rem]:flex-col">
              <input ref={alan} id="siparis-no" value={deger} onChange={(e) => setDeger(e.target.value)} autoComplete="off" autoCapitalize="characters" placeholder="RK-1024" aria-invalid={sonuc.hata ? true : undefined} aria-describedby="takip-hata" className="alan-kutu min-w-0 flex-1" />
              <button className="dugme">Durumu gör</button>
            </div>
            <p id="takip-hata" role="alert" className="hata mt-2">{sonuc.hata}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 text-[0.9375rem]">Örnekler: {Object.keys(SIPARISLER).map((n) => <button key={n} type="button" onClick={() => ara(n)} className="min-h-11 font-semibold underline underline-offset-4 hover:text-isik">{n}</button>)}</p>
          </form>
        </div>
        <div aria-hidden className="led-cizgi relative h-0.5" />
      </div>
      <div className="sar py-14 md:py-20">
        {no ? <Sonuc key={no} no={no} montaj={montajlar[no] ?? SIPARISLER[no].montaj} degis={(m) => setMontajlar((o) => { const y = { ...o }; if (m) y[no] = m; else delete y[no]; return y; })} />
          : <p className="max-w-[52ch] py-10 text-[1.125rem] text-kum">Numaranızı yazınca aşamalar, tarihler ve montaj günü burada görünür.</p>}
      </div>
    </>
  );
}

export function TakipAdresten() {
  const no = useSearchParams().get("no");
  return <TakipEkrani key={no} ilk={no} />;
}
