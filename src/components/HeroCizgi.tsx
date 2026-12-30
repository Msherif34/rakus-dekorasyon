import { cizgiler, etiketYerleri, heroDolabi, KADRAJ, kamera } from "@/lib/hero/geometri";

export const HERO_OLCU = { en: 240, boy: 220 };
const W = 1000, H = Math.round(W / KADRAJ);
const s = heroDolabi(HERO_OLCU.en, HERO_OLCU.boy), k = s.kutular[0];
const { izdusum } = kamera(k.en / 1000, k.boy / 1000, k.derinlik / 1000);
const YOLLAR = cizgiler(s).filter((c) => c.tur !== "ic" && c.tur !== "led").map((c) => {
  const [a, b] = [c.a, c.b].map((p) => { const [x, y] = izdusum(p); return `${(x * W).toFixed(1)} ${(y * H).toFixed(1)}`; });
  return { d: `M${a}L${b}`, sira: c.sira };
});

/**
 * Işıkla çizilen dolap: derlemede aynı ölçü motoru ve aynı kamerayla hesaplanır, JavaScript beklemeden çizilir.
 * Üç boyutlu sahne gelince tam üstüne oturur.
 */
export function HeroCizgi() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="hc absolute inset-0 size-full overflow-visible">
      {[["#ff9a30", 15, 0.1], ["#ffb454", 6, 0.2], ["#ffe0ad", 2.2, 1]].map(([renk, kalin, saydam]) => (
        <g key={renk} stroke={String(renk)} strokeWidth={kalin} opacity={saydam}>
          {YOLLAR.map((y, i) => <path key={i} className="ciz" pathLength={1} d={y.d} style={{ "--s": y.sira } as React.CSSProperties} />)}
        </g>
      ))}
    </svg>
  );
}
export const ETIKET_YERI = etiketYerleri(k.en / 1000, k.boy / 1000, k.derinlik / 1000).map((p) => { const [x, y] = izdusum(p); return { left: `${(x * 100).toFixed(2)}%`, top: `${(y * 100).toFixed(2)}%` }; });
