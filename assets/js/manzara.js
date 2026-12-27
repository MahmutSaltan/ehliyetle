// Yolun çevresi: gökyüzü, dağlar, bulutlar, arazi, asfalt, ağaçlar, çimen. Dokuların çoğu açılışta hesaplanır, indirilmez.
import * as T from './three.js';
import { kivrim, kivir, tuval } from './modeller.js';

const { clamp, lerp, smoothstep } = T.MathUtils;
export const saatU = { value: 0 };

/** Tekrarlanabilir rastgele sayı: her açılışta aynı manzara. */
export const zar = (t) => () => ((t = (t * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- gürültü dokusu
let gurT = null;
/** Kenarları birbirine uyan 256'lık doku. R: iri, G: ince, B: çok iri lekeler, A: tane. */
export function gurultu() {
  if (gurT) return gurT;
  const n = 256, D = new Uint8Array(n * n * 4), r = zar(91);
  const kat = (per) => { const L = Float32Array.from({ length: per * per }, r), A = new Float32Array(n * n); for (let y = 0; y < n; y++) { const v = (y / n) * per, j = v | 0, fv = v - j, sv = fv * fv * (3 - 2 * fv), j0 = j * per, j1 = ((j + 1) % per) * per; for (let x = 0; x < n; x++) { const u = (x / n) * per, i = u | 0, fu = u - i, su = fu * fu * (3 - 2 * fu), i1 = (i + 1) % per, a = L[j0 + i], b = L[j0 + i1], c = L[j1 + i], d = L[j1 + i1]; A[y * n + x] = a + (b - a) * su + (c - a + (a - b - c + d) * su) * sv; } } return A; };
  const K = [4, 8, 16, 32, 64, 128].map(kat);
  for (let i = 0; i < n * n; i++) {
    D[i * 4] = 255 * clamp((K[1][i] * 0.5 + K[2][i] * 0.27 + K[3][i] * 0.15 + K[4][i] * 0.08 - 0.5) * 1.5 + 0.5, 0, 1);
    D[i * 4 + 1] = 255 * clamp((K[3][i] * 0.4 + K[4][i] * 0.35 + K[5][i] * 0.25 - 0.5) * 1.5 + 0.5, 0, 1);
    D[i * 4 + 2] = 255 * clamp((K[0][i] * 0.62 + K[1][i] * 0.28 + K[2][i] * 0.1 - 0.5) * 1.6 + 0.5, 0, 1);
    D[i * 4 + 3] = 255 * r();
  }
  gurT = new T.DataTexture(D, n, n); gurT.wrapS = gurT.wrapT = T.RepeatWrapping; gurT.magFilter = T.LinearFilter; gurT.minFilter = T.LinearMipmapLinearFilter; gurT.generateMipmaps = true; gurT.anisotropy = 4; gurT.needsUpdate = true;
  return gurT;
}

// ---------------------------------------------------------------- gökyüzü, dağlar
/** Dağ sıralarının ufuk çizgisi: her sütun bir yön, R uzaktaki karlı dağ, G orta sıra, B yakın tepeler (radyan). */
function sirtlar() {
  const n = 2048, D = new Uint16Array(n * 4), r = zar(37);
  const dalga = (kat, sert) => { const L = kat.map(([per]) => Float32Array.from({ length: per }, r)); return (u) => { let o = 0; kat.forEach(([per, g], k) => { const x = u * per, i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f), v = lerp(L[k][i % per], L[k][(i + 1) % per], s); o += g * (sert ? 1 - Math.abs(2 * v - 1) : v); }); return o; }; };
  const uzak = dalga([[22, 0.5], [47, 0.27], [101, 0.14], [211, 0.07], [430, 0.035]], true), orta = dalga([[13, 0.6], [31, 0.25], [83, 0.1], [190, 0.05], [420, 0.02]], true), yakin = dalga([[17, 0.7], [41, 0.25], [150, 0.05]], false), oy = dalga([[60, 0.6], [140, 0.4]], true);
  const koni = (d, w) => Math.max(0, 1 - Math.abs(d) / w);
  for (let i = 0; i < n; i++) {
    const u = i / n, a = (u - 0.5) * Math.PI * 2; // a: yolun ilerisi 0, sağ artı
    // Erciyes'e benzer tek başına karlı dağ, sağında daha alçak omuzları
    const p = 0.142 * koni(a - 0.12, 0.62) ** 1.75 + 0.03 * koni(a - 0.31, 0.2) ** 1.2 + 0.018 * koni(a + 0.1, 0.16) ** 1.2;
    D[i * 4] = T.DataUtils.toHalfFloat(p * (0.9 + 0.16 * oy(u)) + 0.028 + 0.036 * uzak(u));
    D[i * 4 + 1] = T.DataUtils.toHalfFloat(0.004 + 0.066 * orta(u) * (0.55 + 0.45 * Math.cos(a * 3 + 2.4)) + 0.014);
    D[i * 4 + 2] = T.DataUtils.toHalfFloat(-0.012 + 0.05 * yakin(u)); D[i * 4 + 3] = T.DataUtils.toHalfFloat(1);
  }
  const t = new T.DataTexture(D, n, 1, T.RGBAFormat, T.HalfFloatType); t.wrapS = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
}

export function gokYap(bulutDoku) {
  const u = { ust: { value: new T.Color() }, orta: { value: new T.Color() }, ufuk: { value: new T.Color() }, isik: { value: new T.Color() }, gunes: { value: new T.Vector3(0, 0.3, -1) }, disk: { value: 0 }, gece: { value: 0 }, don: { value: 0 }, sirt: { value: sirtlar() }, gur: { value: gurultu() }, saat: saatU };
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = (projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.)).xyww; }',
    fragmentShader: `uniform vec3 ust, orta, ufuk, isik, gunes; uniform float disk, gece, don, saat; uniform sampler2D sirt, gur; varying vec3 d;
      float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){
        vec3 n = normalize(d), g = normalize(gunes); float el = asin(clamp(n.y, -1., 1.)), az = atan(n.x, -n.z);
        // açık hava: ufukta sıcak ve parlak, yukarı çıktıkça derinleşir
        vec3 c = mix(ufuk, orta, smoothstep(-.02, .2, el)); c = mix(c, ust, smoothstep(.12, .75, el));
        float a = acos(clamp(dot(n, g), -1., 1.));
        c += isik * (.34 * exp(-a * 3.2) + .4 * exp(-a * 11.) * (1. - gece)) * (.25 + .75 * smoothstep(-.1, .1, el));
        float dw = fwidth(a); c = mix(c, vec3(1., .97, .82) * 1.15, step(.001, disk) * (1. - smoothstep(disk - dw, disk + dw, a)));
        if (gece > .01) { vec2 q = vec2(az * 38., el * 42.), k = floor(q); float r = h2(k), s = h2(k + 7.); vec2 o = fract(q) - .2 - .6 * vec2(h2(k + 3.), h2(k + 5.)); float y = smoothstep(.055 + .05 * s, .0, length(o)) * step(.72, r); c += y * gece * smoothstep(.03, .3, el) * (.55 + .45 * sin(saat * (1. + s * 2.) + r * 40.)) * vec3(.85, .95, 1.); }
        // dağlar: uzaktan yakına üç sıra, her biri havanın rengine karışır
        float w = fwidth(el) * .8; if (el < .19) { float x = az / 6.2831853 + .5 + don; vec4 h = textureLod(sirt, vec2(x, .5), 0.);
        float yan = clamp((textureLod(sirt, vec2(x + .006, .5), 0.).r - textureLod(sirt, vec2(x - .006, .5), 0.).r) * 34., -1., 1.);
        float ic = h.r - el, eg = (textureLod(gur, vec2(x * 17., ic * 3.), .6).r - .5) * .03, v = textureLod(gur, vec2(x * 58. + eg * 9. + ic * (yan > 0. ? -5. : 5.), ic * 4.2 + eg * 8.), .6).r * .62 + textureLod(gur, vec2(x * 150. - ic * 8., ic * 15.), .6).r * .38;
        float isikli = smoothstep(-.3, .3, yan * .55 + (v - .5) * 2.4);
        vec3 kaya = mix(orta * .52 + vec3(.0, .015, .05), mix(orta, isik, .38) * .86, isikli);
        vec3 kar = mix(mix(orta, vec3(.62, .78, .92), .5) * .92, vec3(1.02, .99, .94) * mix(vec3(1.), isik, .3), isikli) * (1. - .72 * gece);
        kaya = mix(kaya, kar, smoothstep(.0, .012, el - .088 + (v - .5) * .17));
        vec3 kat = mix(kaya, ufuk, .2 + .68 * smoothstep(.09, -.01, el)); c = mix(c, kat, smoothstep(-w, w, ic));
        float v2 = textureLod(gur, vec2(x * 23. + (h.g - el) * 2., (h.g - el) * 6.), .6).r;
        kat = mix(mix(orta * vec3(.36, .52, .5), orta * vec3(.62, .8, .62), smoothstep(.35, .7, v2)), ufuk, .3 + .55 * smoothstep(.045, -.02, el)); c = mix(c, kat, smoothstep(-w, w, h.g - el));
        float v3 = textureLod(gur, vec2(x * 60., el * 20.), .6).r;
        kat = mix(orta * mix(vec3(.3, .47, .33), vec3(.5, .68, .38), v3), ufuk, .2 + .5 * smoothstep(.02, -.045, el)); c = mix(c, kat, smoothstep(-w, w, h.b - el + (v3 - .5) * .004)); }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (h2(gl_FragCoord.xy) - .5) / 200.; // düz geçişlerde şeritlenmeyi önler
      }`,
  });
  const kok = new T.Group(), gok = new T.Mesh(new T.SphereGeometry(10, 24, 16), m); gok.frustumCulled = false; gok.renderOrder = 8; // en son çizilir: önü kapalı yerler boşuna hesaplanmaz
  kok.add(gok);
  // bulutlar: gökyüzünde duran, çok yavaş süzülen kartlar
  const bm = new T.ShaderMaterial({
    blending: T.CustomBlending, depthWrite: false, fog: false, uniforms: { doku: { value: bulutDoku }, koyu: { value: new T.Color() }, acik: { value: new T.Color() }, gorun: { value: 1 }, saat: saatU },
    vertexShader: `attribute vec4 yer; attribute float sira; uniform float saat; varying vec2 v; varying float yk;
      void main(){ v = vec2(uv.x, (uv.y + sira) / 3.); float az = yer.x + saat * .0009 * (1. + sira * .3) + position.x * yer.z, el = yer.y + position.y * yer.z / 3.; yk = el;
        gl_Position = (projectionMatrix * mat4(mat3(viewMatrix)) * vec4(sin(az) * cos(el), sin(el), -cos(az) * cos(el), 1.)).xyww; }`,
    fragmentShader: `uniform sampler2D doku; uniform vec3 koyu, acik; uniform float gorun; varying vec2 v; varying float yk;
      void main(){ vec4 t = texture2D(doku, v); gl_FragColor = vec4(mix(koyu, acik, smoothstep(.05, .85, t.r)), t.a * gorun * (.55 + .45 * smoothstep(.05, .22, yk)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const L = [[-0.62, 0.2, 0.62, 2], [-0.12, 0.33, 0.5, 0], [0.5, 0.235, 0.66, 1], [0.98, 0.33, 0.7, 2], [-1.25, 0.3, 0.8, 1], [1.7, 0.24, 0.7, 0], [-2.1, 0.26, 0.8, 0], [2.6, 0.3, 0.8, 1], [0.16, 0.62, 0.9, 1]], bg = new T.PlaneGeometry(1, 1, 8, 1), ig = new T.InstancedBufferGeometry();
  ig.index = bg.index; ig.attributes.position = bg.attributes.position; ig.attributes.uv = bg.attributes.uv; ig.instanceCount = L.length;
  ig.setAttribute('yer', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(([a, e, s]) => [a, e, s, 0])), 4)); ig.setAttribute('sira', new T.InstancedBufferAttribute(new Float32Array(L.map((l) => 2 - l[3])), 1));
  const bulut = new T.Mesh(ig, bm); bulut.frustumCulled = false; bulut.renderOrder = 9; kok.add(bulut);
  return { kok, u, bu: bm.uniforms, bulut };
}

// ---------------------------------------------------------------- arazi
let YANYOL = 183, DUZLUK = 850;
/** Yolun iki yanında yumuşak tepeler. Aynı hesap ekran kartında da yapılır (yukGL). */
export function yukseklik(x, z) {
  const a = Math.abs(x), s = -z; let h = smoothstep(a, 9, 48) * (2.1 * Math.sin(s * 0.019 + x * 0.021) + 1.4 * Math.sin(s * 0.043 - x * 0.035 + 1.7) + 1.5 + (a - 9) * 0.055);
  h *= smoothstep(Math.abs(s - YANYOL), 7, 30); if (x > 0) h *= smoothstep(Math.hypot((x - 14) * 0.8, s - DUZLUK), 13, 36);
  return h + 0.1 * Math.sin(s * 0.31 + x) * smoothstep(a, 6, 12);
}
const yukGL = `float yuk(vec2 p){ float a = abs(p.x), s = -p.y; float h = smoothstep(9., 48., a) * (2.1 * sin(s * .019 + p.x * .021) + 1.4 * sin(s * .043 - p.x * .035 + 1.7) + 1.5 + (a - 9.) * .055);
  h *= smoothstep(7., 30., abs(s - ${YANYOL}.)); if (p.x > 0.) h *= smoothstep(13., 36., length(vec2((p.x - 14.) * .8, s - ${DUZLUK}.)));
  return h + .1 * sin(s * .31 + p.x) * smoothstep(6., 12., a); }\n`;
/** Çimenin, tarlaların ve yol kenarındaki toprağın rengi. p: dünya (x, z) */
const cimGL = `uniform sampler2D gur; uniform vec3 cim;
  vec3 cimen(vec2 p){ float a = abs(p.x); vec4 i = texture2D(gur, p * .011), o = texture2D(gur, p * .061); float t = o.g * .5 + i.r * .5;
    vec3 c = mix(cim * vec3(.72, .8, .74), cim * vec3(1.18, 1.12, .82), smoothstep(.3, .72, t)); c = mix(c, cim * vec3(1.55, 1.24, .62), .5 * smoothstep(.55, .82, i.b));
    // uzaktaki tarlalar: ekili şeritler
    vec2 k = p * vec2(.024, .017) + (i.b - .5) * .35; float f = fract(sin(dot(floor(k), vec2(12.9, 78.2))) * 43758.5); float sr = .5 + .5 * sin((f > .5 ? p.x + p.y * .3 : p.y - p.x * .2) * 1.7);
    vec3 tar = f < .3 ? cim * vec3(1.9, 1.35, .5) : f < .55 ? cim * vec3(.8, .95, .7) : f < .78 ? cim * vec3(1.25, 1.18, .7) : vec3(.36, .235, .13);
    return mix(c, tar * (.88 + .16 * sr), smoothstep(26., 44., a) * .72); }\n`;

export function araziYap(sahne, u) {
  // arabayla birlikte ilerleyen ızgara: yola yakın sık, uzakta seyrek
  const X = [0, 4.4, 5, 5.8, 7, 9, 11.5, 14.5, 18, 22, 27, 33, 40, 49, 60, 74, 92, 116, 150, 200], xs = [...X.slice(1).reverse().map((x) => -x), ...X], Z = [], P = [], I = [];
  for (let z = 32; z > -120; z -= 4) Z.push(z); for (let z = -120; z >= -300; z -= 12) Z.push(z);
  for (const z of Z) for (const x of xs) P.push(x, 0, z);
  for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < xs.length - 1; j++) { const a = i * xs.length + j, b = a + xs.length; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(P.length).map((_, i) => +(i % 3 === 1)), 3)); g.setIndex(I);
  const m = kivir(new T.MeshLambertMaterial({ color: 0xffffff })); const once = m.onBeforeCompile; m.userData.anahtar = 'arazi';
  m.onBeforeCompile = (s, r) => {
    once(s, r); s.uniforms.gur = { value: gurultu() }; s.uniforms.cim = u.cim;
    s.vertexShader = 'varying vec2 yp;\n' + yukGL + s.vertexShader
      .replace('#include <beginnormal_vertex>', `vec2 w0 = (modelMatrix * vec4(position, 1.)).xz; float y0 = yuk(w0); vec3 objectNormal = normalize(vec3(y0 - yuk(w0 + vec2(1., 0.)), 1., y0 - yuk(w0 + vec2(0., 1.))));`)
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.x, y0 - .07, position.z); yp = w0;');
    s.fragmentShader = 'varying vec2 yp;\n' + cimGL + s.fragmentShader.replace('#include <color_fragment>', `
      { float a = abs(yp.x); vec4 ince = texture2D(gur, yp * .37), t2 = texture2D(gur, yp * 1.9); vec3 c = cimen(yp) * (.8 + .4 * ince.g) * (.86 + .28 * t2.g);
        // stabilize banket: çimene düzensiz karışır
        float yy = abs(yp.y + ${YANYOL}.), kn = min(a - 4.4, (yy - 4.4) + step(a, 0.) * 99.), br = smoothstep(.55, .95, 1.15 - max(kn, 0.) * .62 + (ince.r - .5) * 1.3);
        vec3 cakil = mix(vec3(.27, .235, .18), vec3(.46, .415, .335), t2.g * .6 + ince.g * .4) * (.75 + .5 * t2.a * .5 + .12);
        diffuseColor.rgb = mix(c, cakil, br); }`);
  };
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; sahne.add(o);
  return { o, ciz: (capa) => { o.position.z = -Math.round(capa / 12) * 12; } };
}

/** Asfalt: tekerlek izleri, yamalar, tane; çizgiler gölgelendiricide, hafif aşınmış. */
export function yolMalzemesi(P) {
  const m = kivir(new T.MeshLambertMaterial({ color: 0xffffff })), once = m.onBeforeCompile; m.userData.anahtar = 'yol';
  m.onBeforeCompile = (s, r) => {
    once(s, r); s.uniforms.gur = { value: gurultu() };
    s.vertexShader = 'varying vec2 yp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nyp = (modelMatrix * vec4(position, 1.)).xz;');
    s.fragmentShader = `varying vec2 yp; uniform sampler2D gur; 
      float bant(float d, float w){ float a = fwidth(d); return clamp((w - abs(d)) / max(a, 1e-4) + .5, 0., 1.) * min(1., w * 2. / max(a, 1e-4)); }\n` + s.fragmentShader
      .replace('#include <color_fragment>', `
      { float x = yp.x, sy = -yp.y, a = abs(x), yy = abs(sy - ${P.yan}.); bool yan = yy < 4.4 && a > 4.4;
        vec4 i = texture2D(gur, yp * vec2(.05, .018)), o = texture2D(gur, yp * .33), t = texture2D(gur, yp * 2.7);
        float en = yan ? sy - ${P.yan}. : x; float tekerlek = exp(-pow((abs(abs(en) - 2.05) - .82) / .3, 2.));
        vec3 c = mix(vec3(.105, .112, .12), vec3(.158, .163, .166), i.r * .7 + o.r * .3); c *= 1. - .17 * tekerlek; c *= .78 + .3 * t.g + .2 * (t.a - .4);
        // yama: dikdörtgen, biraz daha koyu, kenarında ziftli derz
        vec2 k = vec2(floor(sy / 31.), step(0., x)); float hs = fract(sin(dot(k, vec2(41.3, 17.7))) * 9543.1); vec2 q = abs(vec2(a - 2.2, mod(sy, 31.) - 8. - 14. * hs)) - vec2(1.1 + hs * .6, 1.6 + 2.4 * hs); float yd = max(q.x, q.y); if (hs > .52 && a < 4.2) { c *= mix(1., .8, smoothstep(.02, -.02, yd)); c *= 1. - .5 * bant(yd, .03); }
        // kenarda biriken toz
        c = mix(c, vec3(.36, .31, .24), .55 * smoothstep(3.75, 4.6, a + (o.r - .5) * .8) * float(!yan) * step(.5, float(!(x > 0. && abs(sy - ${P.yuva}.) < 20.))));
        // çizgiler
        float kav = smoothstep(5.2, 5.0, yy), l = 0.;
        l = max(l, bant(a - 4.05, .065) * (1. - kav) * float(!(x > 0. && abs(sy - ${P.yuva}.) < 20.)));
        l = max(l, bant(x, .07) * clamp((1.5 - abs(mod(sy + 40., 7.) - 3.5)) / max(fwidth(sy), 1e-3) + .5, 0., 1.) * (1. - kav));
        l = max(l, bant(sy - ${P.dur}, .24) * step(.12, x) * step(x, 3.98));
        if (yan) l = max(bant(yy - 4.05, .065) * step(5.4, a), bant(sy - ${P.yan}., .07) * step(abs(mod(a, 7.) - 3.5), 1.5) * step(7., a));
        float asinma = l * (.8 + .2 * smoothstep(.25, .5, o.g)) * (.86 + .14 * smoothstep(.3, .55, t.g));
        diffuseColor.rgb = mix(c, vec3(.82, .83, .8), asinma); }`);
  };
  return m;
}

// ---------------------------------------------------------------- ağaçlar
/** Yaprak kümesi: saydam zeminde gelişigüzel duran yapraklar. Renk kanalı yalnız açıklık-koyuluk taşır. */
function yaprakDoku(tur) {
  const n = 256, c = document.createElement('canvas'); c.width = n * 2; c.height = n; const x = c.getContext('2d', { willReadFrequently: true }), r = zar(5 + tur);
  // sol: geniş yaprak, sağ: iğne/ince yaprak
  for (const [k, adet, boy, en] of [[0, 150, 30, 0.46], [1, 330, 40, 0.13]]) for (let i = 0; i < adet; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 94, px = n / 2 + Math.cos(a) * d + k * n, py = n / 2 + Math.sin(a) * d, l = boy * (0.65 + r() * 0.6), t = (i / adet) * 0.42 + r() * 0.3 + 0.28;
    x.save(); x.translate(px, py); x.rotate(a + (r() - 0.5) * 1.9 + Math.PI / 2); x.fillStyle = `rgb(${(t * 255) | 0},0,0)`; x.beginPath(); x.moveTo(0, -l / 2); x.quadraticCurveTo(l * en, -l * 0.08, 0, l / 2); x.quadraticCurveTo(-l * en, -l * 0.08, 0, -l / 2); x.fill(); x.restore();
  }
  const im = x.getImageData(0, 0, n * 2, n), D = im.data, o = new Uint8Array(D.length); for (let i = 0; i < D.length; i += 4) { const a = D[i + 3] / 255; o[i] = o[i + 1] = o[i + 2] = D[i] * a + 150 * (1 - a); o[i + 3] = D[i + 3]; }
  const t = new T.DataTexture(o, n * 2, n); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t;
}

/** Loblardan ağaç: içte koyu dolgu (gölgeyi de o düşürür), dışta hep kameraya bakan yaprak kümeleri. */
function agacGeo(loblar, govde, { adet, boy, tur, tohum }) {
  const r = zar(tohum), alan = loblar.map(([, , , a, b]) => a * (a + b)), top = alan.reduce((x, y) => x + y, 0), M = [], K = [], N = [], R = [];
  const ust = Math.max(...loblar.map((l) => l[1] + l[4])), alt = Math.min(...loblar.map((l) => l[1] - l[4])), oy = loblar.reduce((s, l, i) => s + l[1] * alan[i], 0) / top;
  loblar.forEach(([x, y, z, a, b], li) => { const n = Math.max(4, Math.round((adet * alan[li]) / top)); for (let i = 0; i < n; i++) {
    const t = 1 - (2 * (i + 0.5)) / n, f = i * 2.39996 + r() * 0.8, s = Math.sqrt(1 - t * t), dx = Math.cos(f) * s, dz = Math.sin(f) * s, px = x + dx * a * 0.9, py = y + t * b * 0.9, pz = z + dz * a * 0.9;
    // başka lobun derininde kalanı atla
    if (loblar.some(([X, Y, Z, A, B], q) => q !== li && ((px - X) / A) ** 2 + ((py - Y) / B) ** 2 + ((pz - Z) / A) ** 2 < 0.45)) continue;
    const nx = dx * 0.75 + (px / (Math.hypot(px, py - oy, pz) || 1)) * 0.5, ny = t * 0.75 + 0.22 + ((py - oy) / (Math.hypot(px, py - oy, pz) || 1)) * 0.4, nz = dz * 0.75 + (pz / (Math.hypot(px, py - oy, pz) || 1)) * 0.5, L = Math.hypot(nx, ny, nz);
    const bs = boy * (0.8 + r() * 0.45), dn = r() * 6.283, golge = lerp(0.5, 1.08, clamp((py - alt) / (ust - alt), 0, 1) ** 0.8) * (0.8 + 0.2 * (t * 0.5 + 0.5)) * (0.92 + r() * 0.16);
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { M.push(px, py, pz); N.push(nx / L, ny / L, nz / L); K.push((u * Math.cos(dn) - v * Math.sin(dn)) * bs * 0.5, (u * Math.sin(dn) + v * Math.cos(dn)) * bs * 0.5, (u * 0.5 + 0.5) * 0.5 + tur * 0.5, v * 0.5 + 0.5); R.push(golge); }
  } });
  const y = new T.BufferGeometry(); y.setAttribute('position', new T.BufferAttribute(new Float32Array(M), 3)); y.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); y.setAttribute('kose', new T.BufferAttribute(new Float32Array(K), 4)); y.setAttribute('golge', new T.BufferAttribute(new Float32Array(R), 1));
  // dolgu ve gövde
  const P = [], Q = [], C = [], ek = (g, rk) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); Q.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(...rk); } };
  for (const [x, yy, z, a, b] of loblar) { const g = new T.IcosahedronGeometry(1, 1); g.setAttribute('normal', g.attributes.position.clone()); ek(g.scale(a * 0.8, b * 0.8, a * 0.8).translate(x, yy, z), [0, 1, 0]); }
  for (const [x0, y0, z0, x1, y1, z1, r0, r1] of govde) { const v = new T.Vector3(x1 - x0, y1 - y0, z1 - z0), L = v.length(), g = new T.CylinderGeometry(r1, r0, L, 7, 1, true); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); ek(g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), [1, 0, 0]); }
  const d = new T.BufferGeometry(); d.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); d.setAttribute('normal', new T.BufferAttribute(new Float32Array(Q), 3)); d.setAttribute('tur', new T.BufferAttribute(new Float32Array(C), 3));
  return { y, d };
}

const TURLER = (hafif) => {
  const k = hafif ? 0.62 : 1, yb = hafif ? 1.22 : 1; // telefonda daha az, daha iri küme
  const lob = (n, tohum, f) => { const r = zar(tohum); return Array.from({ length: n }, (_, i) => f(i / (n - 1), r, i)); };
  return {
    // geniş yapraklı: kalın gövde, yayvan taç
    cinar: agacGeo([[0, 5.4, 0, 2.3, 1.9], [-1.7, 4.4, 0.5, 1.5, 1.25], [1.8, 4.6, -0.3, 1.6, 1.3], [0.5, 4.1, 1.6, 1.45, 1.15], [-0.4, 4.3, -1.7, 1.5, 1.2], [-0.9, 6.3, 0.3, 1.45, 1.2], [1, 6.2, 0.5, 1.4, 1.15]], [[0, 0, 0, 0, 2.6, 0, 0.32, 0.2], [0, 2.3, 0, -1.4, 4.2, 0.4, 0.15, 0.07], [0, 2.4, 0, 1.5, 4.3, -0.2, 0.15, 0.07], [0, 2.5, 0, 0.1, 4.9, 0, 0.17, 0.08]], { adet: 210 * k, boy: 1.35 * yb, tur: 0, tohum: 3 }),
    genc: agacGeo([[0, 3.5, 0, 1.35, 1.35], [-0.75, 2.9, 0.3, 0.95, 0.85], [0.8, 3.0, -0.2, 0.95, 0.85], [0.1, 4.4, 0, 0.9, 0.85]], [[0, 0, 0, 0.05, 2.7, 0, 0.13, 0.08]], { adet: 120 * k, boy: 0.98 * yb, tur: 0, tohum: 9 }),
    // Anadolu yollarının kavağı: ince uzun
    kavak: agacGeo(lob(6, 4, (t, r) => [(r() - 0.5) * 0.35, 2.7 + t * 8.2, (r() - 0.5) * 0.35, 0.62 + 0.62 * Math.sin((0.16 + t * 0.8) * Math.PI), 1.55]), [[0, 0, 0, 0, 3, 0, 0.17, 0.12]], { adet: 165 * k, boy: 1.05 * yb, tur: 0, tohum: 13 }),
    servi: agacGeo(lob(5, 8, (t, r) => [(r() - 0.5) * 0.12, 1.4 + t * 5.4, (r() - 0.5) * 0.12, 0.95 * (1 - t * 0.72), 1.35]), [[0, 0, 0, 0, 1, 0, 0.14, 0.12]], { adet: 130 * k, boy: 0.92 * yb, tur: 1, tohum: 17 }),
    // fıstık çamı: şemsiye taç
    cam: agacGeo([[0, 7.2, 0, 2.2, 0.85], [-1.9, 6.8, 0.4, 1.35, 0.6], [1.9, 6.9, -0.4, 1.4, 0.62], [0.3, 6.75, 1.8, 1.35, 0.6], [-0.3, 6.8, -1.8, 1.35, 0.6], [0.4, 7.85, 0.1, 1.35, 0.55]], [[0, 0, 0, 0.25, 4.6, 0, 0.24, 0.16], [0.25, 4.5, 0, 0.1, 6.9, 0, 0.16, 0.09], [0.25, 4.7, 0, 1.6, 6.6, -0.2, 0.09, 0.05], [0.25, 4.7, 0, -1.4, 6.5, 0.3, 0.09, 0.05]], { adet: 180 * k, boy: 1.15 * yb, tur: 1, tohum: 23 }),
    cali: agacGeo([[0, 0.55, 0, 0.85, 0.62], [-0.65, 0.42, 0.15, 0.58, 0.46], [0.62, 0.45, -0.1, 0.6, 0.48]], [], { adet: 52 * k, boy: 0.72 * yb, tur: 0, tohum: 29 }),
  };
};

export function ormanYap(sahne, liste, { hafif, u }) {
  const G = TURLER(hafif), doku = yaprakDoku(1), tur = {}, D = new T.Object3D(), rk = new T.Color();
  const ym = kivir(new T.MeshLambertMaterial({ color: 0xffffff })); { const once = ym.onBeforeCompile; ym.userData.anahtar = 'yaprak'; ym.alphaToCoverage = true;
    ym.onBeforeCompile = (s, r) => { once(s, r); s.uniforms.yaprak = { value: doku }; s.uniforms.saat = saatU; s.uniforms.cim = u.cim;
      s.vertexShader = 'attribute vec4 kose; attribute float golge; uniform float saat; varying vec2 yuv; varying float yg;\n' + s.vertexShader
        .replace('#include <begin_vertex>', 'vec3 transformed = position; yuv = kose.zw; yg = golge;')
        .replace('gl_Position = projectionMatrix * mvPosition; }', `
          float ol = length(instanceMatrix[1].xyz), fz = dot(yk.xz, vec2(.35, .22)) + position.y * .4, rz = sin(saat * 1.15 + fz) + .5 * sin(saat * 2.7 + fz * 1.9);
          float dz = rz * .055; vec2 kk = mat2(cos(dz), sin(dz), -sin(dz), cos(dz)) * kose.xy; mvPosition.xy += kk * ol + vec2(rz * .012 * position.y, 0.) * ol; mvPosition.z += .3 * ol; gl_Position = projectionMatrix * mvPosition; }`);
      s.fragmentShader = 'uniform sampler2D yaprak; varying vec2 yuv; varying float yg;\n' + s.fragmentShader
        .replace('#include <alphatest_fragment>', `vec4 yt = texture2D(yaprak, yuv); vec2 px = fwidth(yuv) * vec2(512., 256.); float mp = max(0., .5 * log2(max(dot(px, px), 1.)));
          float al = yt.a * (1. + mp * .28); al = clamp((al - .5) / max(fwidth(al), .001) + .5, 0., 1.); if (al < .06) discard; diffuseColor.a = al;
          diffuseColor.rgb *= yg * (.5 + .95 * yt.r);`)
        // yaprağın içinden süzülen ışık
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= .7 + .35 * yg;');
    }; }
  const dm = kivir(new T.MeshLambertMaterial({ color: 0xffffff })); { const once = dm.onBeforeCompile; dm.userData.anahtar = 'govde';
    dm.onBeforeCompile = (s, r) => { once(s, r); s.vertexShader = 'attribute vec3 tur; varying vec3 vt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvt = tur;'); s.fragmentShader = 'varying vec3 vt;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb * .34, vec3(.17, .115, .075), vt.x);'); }; }
  for (const ad in G) {
    const l = liste.filter((a) => a.ad === ad).sort((a, b) => a.s - b.s); if (!l.length) continue;
    const en = l.reduce((m, a, i) => { let j = i; while (j < l.length && l[j].s < a.s + 250) j++; return Math.max(m, j - i); }, 0);
    const y = new T.InstancedMesh(G[ad].y, ym, en), d = new T.InstancedMesh(G[ad].d, dm, en); d.castShadow = true;
    for (const a of l) { D.position.set(a.x, a.y ?? yukseklik(a.x, -a.s) - 0.12, -a.s); D.rotation.set(0, a.don, 0); D.scale.set(a.k, a.k * (a.boy || 1), a.k); D.updateMatrix(); a.m = D.matrix.clone(); a.c = rk.set(a.renk).clone(); }
    for (const o of [y, d]) { o.frustumCulled = false; o.instanceColor = new T.InstancedBufferAttribute(new Float32Array(en * 3), 3); sahne.add(o); } tur[ad] = { l, y, d };
  }
  const kes = new T.Frustum(), M4 = new T.Matrix4(), kure = new T.Sphere(), yon = new T.Vector3(), eski = new T.Vector3(); let son = -1e9, eskiK = '';
  /** Yalnız kameranın gördüğü (ve gölgesi görünebilecek) ağaçlar çizilir; liste kamera belirgin oynayınca yenilenir. */
  return { ciz(kam, capa) {
    kam.getWorldDirection(yon); const k = kam.aspect.toFixed(2) + kam.fov.toFixed(0) + (kam.view ? (kam.view.offsetX | 0) >> 5 : ''); if (Math.abs(capa - son) < 1.5 && yon.dot(eski) > 0.9995 && k === eskiK) return; son = capa; eski.copy(yon); eskiK = k;
    kam.updateMatrixWorld(); kes.setFromProjectionMatrix(M4.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));
    for (const ad in tur) { const { l, y, d } = tur[ad]; let n = 0; for (const a of l) {
      if (a.s < capa - 24 || a.s > capa + 215 || n >= y.instanceMatrix.count) continue;
      kure.center.set(a.x, 4, -a.s); kure.radius = 11 + Math.max(0, a.s - capa) * 0.12; if (!kes.intersectsSphere(kure)) continue;
      for (const o of [y, d]) { o.setMatrixAt(n, a.m); o.setColorAt(n, a.c); } n++;
    } for (const o of [y, d]) { o.count = n; o.visible = n > 0; o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; } }
  } };
}

// ---------------------------------------------------------------- çimen
/** Araba ilerledikçe öne taşınan ot öbekleri; yolda, park cebinde ve binada bitmez. */
export function otlarYap(sahne, { hafif, u, engel }) {
  const r = zar(71), BOY = hafif ? 44 : 62, ADET = hafif ? 3400 : 9500, EN = hafif ? 13 : 19;
  const kur = (P, N, R, I, adet) => {
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uc', new T.BufferAttribute(new Float32Array(R), 1)); g.setIndex(I); g.instanceCount = adet;
    const y = new Float32Array(adet * 4), t = new Float32Array(adet * 4); for (let i = 0; i < adet; i++) { y.set([(r() < 0.5 ? -1 : 1) * (4.75 + Math.pow(r(), 1.55) * EN), r() * BOY, r() * 6.283, 0.6 + r() * 0.75], i * 4); t.set([0.88 + r() * 0.28, 0.9 + r() * 0.2, 0.75 + r() * 0.35, r()], i * 4); }
    g.setAttribute('yer', new T.InstancedBufferAttribute(y, 4)); g.setAttribute('ton', new T.InstancedBufferAttribute(t, 4));
    const m = kivir(new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide })), once = m.onBeforeCompile; m.userData.anahtar = 'ot';
    m.onBeforeCompile = (s, rr) => { once(s, rr); s.uniforms.gur = { value: gurultu() }; s.uniforms.cim = u.cim; s.uniforms.saat = saatU; s.uniforms.bas = u.bas;
      s.vertexShader = 'attribute float uc; attribute vec4 yer, ton; uniform float saat, bas; varying vec3 orenk;\n' + yukGL + cimGL.replaceAll('texture2D(gur, p * .011)', 'textureLod(gur, p * .011, 0.)').replaceAll('texture2D(gur, p * .061)', 'textureLod(gur, p * .061, 0.)') + s.vertexShader
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(normal.x * .35, 1., normal.z * .35));')
        .replace('#include <begin_vertex>', `
          float zz = bas - mod(yer.y + bas, ${BOY}.); vec2 w = vec2(yer.x, zz); float uz = bas - zz;
          float b = yer.w * smoothstep(${BOY}., ${BOY * 0.55}, uz) * smoothstep(4.7, 5.6, abs(w.x)); ${engel}
          float cs = cos(yer.z), sn = sin(yer.z), rz = sin(saat * 1.5 + w.x * .5 + w.y * .35) * .6 + sin(saat * 3.1 + w.y * .9) * .3;
          vec3 transformed = position * vec3(1., b, 1.) * (.55 + .45 * b); transformed.xz = mat2(cs, sn, -sn, cs) * transformed.xz; transformed.x += rz * .09 * uc * uc * b;
          transformed += vec3(w.x, yuk(w) - .09, w.y); orenk = cimen(w) * mix(vec3(.62), ton.rgb * vec3(1.42, 1.36, 1.05), uc);`);
      s.fragmentShader = 'varying vec3 orenk;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = orenk;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = !hafif; sahne.add(o); return o;
  };
  const P = [], N = [], R = [], I = [];
  for (let i = 0; i < (hafif ? 6 : 7); i++) {
    const a = r() * 6.283, d = r() * 0.16, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.2 + r() * 0.24, eg = 0.05 + r() * 0.16, yon = r() * 6.283, dx = Math.cos(yon), dz = Math.sin(yon), w = 0.013 + r() * 0.01, b = i * 5;
    for (const [t, y] of [[0, -1], [0, 1], [0.55, 1], [0.55, -1], [1, 0]]) { const k = w * (1 - t * 0.55) * y; P.push(x + dx * eg * t * t - dz * k, h * t, z + dz * eg * t * t + dx * k); N.push(dx, 0.5, dz); R.push(t); }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3, b + 3, b + 2, b + 4);
  }
  const ot = kur(P, N, R, I, ADET);
  return { seyrelt: () => { ot.geometry.instanceCount = Math.round(ADET * 0.45); } };
}

/** Yere değen şeylerin altındaki yumuşak temas gölgesi. */
export const lekeDoku = () => tuval(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(8,20,14,.7)'); g.addColorStop(0.55, 'rgba(8,20,14,.5)'); g.addColorStop(1, 'rgba(8,20,10,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
