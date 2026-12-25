// Kaydırdıkça ilerleyen yol. P: durak numarası + durak içindeki ilerleme (0..8).
// Her durakta 0-0,7 arası yazının sabit durduğu bölüm, 0,7-1 arası sonraki durağa geçiştir.
import * as T from './three.js';
import {
  RENK, kivrim, kivir, mat, kutu, birlestir, koy, ag, tuval, detay,
  koniYap, arabaYap, digerAraba, isikYap, levhaYap, binaYap, kapiYap, telefonYap, kartYap,
} from './modeller.js';
import { modelleriOku } from './model.js';
import { saatU, zar, yukseklik, gokYap, araziYap, yolMalzemesi, ormanYap, otlarYap, lekeDoku } from './manzara.js';
import { YER, BASLA, parkYeri, tekerIzi } from './park.js';

const { clamp, lerp, smoothstep } = T.MathUtils;
const yum = (x, a, b) => smoothstep(x, a, b);
const G = new URL('../img/', import.meta.url).href, MODEL = new URL('../model/', import.meta.url).href;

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
const kayYatay = iz([[0, 0.145, 0.07], [0.35, 0.145, 0.07], [0.95, 0.03, 0.02], [1.35, 0.06, 0.03], [1.7, 0.05, 0.04], [2.02, 0.14, 0.03], [2.72, 0.14, 0.03], [3, 0.1, 0.03], [3.2, 0, 0.04], [3.44, 0, 0.04], [3.7, 0.12, 0.02], [4.05, 0.17, 0.05], [4.74, 0.05, 0.05], [5.06, 0.25, 0], [5.74, 0.25, 0], [6.06, 0.04, 0.03], [6.7, 0.04, 0.03], [7.08, 0.14, 0.05], [8, 0.14, 0.05]]);
const kayDikey = iz([[0, 0, 0.172], [0.35, 0, 0.172], [0.95, 0, 0.12], [1.7, 0, 0.12], [2.02, 0, -0.2], [2.72, 0, -0.2], [3, 0, 0.13], [3.7, 0, 0.13], [4.05, 0, 0.17], [4.74, 0, 0.17], [5.06, 0, 0.17], [5.7, 0, 0.17], [6.06, 0, 0.12], [6.7, 0, 0.12], [7.08, 0, 0.2], [8, 0, 0.2]]);

// gökyüzü ve ışık: her durağın saati
const R = (h) => new T.Color(h).toArray();
const hava = (p, [ust, orta, ufuk, cim, gunes, sema], ...s) => [p, ...R(ust), ...R(orta), ...R(ufuk), ...R(cim), ...R(gunes), ...R(sema), ...s];
const SABAH = ['#17727c', '#86c0ae', '#ffe6b6', '#6b8c40', '#ffdfa6', '#c9e6e2'], GUN = ['#1a749b', '#7fc4cc', '#eef3d6', '#6e8c45', '#fff0d0', '#cfeaf0'], IKINDI = ['#1d7386', '#8cc6b4', '#ffe0a2', '#738f3e', '#ffdb9a', '#cfe6dc'];
const AKSAM = ['#123c54', '#5b8c8c', '#ffb06a', '#5f7a3a', '#ffbd7a', '#8fb0b8'], GECE = ['#030f18', '#0a2d3a', '#1b5552', '#3b6240', '#a9c6ff', '#54809a'], SAFAK = ['#f0952f', '#ffc864', '#fff0c0', '#93963a', '#ffe0a0', '#ffe9c4'];
const gok = iz([
  // P, renkler (tepe, orta, ufuk, çimen, güneş ışığı, gök ışığı), güneş, dolgu, gece, güneş diski, ışığın yönü (x, y, z)
  hava(0, SABAH, 3.3, 1.5, 0, 0, -13, 15, 10), hava(0.6, SABAH, 3.3, 1.5, 0, 0, -13, 15, 10),
  hava(1.2, GUN, 3.4, 1.55, 0, 0, -12, 20, 9),
  hava(2.1, IKINDI, 3.3, 1.45, 0, 0, -14, 15, 8), hava(2.75, IKINDI, 3.3, 1.45, 0, 0, -14, 15, 8),
  hava(3.4, AKSAM, 2.2, 1.15, 0.12, 0, -15, 11, 5),
  hava(4.0, GECE, 0.75, 0.95, 1, 0, -9, 18, 6), hava(4.7, GECE, 0.75, 0.95, 1, 0, -9, 18, 6),
  hava(5.1, GUN, 3.3, 1.6, 0, 0, -10, 22, 9), hava(5.75, GUN, 3.3, 1.6, 0, 0, -10, 22, 9),
  hava(6.1, IKINDI, 3.3, 1.5, 0, 0, -15, 16, 11), hava(6.66, IKINDI, 3.3, 1.5, 0, 0, -15, 16, 11),
  hava(6.95, SAFAK, 3.1, 1.6, 0, 0.02, -14, 13, 7), hava(7.15, SAFAK, 3.1, 1.6, 0, 0.075, -14, 13, 7), hava(8, SAFAK, 3.1, 1.6, 0, 0.075, -14, 13, 7),
]);

/** Ekrana yazılan sis renginin gökyüzüyle aynı ton eşlemesinden geçmesi için (three.js NeutralToneMapping). */
const tonla = (c) => {
  const x = Math.min(c.r, c.g, c.b), o = x < 0.08 ? x - 6.25 * x * x : 0.04; c.r -= o; c.g -= o; c.b -= o;
  const t = Math.max(c.r, c.g, c.b), b = 0.76; if (t < b) return c; const d = 1 - b, y = 1 - (d * d) / (t + d - b), g = 1 - 1 / (0.15 * (t - y) + 1); c.multiplyScalar(y / t); c.r += (y - c.r) * g; c.g += (y - c.g) * g; c.b += (y - c.b) * g; return c;
};

/** Uzun kurulumu böler: arada tarayıcı kaydırmaya ve dokunmaya cevap verir. */
const nefes = () => new Promise((r) => { const k = new MessageChannel(); k.port1.onmessage = () => { k.port1.close(); r(); }; k.port2.postMessage(0); });

export async function dunyaKur(canvas, { hafif = false, onCanvas } = {}) {
  // saydamlıksız tuval: yaprak ve bulut kenarlarından sayfanın rengi sızmasın
  const ren = new T.WebGLRenderer({ canvas, context: canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }) });
  ren.outputColorSpace = T.SRGBColorSpace;
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap;
  ren.autoClear = false; ren.toneMapping = T.NeutralToneMapping;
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
  const [M, dBulut, dHiz, dDur, dYol] = await Promise.all([modelleriOku(MODEL + 'ilk.gz'), dk('bulut', 1), ...['levha-hiz-50', 'levha-dur', 'levha-yol-ver'].map((a) => dk(a))]);

  const sahne = new T.Scene(), kam = new T.PerspectiveCamera(40, 1, 0.3, 420);
  const sis = (sahne.fog = new T.Fog(0xffffff, 40, 250));

  // parlak yüzeylerde yansıyan açık hava: üstte gök, altta kır, solda güneş
  {
    const s = new T.Scene(), m = new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 d; void main(){ vec3 n = normalize(d);
      vec3 g = mix(vec3(.9, .95, .88), vec3(.2, .47, .58), smoothstep(0., .7, n.y)) * 1.15, y = mix(vec3(.17, .2, .13), vec3(.08, .1, .07), smoothstep(0., -.4, n.y)), c = mix(y, g, smoothstep(-.015, .02, n.y - .05 - .04 * sin(atan(n.x, n.z) * 7.)));
      float a = max(dot(n, normalize(vec3(-.55, .72, .42))), 0.); c += vec3(1., .86, .62) * (pow(a, 14.) * 1.2 + smoothstep(.97, .99, a) * 14.); gl_FragColor = vec4(c, 1.); }` });
    s.add(new T.Mesh(new T.SphereGeometry(5, 32, 20), m)); const g = new T.PMREMGenerator(ren); sahne.environment = g.fromScene(s, 0.01).texture; g.dispose();
  }

  await nefes();

  // ---- gökyüzü, dağlar, bulutlar
  const G0 = gokYap(dBulut); sahne.add(G0.kok);
  const ortak = { cim: { value: new T.Color() }, bas: { value: 0 } };

  // ---- ışık
  const dolgu = new T.HemisphereLight(0xffffff, 0x5d7a3f, 1.5), gunes = new T.DirectionalLight(0xffffff, 3.2);
  gunes.castShadow = true; gunes.shadow.mapSize.setScalar(hafif ? 1024 : 2048);
  Object.assign(gunes.shadow.camera, { left: -22, right: 22, top: 24, bottom: -20, near: 1, far: 90 });
  gunes.shadow.bias = -0.0005; gunes.shadow.normalBias = 0.03; gunes.shadow.radius = 2.5;
  sahne.add(dolgu, gunes, gunes.target);

  // ---- zemin ve yol
  const UZ = 1160, BAS = 60;
  const serit = (w, x, y, m, n = 300, uz = UZ, bas = BAS) => { const o = new T.Mesh(new T.PlaneGeometry(w, uz, 1, n).rotateX(-Math.PI / 2), m); o.position.set(x, y, bas - uz / 2); o.receiveShadow = true; o.frustumCulled = false; sahne.add(o); return o; };
  const yolM = yolMalzemesi({ yan: DUR + 5, dur: DUR - 1.5, yuva: YUVA });
  serit(8.8, 0, 0, yolM);
  const arazi = araziYap(sahne, ortak);

  const D = new T.Object3D();
  const coklu = (geo, m, liste, golge = true, parca = 1e9) => {
    // listeyi yol boyunca parçalara böler; görünmeyen parçalar çizilmez
    const kova = new Map();
    for (const l of liste) { const k = Math.floor(l[2] / parca); (kova.get(k) || kova.set(k, []).get(k)).push(l); }
    const sonuc = [];
    for (const k of kova.values()) {
      const im = new T.InstancedMesh(geo, m, k.length);
      k.forEach(([x, y, z, s = 1, ry = 0, renk, sy], i) => { D.position.set(x, y, z); D.rotation.set(0, ry, 0); D.scale.set(s, sy ?? s, s); D.updateMatrix(); im.setMatrixAt(i, D.matrix); if (renk !== undefined) im.setColorAt(i, new T.Color(renk)); });
      im.castShadow = golge; im.receiveShadow = golge; im.computeBoundingSphere(); im.boundingSphere.radius += 8; sahne.add(im); sonuc.push(im);
    }
    return sonuc;
  };
  const say = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  // kenar dikmeleri: kırmızı yansıtıcısı gelen arabaya bakar
  coklu(M['dikme.detay'], detay(), say(152, (i) => [i % 2 ? -4.95 : 4.95, -0.06, 30 - Math.floor(i / 2) * 14]).filter(([x, , z]) => !(x > 0 && z === 2) && !(x > 0 && -z > YUVA - 26 && -z < YUVA + 26) && !(x > 0 && -z > BINA - 14 && -z < BINA + 14) && Math.abs(-z - DUR - 5) > 7), true, 60);

  // ağaçlar: sabit sayı üreteci, her açılışta aynı manzara
  const rast = zar(7), agaclar = [], yesiller = ['#5c8d3e', '#6a9742', '#4f8544', '#789c48', '#578a4e'], koyular = ['#3f7449', '#477d4b', '#396a4a'];
  const ek = (ad, x, s, k, renk, boy) => agaclar.push({ ad, x, s, k, renk, boy, don: rast() * 6.28 }), sec = (l) => l[Math.floor(rast() * l.length)];
  const bosMu = (yon, uz, s) => !((yon > 0 && s > BINA - 22 && s < BINA + 17 && uz < 25) || (s > YUVA - 26 && s < YUVA + 28 && uz < 21) || (s > KEMER - 14 && s < KEMER + 128 && uz < 14) || (Math.abs(s - DUR - 5) < 9) || (s > LAMBA - 6 && s < LAMBA + 330 && uz < 11) || (s < 70 && s > 14 && yon > 0 && uz < 11));
  // tarla kenarındaki kavak sıraları
  for (const [yon, uz, bas_, son, ara] of [[-1, 15, 52, 112, 4.6], [1, 21, 70, 128, 4.4], [-1, 18, 196, 214, 4.4], [1, 23, 330, 384, 4.6], [-1, 24, 700, 744, 4.6], [1, 27, 800, 836, 4.4], [-1, 15, 868, 922, 4.6], [1, 17, 884, 960, 4.8]]) for (let s = bas_; s < son; s += ara) if (bosMu(yon, uz, s)) ek('kavak', yon * (uz + (rast() - 0.5) * 0.9), s + (rast() - 0.5), 0.82 + rast() * 0.34, sec(['#5f8f45', '#6a994a', '#588647']));
  for (let s = -30; s < 1100; s += hafif ? 3.1 : 2.1) {
    const yon = rast() < 0.5 ? -1 : 1, uz = 9.5 + Math.pow(rast(), 1.5) * 62, t = rast(), x = yon * uz; if (!bosMu(yon, uz, s)) continue;
    if (s < 40 && uz < (yon < 0 ? 15 : 12)) continue;
    if (uz < 17) t < 0.52 ? ek('genc', x, s, 0.8 + rast() * 0.45, rast() < 0.17 ? sec(['#f0a9b8', '#eeb9c4']) : sec(yesiller)) : ek('cali', x, s, 0.9 + rast() * 0.8, sec(koyular));
    else if (t < 0.36) ek('cinar', x, s, 0.8 + rast() * 0.5, sec(yesiller)); else if (t < 0.56) ek('cam', x, s, 0.8 + rast() * 0.45, sec(koyular)); else if (t < 0.7) ek('servi', x, s, 0.9 + rast() * 0.6, sec(koyular)); else if (t < 0.85) ek('genc', x, s, 1 + rast() * 0.5, sec(yesiller)); else ek('cali', x, s, 1.2 + rast(), sec(koyular));
  }
  // yol kenarındaki çalılar
  for (let s = -12; s < 1090; s += hafif ? 7.5 : 5) { const yon = rast() < 0.5 ? -1 : 1, uz = 6.9 + rast() * 2.4; if (bosMu(yon, uz + (s > KEMER - 14 && s < KEMER + 128 ? 0 : 5), s)) ek('cali', yon * uz, s + rast() * 3, 0.55 + rast() * 0.6, sec(koyular)); }
  const orman = ormanYap(sahne, agaclar, { hafif, u: ortak });

  await nefes();

  // çimen ve çiçekler; park cebinde, kavşakta ve binanın önünde bitmez
  const otlar = otlarYap(sahne, { hafif, u: ortak, engel: `b *= smoothstep(5., 6.4, abs(w.y + ${DUR + 5}.)); if (w.x > 0.) { b *= step(8.2, w.x) + step(20.5, abs(w.y + ${YUVA}.)); b *= smoothstep(9., 11.5, length(vec2(max(0., abs(w.x - 11.5) - 3.), w.y + ${BINA}.)) + step(20., w.x) * 9.); }` });

  await nefes();

  // elektrik direkleri ve telleri
  {
    const L = []; for (let s = 64; s < 1080; s += 46) if (!(s > KEMER - 40 && s < KEMER + 140) && !(s > LAMBA - 20 && s < LAMBA + 340) && Math.abs(s - DUR - 5) > 8) L.push([-9.4, yukseklik(-9.4, -s) - 0.2, -s]);
    coklu(M['telgraf.detay'], detay(), L.map(([x, y, z]) => [x, y, z]), true, 140);
    const p = []; for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]]; if (a[2] - b[2] > 60) continue; for (const x of [-1.05, -0.4, 0.4, 1.05]) for (let k = 0; k < 9; k++) for (const t of [k / 9, (k + 1) / 9]) p.push(a[0] + x, lerp(a[1], b[1], t) + 7.98 - 4 * 0.9 * t * (1 - t), lerp(a[2], b[2], t) + 0.12); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); const o = new T.LineSegments(g, kivir(new T.LineBasicMaterial({ color: 0x20302f, transparent: true, opacity: 0.5 }))); o.frustumCulled = false; sahne.add(o);
  }
  // uzaktaki evler
  const evKoy = (geo, l) => coklu(geo, detay(), l.map(([x, s, ry, k = 1]) => [x, yukseklik(x, -s) + 0.05, -s, k, ry]), true, 200);
  evKoy(M['ev2.detay'], [[37, 74, -0.7], [-34, 118, 0.6], [31, 158, -0.5], [-30, 236, 0.7], [36, 300, -0.6], [-40, 372, 0.6], [44, 742, -0.7], [-33, 842, 0.5], [40, 905, -0.6], [-40, 985, 0.6], [30, 1010, -0.5]]);

  // ---- araba ve Koni
  const araba = arabaYap(M, hafif); sahne.add(araba.kok);
  const koni = koniYap(); sahne.add(koni.kok);
  const koniLeke = new T.Mesh(new T.PlaneGeometry(1.75, 1.75).rotateX(-Math.PI / 2), kivir(new T.MeshBasicMaterial({ map: lekeDoku(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }))); sahne.add(koniLeke);

  await nefes();

  // ---- 0: ışık ve ilk levha
  const isik = isikYap(M); isik.kok.position.set(5.6, 0, -13); isik.kok.rotation.y = -0.12; sahne.add(isik.kok);
  const l50 = levhaYap(dHiz, 1.35, 1.9); l50.position.set(-5.5, 0, -23); sahne.add(l50);
  const lYol = levhaYap(dYol, 1.5, 1.8); lYol.position.set(5.6, 0, -86); sahne.add(lYol);

  // ---- 2: DUR levhası ve durma çizgisi
  const lDur = levhaYap(dDur, 2.1, 1.75); lDur.position.set(5.7, 0, -DUR); lDur.rotation.y = -0.1; sahne.add(lDur);
  { const y = new T.Mesh(new T.PlaneGeometry(240, 8.8, 60, 1).rotateX(-Math.PI / 2), yolM); y.position.set(0, -0.01, -(DUR + 5)); y.receiveShadow = true; sahne.add(y); }

  // ---- 3: 164 levhalık kemer
  const kemerU = { value: 0 };
  const kemerYap = (doku) => {
    const N = 164, SUT = 13, HUC = 157 / 2048, sira = 8, adet = Math.ceil(N / sira);
    const g = new T.PlaneGeometry(1.5, 1.5), h = new Float32Array(N * 2), y = new Float32Array(N * 4);
    const m = kivir(new T.MeshBasicMaterial({ map: doku, alphaTest: 0.45, side: T.DoubleSide, toneMapped: false }));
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
  const lambalar = say(50, (i) => [lx(i), 0, lz(i), 1, i % 2 ? 0 : Math.PI]);
  const ampulM = kivir(new T.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false }));
  const ampul = new T.InstancedMesh(new T.SphereGeometry(0.27, 20, 14).scale(1, 0.62, 1), ampulM, 50);
  const isilti = tuval(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const isikM = () => kivir(new T.MeshBasicMaterial({ map: isilti, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
  const havuz = new T.InstancedMesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), isikM(), 50), hale = new T.InstancedMesh(new T.PlaneGeometry(2.6, 2.6), isikM(), 50);
  for (let i = 0; i < 50; i++) {
    const ix = lx(i) + (i % 2 ? 1.4 : -1.4);
    for (const [m, y] of [[ampul, 4.74], [havuz, 0.05], [hale, 4.7]]) { D.position.set(ix, y, lz(i)); D.rotation.set(0, 0, 0); D.scale.setScalar(1); D.updateMatrix(); m.setMatrixAt(i, D.matrix); m.setColorAt(i, new T.Color(0)); }
  }
  for (const m of [ampul, havuz, hale]) { m.frustumCulled = false; sahne.add(m); }

  await nefes();

  // ---- 5: park yeri
  const cepM = yolM;
  { const c = new T.Mesh(new T.PlaneGeometry(3.1, 40, 1, 20).rotateX(-Math.PI / 2), cepM); c.position.set(5.65, 0.004, -YUVA); c.receiveShadow = true; sahne.add(c); }
  { const c = ag(kutu(0.32, 0.22, 40, 0.08), mat(0xd9e4de)); c.position.set(7.36, 0.08, -YUVA); sahne.add(c); }
  const YX = YER.x, YE = YER.yariEn, YB = YER.yariBoy;
  const yuvaM = kivir(new T.MeshBasicMaterial({ color: 0x34d684, transparent: true, opacity: 0.3, depthWrite: false }));
  const yuva = new T.Mesh(new T.PlaneGeometry(YE * 2, YB * 2).rotateX(-Math.PI / 2), yuvaM); yuva.position.set(YX, 0.03, -YUVA); sahne.add(yuva);
  const cz = [];
  for (const x of [-YE, YE]) cz.push([koy(new T.BoxGeometry(0.1, 0.02, YB * 2), x, 0, 0), 0xffffff]);
  for (const z of [-YB, YB]) cz.push([koy(new T.BoxGeometry(YE * 2 + 0.1, 0.02, 0.1), 0, 0, z), 0xffffff]);
  const yuvaC = new T.Mesh(birlestir(cz), mat(0xffffff, { vertexColors: true })); yuvaC.position.set(YX, 0.03, -YUVA); sahne.add(yuvaC);
  // sarı kılavuz çizgi: arka tekerleklerin izleyeceği yol
  const izM = kivir(new T.MeshBasicMaterial({ color: 0xffc533, transparent: true })), izler = [];
  for (const yon of [-1, 1]) {
    const n = 48, p = [];
    for (let i = 0; i < n; i++) { const [x, s] = tekerIzi(i / (n - 1), yon); p.push(new T.Vector3(x, 0.045, -YUVA - s)); }
    const o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 90, 0.045, 6), izM); o.scale.y = 0.4; o.position.y = 0.02; sahne.add(o); izler.push(o);
  }

  await nefes();

  // ---- 6 ve 7
  let bina = null;
  const digerleri = (G) => {
    coklu(G['direk.detay'], detay(), lambalar, false, 90);
    evKoy(G['ev1.detay'], [[46, 108, -0.6], [-46, 196, 0.7], [-38, 330, 0.5], [40, 420, -0.6], [-44, 560, 0.6], [-36, 740, 0.6], [34, 966, -0.7], [-30, 940, 0.6]]);
    coklu(G['duba.detay'], detay(), [-YE, YE].flatMap((x) => [-YB, YB].map((z) => [YX + x, 0, -YUVA + z])));
    for (const [ds, c] of [[6.4, 0xb93a2a], [12.3, 0x2f5f9e], [-6.4, 0x1f7f78], [-12.3, 0xe0a021]]) { const a = digerAraba({ ...M, ...G }, c, hafif); a.position.set(YX + (ds % 1) * 0.1, 0, -(YUVA + ds)); sahne.add(a); }
    bina = binaYap(G); bina.kok.position.set(12.6, 0, -BINA); bina.kok.rotation.y = -0.5; sahne.add(bina.kok);
    { const o = new T.Mesh(new T.PlaneGeometry(9, 12).rotateX(-Math.PI / 2), mat(0x9a978a, { roughness: 1 })); o.position.set(8.8, -0.02, -BINA + 1); o.receiveShadow = true; sahne.add(o); }
    const kapi = kapiYap(G, 'Sınavı geçtim!'); kapi.position.set(0, 0, -KAPI); sahne.add(kapi);
  };

  // ---- konfeti
  const KN = hafif ? 110 : 190, konf = new T.InstancedMesh(new T.PlaneGeometry(0.17, 0.27), kivir(new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false })), KN), kp = say(KN, () => ({ t: 9 }));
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
    digerleri(await modelleriOku(MODEL + 'sonra.gz')); await nefes();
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
    kivrim.value.x = kv; kivrim.value.y = lerp(0.00055, 0, yum(P, 4.8, 5.05) * (1 - yum(P, 5.72, 6)));

    // Koni: önce yol kenarında, sonra arabada, bitişte yine yolda
    const bin = yum(P, 0.26, 0.5), in_ = yum(P, 7.12, 7.3), otur = bin * (1 - in_);
    v1.set(lerp(4.55, 4.2, dik), 0, -0.6); v2.set(lerp(4.7, -1.5, dik), 0, -(KAPI - 9) + 0.4);
    const dis = P < 4 ? v1 : v2;
    const ko = koni.kok;
    const c = Math.cos(aci), sn = Math.sin(aci), ox = -0.37 * c + 0.04 * sn, oz = 0.37 * sn + 0.04 * c;
    ko.position.set(lerp(dis.x, x + ox, otur), lerp(0, 0.875 + araba.sasi.position.y, otur) + Math.sin(otur * Math.PI) * 1.9, lerp(dis.z, -s + oz, otur));
    const ziplama = P > 7.3 ? Math.abs(Math.sin(saat * 4.2)) * 0.32 : sevin > 0 ? Math.abs(Math.sin(sevin * 9)) * 0.24 : 0;
    ko.position.y += ziplama;
    ko.scale.setScalar(lerp(1.95, 0.66, otur));
    koniLeke.visible = otur < 0.98; koniLeke.position.set(ko.position.x, 0.02, ko.position.z); koniLeke.scale.setScalar(ko.scale.x * (1 + ko.position.y * 0.25)); koniLeke.material.opacity = 0.95 * (1 - otur) / (1 + ko.position.y * 2);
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
    const g = gok(P), gece = g[20], u = G0.u;
    u.ust.value.fromArray(g, 0); u.orta.value.fromArray(g, 3); u.ufuk.value.fromArray(g, 6); u.isik.value.fromArray(g, 12).multiplyScalar(1 - gece * 0.72); u.gece.value = gece; u.disk.value = g[21]; u.don.value = kv * 42 + capa * 0.000022; u.gunes.value.set(lerp(0.42, -0.3, yum(P, 6.72, 6.9)) - kv * 260, lerp(0.17, 0.13, yum(P, 6.72, 6.9)), -1);
    G0.bu.koyu.value.copy(u.orta.value).lerp(u.ufuk.value, 0.25).multiplyScalar(lerp(0.86, 0.6, gece)); G0.bu.acik.value.copy(u.ufuk.value).lerp(rnk.set(0xffffff), 0.62 * (1 - gece)).multiplyScalar(lerp(1.06, 0.7, gece)); G0.bu.gorun.value = lerp(0.95, 0.5, gece);
    sis.color.copy(tonla(rnk.fromArray(g, 6).lerp(ara.fromArray(g, 3), 0.3)));
    ortak.cim.value.fromArray(g, 9).multiplyScalar(0.82); ortak.bas.value = -capa + 9;
    gunes.color.fromArray(g, 12); gunes.intensity = g[18]; dolgu.intensity = g[19]; dolgu.color.fromArray(g, 15); dolgu.groundColor.fromArray(g, 9).multiplyScalar(0.55);
    sahne.environmentIntensity = 0.72 * (1 - gece * 0.72);
    araba.far.emissiveIntensity = 0.3 + gece * 2.4; araba.stop.emissiveIntensity = 0.22 + gece * 1.3 + (yat < -1 ? 1.6 : 0);
    araba.huzme.material.opacity = gece * 0.85; araba.huzme.visible = gece > 0.02;
    // gölge kutusu bir ışık haritası noktası kadar adımlarla kayar: gölge kenarları titremesin
    const adim = 44 / gunes.shadow.mapSize.x, cz_ = Math.round((-capa - 5) / adim) * adim; gunes.target.position.set(1.5, 0, cz_); gunes.position.set(1.5 + g[22] * 1.6, g[23] * 1.6, cz_ + g[24] * 1.6);
    arazi.ciz(capa); if (P > 5.9 && P < 7) bina?.dalgalan(saat);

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
    kam.setViewOffset(W, H, -fx * W, -fy * H, W, H); G0.kok.position.copy(kam.position); orman.ciz(kam, capa);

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
  return { ciz, boyut, olaylar, hareketli: () => konf.visible || sevin > 0, arka, lambaSayisi: () => sonLamba, sadelestir: otlar.seyrelt, YANLIS, ren };
}
