import type { Metadata } from "next";
import { Alt } from "@/components/Alt";
import { Tasarla } from "@/components/tasarla/Tasarla";
import { UstMenu } from "@/components/UstMenu";

export const metadata: Metadata = {
  title: "Dolabını tasarla",
  description: "Gardırop, mutfak, TV ünitesi ya da vestiyer: ölçülerinizi girin, dolabınızı üç boyutlu görün, tahmini tutarı öğrenin ve WhatsApp’tan teklif isteyin.",
};

export default function TasarlaSayfasi() {
  return (
    <>
      <UstMenu sayfa="tasarla" />
      <main id="icerik" tabIndex={-1} className="cita-cam pt-[4.5rem]"><Tasarla /></main>
      <Alt sayfa="tasarla" />
    </>
  );
}
