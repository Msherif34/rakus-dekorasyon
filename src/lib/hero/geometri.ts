import { uret, yeniTasarim } from "../tasarim/motor.ts";
import type { Sonuc } from "../tasarim/turler.ts";

/**
 * Hero dolabının ortak geometrisi (metre). İki yerde okunur: derlemede SVG ışık çizgileri (HeroCizgi),
 * tarayıcıda Three.js sahnesi (sahne.ts). Kamera ikisinde aynı olduğu için üç boyut gelince çizgiler yerinden oynamaz.
 */
export type N3 = [number, number, number];
export type Cizgi = { a: N3; b: N3; tur: "olcu" | "dis" | "kapak" | "ic" | "led"; sira: number };
export const KADRAJ = 1.12; // en / boy
export const GORUS = 24;
const YON = { azimut: -0.4, kutup: 1.5 }, M = 0.001;

/** Her bölmede iki kapak: açık duran bölme çift kapaklı olur. */
export const heroDolabi = (en: number, boy: number) => {
  const bolme = Math.ceil(en / 110);
  return uret({ ...yeniTasarim("gardirop"), en, boy, bolme, kapak: Math.max(1, Math.min(bolme * 2, Math.floor(en / 30))), renk: "ceviz", kulp: "cubuk" });
};

/** Kapakları açık duran bölme: çekmeceli ve raflı olan, en sağdaki */
export const acikBolme = (s: Sonuc) => s.icOlculer[0].bolmeler.length - 1;

export function cizgiler(s: Sonuc): Cizgi[] {
  const k = s.kutular[0], w = (k.en / 2) * M, h = k.boy * M, d = k.derinlik * M, l: Cizgi[] = [];
  const ekle = (tur: Cizgi["tur"], sira: number, a: N3, b: N3) => l.push({ tur, sira, a, b });
  const x = (mm: number) => (mm - k.en / 2) * M;
  // Ölçü çizgileri: üstte en, solda duvarın üstünde boy
  const y = h + 0.11, sol = -w - 0.1, c = 0.035;
  ekle("olcu", 0, [-w, y, d], [w, y, d]);
  for (const u of [-w, w]) ekle("olcu", 0.1, [u, y - c, d], [u, y + c, d]);
  ekle("olcu", 0.15, [sol, 0, 0], [sol, h, 0]);
  for (const u of [0.002, h]) ekle("olcu", 0.25, [sol - c, u, 0], [sol + c, u, 0]);
  // Dış gövde
  for (const u of [-w, w]) {
    ekle("dis", 0.3, [u, 0, d], [u, h, d]);
    ekle("dis", 0.35, [u, 0, 0], [u, h, 0]);
    ekle("dis", 0.55, [u, h, d], [u, h, 0]);
    ekle("dis", 0.3, [u, 0, d], [u, 0, 0]);
  }
  ekle("dis", 0.55, [-w, h, d], [w, h, d]);
  ekle("dis", 0.6, [-w, h, 0], [w, h, 0]);
  ekle("dis", 0.3, [-w, 0, d], [w, 0, d]);
  const acik = acikBolme(s);
  s.parcalar.filter((p) => p.adet === "kapak").forEach((p, i, t) => {
    const x0 = x(p.x), x1 = x(p.x + p.w), y0 = p.y * M, y1 = (p.y + p.h) * M, sr = 0.6 + (i / t.length) * 0.25;
    if (i) ekle("kapak", sr, [x0, y0, d], [x0, y1, d]);
    if (!i) ekle("kapak", 0.6, [-w, y0, d], [w, y0, d]);
    if (i < t.length - 1) ekle("kapak", sr + 0.03, [x1, y1, d], [x1, y0, d]);
  });
  for (const p of s.parcalar) {
    const x0 = x(p.x), x1 = x(p.x + p.w), y0 = p.y * M, y1 = (p.y + p.h) * M, z = (p.z + p.d) * M;
    if (p.adet === "raf" || p.adet === "aski") ekle("ic", 0.2 + y1 / h / 3, [x0, y1, z], [x1, y1, z]);
    if (p.adet === "bolme") ekle("ic", 0, [x1, y0, z], [x1, y1, z]);
    if (p.adet === "cekmece") { ekle("ic", 0.4, [x0, y1, z], [x1, y1, z]); ekle("ic", 0.4, [x0, y0, z], [x0, y1, z]); }
  }
  // Açık bölmelerin içindeki LED profiller
  const i0 = s.icOlculer[0], ust = h - 0.03, z = d - 0.045;
  let bx = 18;
  i0.bolmeler.forEach((b, i) => {
    if (i === acik) {
      ekle("led", 0, [x(bx + 14), 0.13, z], [x(bx + 14), ust, z]);
      ekle("led", 0, [x(bx + b - 14), 0.13, z], [x(bx + b - 14), ust, z]);
    }
    bx += b + 18;
  });
  return l;
}

/** Sekiz köşesi (ölçü çizgileri ve açık kapaklarla birlikte) kadraja sığan en kısa uzaklıktaki kamera */
export function kamera(en: number, boy: number, derinlik: number, dAz = 0, dKu = 0) {
  const az = YON.azimut + dAz, ku = YON.kutup + dKu, h = boy + 0.2;
  const yon: N3 = [Math.sin(ku) * Math.sin(az), Math.cos(ku), Math.sin(ku) * Math.cos(az)];
  const sag: N3 = [Math.cos(az), 0, -Math.sin(az)];
  const ust: N3 = [yon[1] * sag[2] - yon[2] * sag[1], yon[2] * sag[0] - yon[0] * sag[2], yon[0] * sag[1] - yon[1] * sag[0]];
  const nokta = (a: N3, b: N3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const hedef: N3 = [0.02, h / 2 - 0.02, derinlik / 2], ty = Math.tan((GORUS * Math.PI) / 360), tx = ty * KADRAJ;
  let r = 0;
  for (let i = 0; i < 8; i++) {
    // Kadraj dolabın kendisinden hesaplanır; bakış oynarken yakınlaşma değişmesin diye sabit yönle
    const p: N3 = [(i & 1 ? 1 : -1) * (en / 2 + 0.2), (i & 2 ? 1 : -1) * (h / 2), (i & 4 ? 1 : -1) * (derinlik / 2 + 0.05)];
    r = Math.max(r, Math.abs(nokta(p, sag)) / (tx * 0.95) + nokta(p, yon), Math.abs(nokta(p, ust)) / (ty * 0.93) + nokta(p, yon));
  }
  const konum: N3 = [hedef[0] + yon[0] * r, hedef[1] + yon[1] * r, hedef[2] + yon[2] * r];
  /** Noktanın kadrajdaki yeri: 0-1, sol üstten */
  const izdusum = (p: N3): [number, number] => {
    const v: N3 = [p[0] - konum[0], p[1] - konum[1], p[2] - konum[2]], z = -nokta(v, yon);
    return [0.5 + nokta(v, sag) / (z * tx) / 2, 0.5 - nokta(v, ust) / (z * ty) / 2];
  };
  return { konum, hedef, izdusum };
}
/** En ve boy etiketlerinin yeri (m) */
export const etiketYerleri = (en: number, boy: number, derinlik: number): [N3, N3] => [[0, boy + 0.11, derinlik], [-en / 2 - 0.1, boy / 2, 0]];
