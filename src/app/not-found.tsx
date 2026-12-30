import type { Metadata } from "next";
import Link from "next/link";
import { Alt } from "@/components/Alt";
import { UstMenu } from "@/components/UstMenu";

/** Olmayan sayfanın kanonik adresi olmaz. */
export const metadata: Metadata = { alternates: { canonical: null } };

export default function Bulunamadi() {
  return (
    <>
      <UstMenu sayfa="yok" />
      <main id="icerik" tabIndex={-1} className="cita relative">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_70%_at_85%_60%,rgb(255_160_60/0.3),transparent_75%)]" />
        <div className="sar relative flex min-h-[80svh] flex-col items-start justify-center pt-20">
          <h1 className="text-[clamp(2.5rem,1.4rem+4vw,4.5rem)]">Bu sayfa ölçüye uymadı.</h1>
          <p className="mt-5 text-kum">Aradığınız sayfa yok ya da taşındı.</p>
          <Link href="/" className="dugme mt-8">Ana sayfaya dön</Link>
        </div>
      </main>
      <Alt sayfa="yok" />
    </>
  );
}
