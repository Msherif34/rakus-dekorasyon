import { CanvasTexture, MeshStandardMaterial, MirroredRepeatWrapping, SRGBColorSpace } from "three";

/** Hero ve /tasarla sahnelerinin ortak ahşabı. */

/** Dikey ahşap damarı: dosya yok, tuvale çizilir. Aynalı tekrar ettiği için ek yeri görünmez. */
export function damarDokusu() {
  const t = document.createElement("canvas"), W = (t.width = 512), H = (t.height = 1024), c = t.getContext("2d")!;
  // Sabit tohumlu rastgele: her açılışta aynı damar
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  c.fillStyle = "#fff";
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    const x = r() * W, faz = r() * 6, gen = 2 + r() * 9, koyu = r() < 0.18;
    c.strokeStyle = koyu ? `rgba(40,22,12,${0.08 + r() * 0.12})` : `rgba(60,38,22,${0.02 + r() * 0.06})`;
    c.lineWidth = koyu ? 0.8 + r() * 1.4 : 2 + r() * 10;
    c.beginPath();
    for (let y = -10; y <= H + 10; y += 32) c.lineTo(x + Math.sin(y / 210 + faz) * gen + Math.sin(y / 67 + faz * 2) * 1.4, y);
    c.stroke();
  }
  const d = new CanvasTexture(t);
  d.colorSpace = SRGBColorSpace;
  d.wrapS = d.wrapT = MirroredRepeatWrapping;
  d.anisotropy = 4;
  return d;
}

/**
 * Bütün panel parçaları tek birim küpün örnekleridir. Doku ölçeği ve kenar çizgisi parçanın gerçek
 * boyutundan (örnek matrisinden) hesaplanır; böylece damar uzamaz, 3 mm'lik aralıklar uzaktan da okunur.
 * kes verilirse o yüksekliğin üstü henüz ahşap değildir; sınırında ışık yanar (hero'nun açılışı).
 */
export function panelMalzemesi(doku: CanvasTexture, damar: { value: number }, kes?: { value: number }) {
  const m = new MeshStandardMaterial({ map: doku, roughness: 0.62, metalness: 0 });
  m.onBeforeCompile = (g) => {
    g.uniforms.uDamar = damar;
    if (kes) g.uniforms.uKes = kes;
    g.vertexShader = g.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vYuz; varying vec2 vYuzB;${kes ? " varying float vKesY;" : ""}`)
      .replace("#include <uv_vertex>", `#include <uv_vertex>
        vec3 oB = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vec3 oP = (position + 0.5) * oB, oN = abs(normal);
        if (oN.x > 0.5) { vYuz = oP.zy; vYuzB = oB.zy; }
        else if (oN.y > 0.5) { vYuz = oP.xz; vYuzB = oB.xz; }
        else { vYuz = oP.xy; vYuzB = oB.xy; }
        float no = float(gl_InstanceID);
        vMapUv = (vYuzB.x > vYuzB.y * 1.15 ? vYuz.yx : vYuz) / vec2(0.7, 2.2) + fract(sin(vec2(no * 12.9898, no * 78.233)) * 43758.5);
        ${kes ? "vKesY = (instanceMatrix * vec4(position, 1.0)).y;" : ""}`);
    g.fragmentShader = g.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vYuz; varying vec2 vYuzB; uniform float uDamar;${kes ? " varying float vKesY; uniform float uKes;" : ""}`)
      .replace("#include <map_fragment>", `
        ${kes ? "if (vKesY > uKes) discard;" : ""}
        diffuseColor.rgb *= mix(vec3(1.0), texture2D(map, vMapUv).rgb, uDamar);
        vec2 kx = min(vYuz, vYuzB - vYuz), kw = min(max(vec2(0.0015), fwidth(vYuz) * 1.3), vYuzB * 0.2);
        vec2 kk = smoothstep(vec2(0.0), kw, kx);
        diffuseColor.rgb *= mix(0.5, 1.0, min(kk.x, kk.y));`);
    if (kes) g.fragmentShader = g.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vec3(1.0, 0.45, 0.1) * 2.2 * exp((vKesY - uKes) * 16.0);");
  };
  m.customProgramCacheKey = () => (kes ? "panel-kes" : "panel");
  return m;
}

/** Three.js WebGL yokken konsola hata yazar; önce sorulur. */
export function webglSart() {
  const g = document.createElement("canvas").getContext("webgl2");
  if (!g) throw new Error("WebGL yok");
  g.getExtension("WEBGL_lose_context")?.loseContext();
}
