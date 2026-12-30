import {
  AdditiveBlending, BoxGeometry, Color, CylinderGeometry, DirectionalLight, HemisphereLight, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh,
  Float32BufferAttribute, MathUtils, Matrix4, Mesh, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PointLight, Quaternion, Scene, ShaderMaterial,
  Vector2, Vector3, WebGLRenderer,
} from "three";
import { RENKLER } from "../../tasarim-ayarlari.ts";
import { damarDokusu, panelMalzemesi, webglSart } from "../tasarim/ahsap.ts";
import { odaKur } from "../tasarim/oda.ts";
import type { Parca, Sonuc } from "../tasarim/turler.ts";
import { acikBolme, cizgiler, etiketYerleri, GORUS, heroDolabi, KADRAJ, kamera as kameraYeri, type Cizgi } from "./geometri.ts";

/** Ana sayfa hero'su. Ayrı pakettir: ilk boyamadan sonra, boşta yüklenir. */
const M = 0.001, EN_COK = 220;
/** Ahşap oluştuktan sonra çizgide kalan ışık */
const KALAN: Record<Cizgi["tur"], number> = { olcu: 0.7, dis: 0, kapak: 0, ic: 0, led: 1.01 };

/** Parıltısı kendi gölgelendiricisinde olan kalın çizgi: ekran uzayında dikdörtgen, ek çizim geçişi yok. */
function isikCizgisi(kes: { value: number }) {
  const g = new InstancedBufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new InstancedBufferAttribute(new Float32Array(EN_COK * 3), 3), b = new InstancedBufferAttribute(new Float32Array(EN_COK * 3), 3), e = new InstancedBufferAttribute(new Float32Array(EN_COK * 3), 3);
  g.setAttribute("aA", a); g.setAttribute("aB", b); g.setAttribute("aEk", e);
  const u = { uEkran: { value: new Vector2(1, 1) }, uGen: { value: 14 }, uCiz: { value: 0 }, uLed: { value: 0 }, uParla: { value: 0 }, uKes: kes };
  const m = new ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec3 aA; attribute vec3 aB; attribute vec3 aEk; // sıra, kalan, içte mi
      uniform vec2 uEkran; uniform float uGen; uniform float uCiz;
      varying vec2 vU; varying float vBoy; varying float vY; varying vec3 vEk;
      void main() {
        float t = aEk.z > 0.5 ? clamp((uCiz - aEk.x * 0.6) / 0.4, 0.0, 1.0) : 1.0;
        vec3 son = mix(aA, aB, t);
        vec4 p = projectionMatrix * viewMatrix * vec4(aA, 1.0), q = projectionMatrix * viewMatrix * vec4(son, 1.0);
        vec2 sp = p.xy / p.w * uEkran * 0.5, sq = q.xy / q.w * uEkran * 0.5, y = sq - sp;
        vBoy = length(y); y = vBoy > 0.01 ? y / vBoy : vec2(1.0, 0.0);
        vec2 n = vec2(-y.y, y.x);
        float u = position.x, uc = (u * 2.0 - 1.0) * uGen;
        vec4 k = mix(p, q, u);
        vec2 ek = y * uc + n * position.y * uGen;
        k.xy += ek / (uEkran * 0.5) * k.w;
        k.z -= 0.0012 * k.w;
        vU = vec2(u * vBoy + uc, position.y * uGen); vY = mix(aA.y, son.y, u); vEk = vec3(aEk.yz, t);
        gl_Position = k;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uGen; uniform float uKes; uniform float uLed; uniform float uParla;
      varying vec2 vU; varying float vBoy; varying float vY; varying vec3 vEk;
      void main() {
        float d = length(vec2(vU.x - clamp(vU.x, 0.0, vBoy), vU.y));
        float cizgi = smoothstep(0.0, 0.12, vY - uKes);           // henüz ahşap olmayan kısım
        float g = vEk.x > 1.0 ? vEk.x * uLed : max(vEk.x, max(cizgi, uParla)) * (vEk.y > 0.5 ? 0.5 * cizgi : 1.0) * step(0.001, vEk.z);
        float hale = max(0.0, 1.0 - d / uGen), oz = 1.0 - smoothstep(0.45, 1.35, d);
        vec3 c = vec3(1.0, 0.7, 0.36) * oz * 0.85 + vec3(1.0, 0.36, 0.07) * hale * hale * hale * 0.16;
        gl_FragColor = vec4(c * g, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const ag = new Mesh(g, m);
  ag.frustumCulled = false;
  ag.renderOrder = 5;
  return {
    ag, u,
    yaz(l: Cizgi[]) {
      l.slice(0, EN_COK).forEach((c, i) => { a.setXYZ(i, ...c.a); b.setXYZ(i, ...c.b); e.setXYZ(i, c.sira, KALAN[c.tur], c.tur === "ic" ? 1 : 0); });
      a.needsUpdate = b.needsUpdate = e.needsUpdate = true;
      g.instanceCount = Math.min(l.length, EN_COK);
    },
    birak() { g.dispose(); m.dispose(); },
  };
}

type Secim = {
  /** Çizim yüzeyi bütün hero'dur; dolap, kadraj kutusunun içine düşer. */
  kap: HTMLElement; kadraj: HTMLElement; etiketler: HTMLElement[];
  /** Yer değiştiren hareket yok: imleç ve eğimle kamera bakışı kapanır. Tek seferlik açılış ve ölçü geçişi yine oynar. */
  azHareket: boolean; en: number; boy: number;
  kayip: (k: boolean) => void;
};
const yumusat = (t: number) => { const u = MathUtils.clamp(t, 0, 1); return u * u * (3 - 2 * u); };

export async function heroKur({ kap, kadraj, etiketler, azHareket, en: en0, boy: boy0, kayip }: Secim) {
  const dokunmatik = window.matchMedia("(pointer: coarse)").matches, sade = (navigator.hardwareConcurrency ?? 8) <= 4;
  webglSart();
  const cizer = new WebGLRenderer({ antialias: !sade, alpha: true, powerPreference: dokunmatik ? "low-power" : "default" });
  const tuval = cizer.domElement;
  let oran = Math.min(window.devicePixelRatio, sade ? 1 : dokunmatik ? 1.5 : 2);
  cizer.setPixelRatio(oran);
  cizer.toneMapping = NeutralToneMapping;
  tuval.setAttribute("aria-hidden", "true");
  Object.assign(tuval.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block" });

  const sahne = new Scene(), kamera = new PerspectiveCamera(GORUS, KADRAJ, 0.1, 40), renk = RENKLER.ceviz;
  const oda = odaKur({ yansima: !sade, genis: [4.6, 7.6] });
  sahne.add(oda.duvar, oda.zemin, new HemisphereLight("#ffdcb4", "#4a2c18", 0.9));
  const on = new DirectionalLight("#ffe9d2", 2.3);
  on.position.set(-2.4, 2.6, 4);
  sahne.add(on);
  const lambalar = Array.from({ length: sade ? 1 : 2 }, () => new PointLight("#ffb866", 0, 1.9, 1.6));
  sahne.add(...lambalar);

  const kes = { value: -1 }, doku = damarDokusu(), damar = { value: renk.damar };
  const kutuG = new BoxGeometry(1, 1, 1), silindirG = new CylinderGeometry(0.5, 0.5, 1, 14);
  const ahsap = panelMalzemesi(doku, damar, kes), metal = new MeshStandardMaterial({ color: renk.kulp, metalness: 0.2, roughness: 0.4 });
  ahsap.roughness = 0.5;
  const N = 160, panel = new InstancedMesh(kutuG, ahsap, N), kulpS = new InstancedMesh(silindirG, metal, 60);
  panel.frustumCulled = kulpS.frustumCulled = false;
  const cizgi = isikCizgisi(kes);
  sahne.add(panel, kulpS, cizgi.ag);

  let s: Sonuc = heroDolabi(en0, boy0), acik = acikBolme(s);
  const olcu = { en: en0, boy: boy0 }, hedefOlcu = { ...olcu }, bakis = { x: 0, y: 0 }, hedefBakis = { x: 0, y: 0 };
  let acilma = 0, gecen = 0, parla = 0, led = 0;
  let kare = 0, son = 0, gorunur = true, bitti = false, kayipti = false, basladi = false, w = 0, h = 0;

  const mt = new Matrix4(), don = new Matrix4(), q = new Quaternion(), v = new Vector3(), o = new Vector3(), Y = new Vector3(0, 1, 0), c = new Color();
  const EKSEN = { x: new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2), y: new Quaternion(), z: new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2) };
  function matris(p: Parca) {
    const dx = s.kutular[0].en / 2;
    v.set(p.x + p.w / 2 - dx, p.y + p.h / 2, p.z + p.d / 2).multiplyScalar(M);
    if (p.silindir) { const uzun = { x: p.w, y: p.h, z: p.d }[p.silindir], cap = p.silindir === "x" ? p.h : p.w; o.set(cap, uzun, cap).multiplyScalar(M); q.copy(EKSEN[p.silindir]); }
    else { o.set(p.w, p.h, p.d).multiplyScalar(M); q.identity(); }
    mt.compose(v, q, o);
    const hk = p.hareket;
    if (hk?.tur === "don" && acilma && p.k.startsWith(`g${acik}-`)) {
      const px = (hk.x - dx) * M, pz = hk.z * M;
      don.makeRotationAxis(Y, yumusat(acilma) * (hk.yon < 0 ? 2.15 : 1.75) * hk.yon).setPosition(px, 0, pz);
      mt.premultiply(don.multiply(new Matrix4().makeTranslation(-px, 0, -pz)));
    }
    return mt;
  }
  function yerlestir() {
    let i = 0, j = 0;
    for (const p of s.parcalar) {
      if (p.silindir) { if (j < 60) kulpS.setMatrixAt(j++, matris(p)); continue; }
      if (i >= N) continue;
      panel.setMatrixAt(i, matris(p));
      panel.setColorAt(i++, c.set(p.rol === "kapak" ? renk.on : p.rol === "govde" ? renk.govde : renk.ic));
    }
    panel.count = i; kulpS.count = j;
    panel.instanceMatrix.needsUpdate = kulpS.instanceMatrix.needsUpdate = true;
    if (panel.instanceColor) panel.instanceColor.needsUpdate = true;
  }
  function kur() {
    s = heroDolabi(Math.round(olcu.en), Math.round(olcu.boy));
    acik = acikBolme(s);
    yerlestir();
    cizgi.yaz(cizgiler(s));
    const k = s.kutular[0], ic = s.icOlculer[0].bolmeler;
    oda.kutu(k.en * M, k.boy * M, k.derinlik * M);
    lambalar.forEach((p, i) => {
      const x = 18 + ic.slice(0, acik).reduce((t, b) => t + b + 18, 0) + ic[acik] / 2;
      p.position.set((x - k.en / 2) * M, k.boy * M * (sade ? 0.6 : i ? 0.45 : 0.78), k.derinlik * M * 0.8);
    });
  }

  function bak() {
    const k = kameraYeri(olcu.en / 100, olcu.boy / 100, 0.6, bakis.x * 0.13, bakis.y * 0.05);
    kamera.position.set(...k.konum);
    kamera.lookAt(...k.hedef);
    etiketYerleri(olcu.en / 100, olcu.boy / 100, 0.6).forEach((p, i) => {
      const [x, y] = k.izdusum(p);
      if (etiketler[i]) { etiketler[i].style.left = `${(x * 100).toFixed(2)}%`; etiketler[i].style.top = `${(y * 100).toFixed(2)}%`; }
    });
  }

  // Kare süresi yüksekse önce çözünürlük düşer, yetmezse açılış atlanır.
  let sayac = 0, toplam = 0;
  function yuk(dt: number) {
    if (gecen > 6 || dt > 400) return;
    if (++sayac <= 3) return;
    toplam += dt;
    if (sayac < 18) return;
    const ort = toplam / 15;
    sayac = 3; toplam = 0;
    if (ort < 27) return;
    if (oran > 1) { oran = 1; cizer.setPixelRatio(1); cizer.setSize(w, h, false); } else if (ort > 45) gecen = 99;
  }

  function iste() { if (!kare && !bitti && !kayipti && basladi && gorunur && !document.hidden) kare = requestAnimationFrame(ciz); }
  function ciz(t: number) {
    kare = 0;
    const ham = son ? t - son : 16, dt = Math.min(60, ham) / 1000;
    if (son) yuk(ham);
    son = t;
    let suruyor = false;
    if (gecen < 6) { gecen += dt; suruyor = true; }
    // Açılış: iç çizgiler çizilir (0-0,7), ahşap yükselir (0,5-2,3), kapaklar aralanır (1,9-3,3), LED yanar (2-2,9)
    const g = gecen, ust = olcu.boy / 100 + 0.2;
    cizgi.u.uCiz.value = MathUtils.clamp(g / 0.7, 0, 1);
    kes.value = g > 2.4 ? 9 : -0.15 + yumusat((g - 0.5) / 1.8) * (ust + 0.15);
    const y = MathUtils.clamp((g - 2) / 0.9, 0, 1);
    led = y >= 1 ? 1 : y < 0.16 ? y * 3.5 : y < 0.28 ? 0.12 : y < 0.42 ? 0.6 : y < 0.5 ? 0.3 : 0.3 + 1.4 * (y - 0.5);
    const a = yumusat((g - 1.9) / 1.4);
    if (a !== acilma) { acilma = a; yerlestir(); }

    const e = 1 - Math.exp(-dt / 0.09);
    if (olcu.en !== hedefOlcu.en || olcu.boy !== hedefOlcu.boy) {
      for (const k of ["en", "boy"] as const) { const f = hedefOlcu[k] - olcu[k]; olcu[k] = Math.abs(f) < 0.6 ? hedefOlcu[k] : olcu[k] + f * e; }
      parla = 1;
      kur();
      suruyor = true;
    } else if (parla > 0) { parla = Math.max(0, parla - dt / 0.9); suruyor = true; }
    const eb = 1 - Math.exp(-dt / 0.16);
    for (const k of ["x", "y"] as const) { const f = hedefBakis[k] - bakis[k]; if (Math.abs(f) > 0.002) { bakis[k] += f * eb; suruyor = true; } }

    cizgi.u.uParla.value = parla * parla * 0.9;
    cizgi.u.uLed.value = led;
    oda.guc(0.05 + led * 0.95);
    lambalar.forEach((p) => { p.intensity = led * 1.5; });
    bak();
    cizer.render(sahne, kamera);
    tuval.dataset.olcum = `${cizer.info.render.frame} ${cizer.info.render.calls} ${cizer.info.render.triangles} ${oran}`;
    if (suruyor) iste(); else son = 0;
  }

  function boyutla() {
    const r = kap.getBoundingClientRect(), k = kadraj.getBoundingClientRect();
    if (!r.width || !r.height || !k.width) return;
    if (w !== r.width || h !== r.height) { w = r.width; h = r.height; cizer.setSize(w, h, false); }
    kamera.setViewOffset(k.width, k.height, r.left - k.left, r.top - k.top, w, h);
    cizgi.u.uEkran.value.set(w, h);
    cizgi.u.uGen.value = MathUtils.clamp(k.width / 42, 7, 15);
    if (basladi && !kayipti) { cancelAnimationFrame(kare); kare = 0; ciz(performance.now()); }
  }

  const boyutGozu = new ResizeObserver(boyutla), ekranGozu = new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; son = 0; iste(); });
  const gorunurluk = () => { son = 0; iste(); };
  const imlec = (e: PointerEvent) => { hedefBakis.x = -(e.clientX / window.innerWidth - 0.5) * 2; hedefBakis.y = (e.clientY / window.innerHeight - 0.5) * 2; iste(); };
  let egim0: [number, number] | null = null;
  const egim = (e: DeviceOrientationEvent) => {
    if (e.gamma === null || e.beta === null) return;
    egim0 ??= [e.gamma, e.beta];
    const x = MathUtils.clamp((e.gamma - egim0[0]) / 22, -1, 1), y = MathUtils.clamp((e.beta - egim0[1]) / 22, -1, 1);
    if (Math.abs(x - hedefBakis.x) + Math.abs(y - hedefBakis.y) < 0.04) return;
    hedefBakis.x = x; hedefBakis.y = y; iste();
  };
  const kaybol = (e: Event) => { e.preventDefault(); kayipti = true; cancelAnimationFrame(kare); kare = 0; kayip(true); };
  const geriGel = () => { kayipti = false; kayip(false); son = 0; iste(); };

  const temizle = () => {
    bitti = true;
    cancelAnimationFrame(kare);
    boyutGozu.disconnect(); ekranGozu.disconnect();
    document.removeEventListener("visibilitychange", gorunurluk);
    window.removeEventListener("pointermove", imlec);
    window.removeEventListener("deviceorientation", egim);
    tuval.removeEventListener("webglcontextlost", kaybol);
    tuval.removeEventListener("webglcontextrestored", geriGel);
    cizgi.birak(); oda.birak();
    for (const x of [panel, kulpS, kutuG, silindirG, ahsap, metal, doku]) x.dispose();
    cizer.dispose();
    cizer.forceContextLoss();
    tuval.remove();
  };

  kur();
  kap.append(tuval);
  boyutla();
  bak();
  // Gölgelendiriciler ana akışı durdurmadan derlensin
  await cizer.compileAsync(sahne, kamera);

  return {
    /** Çizgi çizimi (SVG) bitince çağrılır; ilk kareyi çizip açılışı başlatır. */
    basla() {
      if (bitti) return;
      basladi = true;
      boyutGozu.observe(kap); boyutGozu.observe(kadraj); ekranGozu.observe(kap);
      document.addEventListener("visibilitychange", gorunurluk);
      tuval.addEventListener("webglcontextlost", kaybol);
      tuval.addEventListener("webglcontextrestored", geriGel);
      if (!azHareket) {
        if (!dokunmatik) window.addEventListener("pointermove", imlec, { passive: true });
        // iOS eğim için izin penceresi açar; süs için izin istenmez.
        else if (!sade && "DeviceOrientationEvent" in window && !("requestPermission" in DeviceOrientationEvent)) window.addEventListener("deviceorientation", egim);
      }
      ciz(performance.now());
    },
    olcu(en: number, boy: number) { hedefOlcu.en = en; hedefOlcu.boy = boy; iste(); },
    birak: temizle,
  };
}
export type HeroSahnesi = Awaited<ReturnType<typeof heroKur>>;
