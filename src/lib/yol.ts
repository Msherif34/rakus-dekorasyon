/** Sitenin yayınlandığı alt yol, ör. "/rakus-dekorasyon". Kökte yayında boştur. */
export const ALT_YOL = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

/**
 * "/og.jpg" -> "/rakus-dekorasyon/og.jpg". Düz <img>, <form action> ve <a> için.
 * next/link, useRouter ve (gorsel-yukleyici.ts üzerinden) next/image alt yolu kendisi ekler; onlarda kullanmayın.
 */
export const yol = (y: string) => ALT_YOL + y;
