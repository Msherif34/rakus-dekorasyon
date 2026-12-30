import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DirectionalLight, DynamicDrawUsage, Group,
  InstancedMesh, LineBasicMaterial, LineSegments, MathUtils, Matrix4, Mesh, MeshStandardMaterial,
  NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Quaternion, Scene, ShadowMaterial, Spherical, Vector3, WebGLRenderer,
  type Material,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RENKLER } from "../../tasarim-ayarlari.ts";
import { damarDokusu, panelMalzemesi, webglSart } from "./ahsap.ts";
import { odaKur } from "./oda.ts";
import type { Parca, Rol, Sonuc } from "./turler.ts";

/** Bu dosya yalnızca /tasarla sayfasında, tarayıcıda dinamik yüklenir. Sahne birimi metredir. */
export type Gorunum = "kapali" | "acik" | "kapaksiz";
const M = 0.001;
const BASLANGIC = { azimut: -0.5, kutup: 1.36 };
const Y = new Vector3(0, 1, 0);

type Katman = { ag: InstancedMesh; parcalar: Parca[] };

export function sahneKur(kap: HTMLElement, etiketler: HTMLElement[], sec: { azHareket: boolean; kayip: (kayip: boolean) => void }) {
  webglSart();
  const cizer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  const tuval = cizer.domElement;
  cizer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  cizer.toneMapping = NeutralToneMapping;
  cizer.shadowMap.enabled = true;
  cizer.shadowMap.autoUpdate = false;
  tuval.setAttribute("aria-hidden", "true");
  Object.assign(tuval.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block" });
  kap.prepend(tuval);

  const sahne = new Scene(), kamera = new PerspectiveCamera(30, 1, 0.1, 60);
  const pmrem = new PMREMGenerator(cizer), ortam = new RoomEnvironment(), cevre = pmrem.fromScene(ortam, 0.04);
  sahne.environment = cevre.texture;
  sahne.environmentIntensity = 0.42;
  ortam.dispose();
  pmrem.dispose();

  const gunes = new DirectionalLight("#fff0dc", 2.1);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(1024, 1024);
  gunes.shadow.normalBias = 0.012;
  gunes.shadow.bias = -0.0002;
  gunes.shadow.radius = 4;
  sahne.add(gunes, gunes.target);
  // Kapaklar açılınca iç LED yanar
  const icIsik = new PointLight("#ffc27a", 0, 4, 1.4);
  sahne.add(icIsik);

  const doku = damarDokusu(), damar = { value: 1 };
  const kutuG = new BoxGeometry(1, 1, 1), silindirG = new CylinderGeometry(0.5, 0.5, 1, 20), duzlemG = new PlaneGeometry(1, 1);
  const malzeme: Record<Exclude<Rol, "kulp">, MeshStandardMaterial> = {
    govde: panelMalzemesi(doku, damar), kapak: panelMalzemesi(doku, damar), raf: panelMalzemesi(doku, damar), arkalik: panelMalzemesi(doku, damar),
    temsili: new MeshStandardMaterial({ color: "#15161a", roughness: 0.28 }),
  };
  const metal = new MeshStandardMaterial({ metalness: 0.75, roughness: 0.35 });
  // Çıta duvar, cilalı zemin ve arkadaki LED ışığı; dolabın gölgesi üstlerine ayrı düşer
  const oda = odaKur({ genis: [2.6, 5.2] }), golgeM = new ShadowMaterial({ color: "#0c0704", opacity: 0.5, depthWrite: false });
  const zemin = new Mesh(duzlemG, golgeM), duvar = new Mesh(duzlemG, golgeM);
  zemin.rotation.x = -Math.PI / 2;
  zemin.receiveShadow = duvar.receiveShadow = true;
  zemin.renderOrder = duvar.renderOrder = -1;
  sahne.add(oda.duvar, oda.zemin, duvar, zemin);

  const dolap = new Group();
  sahne.add(dolap);
  const katmanlar = new Map<string, Katman>();

  // Ölçü çizgileri: üç ana çizgi + uç çentikleri; üst dolap için bir boy çizgisi daha
  const cizgiG = new BufferGeometry(), cizgiD = new BufferAttribute(new Float32Array(4 * 6 * 3), 3).setUsage(DynamicDrawUsage);
  cizgiG.setAttribute("position", cizgiD);
  const cizgiM = new LineBasicMaterial({ color: "#ffe0ad", toneMapped: false }), cizgi = new LineSegments(cizgiG, cizgiM);
  cizgi.frustumCulled = false;
  sahne.add(cizgi);
  const etiketYeri = Array.from({ length: 4 }, () => new Vector3());
  let etiketSayisi = 3;

  const kontrol = new OrbitControls(kamera, tuval);
  kontrol.enableDamping = !sec.azHareket; // hareketi azalt: bırakınca model kendiliğinden dönmeyi sürdürmez
  kontrol.enablePan = false;
  kontrol.minAzimuthAngle = -1.25; kontrol.maxAzimuthAngle = 1.25;
  kontrol.minPolarAngle = 0.55; kontrol.maxPolarAngle = 1.54;
  // Telefonda dikey kaydırma sayfada kalır; yatay sürükleme ve iki parmak modele gider.
  tuval.style.touchAction = "pan-y";

  let sonuc: Sonuc | null = null, gorunum: Gorunum = "kapali", acilma = 0, hedef = 0, son = 0;
  let kare = 0, gorunur = true, uzaklik = 1, en = 0, boy = 0, bitti = false, kayip = false;
  const merkez = new Vector3(), yari = new Vector3();

  const mt = new Matrix4(), q = new Quaternion(), v = new Vector3(), o = new Vector3(), don = new Matrix4(), gec = new Matrix4(), SIFIR = new Matrix4().makeScale(0, 0, 0);
  const EKSEN = { x: new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2), y: new Quaternion(), z: new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2) };
  const yumusat = (t: number) => t * t * (3 - 2 * t);

  function matris(p: Parca) {
    const h = p.hareket, dx = sonuc ? sonuc.kutular[0].en / 2 : 0;
    if (gorunum === "kapaksiz" && h?.grup === "kapak") return SIFIR;
    v.set(p.x + p.w / 2 - dx, p.y + p.h / 2, p.z + p.d / 2).multiplyScalar(M);
    if (p.silindir) {
      const uzun = { x: p.w, y: p.h, z: p.d }[p.silindir], cap = p.silindir === "x" ? p.h : p.w;
      o.set(cap, uzun, cap).multiplyScalar(M);
      q.copy(EKSEN[p.silindir]);
    } else { o.set(p.w, p.h, p.d).multiplyScalar(M); q.identity(); }
    mt.compose(v, q, o);
    if (!h || acilma === 0) return mt;
    if (h.tur === "don") {
      const a = yumusat(Math.min(1, acilma / 0.65)) * (Math.PI / 2) * h.yon, px = (h.x - dx) * M, pz = h.z * M;
      don.makeRotationY(a).setPosition(px, 0, pz);
      gec.makeTranslation(-px, 0, -pz);
      return mt.premultiply(don.multiply(gec));
    }
    gec.identity();
    // Çekmeceler, önlerindeki kapak açıldıktan sonra çıkar.
    if (h.tur === "kay") gec.makeTranslation(h.dx * yumusat(acilma) * M, 0, 0);
    else if (!h.yalnizKapaksiz || gorunum === "kapaksiz") gec.makeTranslation(0, 0, h.dz * yumusat(MathUtils.clamp((acilma - 0.4) / 0.6, 0, 1)) * M);
    return mt.premultiply(gec);
  }
  function yerlestir() {
    for (const { ag, parcalar } of katmanlar.values()) {
      parcalar.forEach((p, i) => ag.setMatrixAt(i, matris(p)));
      ag.instanceMatrix.needsUpdate = true;
    }
    icIsik.intensity = acilma * 0.9;
    cizer.shadowMap.needsUpdate = true;
  }

  /** Parçaları katmanlara dağıtır. Örnek dizisi yetmezse büyütülür ve eskisi bırakılır; geometri ve malzeme hep ortaktır. */
  function kur(parcalar: Parca[]) {
    const grup = new Map<string, Parca[]>();
    for (const p of parcalar) {
      const a = p.rol === "kulp" ? (p.silindir ? "kulp-s" : "kulp-k") : p.rol;
      const l = grup.get(a);
      if (l) l.push(p); else grup.set(a, [p]);
    }
    for (const [a, k] of katmanlar) if (!grup.has(a)) { k.parcalar = []; k.ag.count = 0; }
    for (const [a, l] of grup) {
      let k = katmanlar.get(a);
      if (!k || k.ag.instanceMatrix.count < l.length) {
        if (k) { dolap.remove(k.ag); k.ag.dispose(); }
        const m: Material = a.startsWith("kulp") ? metal : malzeme[a as Exclude<Rol, "kulp">];
        const ag = new InstancedMesh(a === "kulp-s" ? silindirG : kutuG, m, Math.max(32, Math.ceil(l.length * 1.5)));
        ag.instanceMatrix.setUsage(DynamicDrawUsage);
        ag.castShadow = ag.receiveShadow = true;
        ag.frustumCulled = false;
        dolap.add(ag);
        katmanlar.set(a, (k = { ag, parcalar: l }));
      }
      k.parcalar = l;
      k.ag.count = l.length;
    }
  }

  function olculeriCiz(s: Sonuc) {
    const [a, u] = s.kutular, w = (a.en / 2) * M, d = a.derinlik * M, pay = 0.09, c = 0.035;
    let i = 0;
    const cz = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => { cizgiD.setXYZ(i++, x1, y1, z1); cizgiD.setXYZ(i++, x2, y2, z2); };
    const yer = 0.004;
    cz(-w, yer, d + pay, w, yer, d + pay); cz(-w, yer, d + pay - c, -w, yer, d + pay + c); cz(w, yer, d + pay - c, w, yer, d + pay + c);
    etiketYeri[0].set(0, yer, d + pay);
    const xd = w + pay;
    cz(xd, yer, 0, xd, yer, d); cz(xd - c, yer, 0, xd + c, yer, 0); cz(xd - c, yer, d, xd + c, yer, d);
    etiketYeri[1].set(xd, yer, d / 2);
    [a, ...(u ? [u] : [])].forEach((k, j) => {
      const y0 = k.y * M, y1 = (k.y + k.boy) * M, z = k.derinlik * M, xb = -w - pay;
      cz(xb, y0 + yer, z, xb, y1, z); cz(xb - c, y0 + yer, z, xb + c, y0 + yer, z); cz(xb - c, y1, z, xb + c, y1, z);
      etiketYeri[2 + j].set(xb, (y0 + y1) / 2, z);
    });
    etiketSayisi = u ? 4 : 3;
    cizgiG.setDrawRange(0, i);
    cizgiD.needsUpdate = true;
  }

  /** Üstte tutar, altta düğmeler durur; model aradaki alana ortalanır (piksel). Ölçü yazılırken küçülen sahnede ikisi de yoktur. */
  const pay = () => (boy < 240 ? { ust: 0, alt: 0 } : { ust: boy > 500 ? 40 : 26, alt: 66 });
  /** Dolabın sekiz köşesi, etiket payıyla birlikte bu yönden ekrana sığacak en kısa uzaklık */
  function sigdir() {
    const yon = v.copy(kamera.position).sub(kontrol.target).normalize(), sag = o.crossVectors(Y, yon).normalize(), ust = new Vector3().crossVectors(yon, sag);
    const ty = Math.tan(MathUtils.degToRad(kamera.fov / 2)), tx = ty * kamera.aspect, p = pay();
    const px = Math.min(0.2, 46 / Math.max(en, 1)), py = Math.min(0.35, ((p.ust + p.alt) / 2 + 22) / Math.max(boy, 1));
    let r = 0;
    for (let i = 0; i < 8; i++) {
      const k = new Vector3((i & 1 ? 1 : -1) * yari.x, (i & 2 ? 1 : -1) * yari.y, (i & 4 ? 1 : -1) * yari.z);
      r = Math.max(r, Math.abs(k.dot(sag)) / (tx * (1 - 2 * px)) + k.dot(yon), Math.abs(k.dot(ust)) / (ty * (1 - 2 * py)) + k.dot(yon));
    }
    return r;
  }
  /** Bakış açısını ve kullanıcının yakınlaştırma oranını koruyarak kamerayı yeni ölçüye uydurur. */
  function kamerayiUydur() {
    const oran = kamera.position.distanceTo(kontrol.target) / uzaklik, yon = kamera.position.clone().sub(kontrol.target).normalize();
    kontrol.target.copy(merkez);
    kamera.position.copy(merkez).add(yon);
    uzaklik = sigdir();
    kontrol.minDistance = uzaklik * 0.4; kontrol.maxDistance = uzaklik * 1.5;
    kamera.position.copy(merkez).addScaledVector(yon, uzaklik * oran);
    kontrol.update();
  }

  function etiketleriYaz() {
    etiketler.forEach((el, i) => {
      if (i >= etiketSayisi) { el.style.visibility = "hidden"; return; }
      v.copy(etiketYeri[i]).project(kamera);
      const gw = el.offsetWidth / 2 + 4, gh = el.offsetHeight / 2 + 4;
      const x = MathUtils.clamp((v.x * 0.5 + 0.5) * en, gw, Math.max(gw, en - gw)), y = MathUtils.clamp((-v.y * 0.5 + 0.5) * boy, gh, Math.max(gh, boy - gh));
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      el.style.visibility = Math.abs(v.x) > 1.3 || Math.abs(v.y) > 1.3 ? "hidden" : "visible";
    });
  }

  function iste() {
    if (!kare && !bitti && !kayip && gorunur && !document.hidden) kare = requestAnimationFrame(ciz);
  }
  function ciz(t: number) {
    kare = 0;
    const dt = Math.min(50, t - son || 16);
    son = t;
    if (acilma !== hedef) {
      const adim = dt / 850;
      acilma = hedef > acilma ? Math.min(hedef, acilma + adim) : Math.max(hedef, acilma - adim);
      yerlestir();
    }
    const suruyor = kontrol.update();
    cizer.render(sahne, kamera);
    etiketleriYaz();
    // Bellek ölçümü için: çizim sayısı ve canlı GPU kaynakları
    const i = cizer.info;
    tuval.dataset.olcum = `${i.render.frame} ${i.memory.geometries} ${i.memory.textures} ${i.programs?.length ?? 0} ${i.render.calls}`;
    if (suruyor || acilma !== hedef) iste(); else son = 0;
  }

  function boyutla() {
    const w = kap.clientWidth, h = kap.clientHeight;
    if (!w || !h || (w === en && h === boy)) return;
    en = w; boy = h;
    cizer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    cizer.setSize(w, h, false);
    kamera.aspect = w / h;
    kamera.setViewOffset(w, h, 0, (pay().alt - pay().ust) / 2, w, h);
    kamera.updateProjectionMatrix();
    if (sonuc) kamerayiUydur();
    // Boyut değişince tuval boşalır; boş kare görünmesin diye hemen çiz.
    if (!kayip) { cancelAnimationFrame(kare); kare = 0; ciz(performance.now()); }
  }

  function bak(azimut: number, kutup: number) {
    kamera.position.copy(kontrol.target).add(v.setFromSpherical(new Spherical(1, kutup, azimut)));
  }
  bak(BASLANGIC.azimut, BASLANGIC.kutup);

  const boyutGozu = new ResizeObserver(boyutla), ekranGozu = new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; iste(); });
  boyutGozu.observe(kap);
  ekranGozu.observe(kap);
  // Tekerlek sayfayı kaydırır; Ctrl ile (ya da dokunmatik yüzeyde çimdikleyerek) modeli yakınlaştırır.
  const tekerlekOnce = (e: WheelEvent) => { kontrol.enableZoom = e.ctrlKey || e.metaKey; };
  const tekerlekSonra = () => { kontrol.enableZoom = true; };
  const kaybol = () => { kayip = true; cancelAnimationFrame(kare); kare = 0; sec.kayip(true); };
  const geriGel = () => { kayip = false; sec.kayip(false); cizer.shadowMap.needsUpdate = true; iste(); };
  kap.addEventListener("wheel", tekerlekOnce, { capture: true, passive: true });
  kap.addEventListener("wheel", tekerlekSonra, { passive: true });
  tuval.addEventListener("webglcontextlost", kaybol);
  tuval.addEventListener("webglcontextrestored", geriGel);
  document.addEventListener("visibilitychange", iste);
  kontrol.addEventListener("change", iste);

  return {
    guncelle(s: Sonuc) {
      const r = RENKLER[s.tasarim.renk], ilk = !sonuc;
      sonuc = s;
      malzeme.govde.color.set(r.govde);
      malzeme.kapak.color.set(r.on);
      malzeme.raf.color.set(r.ic);
      malzeme.arkalik.color.copy(new Color(r.ic)).multiplyScalar(0.8);
      malzeme.temsili.color.set(s.tasarim.tip === "mutfak" ? "#d9d3c8" : "#15161a");
      metal.color.set(r.kulp);
      damar.value = r.damar;
      kur(s.parcalar);
      yerlestir();
      olculeriCiz(s);

      const a = s.kutular[0], son2 = s.kutular[s.kutular.length - 1], h = (son2.y + son2.boy) * M, w = a.en * M, d = a.derinlik * M;
      merkez.set(0, h / 2, d / 2);
      yari.set(w / 2 + 0.09, h / 2, d / 2 + 0.09);
      const R = Math.hypot(w, h, d) / 2 + 0.5;
      zemin.scale.set(w + 5, 6, 1); zemin.position.set(0, 0, d / 2 + 0.3);
      duvar.scale.set(w + 5, h * 2 + 3, 1); duvar.position.set(0, h / 2, -0.004);
      oda.kutu(w, h, d);
      icIsik.position.set(0, a.y * M + a.boy * M * 0.7, d + 0.25);
      gunes.target.position.copy(merkez);
      gunes.position.copy(merkez).add(v.set(-0.55, 0.85, 1.15).multiplyScalar(R * 1.6));
      const g = gunes.shadow.camera;
      g.left = g.bottom = -R; g.right = g.top = R; g.near = 0.05; g.far = R * 4.5;
      g.updateProjectionMatrix();
      if (ilk) { kontrol.target.copy(merkez); bak(BASLANGIC.azimut, BASLANGIC.kutup); uzaklik = 1; }
      if (en) kamerayiUydur(); else boyutla();
      iste();
    },
    gorunum(g: Gorunum) {
      gorunum = g;
      hedef = g === "kapali" ? 0 : 1;
      yerlestir();
      iste();
    },
    sifirla() { bak(BASLANGIC.azimut, BASLANGIC.kutup); uzaklik = 1; kamerayiUydur(); iste(); },
    dondur(yatay: number, dikey: number) {
      const s = new Spherical().setFromVector3(v.copy(kamera.position).sub(kontrol.target));
      s.theta = MathUtils.clamp(s.theta + yatay, kontrol.minAzimuthAngle, kontrol.maxAzimuthAngle);
      s.phi = MathUtils.clamp(s.phi + dikey, kontrol.minPolarAngle, kontrol.maxPolarAngle);
      kamera.position.copy(kontrol.target).add(v.setFromSpherical(s));
      iste();
    },
    yakinlastir(oran: number) {
      v.copy(kamera.position).sub(kontrol.target);
      v.setLength(MathUtils.clamp(v.length() * oran, kontrol.minDistance, kontrol.maxDistance));
      kamera.position.copy(kontrol.target).add(v);
      iste();
    },
    birak() {
      bitti = true;
      cancelAnimationFrame(kare);
      boyutGozu.disconnect(); ekranGozu.disconnect();
      kap.removeEventListener("wheel", tekerlekOnce, { capture: true });
      kap.removeEventListener("wheel", tekerlekSonra);
      tuval.removeEventListener("webglcontextlost", kaybol);
      tuval.removeEventListener("webglcontextrestored", geriGel);
      document.removeEventListener("visibilitychange", iste);
      kontrol.dispose();
      for (const { ag } of katmanlar.values()) ag.dispose();
      for (const x of [kutuG, silindirG, duzlemG, cizgiG, ...Object.values(malzeme), metal, golgeM, cizgiM, doku, cevre, gunes]) x.dispose();
      oda.birak();
      cizer.dispose();
      cizer.forceContextLoss();
      tuval.remove();
    },
  };
}
export type Sahne = ReturnType<typeof sahneKur>;
