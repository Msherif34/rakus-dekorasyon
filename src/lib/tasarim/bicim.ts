const sayi = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });
const tam = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const alan = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** mm -> "236,4" (cm) */
export const cm = (mm: number) => sayi.format(mm / 10);
export const tl = (n: number) => `${tam.format(n)} TL`;
export const m2 = (n: number) => `${alan.format(n)} m²`;
export const ondalik = (n: number) => sayi.format(n);
export const olcuYaz = (o: { en: number; boy: number; derinlik: number }) => `${cm(o.en)} × ${cm(o.boy)} × ${cm(o.derinlik)} cm`;
