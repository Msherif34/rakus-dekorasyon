import type { Metadata } from "next";
import { Suspense } from "react";
import { Alt } from "@/components/Alt";
import { TakipAdresten, TakipEkrani } from "@/components/Takip";
import { UstMenu } from "@/components/UstMenu";

export const metadata: Metadata = {
  title: "Sipariş takibi",
  description: "Sipariş numaranızla mobilyanızın hangi aşamada olduğunu görün.",
};

export default function TakipSayfasi() {
  return (
    <>
      <UstMenu sayfa="takip" />
      <main id="icerik" tabIndex={-1}>
        <Suspense fallback={<TakipEkrani ilk={null} />}><TakipAdresten /></Suspense>
      </main>
      <Alt sayfa="takip" />
    </>
  );
}
