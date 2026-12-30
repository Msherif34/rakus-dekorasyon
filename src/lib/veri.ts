export const HIZMETLER = [
  { ad: "TV ünitesi", metin: "Mermer görünümlü panel, şömine nişi, gizli LED ışık. Kablolar arkada kalır.", img: "tv-1", yer: "50% 60%" },
  { ad: "Duvar paneli ve lambri", metin: "Ahşap çıta ve lambri kaplama, dekoratif duvar uygulamaları.", img: "panel-2", yer: "40% 50%" },
  { ad: "Mutfak dolabı", metin: "Alt ve üst dolap, ankastre boşlukları, köşe çözümleri. Cihazlarınızın ölçüsüne göre.", img: "mutfak-2", yer: "50% 60%" },
  { ad: "Gardırop ve giyinme odası", metin: "Tavana kadar ya da niş içine. Raf, askı ve çekmece düzenini siz belirlersiniz.", img: "gardirop-1", yer: "60% 50%" },
  { ad: "Ofis mobilyası", metin: "Makam masası, kütüphane, dolap ve duvar kaplaması tek elden, birbirine uyumlu.", img: "ofis-1", yer: "30% 50%" },
  { ad: "Vitrin", metin: "Cam kapaklı, içi aydınlatmalı vitrin dolapları.", img: "vitrin-1", yer: "50% 40%" },
  { ad: "Merdiven", metin: "Ahşap basamak, korkuluk ve merdiven altı dolapları.", img: "merdiven-1", yer: "50% 60%" },
  { ad: "Özel tasarım", metin: "Vestiyer, konsol, banyo dolabı, kitaplık. Aklınızdaki çizimi getirin.", img: "ozel-1", yer: "40% 50%" },
] as const;

export const KATEGORILER = [
  { id: "hepsi", ad: "Hepsi" },
  { id: "tv", ad: "TV ünitesi", hizmet: "TV ünitesi" },
  { id: "panel", ad: "Duvar paneli", hizmet: "Duvar paneli ve lambri" },
  { id: "mutfak", ad: "Mutfak", hizmet: "Mutfak dolabı" },
  { id: "gardirop", ad: "Gardırop", hizmet: "Gardırop ve giyinme odası" },
  { id: "ofis", ad: "Ofis", hizmet: "Ofis mobilyası" },
  { id: "vitrin", ad: "Vitrin", hizmet: "Vitrin" },
  { id: "merdiven", ad: "Merdiven", hizmet: "Merdiven" },
  { id: "ozel", ad: "Özel tasarım", hizmet: "Özel tasarım" },
] as const;
export type Kategori = (typeof KATEGORILER)[number]["id"];

export type Is = { img: string; kat: Kategori; ad: string; alt: string; w: number; h: number };
const yatay = { w: 1000, h: 750 };
const dikey = { w: 800, h: 1000 };
// Sıra, 2, 3 ve 4 sütunda boşluk kalmayacak biçimde seçildi.
export const ISLER: Is[] = [
  { img: "tv-1", kat: "tv", ad: "LED ışıklı TV duvarı", alt: "Ahşap çıta panelli, gizli LED ışıklı TV ünitesi", ...yatay },
  { img: "mutfak-1", kat: "mutfak", ad: "Koyu yeşil L mutfak", alt: "Beyaz tezgâhlı, koyu yeşil kapaklı L mutfak", ...yatay },
  { img: "panel-1", kat: "panel", ad: "Salonda lambri", alt: "Koltuk arkasında koyu ahşap çıta kaplama", ...yatay },
  { img: "ozel-1", kat: "ozel", ad: "Duvardan duvara kitaplık", alt: "Tavana kadar uzanan ahşap kitaplık", ...yatay },
  { img: "tv-3", kat: "tv", ad: "Şömineli TV ünitesi", alt: "Çıta panelli duvarda televizyon ve elektrikli şömine", ...dikey },
  { img: "panel-2", kat: "panel", ad: "Çıta duvar paneli", alt: "Sarkıt lamba ışığında ahşap çıta duvar paneli", ...dikey },
  { img: "ofis-2", kat: "ofis", ad: "Makam masası ve kitaplık", alt: "Geniş makam masası ve duvar boyu kitaplık", ...yatay },
  { img: "vestiyer-1", kat: "ozel", ad: "Aynalı konsol", alt: "Duvar aynası altında ayaklı konsol", w: 800, h: 600 },
  { img: "merdiven-1", kat: "merdiven", ad: "Ahşap basamaklı merdiven", alt: "Koyu duvarlar arasında ahşap basamaklı merdiven", ...dikey },
  { img: "mutfak-2", kat: "mutfak", ad: "Lacivert mutfak", alt: "Lacivert kapaklı, dolap altı aydınlatmalı mutfak", ...dikey },
  { img: "gardirop-1", kat: "gardirop", ad: "Aynalı giyinme dolabı", alt: "Işıklı raflı ve aynalı duvar boyu gardırop", ...yatay },
  { img: "vitrin-1", kat: "vitrin", ad: "Cam kapaklı vitrin", alt: "Siyah çerçeveli, ahşap raflı cam vitrin", ...dikey },
  { img: "tv-2", kat: "tv", ad: "Antrasit TV nişi", alt: "Antrasit çıta panel içinde ışıklı TV nişi", ...yatay },
  { img: "gardirop-2", kat: "gardirop", ad: "Açık raflı giyinme odası", alt: "Açık raflı ve askılı beyaz giyinme odası", ...dikey },
  { img: "vitrin-2", kat: "vitrin", ad: "Siyah vitrin dolabı", alt: "Yemek odasında siyah cam kapaklı vitrin", ...dikey },
  { img: "merdiven-2", kat: "merdiven", ad: "Ahşap korkuluk", alt: "Dönen merdivende ahşap korkuluk", ...yatay },
  { img: "ofis-1", kat: "ofis", ad: "Işıklı ofis kütüphanesi", alt: "Çalışma masası arkasında LED ışıklı ahşap kütüphane", ...yatay },
];

export const ADIMLAR = [
  { ad: "Keşif", metin: "Eve geliriz, duvarı, köşeyi, prizi ölçeriz." },
  { ad: "Tasarım ve onay", metin: "Çizimi, malzemeyi ve rengi birlikte kesinleştiririz." },
  { ad: "Kesim", metin: "Onaylı ölçüyle parçalar kesilir." },
  { ad: "Boya ve cila", metin: "Yüzeyler boyanır, cilalanır, kurur." },
  { ad: "Montaj", metin: "Onayladığınız günde yerine kurarız." },
  { ad: "Teslim", metin: "Kapağı çekmeceyi birlikte kontrol ederiz." },
];
