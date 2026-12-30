import { RENKLER } from "@/tasarim-ayarlari";
import { cm } from "@/lib/tasarim/bicim";
import type { Sonuc } from "@/lib/tasarim/turler";

/**
 * Aynı parça listesinden önden görünüş. Üç yerde kullanılır: 3D yüklenene kadar, WebGL yoksa
 * ve tip seçicideki küçük resimlerde.
 */
export function OnCizim({ s, olculu = false, className }: { s: Sonuc; olculu?: boolean; className?: string }) {
  const r = RENKLER[s.tasarim.renk], son = s.kutular[s.kutular.length - 1], W = s.kutular[0].en, H = son.y + son.boy;
  const renk = { govde: r.govde, kapak: r.on, raf: r.ic, arkalik: r.ic, kulp: r.kulp, temsili: s.tasarim.tip === "mutfak" ? "#d9d3c8" : "#15161a" };
  // Yazı, dolap ne kadar büyük olursa olsun aynı oranda kalsın
  const y = Math.max(W, H) * 0.045, pay = olculu ? y * 2.4 : 0;
  const sirali = s.parcalar.filter((p) => !p.adet.startsWith("cekmece-")).sort((a, b) => a.z + a.d - b.z - b.d);
  return (
    <svg viewBox={`${-pay} ${-y * 0.5} ${W + 2 * pay} ${H + pay + y * 0.5}`} aria-hidden="true" className={className}>
      {sirali.map((p) => (
        <rect key={p.k} x={p.x.toFixed(1)} y={(H - p.y - p.h).toFixed(1)} width={p.w.toFixed(1)} height={p.h.toFixed(1)} fill={renk[p.rol]} stroke="#1a110b" strokeOpacity={p.rol === "kulp" ? 0 : 0.55} strokeWidth={H / 260} />
      ))}
      {olculu && (
        <g fill="#ffe0ad" stroke="none" fontSize={y} fontWeight={600} textAnchor="middle">
          <path d={`M0 ${H + y * 0.7}H${W}`} stroke="#ffe0ad" strokeWidth={H / 260} />
          <text x={W / 2} y={H + y * 1.9}>{`En ${cm(W)} cm, derinlik ${cm(s.kutular[0].derinlik)} cm`}</text>
          {s.kutular.map((k) => (
            <g key={k.ad}>
              <path d={`M${-y * 0.7} ${H - k.y}V${H - k.y - k.boy}`} stroke="#ffe0ad" strokeWidth={H / 260} />
              <text transform={`translate(${-y * 1.1} ${H - k.y - k.boy / 2}) rotate(-90)`}>{`${cm(k.boy)} cm`}</text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
