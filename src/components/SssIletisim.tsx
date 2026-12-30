import type { ReactNode } from "react";
import { ADRES, HARITA, RAKUS, WA_GENEL } from "@/config";
import { Ikon } from "./Ikon";

/** Değer boşsa noktalı altı çizili yer tutucu yazar. */
function Bilgi({ deger, yer }: { deger: string; yer: string }) {
  return deger ? <>{deger}</> : <span className="yer" title="Yer tutucu: gerçek bilgi eklenecek">{yer}</span>;
}
const b = RAKUS.bekleyen;
const SORULAR: [string, ReactNode][] = [
  ["Keşif gerçekten ücretsiz mi?", <>Yerinde ölçü alınması ve ilk görüşme için ücret istenmez{!b.ucretsizKesifOnaylandi && <> <span className="yer">[İşletme onaylayacak]</span></>}. Hizmet verilen bölge: <Bilgi deger={b.hizmetBolgesi} yer="[Hizmet bölgesi]" />.</>],
  ["Fiyat nasıl belirleniyor?", "Ölçü, malzeme, kapak tipi ve aksesuar fiyatı belirler. Formdaki ölçülerle ön fikir verilir, kesin teklif keşiften sonra yazılı iletilir."],
  ["Kaç günde teslim ediyorsunuz?", <>İşin büyüklüğüne ve boya, cila durumuna göre değişir. Ortalama süre: <Bilgi deger={b.teslimSuresi} yer="[Teslim süresi]" />. Montaj günü sizin onayınızla kesinleşir.</>],
  ["Kendi çizimimi ya da beğendiğim bir fotoğrafı getirebilir miyim?", "Getirin. Fotoğraftaki işi sizin duvarınızın ölçüsüne uyarlarız."],
  ["Ölçüyü yanlış alırsam ne olur?", "Sizin yazdığınız ölçü yalnızca ön fikir içindir. Üretim, keşifte bizim aldığımız ölçüyle yapılır."],
  ["Garanti ve ödeme koşulları nedir?", <><Bilgi deger={b.garanti} yer="[Garanti süresi]" />, <Bilgi deger={b.odeme} yer="[Ödeme koşulları]" />.{!(b.garanti && b.odeme) && " Bu bilgiler yayından önce işletmeyle netleştirilecek."}</>],
];

export function Sss() {
  return (
    <section id="sss" aria-labelledby="sss-b" className="bolum">
      <div className="sar grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <h2 id="sss-b">Sık sorulanlar</h2>
        <div className="border-b border-krem/15">
          {SORULAR.map(([s, c]) => (
            <details key={s} className="sss border-t border-krem/15">
              <summary className="flex min-h-16 items-center justify-between gap-6 py-4 text-[1.125rem] font-semibold leading-snug transition-colors hover:text-isik">{s}<Ikon ad="arti" className="arti size-6 text-isik" /></summary>
              <p className="max-w-[64ch] pb-6 pr-10">{c}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Iletisim() {
  return (
    <section data-wa-gizle id="iletisim" aria-labelledby="ile-b" className="relative bg-kahve">
      <div className="grid lg:grid-cols-2">
        <div className="bolum px-[max(1.25rem,calc((100vw-80rem)/2))] lg:pr-14">
          <h2 id="ile-b">İletişim</h2>
          <div>
            <ul className="mt-8 text-[1.125rem]">
              <li className="flex items-start gap-4 border-t border-krem/20 py-4"><Ikon ad="tel" className="mt-0.5 size-6 text-isik" /><span>{RAKUS.telefon ? <a href={`tel:${RAKUS.telefon.replace(/\s/g, "")}`} className="underline">{RAKUS.telefon}</a> : <Bilgi deger="" yer="0 5XX XXX XX XX" />}</span></li>
              <li className="flex items-start gap-4 border-t border-krem/20 py-4"><Ikon ad="yer" className="mt-0.5 size-6 text-isik" /><span>{ADRES}</span></li>
              <li className="flex items-start gap-4 border-t border-krem/20 py-4"><Ikon ad="saat" className="mt-0.5 size-6 text-isik" /><span><Bilgi deger={RAKUS.saatler} yer="[Çalışma saatleri]" /></span></li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={WA_GENEL} target="_blank" rel="noopener" className="dugme"><Ikon ad="wa" />WhatsApp’tan yaz</a>
              <a href={RAKUS.instagram.url} target="_blank" rel="noopener" className="dugme cizgi"><Ikon ad="ig" />Instagram</a>
            </div>
          </div>
        </div>
        <div className="relative min-h-[22rem] overflow-hidden bg-[#20150d]">
          <svg role="img" aria-label="Harita yer tutucusu, gerçek konumu göstermez" viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
            <path d="M430 0q-30 130 60 210t110 170H600V0z" fill="#2b1c12" />
            <g stroke="#54392a" fill="none"><path strokeWidth="20" d="M-10 250Q180 210 300 235T610 150M210-10Q240 160 180 390" /><path strokeWidth="9" d="M-10 90L230 120 430 60M70-10L90 390M330-10L300 235 340 390M0 330L340 320 600 300M420 60L450 390" /></g>
          </svg>
          <span aria-hidden className="absolute left-1/2 top-[44%] size-5 -translate-1/2"><i className="absolute inset-0 rounded-full bg-isik [animation:nabiz_2.6s_ease-out_infinite]" /><i className="absolute inset-0 rounded-full border-4 border-gece bg-isik" /></span>
          <p className="absolute left-5 top-5 rounded-[8px] bg-gece px-3 py-1.5 text-sm">Temsili harita</p>
          <a href={HARITA} target="_blank" rel="noopener" className="dugme absolute bottom-6 left-5"><Ikon ad="yer" />Yol tarifi al</a>
        </div>
      </div>
    </section>
  );
}
