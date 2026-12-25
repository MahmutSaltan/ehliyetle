// Kaydırdıkça ilerleyen yol. P: durak numarası + durak içindeki ilerleme (0..8).
// Her durakta 0-0,7 arası yazının sabit durduğu bölüm, 0,7-1 arası sonraki durağa geçiştir.
import * as T from './three.js';
import {
  RENK, kivrim, kivir, mat, kutu, birlestir, koy, ag, tuval,
  koniYap, arabaYap, digerAraba, isikYap, levhaYap, binaYap, kapiYap, telefonYap, kartYap,
} from './modeller.js';
import { YER, BASLA, parkYeri, tekerIzi } from './park.js';

const { clamp, lerp, smoothstep } = T.MathUtils;
const yum = (x, a, b) => smoothstep(x, a, b);
const G = new URL('../img/', import.meta.url).href;

/** Yumuşak ara değer: verilen noktalardan taşmadan geçer (monoton kübik). */
function iz(noktalar) {
  const n = noktalar.length, x = noktalar.map((p) => p[0]), y = noktalar.map((p) => p.slice(1)), b = y[0].length;
  const d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push(y[i].map((v, k) => (y[i + 1][k] - v) / (x[i + 1] - x[i])));
  for (let i = 0; i < n; i++) m.push(y[0].map((_, k) => {
    if (i === 0 || i === n - 1) return 0;
    const a = d[i - 1][k], c = d[i][k];
    return a * c <= 0 ? 0 : (2 * a * c) / (a + c);
  }));
  const o = new Array(b);
  return (t) => {
    if (t <= x[0]) return y[0];
    if (t >= x[n - 1]) return y[n - 1];
    let i = 0; while (t > x[i + 1]) i++;
    const h = x[i + 1] - x[i], u = (t - x[i]) / h, u2 = u * u, u3 = u2 * u;
    for (let k = 0; k < b; k++) o[k] = (2 * u3 - 3 * u2 + 1) * y[i][k] + (u3 - 2 * u2 + u) * h * m[i][k] + (3 * u2 - 2 * u3) * y[i + 1][k] + (u3 - u2) * h * m[i + 1][k];
    return o;
  };
}

// ---------------------------------------------------------------- yolun planı (metre)
const DUR = 178, KEMER = 226, LAMBA = 392, LARA = 6.4, YUVA = 768, BINA = 850, KAPI = 930;
const SERIT = 2, PARK0 = parkYeri(0).s;

const arabaS = iz([[0, 0], [0.5, 0], [1, 46], [1.7, 118], [2.02, DUR - 7], [2.74, DUR - 7], [3, KEMER - 27], [3.13, KEMER - 17], [3.5, KEMER + 116], [3.72, KEMER + 130], [4, LAMBA - 10], [4.58, LAMBA + 49.5 * LARA], [4.74, LAMBA + 49.5 * LARA + 16], [5.04, YUVA + PARK0]]);
const cikisS = iz([[5.87, YUVA + PARK0], [5.99, YUVA + 26], [6.08, BINA - 17], [6.72, BINA - 13], [7.1, KAPI - 9], [8, KAPI - 9]]);
const capaS = iz([[4.74, LAMBA + 49.5 * LARA + 16], [5.02, YUVA], [5.74, YUVA], [5.87, YUVA + 4], [5.99, YUVA + 25], [6.08, BINA - 17], [6.72, BINA - 13], [7.1, KAPI - 9], [8, KAPI - 9]]);

// kamera: çapaya göre yer (x, y, z) ve bakış (x, y, z), görüş açısı. Dikey ekranda ikinci liste.
const kamYatay = iz([
  [0, 2.1, 1.75, 10.6, 2.1, 1.7, 0, 34], [0.35, 2.1, 1.75, 10.6, 2.1, 1.7, 0, 34],
  [0.95, 3.4, 3.6, 10.5, 1.6, 0.9, -6, 40], [1.35, 5.6, 3.0, 7.0, 0.6, 0.7, -5, 42], [1.7, 4.6, 3.2, 8.5, 1, 0.8, -6, 42],
  [2.02, -1.6, 1.9, 9.6, 2.6, 2.0, -7, 38], [2.72, -0.6, 1.9, 9.2, 2.7, 2.0, -7, 38],
  [3, 0.8, 2.5, 9.2, 0.6, 2.2, -10, 50], [3.4, 0.4, 2.5, 8.6, 0, 2.7, -12, 56], [3.7, 1.0, 2.6, 8.8, 0.3, 2.5, -12, 52],
  [4.05, 0.6, 3.9, 10.6, 0, 1.6, -14, 46], [4.55, -0.5, 4.6, 11.4, 0.2, 1.4, -14, 46], [4.74, 0, 4.6, 11, 0.6, 1.2, -12, 44],
  [5.06, 3.4, 19.6, 4.6, 3.4, 0, -1.6, 40], [5.7, 3.4, 18.4, 4.6, 3.4, 0, -1.0, 40],
  [6.06, 0.4, 3.0, 11, 4.6, 2.6, -14, 44], [6.7, -1.2, 2.8, 9, 5.2, 2.6, -14, 44],
  [7.08, 1.6, 2.0, 11, 0.9, 3.1, -9, 46], [8, 0.9, 1.7, 9.6, 0.9, 3.0, -9, 46],
]);
const kamDikey = iz([
  [0, 3.05, 2.3, 15.4, 3.1, 1.7, 0, 38], [0.35, 3.05, 2.3, 15.4, 3.1, 1.7, 0, 38],
  [0.95, 3.0, 4.6, 13, 1.7, 0.9, -6, 46], [1.35, 3.6, 4.6, 12, 1.6, 0.9, -6, 48], [1.7, 3.0, 4.4, 12, 1.6, 0.9, -6, 48],
  [2.02, 1.6, 2.6, 12.5, 3.0, 2.4, -7, 46], [2.72, 2.0, 2.6, 12, 3.0, 2.4, -7, 46],
  [3, 1.4, 3, 11, 1.0, 2.4, -10, 58], [3.4, 0.6, 2.8, 9.5, 0.2, 2.9, -12, 66], [3.7, 0.6, 2.8, 9.5, 0.4, 2.7, -12, 62],
  [4.05, 0.8, 4.4, 12, 0.8, 1.6, -14, 56], [4.55, 0.4, 5.0, 12.5, 0.6, 1.4, -14, 56], [4.74, 0.6, 5.0, 12, 1, 1.2, -12, 54],
  [5.06, 3.3, 23, 5, 3.3, 0, -1.2, 44], [5.7, 3.3, 22, 5, 3.3, 0, -0.9, 44],
  [6.06, 1.0, 4.2, 14, 6.4, 2.9, -14, 54], [6.7, 0.2, 4.0, 13, 7.4, 2.9, -14, 54],
  [7.08, 0.4, 2.8, 17.5, 0.2, 3.4, -9, 56], [8, 0.2, 2.5, 16.4, 0.1, 3.3, -9, 56],
]);
// görüntüyü yana / aşağı kaydırma (ekranın oranı): yazıya yer açar
const kayYatay = iz([[0, 0.145, 0.07], [0.35, 0.145, 0.07], [0.95, 0.0, 0.02], [1.7, 0.02, 0.04], [2.02, 0.14, 0.03], [2.72, 0.14, 0.03], [3, 0.1, 0.03], [3.2, 0, 0.04], [3.44, 0, 0.04], [3.7, 0.12, 0.02], [4.05, 0.17, 0.05], [4.74, 0.05, 0.05], [5.06, 0.25, 0], [5.74, 0.25, 0], [6.06, 0.04, 0.03], [6.7, 0.04, 0.03], [7.08, 0.14, 0.05], [8, 0.14, 0.05]]);
const kayDikey = iz([[0, 0, 0.21], [0.35, 0, 0.21], [0.95, 0, 0.12], [1.7, 0, 0.12], [2.02, 0, -0.2], [2.72, 0, -0.2], [3, 0, 0.13], [3.7, 0, 0.13], [4.05, 0, 0.17], [4.74, 0, 0.17], [5.06, 0, 0.17], [5.7, 0, 0.17], [6.06, 0, 0.12], [6.7, 0, 0.12], [7.08, 0, 0.2], [8, 0, 0.2]]);

// gökyüzü ve ışık: her durağın saati
const R = (h) => new T.Color(h).toArray();
const gok = iz([
  // P, üst, ufuk (sis), halka, zemin, güneş rengi, güneş, dolgu, gece
  [0, ...R('#075539'), ...R('#0f8259'), ...R('#1fa774'), ...R('#0b7049'), ...R('#fff3d6'), 2.6, 1.55, 0],
  [0.6, ...R('#075539'), ...R('#0f8259'), ...R('#1fa774'), ...R('#0b7049'), ...R('#fff3d6'), 2.6, 1.55, 0],
  [1.2, ...R('#0a6b5a'), ...R('#22a585'), ...R('#5fd3ae'), ...R('#0f8a5c'), ...R('#fff6e2'), 2.8, 1.7, 0],
  [2.1, ...R('#0b5a4c'), ...R('#1c8a6a'), ...R('#46c596'), ...R('#0c7550'), ...R('#ffe2ad'), 2.7, 1.45, 0],
  [2.75, ...R('#0b5a4c'), ...R('#1c8a6a'), ...R('#46c596'), ...R('#0c7550'), ...R('#ffe2ad'), 2.7, 1.45, 0],
  [3.4, ...R('#053326'), ...R('#0b5a41'), ...R('#0f7353'), ...R('#07492f'), ...R('#ffe6bd'), 1.7, 1.1, 0.35],
  [4.0, ...R('#021a14'), ...R('#063a2a'), ...R('#0a4c37'), ...R('#05301f'), ...R('#b9d8ff'), 0.7, 0.62, 1],
  [4.7, ...R('#021a14'), ...R('#063a2a'), ...R('#0a4c37'), ...R('#05301f'), ...R('#b9d8ff'), 0.7, 0.62, 1],
  [5.1, ...R('#0c6b4b'), ...R('#17916a'), ...R('#2bb184'), ...R('#11895a'), ...R('#fff4dc'), 2.8, 1.7, 0],
  [5.75, ...R('#0c6b4b'), ...R('#17916a'), ...R('#2bb184'), ...R('#11895a'), ...R('#fff4dc'), 2.8, 1.7, 0],
  [6.1, ...R('#075a4a'), ...R('#198a6c'), ...R('#35b48c'), ...R('#11885a'), ...R('#fff6e2'), 2.8, 1.8, 0],
  [6.7, ...R('#075a4a'), ...R('#198a6c'), ...R('#35b48c'), ...R('#11885a'), ...R('#fff6e2'), 2.8, 1.8, 0],
  [6.92, ...R('#58b98c'), ...R('#d3e7a0'), ...R('#f6f3c4'), ...R('#17965f'), ...R('#fff3d8'), 2.9, 1.8, 0],
  [7.15, ...R('#fbb02e'), ...R('#ffd45e'), ...R('#fff0bd'), ...R('#17955f'), ...R('#fff0cb'), 3.0, 1.75, 0],
  [8, ...R('#fbb02e'), ...R('#ffd45e'), ...R('#fff0bd'), ...R('#17955f'), ...R('#fff0cb'), 3.0, 1.75, 0],
]);

/** Uzun kurulumu böler: arada tarayıcı kaydırmaya ve dokunmaya cevap verir. */
const nefes = () => new Promise((r) => { const k = new MessageChannel(); k.port1.onmessage = () => { k.port1.close(); r(); }; k.port2.postMessage(0); });

export async function dunyaKur(canvas, { hafif = false, onCanvas } = {}) {
  const ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  ren.outputColorSpace = T.SRGBColorSpace;
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap;
  ren.autoClear = false;
  ren.debug.checkShaderErrors = false; // gölgelendiricinin derlenmesini beklemeyi bırak, sayfa donmasın

  // Telefon ve kartlar ayrı bir tuvale, ekranın kendi çözünürlüğünde çizilir: arkadaki yol
  // yavaş cihazda kabalaşsa bile uygulama ekranlarının yazıları keskin kalır.
  const onRen = new T.WebGLRenderer({ canvas: onCanvas, antialias: true, alpha: true });
  onRen.outputColorSpace = T.SRGBColorSpace; onRen.setClearColor(0, 0); onRen.debug.checkShaderErrors = false;

  // Resimler arka planda çözülür; tarayıcı yapamıyorsa bildik yolla yüklenir.
  const resim = async (ad) => {
    try {
      const t = new T.Texture(await createImageBitmap(await (await fetch(G + ad)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
      t.flipY = false; t.needsUpdate = true; return t;
    } catch { return new T.TextureLoader().loadAsync(G + ad); }
  };
  const dk = async (ad, aniso = 8) => { const t = await resim(ad + '.webp'); t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(aniso, ren.capabilities.getMaxAnisotropy()); return t; };
  await Promise.all(['800 40px Sora', '700 40px Sora'].map((f) => document.fonts.load(f, 'ehliyetŞIİ')));

  // Yalnız ilk ekranın istedikleri beklenir; gerisi arkadan gelir.
  const [dHiz, dDur, dYol] = await Promise.all(['levha-hiz-50', 'levha-dur', 'levha-yol-ver'].map((a) => dk(a)));

  const sahne = new T.Scene(), kam = new T.PerspectiveCamera(40, 1, 0.3, 420);
  const sis = (sahne.fog = new T.Fog(0x0f8259, 38, 150));

  // parlak yüzeylerde yansıyacak basit stüdyo ışığı
  {
    const s = new T.Scene(); s.background = new T.Color(0x35685a);
    const p = (x, y, z, w, h, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(4), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    p(0, 6, 0, 7, 7, 0xffffff); p(-6, 1.5, 2, 3, 6, 0xdff5ea); p(6, 2, -1, 2, 6, 0xfff0cf); p(0, 1, 7, 8, 1.4, 0xffffff);
    const g = new T.PMREMGenerator(ren); sahne.environment = g.fromScene(s, 0.03).texture; g.dispose();
    sahne.environmentIntensity = 0.32;
  }

  await nefes();

  // ---- gökyüzü
  const gokM = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { ust: { value: new T.Color() }, alt: { value: new T.Color() }, halka: { value: new T.Color() }, guc: { value: 1 }, disk: { value: 0 }, yer: { value: new T.Vector3(0, 0.1, -1) } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 ust, alt, halka, yer; uniform float guc, disk; varying vec3 d;
      void main(){ vec3 n = normalize(d);
        vec3 c = mix(alt, ust, smoothstep(-.02, .62, n.y));
        float a = acos(clamp(dot(n, normalize(yer)), -1., 1.)), w = fwidth(a);
        float h = .16 * (1. - smoothstep(.62 - w, .62 + w, a)) + .2 * (1. - smoothstep(.43 - w, .43 + w, a)) + .3 * (1. - smoothstep(.26 - w, .26 + w, a));
        c = mix(c, halka, h * guc);
        c = mix(c, vec3(1., .93, .62), step(.01, disk) * (1. - smoothstep(disk - w, disk + w, a)));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const gokK = new T.Mesh(new T.SphereGeometry(10, 32, 20), gokM); gokK.frustumCulled = false; gokK.renderOrder = -10; sahne.add(gokK);

  // ---- ışık
  const dolgu = new T.HemisphereLight(0xe8fff4, 0x0d6a48, 1.5), gunes = new T.DirectionalLight(0xffffff, 2.6);
  gunes.castShadow = true; gunes.shadow.mapSize.setScalar(hafif ? 1024 : 2048);
  Object.assign(gunes.shadow.camera, { left: -20, right: 20, top: 22, bottom: -20, near: 1, far: 90 });
  gunes.shadow.bias = -0.0006; gunes.shadow.normalBias = 0.035; gunes.shadow.radius = 3;
  sahne.add(dolgu, gunes, gunes.target);

  // ---- zemin ve yol
  const UZ = 1160, BAS = 60;
  const serit = (w, x, y, m, n = 420, uz = UZ, bas = BAS) => { const o = new T.Mesh(new T.PlaneGeometry(w, uz, 1, n).rotateX(-Math.PI / 2), m); o.position.set(x, y, bas - uz / 2); o.receiveShadow = true; o.frustumCulled = false; sahne.add(o); return o; };
  const zeminM = mat(0x0b7049, { roughness: 1, envMapIntensity: 0 }), yolM = mat(0x2f3d42, { roughness: 0.95, envMapIntensity: 0.3 });
  const cizgiM = mat(0xeef5f1, { roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const bankM = mat(0x9fb5aa, { roughness: 1, envMapIntensity: 0 });
  serit(420, 0, -0.06, zeminM);
  serit(9.6, 0, -0.03, bankM);
  serit(8.8, 0, 0, yolM);
  serit(0.13, -4.05, 0.012, cizgiM); // sağ çizgi park cebinde kesilir
  serit(0.13, 4.05, 0.012, cizgiM, 300, BAS + YUVA - 20); serit(0.13, 4.05, 0.012, cizgiM, 120, UZ - BAS - YUVA - 20, -YUVA - 20);

  const D = new T.Object3D();
  const coklu = (geo, m, liste, golge = true, parca = 1e9) => {
    // listeyi yol boyunca parçalara böler; görünmeyen parçalar çizilmez
    const kova = new Map();
    for (const l of liste) { const k = Math.floor(l[2] / parca); (kova.get(k) || kova.set(k, []).get(k)).push(l); }
    const sonuc = [];
    for (const k of kova.values()) {
      const im = new T.InstancedMesh(geo, m, k.length);
      k.forEach(([x, y, z, s = 1, ry = 0, renk, sy], i) => { D.position.set(x, y, z); D.rotation.set(0, ry, 0); D.scale.set(s, sy ?? s, s); D.updateMatrix(); im.setMatrixAt(i, D.matrix); if (renk !== undefined) im.setColorAt(i, new T.Color(renk)); });
      im.castShadow = golge; im.receiveShadow = golge; im.computeBoundingSphere(); im.boundingSphere.radius += 30; sahne.add(im); sonuc.push(im);
    }
    return sonuc;
  };
  const say = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  coklu(new T.PlaneGeometry(0.15, 3).rotateX(-Math.PI / 2), cizgiM, say(158, (i) => [0, 0.014, 40 - i * 7]), false, 140);

  // kenar dikmeleri
  coklu(birlestir([[koy(kutu(0.13, 0.95, 0.09, 0.035, 1), 0, 0.47, 0), 0xf2f7f4], [koy(kutu(0.135, 0.15, 0.1, 0.02, 1), 0, 0.72, 0), 0xe2463b]]), mat(0xffffff, { vertexColors: true }),
    say(152, (i) => [i % 2 ? -4.95 : 4.95, 0, 30 - Math.floor(i / 2) * 14]).filter(([x, , z]) => !(x > 0 && -z > YUVA - 26 && -z < YUVA + 26) && !(x > 0 && -z > BINA - 14 && -z < BINA + 14)), true, 120);

  // ağaçlar: sabit sayı üreteci, her açılışta aynı orman
  let toh = 7; const rast = () => ((toh = (toh * 16807) % 2147483647) / 2147483647);
  const top1 = (r, x, y, z, c, sy = 1) => { const g = new T.IcosahedronGeometry(1, hafif ? 2 : 3); const p = g.attributes.position; g.setAttribute('normal', p.clone()); return [g.scale(r, r * sy, r).translate(x, y, z), c]; };
  const yuvarlakAgac = birlestir([[koy(new T.CylinderGeometry(0.12, 0.17, 1.2, 8), 0, 0.6, 0), 0x6b4a2e], top1(1.05, 0, 2.1, 0, 0x1fa566), top1(0.75, -0.72, 1.6, 0.15, 0x189257), top1(0.8, 0.7, 1.65, -0.1, 0x25b06f)]);
  const servi = birlestir([[koy(new T.CylinderGeometry(0.1, 0.13, 0.7, 8), 0, 0.35, 0), 0x6b4a2e], top1(0.62, 0, 2.5, 0, 0x128a52, 3.3)]);
  const agacM = mat(0xffffff, { vertexColors: true, roughness: 0.95, envMapIntensity: 0.2 });
  const L1 = [], L2 = [];
  for (let s = -30; s < 1040; s += hafif ? 5.2 : 3.6) {
    const yon = rast() < 0.46 ? -1 : 1, uz = (yon < 0 ? 14 : 9) + Math.pow(rast(), 1.7) * 32, x = yon * uz;
    if (yon > 0 && s > BINA - 20 && s < BINA + 16 && uz < 24) continue;
    if (s > YUVA - 24 && s < YUVA + 26 && uz < 21) continue;
    if (s > KEMER - 14 && s < KEMER + 128 && uz < 14) continue;
    if (s < 60 && uz < (yon < 0 ? 24 : 12)) continue;
    (rast() < 0.62 ? L1 : L2).push([x, -0.05, -s, 0.85 + rast() * 0.75, rast() * 6]);
  }
  coklu(yuvarlakAgac, agacM, L1, true, 90); coklu(servi, agacM, L2, true, 90);

  await nefes();

  // tepeler: arabayla birlikte ağır ağır kayar
  const tepeler = new T.Group(), tepeM = mat(0x0a6243, { roughness: 1, envMapIntensity: 0 });
  for (const [x, z, w, h] of [[-95, -120, 70, 19], [-50, -150, 60, 13], [70, -130, 80, 21], [130, -110, 60, 16], [20, -170, 90, 10], [-140, -95, 60, 15]]) { const t = new T.Mesh(new T.SphereGeometry(1, 40, 20), tepeM); t.scale.set(w, h, 30); t.position.set(x, -1, z); tepeler.add(t); }
  sahne.add(tepeler);

  // bulutlar
  const bulutM = mat(0xffffff, { roughness: 1, transparent: true, opacity: 0.9, envMapIntensity: 0, emissive: 0xffffff, emissiveIntensity: 0.16 });
  const bulutG = birlestir([top1(1.5, 0, 0, 0, 0xffffff, 0.72), top1(1.1, -1.5, -0.25, 0.1, 0xffffff, 0.7), top1(1.2, 1.5, -0.2, 0, 0xffffff, 0.7), top1(0.8, 2.6, -0.4, 0, 0xffffff, 0.7)]);
  const bulutlar = new T.Group();
  for (const [x, y, z, s] of [[13, 19, -72, 1.6], [40, 14, -58, 1.3], [-10, 30, -96, 1.7]]) { const b = new T.Mesh(bulutG, bulutM); b.position.set(x, y, z); b.scale.setScalar(s); bulutlar.add(b); }
  sahne.add(bulutlar);

  // ---- araba ve Koni
  const araba = arabaYap(); sahne.add(araba.kok);
  const koni = koniYap(); sahne.add(koni.kok);

  await nefes();

  // ---- 0: ışık ve ilk levha
  const isik = isikYap(); isik.kok.position.set(5.6, 0, -13); isik.kok.rotation.y = -0.12; sahne.add(isik.kok);
  const l50 = levhaYap(dHiz, 1.35, 1.9); l50.position.set(-5.5, 0, -23); sahne.add(l50);
  const lYol = levhaYap(dYol, 1.5, 1.8); lYol.position.set(5.6, 0, -86); sahne.add(lYol);

  // ---- 2: DUR levhası ve durma çizgisi
  const lDur = levhaYap(dDur, 2.1, 1.75); lDur.position.set(5.7, 0, -DUR); lDur.rotation.y = -0.1; sahne.add(lDur);
  { const c = new T.Mesh(new T.PlaneGeometry(4, 0.5).rotateX(-Math.PI / 2), cizgiM); c.position.set(2.05, 0.014, -(DUR - 1.5)); c.receiveShadow = true; sahne.add(c); }
  { const y = new T.Mesh(new T.PlaneGeometry(240, 8.8, 60, 1).rotateX(-Math.PI / 2), yolM); y.position.set(0, -0.01, -(DUR + 5)); y.receiveShadow = true; sahne.add(y); }

  // ---- 3: 164 levhalık kemer
  const kemerU = { value: 0 }, saatU = { value: 0 };
  const kemerYap = (doku) => {
    const N = 164, SUT = 13, HUC = 157 / 2048, sira = 8, adet = Math.ceil(N / sira);
    const g = new T.PlaneGeometry(1.5, 1.5), h = new Float32Array(N * 2), y = new Float32Array(N * 4);
    const m = kivir(new T.MeshBasicMaterial({ map: doku, alphaTest: 0.45, side: T.DoubleSide }));
    const once = m.onBeforeCompile;
    m.userData.anahtar = 'kemer';
    m.onBeforeCompile = (s, r) => {
      once(s, r);
      s.uniforms.uAraba = kemerU; s.uniforms.uSaat = saatU;
      s.vertexShader = 'attribute vec2 hucre; attribute vec4 yer; uniform float uAraba, uSaat;\n' + s.vertexShader
        .replace('#include <uv_vertex>', `#include <uv_vertex>
          vMapUv = hucre + uv * ${HUC.toFixed(6)};`)
        // yer: açı, yol boyu uzaklık, sıra payı, yarıçap. Araba yaklaştıkça levhalar yerden kalkıp kemere dizilir.
        .replace('#include <begin_vertex>', `
          float on = yer.y - uAraba;
          float t = 1. - smoothstep(20. + yer.z * 16., 44. + yer.z * 16., on);
          float e = t * t * (3. - 2. * t); float dn = (1. - e) * 5.5;
          vec3 transformed = position * (.35 + .65 * e);
          transformed.xz = mat2(cos(dn), -sin(dn), sin(dn), cos(dn)) * transformed.xz;
          float ac = yer.x, yr = yer.w + sin(uSaat * 1.3 + yer.x * 3. + yer.y) * .06;
          vec3 hedef = vec3(cos(ac) * yr, 1.05 + sin(ac) * yr * .92, -yer.y);
          vec3 ilk = vec3(cos(ac) * (yr + 16.), -3. + sin(ac) * 3., -yer.y - 9.);
          vec3 kon = mix(ilk, hedef, e); kon.y += sin(e * 3.14159) * 2.4;
          float dy = -cos(ac) * .42 * e; transformed.xz = mat2(cos(dy), -sin(dy), sin(dy), cos(dy)) * transformed.xz;
          transformed += kon;`);
    };
    const im = new T.InstancedMesh(g, m, N), I = new T.Matrix4();
    for (let i = 0; i < N; i++) {
      im.setMatrixAt(i, I);
      h[i * 2] = ((i % SUT) * 157) / 2048; h[i * 2 + 1] = 1 - ((Math.floor(i / SUT) + 1) * 157) / 2048;
      const s = Math.floor(i / sira), k = i % sira, tek = s % 2 ? 0.5 : 0;
      y.set([Math.PI * (-0.02 + (1.04 * (k + tek * 0.5 + 0.25)) / (sira - 0.0)), KEMER + (s / adet) * 122, k / sira, 6.1], i * 4);
    }
    g.setAttribute('hucre', new T.InstancedBufferAttribute(h, 2)); g.setAttribute('yer', new T.InstancedBufferAttribute(y, 4));
    im.frustumCulled = false; sahne.add(im); return im;
  };
  let kemer = null;

  // ---- 4: 50 lamba = 50 soru
  const YANLIS = new Set([6, 13, 21, 28, 37, 44]);
  const lx = (i) => (i % 2 ? -5.3 : 5.3), lz = (i) => -(LAMBA + i * LARA);
  const direkG = birlestir([
    [koy(new T.CylinderGeometry(0.06, 0.09, 4.6, 12), 0, 2.3, 0), 0x40565a],
    [koy(new T.CylinderGeometry(0.17, 0.2, 0.2, 14), 0, 0.1, 0), 0x2a3438],
    [koy(new T.CylinderGeometry(0.05, 0.05, 1.5, 10), 0.68, 4.62, 0, 0, 0, Math.PI / 2 + 0.12), 0x40565a],
    [koy(new T.CylinderGeometry(0.1, 0.32, 0.22, 20), 1.4, 4.72, 0), 0x40565a],
  ]);
  const lambalar = say(50, (i) => [lx(i), 0, lz(i), 1, i % 2 ? 0 : Math.PI]);
  coklu(direkG, mat(0xffffff, { vertexColors: true, roughness: 0.6 }), lambalar, false, 90);
  const ampulM = kivir(new T.MeshBasicMaterial({ color: 0xffffff, fog: false }));
  const ampul = new T.InstancedMesh(new T.SphereGeometry(0.27, 20, 14), ampulM, 50);
  const isilti = tuval(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const isikM = () => kivir(new T.MeshBasicMaterial({ map: isilti, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
  const havuz = new T.InstancedMesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), isikM(), 50), hale = new T.InstancedMesh(new T.PlaneGeometry(2.6, 2.6), isikM(), 50);
  for (let i = 0; i < 50; i++) {
    const ix = lx(i) + (i % 2 ? 1.4 : -1.4);
    for (const [m, y] of [[ampul, 4.58], [havuz, 0.05], [hale, 4.58]]) { D.position.set(ix, y, lz(i)); D.rotation.set(0, 0, 0); D.scale.setScalar(1); D.updateMatrix(); m.setMatrixAt(i, D.matrix); m.setColorAt(i, new T.Color(0)); }
  }
  for (const m of [ampul, havuz, hale]) { m.frustumCulled = false; sahne.add(m); }

  await nefes();

  // ---- 5: park yeri
  const cepM = mat(0x3a4a50, { roughness: 0.95, envMapIntensity: 0.3 });
  { const c = new T.Mesh(new T.PlaneGeometry(3.1, 40, 1, 20).rotateX(-Math.PI / 2), cepM); c.position.set(5.65, 0.004, -YUVA); c.receiveShadow = true; sahne.add(c); }
  { const c = ag(kutu(0.32, 0.22, 40, 0.08), mat(0xd9e4de)); c.position.set(7.36, 0.08, -YUVA); sahne.add(c); }
  const YX = YER.x, YE = YER.yariEn, YB = YER.yariBoy;
  const yuvaM = kivir(new T.MeshBasicMaterial({ color: 0x34d684, transparent: true, opacity: 0.3, depthWrite: false }));
  const yuva = new T.Mesh(new T.PlaneGeometry(YE * 2, YB * 2).rotateX(-Math.PI / 2), yuvaM); yuva.position.set(YX, 0.03, -YUVA); sahne.add(yuva);
  const cz = [];
  for (const x of [-YE, YE]) cz.push([koy(new T.BoxGeometry(0.1, 0.02, YB * 2), x, 0, 0), 0xffffff]);
  for (const z of [-YB, YB]) cz.push([koy(new T.BoxGeometry(YE * 2 + 0.1, 0.02, 0.1), 0, 0, z), 0xffffff]);
  const yuvaC = new T.Mesh(birlestir(cz), mat(0xffffff, { vertexColors: true })); yuvaC.position.set(YX, 0.03, -YUVA); sahne.add(yuvaC);
  { const m = mat(RENK.turuncu), k = birlestir([-YE, YE].flatMap((x) => [-YB, YB].flatMap((z) => [[koy(new T.CylinderGeometry(0.07, 0.17, 0.46, 18), x, 0.23, z), 0xff7a1a], [koy(new T.CylinderGeometry(0.115, 0.135, 0.12, 18), x, 0.27, z), 0xffffff], [koy(kutu(0.42, 0.06, 0.42, 0.025, 1), x, 0.03, z), 0x2a3438]]))); m.vertexColors = true; m.color.set(0xffffff); const o = ag(k, m); o.position.set(YX, 0, -YUVA); sahne.add(o); }
  for (const [ds, c] of [[6.4, 0xe2463b], [12.3, 0x3f7ff0], [-6.4, 0x14a3a0], [-12.3, 0xffb31a]]) { const a = digerAraba(c); a.position.set(YX + (ds % 1) * 0.1, 0, -(YUVA + ds)); sahne.add(a); }
  // sarı kılavuz çizgi: arka tekerleklerin izleyeceği yol
  const izM = kivir(new T.MeshBasicMaterial({ color: 0xffc533, transparent: true })), izler = [];
  for (const yon of [-1, 1]) {
    const n = 48, p = [];
    for (let i = 0; i < n; i++) { const [x, s] = tekerIzi(i / (n - 1), yon); p.push(new T.Vector3(x, 0.045, -YUVA - s)); }
    const o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 90, 0.045, 6), izM); o.scale.y = 0.4; o.position.y = 0.02; sahne.add(o); izler.push(o);
  }

  await nefes();

  // ---- 6 ve 7
  const bina = binaYap(); bina.position.set(12.6, 0, -BINA); bina.rotation.y = -0.5; sahne.add(bina);
  { const y = new T.Mesh(new T.PlaneGeometry(9, 12).rotateX(-Math.PI / 2), bankM); y.position.set(8.8, -0.02, -BINA + 1); y.receiveShadow = true; sahne.add(y); }
  const kapi = kapiYap('Sınavı geçtim!'); kapi.position.set(0, 0, -KAPI); sahne.add(kapi);

  // ---- konfeti
  const KN = hafif ? 110 : 190, konf = new T.InstancedMesh(new T.PlaneGeometry(0.17, 0.27), kivir(new T.MeshBasicMaterial({ side: T.DoubleSide })), KN), kp = say(KN, () => ({ t: 9 }));
  konf.frustumCulled = false; konf.visible = false; sahne.add(konf);
  const kr = [0xffc533, 0x34d684, 0xe2463b, 0x3f7ff0, 0xffffff, 0xff7a1a]; for (let i = 0; i < KN; i++) konf.setColorAt(i, new T.Color(kr[i % 6]));
  const patlat = (x, y, z, guc = 1) => { konf.visible = true; kp.forEach((k) => { const a = Math.random() * 6.28, h = 1 + Math.random() * 3.4; Object.assign(k, { t: -Math.random() * 0.14, x, y, z, vx: Math.cos(a) * h * guc, vz: Math.sin(a) * h * guc, vy: (4.5 + Math.random() * 5) * guc, r: Math.random() * 6, w: 4 + Math.random() * 8, om: 2.6 + Math.random() * 1.2 }); }); };

  await nefes();

  // ---------------------------------------------------------------- ön sahne: telefon ve kartlar
  const on = new T.Scene(), onKam = new T.PerspectiveCamera(30, 1, 0.1, 50); onKam.position.z = 10;
  on.add(new T.AmbientLight(0xffffff, 1.6)); { const l = new T.DirectionalLight(0xffffff, 2.2); l.position.set(-3, 5, 6); on.add(l); }
  const bos = tuval(4, 4, (c) => { c.fillStyle = '#eaf5ef'; c.fillRect(0, 0, 4, 4); });
  const golge = tuval(256, 256, (c) => { c.shadowColor = '#021a12'; c.shadowBlur = 40; c.shadowOffsetX = 600; c.beginPath(); c.roundRect(46 - 600, 46, 164, 164, 26); c.fill(); });
  const tel = telefonYap(bos); on.add(tel.kok); tel.kok.visible = false;
  const yer = new T.Group(); on.add(yer); // telefonla birlikte dönen kartlar
  const E = {}, K = {};

  const arka = async () => {
    kemer = kemerYap(await dk('levhalar', 4));
    await Promise.all(['e-yol', 'e-ders', 'e-sonuc', 'e-park', 'e-park-menu', 'e-kurs'].map(async (a) => { E[a] = await dk(a); }));
    const kart = async (ad, w, oran, arkaAd) => { const [o, r] = await Promise.all([dk(ad), arkaAd ? dk(arkaAd) : null]); const k = kartYap(o, w, oran, golge, r); k.visible = false; K[ad] = k; (arkaAd ? on : tel.kok).add(k); };
    await Promise.all([
      kart('p-kavsak', 1.95, 0.39), kart('p-kalp', 1.6, 0.4275), kart('p-xp', 0.72, 0.606), kart('p-dersders', 2.05, 0.697),
      kart('p-elif', 2.2, 0.19), kart('p-kart-on', 2.5, 1.0504, 'p-kart-arka'),
    ]);
    // sonraki durakların malzemelerini ve resimlerini boş anlarda hazırla ki kaydırırken takılmasın
    await Promise.all([ren.compileAsync(sahne, kam), onRen.compileAsync(on, onKam)]);
    for (const [r, s, d] of [[ren, sahne, new Set()], [onRen, on, new Set(Object.values(E))]]) {
      s.traverse((o) => { const m = o.material; for (const t of [m?.map, m?.emissiveMap]) if (t) d.add(t); });
      for (const t of d) { r.initTexture(t); await nefes(); }
    }
  };

  // telefonun durakları: giriş ve çıkış aralığı, dy: dikey ekranda aşağı kayma, yer: yatayda merkezden uzaklık (parkta araba görünsün diye ortada), ekranlar, taşan kartlar [ad, x, y, z, dönüş, başla]
  const TEL = [
    { gir: [0.8, 1.05], cik: [1.72, 1.96], dy: -0.075, a: 'e-yol', b: 'e-ders', gecis: [1.3, 1.42], kart: [['p-xp', 0.98, 0.9, 0.55, -0.12, 1.08, 1.3], ['p-kalp', -0.85, -1.25, 0.75, 0.07, 1.14, 1.34], ['p-kavsak', 0.62, 1.32, 0.95, -0.05, 1.44]] },
    { gir: [4.5, 4.64], cik: [4.76, 4.96], a: 'e-sonuc', b: 'e-sonuc', gecis: [9, 10], kart: [['p-dersders', -0.62, -0.98, 0.8, 0.04, 4.6]] },
    { gir: [5.46, 5.6], cik: [5.75, 5.93], dy: -0.07, yer: 0.115, a: 'e-park', b: 'e-park-menu', gecis: [5.65, 5.71], kart: [] },
    { gir: [6.26, 6.44], cik: [6.74, 6.95], a: 'e-kurs', b: 'e-kurs', gecis: [9, 10], kart: [['p-elif', -0.5, -0.36, 0.85, 0.03, 6.42]] },
  ];

  // ---------------------------------------------------------------- her kare
  let W = 1, H = 1, dik = 0, dpr = 1, onBoy = '', onAcik = false;
  const boyut = (w, h, oran) => {
    W = w; H = h; dpr = oran; dik = clamp((1.15 - w / h) / 0.4, 0, 1);
    ren.setPixelRatio(dpr); ren.setSize(w, h, false);
    const od = Math.min(devicePixelRatio, 3); if (onRen.getPixelRatio() !== od || onBoy !== w + 'x' + h) { onBoy = w + 'x' + h; onRen.setPixelRatio(od); onRen.setSize(w, h, false); }
    kam.aspect = onKam.aspect = w / h; onKam.updateProjectionMatrix();
  };

  const v1 = new T.Vector3(), v2 = new T.Vector3(), rnk = new T.Color(), yesil = new T.Color(0x34d684), kirm = new T.Color(0xff4a3d), sonuk = new T.Color(0x14322a);
  let oncekiS = 0, donus = 0, saat = 0, oncekiP = 0, bakis = 0, sevin = 0, sonLamba = -1;
  const olaylar = {
    dogru() { sevin = 1.6; const p = araba.kok.position; patlat(p.x, 1.6, p.z, 0.95); },
    yanlis() { bakis = -1; },
  };

  function ciz(P, dt, fare) {
    saat += dt; sevin = Math.max(0, sevin - dt); bakis *= Math.exp(-dt * 1.6);
    saatU.value = saat;
    const kY = kamYatay(P).slice(), kD = kamDikey(P), sh = kayYatay(P).slice(), shD = kayDikey(P);
    for (let i = 0; i < 7; i++) kY[i] = lerp(kY[i], kD[i], dik);

    // araba
    let s, x, aci = 0, teker = 0;
    // park eder; çıkarken aynı izden geri döner, konilere değmez
    const pu = P < 5.6 ? clamp((P - 5.08) / 0.36, 0, 1) : 1 - clamp((P - 5.72) / 0.15, 0, 1);
    if (P < 5.04) { s = arabaS(P)[0]; x = lerp(SERIT, BASLA, yum(P, 4.8, 5)); }
    else if (P < 5.87) { const p = parkYeri(pu); s = YUVA + p.s; x = p.x; aci = p.aci; teker = p.teker; }
    else { s = cikisS(P)[0]; x = lerp(BASLA, SERIT, yum(P, 5.87, 6)); }
    const capa = P < 4.74 ? s : capaS(P)[0];
    araba.kok.position.set(x, 0, -s); araba.kok.rotation.y = aci;
    const ds = s - oncekiS; donus += ds / 0.36; oncekiS = s;
    const hiz = dt > 0 ? clamp(ds / dt, -60, 60) : 0;
    araba.hiz = lerp(araba.hiz || 0, hiz, 1 - Math.exp(-dt * 6));
    const yat = clamp(araba.hiz - (araba.yavas = lerp(araba.yavas || 0, araba.hiz, 1 - Math.exp(-dt * 3))), -14, 14);
    araba.sasi.rotation.x = yat * 0.0042; araba.sasi.position.y = Math.sin(saat * 21) * 0.0035 + Math.sin(s * 0.9) * 0.008;
    for (const t of araba.teker) { t.a.rotation.x = -donus; if (t.on) t.d.rotation.y = teker; }

    // yol kıvrımı: durakta düz, giderken hafif döner
    const kv = 0.0016 * (Math.sin(s * 0.021) * yum(P, 0.55, 1) * (1 - yum(P, 1.75, 2)) + 0.8 * Math.sin((s - LAMBA) * 0.017) * yum(P, 3.95, 4.1) * (1 - yum(P, 4.7, 4.95)) - 0.75 * Math.sin((s - KEMER) * 0.03) * yum(P, 3.05, 3.25) * (1 - yum(P, 3.7, 3.9)));
    kivrim.value.x = kv; kivrim.value.y = lerp(0.0011, 0, yum(P, 4.8, 5.05) * (1 - yum(P, 5.72, 6)));

    // Koni: önce yol kenarında, sonra arabada, bitişte yine yolda
    const bin = yum(P, 0.26, 0.5), in_ = yum(P, 7.12, 7.3), otur = bin * (1 - in_);
    v1.set(lerp(4.55, 4.2, dik), 0, -0.6); v2.set(lerp(4.7, -1.5, dik), 0, -(KAPI - 9) + 0.4);
    const dis = P < 4 ? v1 : v2;
    const ko = koni.kok;
    const c = Math.cos(aci), sn = Math.sin(aci), ox = -0.37 * c + 0.04 * sn, oz = 0.37 * sn + 0.04 * c;
    ko.position.set(lerp(dis.x, x + ox, otur), lerp(0, 1.06 + araba.sasi.position.y, otur) + Math.sin(otur * Math.PI) * 1.9, lerp(dis.z, -s + oz, otur));
    const ziplama = P > 7.3 ? Math.abs(Math.sin(saat * 4.2)) * 0.32 : sevin > 0 ? Math.abs(Math.sin(sevin * 9)) * 0.24 : 0;
    ko.position.y += ziplama;
    ko.scale.setScalar(lerp(1.95, 0.66, otur));
    // arabada yola bakar; duraklarda dönüp sana bakar
    const don = clamp(Math.max(yum(P, 2.0, 2.1) * (1 - yum(P, 2.7, 2.78)) * 0.9, sevin > 0 ? 1 : 0, yum(P, 6.1, 6.2) * (1 - yum(P, 6.66, 6.74)) * 0.86, yum(P, 1.02, 1.1) * (1 - yum(P, 1.3, 1.4)) * 0.8), 0, 1);
    ko.rotation.set(0, lerp(-0.2, Math.PI * (1 - don) - 0.25 * don + aci, otur) + Math.sin(otur * Math.PI) * 1.2, Math.sin(saat * 2.1) * 0.025 * (1 - otur) + bakis * 0.12);
    const nef = Math.sin(saat * 2.6) * 0.012; koni.govde.scale.set(1 - nef * 0.5, 1 + nef, 1 - nef * 0.5);
    const kirpT = saat % 3.7, kirp = Math.max(0, 1 - Math.abs(kirpT - 0.09) / 0.09);
    const el = Math.sin(saat * 5.2) * 0.13;
    koni.poz({ sol: otur > 0.5 ? (sevin > 0 ? 1 : 0.72) : 0.92, sag: otur > 0.5 ? (sevin > 0 ? 1 : 0.72) : 0.95 + el, kirp: P > 7.3 ? 0 : kirp, bakX: fare.x * 0.9, bakY: -fare.y * 0.7 });

    // ışık: kırmızıdan yeşile
    isik.yak(P < 0.06 ? 0 : P < 0.2 ? yum(P, 0.06, 0.12) : 1 + yum(P, 0.2, 0.26));

    // hava
    const g = gok(P), gece = g[17];
    gokM.uniforms.ust.value.fromArray(g, 0); gokM.uniforms.alt.value.fromArray(g, 3); gokM.uniforms.halka.value.fromArray(g, 6); gokM.uniforms.guc.value = 1 - gece * 0.35; gokM.uniforms.disk.value = 0.3 * yum(P, 6.75, 7.2);
    sis.color.fromArray(g, 3); zeminM.color.fromArray(g, 9); tepeM.color.fromArray(g, 9).lerp(sis.color, 0.42 - 0.2 * yum(P, 6.8, 7.1));
    gunes.color.fromArray(g, 12); gunes.intensity = g[15]; dolgu.intensity = g[16]; dolgu.groundColor.fromArray(g, 9);
    sahne.environmentIntensity = 0.32 * (1 - gece * 0.6);
    bulutM.opacity = 0.92 * (1 - gece * 0.85); bulutM.color.fromArray(g, 3).lerp(rnk.set(0xffffff), 0.62);
    araba.far.emissiveIntensity = 0.35 + gece * 2.4; araba.stop.emissiveIntensity = 0.25 + gece * 1.3 + (yat < -1 ? 1.4 : 0);
    araba.huzme.material.opacity = gece * 0.85; araba.huzme.visible = gece > 0.02;
    gunes.target.position.set(1.5, 0, -capa - 5); gunes.position.set(1.5 - 13, 26, -capa + 12);
    tepeler.position.z = -capa; tepeler.position.x = -kv * 9000; bulutlar.visible = dik < 0.5; bulutlar.position.z = -capa; bulutlar.position.x = Math.sin(saat * 0.05) * 3;

    // duraklar
    kemerU.value = s; if (kemer) kemer.visible = s > KEMER - 110 && s < KEMER + 150;
    if (P > 3.7 && P < 5.1) {
      const yanan = clamp((s + 5 - LAMBA) / LARA + 1, 0, 50); sonLamba = Math.floor(yanan);
      for (let i = 0; i < 50; i++) {
        const y = clamp(yanan - i, 0, 1), par = 1 + 0.9 * Math.sin(y * Math.PI);
        rnk.copy(YANLIS.has(i) ? kirm : yesil);
        ampul.setColorAt(i, v2c(sonuk, rnk, y)); havuz.setColorAt(i, rnk.multiplyScalar(y * 0.5 * par * gece)); hale.setColorAt(i, rnk.multiplyScalar(1.5 * clamp((LAMBA + i * LARA - capa + 3) / 9, 0, 1)));
      }
      ampul.instanceColor.needsUpdate = havuz.instanceColor.needsUpdate = hale.instanceColor.needsUpdate = true;
    }
    havuz.visible = hale.visible = P > 3.7 && P < 5; ampul.visible = P > 3.4 && P < 5.05;
    const tamam = yum(P, 5.43, 5.46);
    yuvaM.opacity = 0.26 + 0.1 * Math.sin(saat * 3) * (1 - tamam) + tamam * 0.32; izM.opacity = 1 - yum(P, 5.36, 5.42); for (const o of izler) o.visible = P > 4.6 && P < 5.43;
    if (P > oncekiP) {
      if (oncekiP < 5.44 && P >= 5.44 && P < 5.7) patlat(YX, 1.2, -YUVA, 0.8);
      if (oncekiP < 7.26 && P >= 7.26) patlat(3.2, 1.5, -(KAPI - 9), 1.35);
    }
    oncekiP = P;

    if (konf.visible) {
      let var_ = false;
      kp.forEach((k, i) => {
        k.t += dt; const t = Math.max(0, k.t);
        if (k.t < (k.om || 0)) { var_ = true; const dr = 1 - Math.exp(-t * 1.5); D.position.set(k.x + k.vx * dr, Math.max(0.05, k.y + k.vy * dr * 0.8 - 1.5 * t * t * 0.62), k.z + k.vz * dr); D.rotation.set(k.r + t * k.w, k.r, t * k.w * 0.6); D.scale.setScalar(k.t < 0 ? 0 : clamp((k.om - k.t) * 3, 0, 1)); } else D.scale.setScalar(0);
        D.updateMatrix(); konf.setMatrixAt(i, D.matrix);
      });
      konf.instanceMatrix.needsUpdate = true; konf.visible = var_;
    }

    // kamera
    kam.fov = kY[6]; const fx = lerp(sh[0], shD[0], dik), fy = lerp(sh[1], shD[1], dik);
    kam.position.set(kY[0] + fare.x * 0.35, kY[1] - fare.y * 0.2, -capa + kY[2]);
    v2.set(kY[3], kY[4], -capa + kY[5]); kam.lookAt(v2);
    kam.setViewOffset(W, H, -fx * W, -fy * H, W, H);
    gokK.position.copy(kam.position); gokM.uniforms.yer.value.set(kv * 260, 0.12, -1);

    onSahne(P, fare);
    ren.clear(); ren.render(sahne, kam);
    const var_ = on.children.some((c) => c !== yer && !c.isLight && c.visible);
    if (var_) onRen.render(on, onKam);
    if (var_ !== onAcik) { onAcik = var_; onCanvas.style.visibility = var_ ? 'visible' : 'hidden'; }
  }
  const ara = new T.Color(), v2c = (a, b, t) => ara.copy(a).lerp(b, t);

  function onSahne(P, fare) {
    const yuk = 2 * 10 * Math.tan((15 * Math.PI) / 180), gen = yuk * (W / H);
    // yatayda telefon sağda; dikeyde altta, yazının altında
    const tx = lerp(Math.min(gen * 0.255, 2.75), 0, dik), ty = lerp(-0.08, -yuk * 0.235, dik), olcek = lerp(1.06, Math.min(0.98, (gen * 0.6) / 1.9), dik);
    let var_ = false;
    for (const k in K) K[k].visible = false;
    for (const d of TEL) {
      if (P < d.gir[0] || P > d.cik[1] || !E[d.a]) continue;
      var_ = true;
      const gi = 1 - yum(P, ...d.gir), ci = yum(P, ...d.cik), orta = (P - d.gir[1]) / (d.cik[0] - d.gir[1]);
      const t = tel.kok; t.scale.setScalar(olcek);
      t.position.set((d.yer ? lerp(gen * d.yer, 0, dik) : tx) + lerp(1.4, 0, dik) * gi * gi, ty + (d.dy || 0) * dik * yuk - gi * yuk * 1.05 + ci * yuk * 1.2, -gi * 2);
      t.rotation.set(fare.y * 0.09 + gi * 0.5 - ci * 0.35, lerp(-0.46, -0.2, dik) + clamp(orta, 0, 1) * 0.3 + fare.x * 0.16 - gi * 1.5 + ci * 0.7, lerp(0.035, 0, dik) - gi * 0.15);
      const u = tel.ekran.uniforms; u.a.value = E[d.a]; u.b.value = E[d.b]; u.g.value = yum(P, ...d.gecis); u.parla.value = 1.9 - ((P * 2.2) % 3);
      for (const [ad, x, y, z, r, bas, bit = 99] of d.kart) {
        const k = K[ad]; if (!k) continue;
        const a = yum(P, bas, bas + 0.1) * (1 - yum(P, bit, bit + 0.08)); k.visible = a > 0.004; if (!k.visible) continue;
        const es = 1 - Math.pow(1 - a, 3), sal = Math.sin(saat * 1.4 + x * 5) * 0.02, sik = lerp(1, 0.86, dik);
        k.position.set(x * es * sik, y * (0.4 + 0.6 * es) + sal, 0.06 + z * es); k.rotation.z = r * es; k.scale.setScalar((0.45 + 0.55 * es) * sik);
      }
    }
    tel.kok.visible = var_;
    // levha kartı: çevrilerek anlamını gösterir
    const kk = K['p-kart-on'];
    if (kk && P > 3.44 && P < 3.97) {
      const a = 1 - yum(P, 3.44, 3.54), b = yum(P, 3.76, 3.96), o = lerp(1, 0.82, dik);
      kk.visible = true; kk.scale.setScalar(o);
      kk.position.set(tx - 0.1, lerp(0, -yuk * 0.2, dik) - a * yuk + b * yuk, 0);
      kk.rotation.set(fare.y * 0.1 + a * 0.6, -0.22 + fare.x * 0.2 + yum(P, 3.58, 3.67) * Math.PI + (yum(P, 3.58, 3.67) > 0.5 ? 0.44 : 0) * 1 - a * 0.8, 0.04);
    }
  }

  await ren.compileAsync(sahne, kam);
  return { ciz, boyut, olaylar, hareketli: () => konf.visible || sevin > 0, arka, lambaSayisi: () => sonLamba, YANLIS, ren };
}
