import { Color, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from "three";

/**
 * Stüdyo: çıta duvar ve cilalı zemin. Dolabın arkasındaki gizli LED'in ışığı tek formülle hesaplanır:
 * duvara dolabın kenarından uzaklaştıkça azalarak vurur, zeminde yansıması görünür. Işık kaynağı ve ek çizim geçişi yok.
 */
const ORTAK = /* glsl */ `
  uniform vec3 uKutu; uniform float uGuc; uniform vec3 uAhsap; uniform vec2 uSolma;
  float sayi(float n) { return fract(sin(n * 91.345) * 47453.545); }
  float hale(vec2 p) {
    vec2 q = abs(p - vec2(0.0, uKutu.y * 0.5)) - vec2(uKutu.x, uKutu.y) * 0.5;
    float d = length(max(q, 0.0));
    return 0.95 * exp(-d * 9.0) + 0.42 * exp(-d * 2.3);
  }
  vec3 duvar(vec2 p, float netlik) {
    float s = p.x / 0.075, f = fract(s), no = floor(s);
    // Çıta aralığı koyu; ışığa bakan kenar parlak
    float derz = smoothstep(0.0, 0.10 + netlik, f) * smoothstep(0.0, 0.10 + netlik, 0.80 - f);
    float yuz = p.x > 0.0 ? 1.0 - f : f, g = hale(p) * uGuc;
    float acik = mix(derz, 0.62, clamp(netlik * 1.6, 0.0, 1.0));
    vec3 ahsap = uAhsap * (0.8 + 0.4 * sayi(no));
    return ahsap * (0.035 + 0.03 * acik) + ahsap * vec3(1.0, 0.63, 0.27) * g * (0.12 + acik * (0.7 + 0.7 * yuz)) * 4.6;
  }
  float solma(vec3 p) { return (1.0 - smoothstep(uSolma.x, uSolma.y, abs(p.x))) * (1.0 - smoothstep(uSolma.x * 0.72, uSolma.y * 0.8, max(p.y, p.z))); }
  vec3 yumusat(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b)) * 0.55); }
`;
const KOSE = /* glsl */ `varying vec3 vP; void main() { vec4 d = modelMatrix * vec4(position, 1.0); vP = d.xyz; gl_Position = projectionMatrix * viewMatrix * d; }`;
const DUVAR = /* glsl */ `varying vec3 vP; ${ORTAK}
  void main() {
    gl_FragColor = vec4(yumusat(duvar(vP.xy, fwidth(vP.x) / 0.075)), solma(vP));
    #include <colorspace_fragment>
  }`;
const ZEMIN = /* glsl */ `varying vec3 vP; ${ORTAK}
  void main() {
    vec3 c = uAhsap * 0.03;
    #ifdef YANSIMA
      vec3 b = normalize(vP - cameraPosition), y = vec3(b.x, -b.y, b.z);
      if (y.z < 0.0) {
        float parlak = 0.1 + 0.5 * pow(1.0 - abs(b.y), 4.0);
        vec3 on = vP + y * ((uKutu.z - vP.z) / y.z), ar = vP - y * (vP.z / y.z);
        // Zemin mat cilalı: yansıma dolaptan uzaklaştıkça dağılır
        float s = 0.06 + 0.7 * max(0.0, vP.z - uKutu.z);
        float dolap = step(uKutu.z, vP.z) * (1.0 - smoothstep(-s, s, abs(on.x) - uKutu.x * 0.5)) * (1.0 - smoothstep(-s, s, on.y - uKutu.y));
        c += mix(duvar(ar.xy, 0.8) * parlak, uAhsap * 0.05 * uGuc, dolap);
      }
    #endif
    vec2 q = abs(vP.xz - vec2(0.0, uKutu.z * 0.5)) - vec2(uKutu.x, uKutu.z) * 0.5;
    float d = length(max(q, 0.0));
    c += uAhsap * vec3(1.0, 0.6, 0.26) * uGuc * 0.55 * exp(-d * 3.0) * smoothstep(-0.02, 0.25, d + 0.04);
    gl_FragColor = vec4(yumusat(c), solma(vP));
    #include <colorspace_fragment>
  }`;

/** genis: ışıksız duvarın sayfa zeminine karışmaya başladığı ve bittiği uzaklık (m) */
export function odaKur({ yansima = true, genis = [3.6, 6.5] as [number, number] } = {}) {
  const uniforms = { uKutu: { value: new Vector3(2.4, 2.2, 0.6) }, uGuc: { value: 1 }, uAhsap: { value: new Color("#7a4c2e") }, uSolma: { value: genis } };
  const g = new PlaneGeometry(1, 1), ortak = { vertexShader: KOSE, uniforms, transparent: true, depthWrite: false };
  const dM = new ShaderMaterial({ ...ortak, fragmentShader: DUVAR }), zM = new ShaderMaterial({ ...ortak, fragmentShader: ZEMIN, defines: yansima ? { YANSIMA: 1 } : {} });
  const duvar = new Mesh(g, dM), zemin = new Mesh(g, zM);
  duvar.scale.set(16, 8, 1); duvar.position.set(0, 4, -0.004);
  zemin.scale.set(16, 8, 1); zemin.rotation.x = -Math.PI / 2; zemin.position.set(0, 0, 4 - 0.004);
  duvar.renderOrder = zemin.renderOrder = -2;
  return {
    duvar, zemin,
    /** Dolabın dış ölçüsü (m) */
    kutu(en: number, boy: number, derinlik: number) { uniforms.uKutu.value.set(en, boy, derinlik); },
    guc(n: number) { uniforms.uGuc.value = n; },
    birak() { g.dispose(); dM.dispose(); zM.dispose(); },
  };
}
