# Rakus Dekorasyon: web sitesi

Next.js (App Router, TypeScript), Tailwind CSS, Three.js, Motion ve Lenis ile yapılmış statik site. Sunucu gerektirmez.

## Çalıştırma

Node.js 20.9 ya da üstü gerekir.

```bash
cd web
npm install
npm run dev      # http://localhost:3000
```

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Statik siteyi `out/` klasörüne derler |
| `npm run build:pages` | GitHub Pages için, alt yolla `out/` klasörüne derler |
| `npm run lint` | ESLint |
| `npm run tipler` | TypeScript denetimi |
| `npm test` | Ölçü motoru, fiyat ve mesaj testleri (Node 22.18 ya da üstü; TypeScript doğrudan çalışır) |

`dev` ve `build` önce `scripts/gorseller.mjs` ile fotoğrafların WebP boyutlarını üretir (`public/img/opt/`, git'e girmez). `build` sonunda `scripts/statik-duzelt.mjs`, Windows'ta yanlış adla yazılan ön yükleme dosyalarını düzeltir.

## Statik yayın

`npm run build` sonrası `out/` klasörünün **içeriğini** herhangi bir statik hostingin kök dizinine yükleyin. Yerelde denemek için: `npx serve out`.

- `npm run build` çıktısı alan adının kökünde çalışır. Alt klasörde (`ornek.com/rakus/`) yayın için derlemeden önce `NEXT_PUBLIC_BASE_PATH=/rakus` ortam değişkenini verin.
- `out/index.html` çift tıklamayla açılmaz, bir web sunucusu gerekir.
- WhatsApp gibi uygulamalarda önizleme görseli çıkması için yayın adresini verin: `src/config.ts` içindeki `siteUrl` ya da `NEXT_PUBLIC_SITE_URL` ortam değişkeni.
- Yazı tipleri derlemede indirilir ve siteyle birlikte sunulur; ziyaretçi Google'a bağlanmaz. Derleme internet ister.

## GitHub Pages'te yayın

```bash
npm run build:pages
```

`out/` klasörünün **içeriği** `https://msherif34.github.io/rakus-dekorasyon/` adresinde çalışacak biçimde derlenir. Betik (`scripts/pages-derle.mjs`) şu değişkenleri verir; başka bir depo ya da hesap için ikisini de dışarıdan verin:

| Değişken | Varsayılan |
|---|---|
| `NEXT_PUBLIC_BASE_PATH` | `/rakus-dekorasyon` (başta `/` var, sonda yok) |
| `NEXT_PUBLIC_SITE_URL` | `https://msherif34.github.io/rakus-dekorasyon` (alt yol dahil) |

- `out/.nojekyll` da oluşur; o olmadan GitHub Pages `_next` klasörünü yayınlamaz. Kopyalarken bu gizli dosyayı atlamayın.
- Bu çıktı yalnızca alt yolda çalışır; kökte yayın için `npm run build` kullanın.
- Kodda `next/link`, `useRouter` ve `next/image` alt yolu kendisi alır. Düz `<img>`, `<a>` ya da `<form action>` içine `/...` yazarken `src/lib/yol.ts` içindeki `yol()` kullanılmalıdır.

## Bilgileri değiştirme

İşletme bilgilerinin tek yeri **`src/config.ts`**. Boş alanlar sitede noktalı altı çizili yer tutucu olarak görünür.

| İçerik | Dosya |
|---|---|
| Ad, adres, telefon, WhatsApp, saatler, Instagram, SSS'deki bekleyen bilgiler | `src/config.ts` |
| Hizmetler, galeri, süreç adımları | `src/lib/veri.ts` |
| Demo siparişler | `src/lib/siparisler.ts` |
| Ana sayfadaki dolabın ilk ölçüsü | `src/components/HeroCizgi.tsx` (`HERO_OLCU`) |
| Dolabını tasarla: fiyatlar, renkler, kulplar, ölçü sınırları, imalat payları | `src/tasarim-ayarlari.ts` |
| Renkler ve yazı tipi (Mona Sans) | `src/app/globals.css`, `src/app/layout.tsx` |

Galeriye fotoğraf eklemek için JPG dosyasını `public/img/` içine koyup `veri.ts` listesine satır ekleyin.

## Ana sayfadaki 3D dolap

Dolap `/tasarla` ile aynı ölçü motorundan gelir.

- `src/lib/hero/geometri.ts`: dolap, ışık çizgileri ve kamera. `HeroCizgi.tsx` bu hesapla çizgileri derlemede SVG'ye yazar; ilk boyamada JavaScript beklenmez.
- `src/lib/hero/sahne.ts`: Three.js sahnesi. Sayfa yüklendikten sonra, tarayıcı boştayken iner ve SVG'nin üstüne oturur.
- `src/lib/tasarim/oda.ts`, `ahsap.ts`: çıta duvar, LED ışığı ve ahşap malzemesi; iki 3D sahne ortak kullanır.
- `public/hero-dolap.webp`: WebGL ya da JavaScript yokken görünen durağan görsel. Dolabın görünüşü ya da `HERO_OLCU` değişirse bu dosya ve `public/og.jpg` yeniden ekran görüntüsünden alınmalıdır.

## Dolabını tasarla (`/tasarla`)

Müşteri tipi ve ölçüleri seçer, 3D modeli ve tahmini tutarı görür, WhatsApp'a hazır mesaj gönderir.

- `src/lib/tasarim/motor.ts`: ölçü motoru. `uret(tasarim)` parçaları, iç ölçüleri, uyarıları ve seçenek sınırlarını verir (mm). 3D, fiyat ve mesaj yalnızca bu çıktıyı kullanır.
- `src/lib/tasarim/sahne.ts`: Three.js sahnesi. Sonradan yüklenir. WebGL yoksa ölçülü 2D çizim gösterilir.
- `src/components/tasarla/`: arayüz.

### Ölçü kuralları

Değerler `src/tasarim-ayarlari.ts` içindeki `IMALAT` bölümündedir.

| Kural | Değer |
|---|---|
| Gövde, raf, bölme paneli | 18 mm |
| Arkalık | 8 mm, gövdenin arkasına çakılır; derinlikten düşülür |
| İç en | dış en − 2 × 18 |
| İç yükseklik | boy − üst panel − alt panel − baza |
| Baza | gardırop 80, mutfak 100, TV 60, vestiyer 80 mm; 50 mm geride |
| İç derinlik | derinlik − arkalık − kapak (18) − tampon payı (2); sürgülüde ayrıca 90 mm ray |
| Ön yüz boşlukları | kenarda 2 mm, iki kapak arasında 3 mm |
| Raf | iki yandan toplam 2 mm kısa, arkalıktan 10 mm önde |
| Menteşeli kapak eni | 300–600 mm, önerilen 500 |
| Sürgülü kapak | dolap eni en az 1000 mm; kapak 500–1200 mm, bindirme 30 mm, ray payı üstte ve altta 6 mm |
| Çekmece | her yanda 12,5 mm ray boşluğu; ray 250–600 mm, 50'şer artar; ön yüz en az 140 mm |
| Raf sehimi | en çok açıklık / 360 ve 3 mm; aşılırsa bölme önerilir (E = 2750 N/mm²) |
| Devrilme | boy 1 m'den ve derinliğin 2,5 katından fazlaysa "duvara sabitlenir" notu |

Mutfak tezgâhı ve televizyon yalnızca görüntü içindir; ölçüye ve tutara girmez.

### Yeni dolap tipi ekleme

1. `src/tasarim-ayarlari.ts`: kimliği `TipId` türüne ekleyin. TypeScript, doldurulması gereken yerleri (sınırlar, m² fiyatı, baza, raf yükü) hata olarak gösterir.
2. `src/lib/tasarim/tipler/` içinde yeni dosya açın. En kısa örnek `mutfak.ts`; `uret(t, y)` içinde `y.govde`, `y.kapaklar`, `y.raflar` gibi yardımcılarla parçaları üretin.
3. `src/lib/tasarim/tipler/index.ts` listesine bir satır ekleyin. Sayfa, fiyat ve mesaj tipi kendiliğinden tanır.
4. `npm test` çalıştırın: testler bütün tiplerde parçaların taşmadığını ve çakışmadığını dener.

## Yer tutucular ve işletme onayı bekleyenler

- Telefon ve WhatsApp numarası (numara boşken WhatsApp alıcıyı kullanıcıya seçtirir)
- Çalışma saatleri
- **"Dolabını tasarla" fiyatları:** `src/tasarim-ayarlari.ts` içindeki bütün fiyatlar örnektir. Ölçü sınırları ve imalat payları da atölyeye onaylatılmalı
- **"Ücretsiz keşif" vaadi:** onaylanınca `ucretsizKesifOnaylandi: true` yapın
- Hizmet bölgesi, teslim süresi, garanti süresi, ödeme koşulları
- Bütün fotoğraflar temsilidir (Unsplash), Rakus'un işleri değildir
- Harita çizimi temsilidir; "Yol tarifi al" gerçek adresi Google Haritalar'da arar
- Takip sayfasındaki aşama fotoğrafları
- Hizmet açıklamaları, süreç ve "Sonra ne olur?" metinleri taslaktır
- Logo yazı tipiyle dizildi; gerçek logo dosyası eklenmeli
- Instagram sayıları (229 paylaşım, 4.161 takipçi) Aralık 2026 tarihlidir, elle güncellenir

## Demo sipariş numaraları

`RK-1024` (montaj onayı bekliyor), `RK-1031` (kesimde), `RK-1009` (teslim edildi). Bağlantıyla açılır: `/takip/?no=RK-1024`. Siparişler örnektir; onay ve öneri hiçbir yere gönderilmez, yenileyince sıfırlanır.

## Yayına geçmeden önce

1. Yukarıdaki listeyi işletmeye onaylatıp `src/config.ts` dosyasını doldurun.
2. Temsili fotoğrafları, ev sahiplerinin izni alınmış gerçek işlerle değiştirin.
3. KVKK aydınlatma metnini hazırlatıp formun yanına ekleyin.
4. Takibi gerçek veriye bağlayın. Yalnızca sipariş numarasıyla sorgu güvenli değildir; telefona gelen kod gibi ikinci bir doğrulama ekleyin.
5. `src/config.ts` içinde `demo: false` yapın: arama motorlarına açılır, alttaki "tasarım önerisi" notu kalkar. "Fotoğraflar temsilidir" notları galeri, hizmetler ve Instagram bölümlerinde ayrıca durur.

Fotoğrafların Unsplash kimlikleri `../site/README.md` içindedir.
