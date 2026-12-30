"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { RAKUS, waLink } from "@/config";
import { teklifDinle } from "@/lib/teklif";
import { HIZMETLER } from "@/lib/veri";
import { YUMUSAK } from "@/lib/hareket";
import { Ikon } from "./Ikon";

const BOS = { ad: "", telefon: "", ilce: "", hizmet: "", en: "", boy: "", derinlik: "", not: "" };
type Form = typeof BOS;
type Alan = keyof Form;
type Hatalar = Partial<Record<Alan, string>>;
const OLCULER = [["en", "En"], ["boy", "Boy"], ["derinlik", "Derinlik"]] as const;
const ZORUNLU = ["ad", "telefon", "ilce", "hizmet"] as const;
const SIRA: Alan[] = [...ZORUNLU, "en", "boy", "derinlik"];

function denetle(f: Form, k: Alan): string {
  const v = f[k].trim();
  switch (k) {
    case "ad": return v.length >= 2 ? "" : "Adınızı yazın.";
    case "telefon": {
      const t = v.replace(/[\s()+.-]/g, "");
      if (!t) return "Size dönebilmemiz için telefonunuzu yazın.";
      return /^(90|0)?[2-5]\d{9}$/.test(t) ? "" : "Numara eksik ya da hatalı. Örnek: 0 5XX XXX XX XX";
    }
    case "ilce": return v.length >= 2 ? "" : "Keşif için ilçenizi yazın.";
    case "hizmet": return v ? "" : "Ne yaptırmak istediğinizi seçin.";
    case "not": return "";
    default: {
      const n = Number(v.replace(",", "."));
      return !v || (n > 0 && n <= 2000) ? "" : "Ölçüleri santimetre olarak, 1 ile 2000 arasında yazın.";
    }
  }
}

function mesajYaz(f: Form, foto: number) {
  const olcu = OLCULER.filter(([k]) => f[k].trim()).map(([k, ad]) => `${ad} ${f[k].trim()} cm`).join(", ");
  return [
    "Merhaba, ücretsiz keşif ve teklif istiyorum.", "",
    `Ad: ${f.ad.trim()}`, `Telefon: ${f.telefon.trim()}`, `İlçe: ${f.ilce.trim()}`, `İş: ${f.hizmet}`,
    ...(olcu ? [`Ölçü: ${olcu}`] : []),
    ...(f.not.trim() ? [`Not: ${f.not.trim()}`] : []),
    ...(foto ? [`Fotoğraf: ${foto} adet, bu sohbete ekleyeceğim.`] : []),
  ].join("\n");
}

function Kutu({ id, etiket, hata, children }: { id: string; etiket: ReactNode; hata?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={`f-${id}`} className="mb-1.5 block font-semibold">{etiket}</label>
      {children}
      <p id={`h-${id}`} className="hata mt-1.5">{hata}</p>
    </div>
  );
}
const istege = (m: string) => <small className="text-[0.9375rem] font-normal text-kum">({m})</small>;

export function Teklif() {
  const [f, setF] = useState<Form>(BOS), [hata, setHata] = useState<Hatalar>({});
  const [foto, setFoto] = useState<{ ad: string; url: string }[]>([]), [fotoDurum, setFotoDurum] = useState("Henüz seçilmedi");
  const [mesaj, setMesaj] = useState("");
  const form = useRef<HTMLFormElement>(null), sonuc = useRef<HTMLDivElement>(null), otoNot = useRef("");

  useEffect(() => teklifDinle((b) => {
    setF((o) => {
      const y = { ...o };
      if (b.hizmet) y.hizmet = b.hizmet;
      if (b.en) y.en = String(b.en);
      if (b.boy) y.boy = String(b.boy);
      // Yalnızca daha önce kendimizin yazdığı notu değiştir, kullanıcınınkine dokunma.
      if (b.not && (!o.not.trim() || o.not === otoNot.current)) y.not = b.not;
      return y;
    });
    if (b.not) setTimeout(() => { otoNot.current = b.not ?? ""; });
    setHata((h) => ({ ...h, hizmet: "", en: "", boy: "" }));
    form.current?.querySelector<HTMLInputElement>("#f-ad")?.focus({ preventScroll: true });
  }), []);
  useEffect(() => () => foto.forEach((x) => URL.revokeObjectURL(x.url)), [foto]);
  useEffect(() => { if (mesaj) sonuc.current?.focus(); }, [mesaj]);

  const bagla = (k: Alan, hataId = `h-${k}`) => ({
    id: `f-${k}`, name: k, value: f[k],
    "aria-invalid": hata[k] ? true : undefined, "aria-describedby": hataId,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const y = { ...f, [k]: e.target.value };
      setF(y);
      if (hata[k]) setHata({ ...hata, [k]: denetle(y, k) });
    },
    onBlur: () => { if (f[k]) setHata((h) => ({ ...h, [k]: denetle(f, k) })); },
  });

  const fotoSec = (e: ChangeEvent<HTMLInputElement>) => {
    const hepsi = Array.from(e.target.files ?? []), resim = hepsi.filter((d) => d.type.startsWith("image/")), al = resim.slice(0, 5);
    setFoto(al.map((d) => ({ ad: d.name, url: URL.createObjectURL(d) })));
    setFotoDurum(resim.length < hepsi.length ? "Yalnızca fotoğraf dosyaları eklendi." : resim.length > 5 ? "İlk 5 fotoğraf alındı." : al.length ? `${al.length} fotoğraf seçildi.` : "Henüz seçilmedi");
  };

  const gonder = (e: FormEvent) => {
    e.preventDefault();
    const h: Hatalar = Object.fromEntries(SIRA.map((k) => [k, denetle(f, k)]));
    setHata(h);
    const ilk = SIRA.find((k) => h[k]);
    if (ilk) { setMesaj(""); form.current?.querySelector<HTMLElement>(`#f-${ilk}`)?.focus(); return; }
    const m = mesajYaz(f, foto.length);
    setMesaj(m);
    window.open(waLink(m), "_blank", "noopener");
  };
  const olcuHata = OLCULER.map(([k]) => hata[k]).find(Boolean);

  return (
    <section data-wa-gizle id="teklif" aria-labelledby="tek-b" className="relative overflow-clip">
      {/* Camın arkasındaki ışıklı ahşap duvar */}
      <div aria-hidden className="absolute inset-0">
        <Image src="/img/panel-2.jpg" fill sizes="100vw" alt="" className="object-cover opacity-70" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(26_17_11/0.94),rgb(26_17_11/0.86)_40%,rgb(26_17_11/0.35))] max-lg:bg-gece/85" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-gece),transparent_18%,transparent_82%,var(--color-gece))]" />
      </div>
      <div className="sar bolum relative grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="tek-b">Ücretsiz keşif ve teklif</h2>
          <div>
            <p className="mt-5 max-w-[44ch] text-[1.1875rem]">Formu doldurun, mesajınız hazır olarak WhatsApp’ta açılsın. Göndermeden önce okuyup değiştirebilirsiniz.</p>
            <p className="mt-3 max-w-[44ch]">Önce görmek ister misiniz? <Link href="/tasarla" className="inline-flex min-h-11 items-center font-semibold text-isik underline">Dolabınızı 3D tasarlayın</Link></p>
            <h3 className="mt-6">Sonra ne olur?</h3>
            <ol className="mt-3 max-w-[40ch] list-decimal space-y-2 pl-5 marker:font-semibold marker:text-isik">
              <li>Mesajı WhatsApp’tan bize gönderirsiniz.</li>
              <li>Keşif için size uyan günü birlikte belirleriz.</li>
              <li>Ölçüyü alır, kesin teklifi yazılı iletiriz.</li>
            </ol>
            {!RAKUS.bekleyen.ucretsizKesifOnaylandi && <p className="mt-6 text-[0.9375rem] text-kum">Keşfin ücretsiz olması: <span className="yer">[İşletme onaylayacak]</span></p>}
          </div>
        </div>
        <div>
          <form ref={form} noValidate onSubmit={gonder} className="cam grid gap-5 p-5 sm:grid-cols-2 sm:p-8 md:p-10">
            <Kutu id="ad" etiket="Ad soyad" hata={hata.ad}><input {...bagla("ad")} type="text" autoComplete="name" required className="alan-kutu" /></Kutu>
            <Kutu id="telefon" etiket="Telefon" hata={hata.telefon}><input {...bagla("telefon")} type="tel" inputMode="tel" autoComplete="tel" placeholder="0 5XX XXX XX XX" required className="alan-kutu" /></Kutu>
            <Kutu id="ilce" etiket="İlçe" hata={hata.ilce}><input {...bagla("ilce")} type="text" autoComplete="address-level2" required className="alan-kutu" /></Kutu>
            <Kutu id="hizmet" etiket="Ne yaptırmak istiyorsunuz?" hata={hata.hizmet}>
              <select {...bagla("hizmet")} required className="alan-kutu"><option value="">Seçin</option>{HIZMETLER.map((h) => <option key={h.ad}>{h.ad}</option>)}</select>
            </Kutu>
            <fieldset className="min-w-0 sm:col-span-2">
              <legend className="mb-1.5 font-semibold">Yaklaşık ölçüler, cm {istege("isteğe bağlı")}</legend>
              <div className="grid grid-cols-3 gap-3">
                {OLCULER.map(([k, ad]) => <label key={k} className="min-w-0 text-[0.9375rem]">{ad}<input {...bagla(k, "h-olcu")} type="text" inputMode="decimal" autoComplete="off" className="alan-kutu mt-1" /></label>)}
              </div>
              <p id="h-olcu" className="hata mt-1.5">{olcuHata}</p>
              <p className="mt-2 text-[0.9375rem] text-kum">Bilmiyorsanız boş bırakın. Keşifte biz alırız.</p>
            </fieldset>
            <div className="sm:col-span-2">
              <label htmlFor="f-foto" className="mb-1.5 block font-semibold">Alanın fotoğrafı {istege("isteğe bağlı, en çok 5")}</label>
              <div className="relative flex min-h-14 flex-wrap items-center gap-x-4 gap-y-1 rounded-[10px] border-[1.5px] border-dashed border-krem/45 px-4 py-3 transition-colors focus-within:border-amber focus-within:outline-3 focus-within:outline-isik hover:border-amber">
                <span aria-hidden className="flex items-center gap-2 font-semibold text-isik"><Ikon ad="kamera" />Fotoğraf seç</span>
                <span id="foto-durum" aria-live="polite">{fotoDurum}</span>
                <input id="f-foto" type="file" accept="image/*" multiple onChange={fotoSec} aria-describedby="foto-acik foto-durum" className="absolute inset-0 size-full cursor-pointer opacity-0" />
              </div>
              <p id="foto-acik" className="mt-2 text-[0.9375rem] text-kum">Fotoğraflar mesaja kendiliğinden eklenmez. WhatsApp açılınca sohbete siz eklersiniz.</p>
              {foto.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {foto.map((x) => (
                    <motion.li key={x.url} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: YUMUSAK }}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- cihazdaki dosyanın önizlemesi (blob) */}
                      <img src={x.url} alt={x.ad} className="size-20 rounded-[4px] object-cover" />
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>
            <div className="sm:col-span-2"><Kutu id="not" etiket={<>Not {istege("isteğe bağlı")}</>}><textarea {...bagla("not")} rows={3} maxLength={800} className="alan-kutu block resize-y" /></Kutu></div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:col-span-2">
              <button type="submit" className="dugme max-sm:w-full"><Ikon ad="wa" />WhatsApp’ta gönder</button>
              <p className="text-[0.9375rem] text-kum">Bilgileriniz bu sitede saklanmaz.</p>
            </div>
            {mesaj && (
              <motion.div ref={sonuc} tabIndex={-1} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: YUMUSAK }} className="rounded-[10px] bg-amber/15 p-5 sm:col-span-2">
                <h3>Mesajınız hazır</h3>
                <p className="mt-1">WhatsApp açılmadıysa aşağıdaki düğmeyi kullanın.</p>
                <pre id="teklif-mesaj" className="mt-4 whitespace-pre-wrap font-sans [overflow-wrap:anywhere]">{mesaj}</pre>
                {foto.length > 0 && <p className="mt-3 font-semibold">Seçtiğiniz fotoğrafları sohbete eklemeyi unutmayın.</p>}
                <a href={waLink(mesaj)} target="_blank" rel="noopener" className="dugme cizgi mt-4">WhatsApp’ı aç</a>
              </motion.div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
