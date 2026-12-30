"use client";
import { useState, type MouseEvent } from "react";
import { FIYAT, IMALAT, KULPLAR, OLCU_SINIRLARI, RENKLER, UST_DOLAP, type KulpId, type RenkId, type Sinir, type TipId } from "@/tasarim-ayarlari";
import { cm, olcuYaz, tl } from "@/lib/tasarim/bicim";
import { olcuOku } from "@/lib/tasarim/dogrula";
import { aralikYaz, fiyatla } from "@/lib/tasarim/fiyat";
import { teklifBaglantisi } from "@/lib/tasarim/mesaj";
import { metinOzeti, say, uret, yeniTasarim } from "@/lib/tasarim/motor";
import { TIPLER } from "@/lib/tasarim/tipler";
import type { KapakTipi, Tasarim } from "@/lib/tasarim/turler";
import { Ikon } from "../Ikon";
import { Adim, OlcuAlani, Sayac, Secenekler } from "./Alanlar";
import { Model } from "./Model";
import { OnCizim } from "./OnCizim";

type OlcuAdi = "en" | "boy" | "derinlik" | "ustBoy" | "ustDerinlik";
type Metinler = Record<OlcuAdi, string>;
const TIP_LISTESI = Object.values(TIPLER);
const KUCUK = Object.fromEntries(TIP_LISTESI.map((t) => [t.id, uret({ ...yeniTasarim(t.id), kulp: "kulpsuz" })]));
const yazi = (n: number) => String(n).replace(".", ",");
const metinle = (t: Tasarim): Metinler => ({ en: yazi(t.en), boy: yazi(t.boy), derinlik: yazi(t.derinlik), ustBoy: yazi(t.ustBoy), ustDerinlik: yazi(t.ustDerinlik) });

/** Tasarım ve ondan üretilenler birlikte saklanır: yalnızca tasarım değişince yeniden hesaplanır. */
function hesapla(t: Tasarim) {
  const s = uret(t);
  return { t, s, tutar: fiyatla(s) };
}

export function Tasarla() {
  const [{ t, s, tutar }, setHal] = useState(() => hesapla(yeniTasarim("gardirop"))), [metin, setMetin] = useState<Metinler>(() => metinle(yeniTasarim("gardirop")));
  const tip = TIPLER[t.tip], o = OLCU_SINIRLARI[t.tip];

  const alanlar: { k: OlcuAdi; ad: string; sinir: Sinir; ornek: number }[] = [
    { k: "en", ad: "En", sinir: o.en, ornek: o.varsayilan.en },
    { k: "boy", ad: "Boy", sinir: o.boy, ornek: o.varsayilan.boy },
    { k: "derinlik", ad: "Derinlik", sinir: o.derinlik, ornek: o.varsayilan.derinlik },
  ];
  const ustAlanlar: typeof alanlar = t.ustDolap && tip.ustDolapOlur ? [
    { k: "ustBoy", ad: "Üst dolap boyu", sinir: UST_DOLAP.boy, ornek: UST_DOLAP.varsayilan.boy },
    { k: "ustDerinlik", ad: "Üst dolap derinliği", sinir: UST_DOLAP.derinlik, ornek: UST_DOLAP.varsayilan.derinlik },
  ] : [];
  const hata = (a: (typeof alanlar)[number]) => olcuOku(metin[a.k], a.ad, a.sinir, a.ornek).hata;
  const hatali = [...alanlar, ...ustAlanlar].find(hata), gecerli = !hatali;

  const degis = (y: Partial<Tasarim>) => setHal((e) => hesapla({ ...e.t, ...y }));
  const tipSec = (id: TipId) => {
    const y = { ...yeniTasarim(id), renk: t.renk, kulp: t.kulp };
    setHal(hesapla(y));
    setMetin(metinle(y));
  };
  // Geçersiz yazıda metin görünür kalır, model son geçerli ölçüde durur.
  const olcuYazildi = (a: (typeof alanlar)[number], m: string) => {
    setMetin((e) => ({ ...e, [a.k]: m }));
    const { deger } = olcuOku(m, a.ad, a.sinir, a.ornek);
    if (deger !== null) degis({ [a.k]: deger });
  };
  // Kapatılan üst dolabın yarım kalmış ölçüsü geri açılınca hata olarak karşılamasın.
  const ustSec = (acik: boolean) => { degis({ ustDolap: acik }); setMetin((e) => ({ ...e, ustBoy: yazi(t.ustBoy), ustDerinlik: yazi(t.ustDerinlik) })); };
  const teklifTikla = (e: MouseEvent) => {
    if (!hatali) return;
    e.preventDefault();
    document.getElementById(`o-${hatali.k}`)?.focus();
  };

  const sec = s.secenekler, kapakN = say(s, "kapak"), surgu = s.kapakTipi === "surgulu", dar = t.en * 10 < IMALAT.surgulu.enAzEn;
  const uyarilar = s.uyarilar.filter((u) => u.tur === "uyari"), bilgiler = s.uyarilar.filter((u) => u.tur === "bilgi");
  const satirlar: [string, string][] = [
    ["Dış ölçü", olcuYaz(s.kutular[0])],
    ...s.kutular.slice(1).map((k): [string, string] => [k.ad, olcuYaz(k)]),
    ...s.icOlculer.map((i): [string, string] => [s.icOlculer.length > 1 ? `İç ölçü, ${i.ad.toLocaleLowerCase("tr")}` : "İç ölçü", olcuYaz(i)]),
    ["Kapak", `${kapakN} adet, ${surgu ? "sürgülü" : "menteşeli"}`],
    ["Bölme", `${sec.bolme.deger} adet`],
    ["Raf ve çekmece", `${sec.raf.deger} raf, ${sec.cekmece.deger} çekmece`],
    ["Renk ve kulp", `${RENKLER[t.renk].ad}, ${KULPLAR[s.kulp].ad.toLocaleLowerCase("tr")}`],
  ];
  const alanCiz = (a: (typeof alanlar)[number]) => (
    <OlcuAlani key={`${t.tip}-${a.k}`} id={`o-${a.k}`} ad={a.ad} metin={metin[a.k]} deger={t[a.k]} sinir={a.sinir} hata={hata(a)} yaz={(m) => olcuYazildi(a, m)} />
  );

  return (
    <div className="tasarla lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(25rem,30rem)]">
      <div className="sahne sticky top-[4.5rem] z-10 bg-gece">
        <Model s={s} />
        <a href="#ozet" className="absolute left-3 top-2 flex min-h-11 flex-col justify-center rounded-[12px] bg-gece/85 px-3 py-1.5 leading-tight lg:left-6 lg:top-5">
          <span className="text-[0.875rem] text-kum">Tahmini tutar</span>
          <span id="sahne-tutar" className="text-[1.0625rem] font-semibold lg:text-[1.375rem]">{gecerli ? aralikYaz(tutar) : "Ölçüyü düzeltin"}</span>
        </a>
      </div>

      <div className="cam relative mx-3 my-4 px-4 pb-10 pt-8 sm:px-8 lg:my-6 lg:ml-0 lg:mr-6">
        <h1 className="text-[clamp(2.125rem,1.7rem+1.6vw,2.875rem)]">Dolabını tasarla</h1>
        <p className="mb-8 mt-3 max-w-[46ch]">Ölçülerinizi girin, dolabı üç boyutlu görün, hazır mesajla teklif isteyin.</p>
        <p className="sr-only" role="status">{metinOzeti(s)}</p>

        <Adim no={1} ad="Tip">
          <fieldset className="min-w-0">
            <legend className="sr-only">Dolap tipi</legend>
            <div className="grid grid-cols-2 gap-2">
              {TIP_LISTESI.map((x) => (
                <label key={x.id} className="relative">
                  <input type="radio" name="tip" value={x.id} checked={t.tip === x.id} onChange={() => tipSec(x.id)} className="peer absolute inset-0 size-full cursor-pointer opacity-0" />
                  <span className="flex h-full flex-col rounded-[10px] border-[1.5px] border-krem/45 bg-krem/5 p-3 transition-colors peer-checked:border-amber peer-checked:bg-amber/15 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-isik">
                    <OnCizim s={KUCUK[x.id]} className="h-20 w-full" />
                    <span className="mt-3 font-semibold leading-tight">{x.ad}</span>
                    <span className="mt-1 text-[0.9375rem] leading-snug text-kum">{x.aciklama}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </Adim>

        <Adim no={2} ad="Ölçü">
          {alanlar.map(alanCiz)}
          {tip.ustDolapOlur && (
            <label className="flex min-h-12 cursor-pointer items-center gap-3 font-semibold">
              <input type="checkbox" checked={t.ustDolap} onChange={(e) => ustSec(e.target.checked)} className="size-6 flex-none" />
              Üst dolap da olsun
            </label>
          )}
          {ustAlanlar.map(alanCiz)}
          {tip.not && <p className="text-[0.9375rem] text-kum">{tip.not}</p>}
        </Adim>

        <Adim no={3} ad="İç düzen">
          {tip.kapakTipleri.length > 1 && (
            <Secenekler<KapakTipi>
              ad="Kapak tipi" isim="kapak-tipi" secili={s.kapakTipi} sec={(kapakTipi) => degis({ kapakTipi, kapak: null, bolme: null })}
              liste={[{ id: "menteseli", ad: "Menteşeli" }, { id: "surgulu", ad: "Sürgülü", kapali: dar }]}
              not={dar ? `Sürgülü kapak için en, en az ${IMALAT.surgulu.enAzEn / 10} cm olmalı.` : undefined}
            />
          )}
          <Sayac id="n-kapak" ad="Yan yana kapak" s={sec.kapak} elle={t.kapak !== null} degis={(kapak) => degis({ kapak })}
            not={s.kutular.length > 1 ? `Altta ve üstte aynı, toplam ${kapakN} kapak` : kapakN !== sec.kapak.deger ? `Çekmeceli bölmede kapak olmaz, toplam ${kapakN} kapak` : undefined} />
          <Sayac id="n-bolme" ad="Bölme" s={sec.bolme} elle={t.bolme !== null} degis={(bolme) => degis({ bolme })} not={`En geniş bölmenin içi ${cm(Math.max(...s.icOlculer[0].bolmeler))} cm`} />
          <Sayac id="n-raf" ad="Raf" s={sec.raf} elle={t.raf !== null} degis={(raf) => degis({ raf })} not={`Dolabın tamamında, en çok ${sec.raf.enCok}`} />
          <Sayac id="n-cekmece" ad="Çekmece" s={sec.cekmece} elle={t.cekmece !== null} degis={(cekmece) => degis({ cekmece })} not={`Dolabın tamamında, en çok ${sec.cekmece.enCok}`} />
          <div aria-live="polite" className="grid gap-3 empty:hidden">
            {uyarilar.map((u) => (
              <div key={u.kod + u.metin} className="rounded-[10px] border-[1.5px] border-hata/60 bg-krem/5 p-4">
                <p>{u.metin}</p>
                {u.oneri && <button type="button" onClick={() => degis({ [u.oneri!.alan]: u.oneri!.deger })} className="dugme cizgi mt-3 !min-h-11 !px-4 !py-2">Bölmeyi {u.oneri.deger} yap</button>}
              </div>
            ))}
          </div>
        </Adim>

        <Adim no={4} ad="Görünüm">
          <Secenekler<RenkId> ad="Renk" isim="renk" secili={t.renk} sec={(renk) => degis({ renk })} liste={(Object.keys(RENKLER) as RenkId[]).map((id) => ({ id, ad: RENKLER[id].ad, renk: RENKLER[id].on }))} />
          <Secenekler<KulpId>
            ad="Kulp" isim="kulp" secili={s.kulp} sec={(kulp) => degis({ kulp })}
            liste={(Object.keys(KULPLAR) as KulpId[]).map((id) => ({ id, ad: KULPLAR[id].ad, kapali: surgu && KULPLAR[id].cikinti }))}
            not={surgu ? "Sürgülü kapaklar üst üste geçtiği için çıkıntılı kulp takılamaz." : undefined}
          />
        </Adim>

        <div id="ozet">
          <Adim no={5} ad="Özet">
            <dl className="grid gap-2.5">
              {satirlar.map(([a, b]) => (
                <div key={a} className="flex flex-wrap justify-between gap-x-6"><dt className="text-kum">{a}</dt><dd className="font-semibold">{b}</dd></div>
              ))}
            </dl>
            {bilgiler.map((u) => <p key={u.metin} className="text-[0.9375rem] text-kum">{u.metin}</p>)}
            <div className="rounded-[10px] bg-amber/15 p-5">
              <h3 className="text-[1.0625rem]">Tahmini tutar</h3>
              <p id="tutar" aria-live="polite" className="mt-1 genis text-[clamp(1.5rem,1.2rem+1.6vw,2rem)] leading-tight">{gecerli ? aralikYaz(tutar) : "Ölçü düzeltilince hesaplanır"}</p>
              <p className="mt-2">Tahmini tutardır, kesin fiyat değildir. Kesin fiyat ölçü alındıktan sonra verilir.</p>
              {gecerli && (
                <details className="sss mt-3">
                  <summary className="flex min-h-11 items-center justify-between gap-3 font-semibold">Tutar nasıl hesaplandı?<Ikon ad="arti" className="arti size-5" /></summary>
                  <ul className="grid gap-2 pb-1 text-[0.9375rem]">
                    {tutar.kalemler.map((k) => <li key={k.ad} className="flex justify-between gap-4"><span>{k.ad}</span><span className="whitespace-nowrap">{tl(k.tutar)}</span></li>)}
                    <li className="flex justify-between gap-4 border-t border-krem/25 pt-2 font-semibold"><span>Toplam</span><span className="whitespace-nowrap">{tl(tutar.toplam)}</span></li>
                    <li>Gösterilen aralık bu toplamın %{Math.round(FIYAT.aralik * 100)} altı ve üstüdür. Birim fiyatlar örnektir.</li>
                  </ul>
                </details>
              )}
            </div>
            <div>
              <a
                id="teklif-al" href={gecerli ? teklifBaglantisi(s) : undefined} role={gecerli ? undefined : "link"} tabIndex={0} target="_blank" rel="noopener"
                aria-disabled={gecerli ? undefined : true} aria-describedby="teklif-not" onClick={teklifTikla}
                className={`dugme w-full ${gecerli ? "" : "!cursor-not-allowed !border-krem/45 !bg-transparent !text-kum"}`}
              ><Ikon ad="wa" />Teklif al</a>
              <p id="teklif-not" className={`mt-3 text-[0.9375rem] ${gecerli ? "text-kum" : "font-semibold text-hata"}`}>
                {hatali ? `Teklif almak için önce ölçüyü düzeltin. ${hata(hatali)}` : "Tasarımınız hazır mesaj olarak WhatsApp’ta açılır. Göndermeden önce okuyup değiştirebilirsiniz."}
              </p>
            </div>
          </Adim>
        </div>
      </div>
    </div>
  );
}
