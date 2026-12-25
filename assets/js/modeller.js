// Sahnedeki modeller: Koni, telefon ve levhalar kodla çizilir; araba, bina, ışık gibi ayrıntılı
// olanların biçimi assets/model içindeki hazır dosyalardan gelir, malzemesi ve yazısı burada eklenir.
import * as T from './three.js';

export const RENK = {
  turuncu: 0xff7a1a, turuncuKoyu: 0xef670c, kol: 0xd9600a, taban: 0x2a3438,
  beyaz: 0xf6f9f7, sari: 0xffc533, yesil: 0x34d684, kirmizi: 0xe2463b, mavi: 0x3f7ff0,
  metal: 0xc9d6cf, koyu: 0x1c2428,
};

// ---------------------------------------------------------------- yardımcılar

/** Uzağa gittikçe yolu kıvıran ve yere eğen ortak değişken (x: yana, y: aşağı). */
export const kivrim = { value: new T.Vector2(0, 0.0011) };

/** Malzemeye yol kıvrımını ekler. Gölge haritası ve ışık hesabı etkilenmez. */
export function kivir(m) {
  const once = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    once?.(s, r);
    s.uniforms.uKivrim = kivrim;
    s.vertexShader = 'uniform vec2 uKivrim;\n' + s.vertexShader.replace('#include <project_vertex>',
      `#include <project_vertex>
      { vec4 yk = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        yk = instanceMatrix * yk;
      #endif
      float uz = cameraPosition.z - (modelMatrix * yk).z; uz *= uz;
      mvPosition.xyz += mat3(viewMatrix) * vec3(uz * uKivrim.x, -uz * uKivrim.y, 0.); gl_Position = projectionMatrix * mvPosition; }`);
  };
  m.customProgramCacheKey = () => 'kivir' + (m.userData.anahtar || '');
  return m;
}

export const mat = (color, o = {}) => kivir(new T.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0, ...o }));

/** Keskin köşeleri koruyup yuvarlak kenarları pürüzsüz gösteren normaller. */
export function yumusat(g, esik = 0.62) {
  g = g.index ? g.toNonIndexed() : g;
  const p = g.attributes.position, n = p.count, fn = [], kova = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const key = (i) => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`, ks = [];
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a);
    const alan = b.cross(c), v = { yon: alan.clone().normalize(), agir: alan.clone() };
    for (let k = 0; k < 3; k++) { fn[i + k] = v; const s = (ks[i + k] = key(i + k)); (kova.get(s) || kova.set(s, []).get(s)).push(v); }
  }
  const o = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a.set(0, 0, 0); for (const v of kova.get(ks[i])) if (v.yon.dot(fn[i].yon) > esik) a.add(v.agir); a.normalize().toArray(o, i * 3); }
  g.setAttribute('normal', new T.BufferAttribute(o, 3));
  return g;
}

/** Kenarları yuvarlatılmış kutu, merkezi orijinde. */
export function kutu(w, h, d, r = 0.08, seg = 3) {
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  const g = new T.ExtrudeGeometry(yuvarlak(w - 2 * r, h - 2 * r, 1e-4), { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: seg, curveSegments: 1 });
  return yumusat(g.translate(0, 0, -(d - 2 * r) / 2));
}

/** Köşesi yuvarlak dikdörtgen şekil. */
export function yuvarlak(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y).lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

/** [geometri, renk] listesini köşe renkli tek geometride toplar: az çizim çağrısı. */
export function birlestir(parcalar) {
  const P = [], N = [], C = [], c = new T.Color();
  for (const [g0, renk] of parcalar) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    if (!g.attributes.normal) g.computeVertexNormals();
    c.set(renk);
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      P.push(p.getX(i), p.getY(i), p.getZ(i));
      N.push(n.getX(i), n.getY(i), n.getZ(i));
      C.push(c.r, c.g, c.b);
    }
  }
  const o = new T.BufferGeometry();
  o.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  o.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3));
  o.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
  return o;
}

/** Geometriyi döndürüp taşır (birlestir listelerinde kısa yazmak için). */
export const koy = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz);
  return g.translate(x, y, z);
};

const silindir = (r1, r2, h, n = 24) => new T.CylinderGeometry(r1, r2, h, n);

export function ag(geo, m, golge = true) {
  const o = new T.Mesh(geo, m);
  o.castShadow = golge; o.receiveShadow = golge;
  return o;
}

/** Yazı ya da çizim için tuval dokusu. */
export function tuval(w, h, ciz) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  ciz(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- Koni

/** Göz akı: hafif bombeli oval; altı, uygulamadaki gibi gülümseyen yanakla kesik. */
function gozAki() {
  const rx = 0.122, ry = 0.148, N = 56, H = 8, P = [], I = [];
  const kes = (x) => -0.237 + 0.134 * Math.sqrt(Math.max(0, 1 - (x / 0.15) ** 2)); // yanağın üst kenarı
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2; let x = Math.cos(a) * rx, y = Math.sin(a) * ry, k = 1;
    while (y * k < kes(x * k) && k > 0.4) k -= 0.01;
    for (let j = 0; j <= H; j++) { const t = (j / H) * k; P.push(x * t, y * t, 0.052 * Math.sqrt(Math.max(0, 1 - t * t * 0.92))); }
    P.push(x * k * 1.0, y * k * 1.0, -0.06);
  }
  const S = H + 2;
  for (let i = 0; i < N; i++) for (let j = 0; j < S - 1; j++) { const a = i * S + j, b = a + S; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I);
  return yumusat(g, 0.5);
}

/** Uygulamadaki Koni'nin üç boyutlu hali. 1 birim = çizimdeki 100 piksel; ön yüzü +z. */
export function koniYap() {
  const kok = new T.Group(), govde = new T.Group();
  kok.add(govde);
  const yari = (y) => (96 - (58 * (121 - y)) / 107) / 200; // çizimde y yüksekliğindeki yarıçap
  const Y = (y) => (132 - y) / 100;

  // gövde profili: alttan üste, tepesi yuvarlak
  const pr = [];
  for (let y = 121; y >= 16; y -= 5) pr.push(new T.Vector2(yari(y), Y(y)));
  const rt = yari(16);
  for (let a = 0.12; a <= 1; a += 0.11) { const t = (a * Math.PI) / 2; pr.push(new T.Vector2(rt * (0.42 + 0.58 * Math.cos(t)) * (a > 0.97 ? 0 : 1), Y(16) + 0.1 * Math.sin(t))); }
  pr.push(new T.Vector2(0, Y(16) + 0.1));
  const lg = new T.LatheGeometry(pr, 64, Math.PI);
  const uv = lg.attributes.uv, pos = lg.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / 1.3);

  const doku = tuval(1024, 1024, (c, w, h) => {
    c.fillStyle = '#FF7A1A'; c.fillRect(0, 0, w, h);
    const yp = (y) => h - (Y(y) / 1.3) * h;
    // gülümseyen beyaz şerit: önde aşağı kıvrılır, arkada düz döner
    const bant = (x) => {
      const th = (x / w - 0.5) * Math.PI * 2, on = Math.cos(th);
      const kiv = on > 0 ? Math.pow(on, 1.25) : 0;
      return [66 + 25 * kiv, 82 + 29 * kiv];
    };
    c.fillStyle = '#FFFFFF'; c.beginPath();
    for (let x = 0; x <= w; x += 4) c.lineTo(x, yp(bant(x)[0]));
    for (let x = w; x >= 0; x -= 4) c.lineTo(x, yp(bant(x)[1]));
    c.fill();
  });
  const gm = mat(0xffffff, { map: doku, roughness: 0.5, emissive: 0xffffff, emissiveMap: doku, emissiveIntensity: 0.07 });

  govde.add(ag(lg, gm));

  // taban
  govde.add(ag(birlestir([
    [koy(kutu(1.08, 0.13, 1.08, 0.055, 4), 0, 0.065, 0), RENK.taban],
    [koy(silindir(0.5, 0.53, 0.05, 48), 0, 0.15, 0), 0x3f4a4f],
  ]), mat(0xffffff, { vertexColors: true, roughness: 0.8 })));

  // yüz: gözler gövdeden hafif taşar
  const beyaz = mat(0xffffff, { roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.12 }), siyah = mat(RENK.koyu, { roughness: 0.18 });
  const top = new T.SphereGeometry(1, 32, 24);
  const gozler = [];
  for (const yon of [-1, 1]) {
    const R = yari(56.5), th = Math.asin(0.124 / R) * yon;
    const g = new T.Group();
    g.position.set(Math.sin(th) * R, Y(56.5), Math.cos(th) * R);
    g.rotation.set(-0.26, th * 0.82, 0, 'YXZ');
    const ak = new T.Mesh(gozAki(), beyaz);
    const bebek = new T.Group();
    const p = new T.Mesh(top, siyah); p.scale.set(0.082, 0.084, 0.03);
    const isik = new T.Mesh(top, beyaz); isik.scale.set(0.027, 0.027, 0.012); isik.position.set(0.028, 0.032, 0.026);
    bebek.add(p, isik); bebek.position.set(0, 0, 0.044);
    const goz = new T.Group(); goz.add(ak, bebek);
    g.add(goz); govde.add(g);
    gozler.push({ goz, bebek });
  }

  // kollar: omuzdan döner
  const kollar = [];
  for (const yon of [-1, 1]) {
    const k = new T.Group();
    const m = ag(koy(new T.CapsuleGeometry(0.036, 0.24, 6, 14), 0, 0.13, 0), mat(RENK.kol));
    k.add(m); k.position.set(yon * 0.27, 0.5, 0.02); govde.add(k);
    kollar.push(k);
  }

  const o = { kok, govde, gozler, kollar };
  /** kol: 0 aşağıda, 1 yukarıda; kirp: 0 açık, 1 kapalı; bak: göz bebeği kayması */
  o.poz = ({ sol = 1, sag = 1, kirp = 0, bakX = 0, bakY = 0 }) => {
    kollar[0].rotation.z = T.MathUtils.lerp(2.35, 0.72, sol);
    kollar[1].rotation.z = -T.MathUtils.lerp(2.35, 0.72, sag);
    for (const g of gozler) {
      g.goz.scale.y = 1 - 0.94 * kirp;
      g.bebek.position.x = bakX * 0.032; g.bebek.position.y = bakY * 0.036;
    }
  };
  o.poz({});
  return o;
}

// ---------------------------------------------------------------- hazır modeller (assets/model, kaynağı araclar/)

/** Malzemeye önceden hesaplanmış çevre gölgesini (ve köşe başına pürüzü, metali) ekler. */
export function golgeli(m, { kosePuruz = true, anahtar = '', ek } = {}) {
  kivir(m); const once = m.onBeforeCompile; m.userData.anahtar = 'orm' + (kosePuruz ? 1 : 0) + anahtar;
  m.onBeforeCompile = (s, r) => {
    once(s, r);
    s.vertexShader = 'attribute vec4 orm; varying vec3 vOrm, vYer;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOrm = orm.xyz; vYer = position;');
    s.fragmentShader = 'varying vec3 vOrm, vYer;\n' + s.fragmentShader.replace('#include <aomap_fragment>', `
      reflectedLight.indirectDiffuse *= vOrm.x; reflectedLight.indirectSpecular *= vOrm.x * vOrm.x;
      reflectedLight.directDiffuse *= .55 + .45 * vOrm.x; reflectedLight.directSpecular *= smoothstep(.2, .6, vOrm.x);
      #ifdef USE_CLEARCOAT
        clearcoatSpecularIndirect *= vOrm.x * vOrm.x; clearcoatSpecularDirect *= smoothstep(.2, .6, vOrm.x);
      #endif`);
    if (kosePuruz) s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vOrm.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vOrm.z;');
    ek?.(s);
  };
  return m;
}
let detayM = null;
/** Bütün hazır modellerin ortak malzemesi: renk, pürüz ve metal köşelerde yazılı. */
export const detay = () => (detayM ||= golgeli(new T.MeshStandardMaterial({ vertexColors: true })));

/** Kurs arabasının boyası: altta marka yeşili, üstte fildişi, arada krom çıta; kapı, kaput ve bagaj aralıkları. */
const cila = (color, hafif) => (hafif ? new T.MeshStandardMaterial({ color, roughness: 0.26 }) : new T.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.07 })); // telefonda tek kat cila
const boyaYap = (hafif) => golgeli(cila(0xf4eedf, hafif), { kosePuruz: false, anahtar: 'boya', ek: (s) => {
  s.fragmentShader = s.fragmentShader
    .replace('void main() {', `
      float yk(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
      float cizik(float d, float w){ float a = fwidth(d); return (1. - smoothstep(w - a * .5, w + a, abs(d))) * min(1., w * 2.4 / a); }
      float cita = 0., aralik = 0.;
      void main() {`)
    .replace('#include <color_fragment>', `
      { vec3 p = vYer; float ax = abs(p.x), al = p.y - (.632 + .012 * cos(p.z * 1.4)) + .055 * smoothstep(1.5, 2.1, abs(p.z)) * step(p.z, 0.), w = fwidth(al);
        diffuseColor.rgb = mix(vec3(.012, .215, .118), diffuseColor.rgb, smoothstep(-w, w, al)); cita = cizik(al, .011);
        aralik = max(cizik(yk(p.zy - vec2(-.07, .82), vec2(.55, .47), .13), .0045) * smoothstep(.55, .62, ax), max(cizik(yk(p.xz - vec2(0., -1.62), vec2(.6, .78), .16), .0045), cizik(yk(p.xz - vec2(0., 1.98), vec2(.57, .5), .14), .0045)) * smoothstep(.79, .82, p.y));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .88, .87), cita); diffuseColor.rgb *= 1. - .88 * aralik; }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .16, cita);')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = cita * (1. - aralik);');
} });

const tekerlekler = (G, kok) => [[-0.78, -1.24], [0.78, -1.24], [-0.78, 1.22], [0.78, 1.22]].map(([x, z]) => {
  const d = new T.Group(), a = ag(G['teker.detay'], detay()); // d: direksiyon açısı, a: dönüş
  d.position.set(x, 0.35, z); d.add(a); kok.add(d); return { d, a, on: z < 0 };
});
let lekeT = null;
/** Arabanın altına düşen yumuşak temas gölgesi. */
const temas = (kok) => {
  lekeT ||= tuval(128, 256, (c, w, h) => { c.shadowColor = 'rgba(4,10,10,.9)'; c.shadowBlur = 26; c.shadowOffsetX = 400; c.beginPath(); c.roundRect(30 - 400, 34, w - 60, h - 68, 22); c.fill(); });
  const o = new T.Mesh(new T.PlaneGeometry(2.6, 5.1), kivir(new T.MeshBasicMaterial({ map: lekeT, transparent: true, depthWrite: false, opacity: 0.75, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })));
  o.rotation.x = -Math.PI / 2; o.position.y = 0.012; kok.add(o); return o;
};

/** Üstü açık kurs arabası. Koni sol ön koltuğa oturur. */
export function arabaYap(G, hafif) {
  const kok = new T.Group(), sasi = new T.Group(); kok.add(sasi); temas(kok);
  sasi.add(ag(G['kurs.boya'], boyaYap(hafif)), ag(G['kurs.detay'], detay()));
  sasi.add(ag(G['kurs.cam'], golgeli(new T.MeshStandardMaterial({ color: 0xcfe9e6, transparent: true, opacity: 0.2, roughness: 0.04, side: T.DoubleSide, depthWrite: false }), { kosePuruz: false, anahtar: 'cam' }), false));
  const far = mat(0xfff6dc, { emissive: 0xffe9b8, emissiveIntensity: 0.3, roughness: 0.08 }), stop = mat(0xb81d14, { emissive: 0xe2341f, emissiveIntensity: 0.25, roughness: 0.12 });
  sasi.add(ag(G['kurs.far'], far, false), ag(G['kurs.stop'], stop, false));

  // kapıdaki yazı gövdenin eğrisini izler
  { const g = G['kurs.yazi'], p = g.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = 0.5 + ((p.getX(i) > 0 ? -1 : 1) * p.getZ(i)) / 1.24; uv[i * 2 + 1] = (p.getY(i) - 0.36) / 0.25; }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const t = tuval(1024, 206, (c, w, h) => { c.fillStyle = '#fbf6e8'; c.font = '800 178px Sora, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '-7px'; c.fillText('ehliyetle', w / 2, h / 2 - 6); });
    sasi.add(ag(g, mat(0xffffff, { map: t, transparent: true, roughness: 0.4 }), false)); }
  // sarı tabelanın L harfi ve plaka
  const L = tuval(256, 112, (c, w, h) => { c.fillStyle = '#17242b'; c.font = '800 104px Sora, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('L', w / 2, h / 2 + 6); });
  for (const [z, ry] of [[-0.5055, Math.PI], [-0.3745, 0]]) { const p = ag(new T.PlaneGeometry(0.46, 0.2), mat(0xffffff, { map: L, transparent: true, roughness: 0.5 }), false); p.position.set(0, 1.72, z); p.rotation.y = ry; sasi.add(p); }
  const pl = tuval(512, 112, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, w, h, 12); c.fill(); c.fillStyle = '#1A4FA8'; c.beginPath(); c.roundRect(0, 0, 54, h, [12, 0, 0, 12]); c.fill(); c.fillStyle = '#fff'; c.font = '700 26px Sora, sans-serif'; c.textAlign = 'center'; c.fillText('TR', 27, h - 16); c.fillStyle = '#161A1C'; c.font = '700 80px Sora, sans-serif'; c.textBaseline = 'middle'; c.fillText('EHLİYET', w / 2 + 26, h / 2 + 5); });
  const pk = ag(new T.PlaneGeometry(0.58, 0.127), mat(0xffffff, { map: pl, transparent: true, roughness: 0.45 }), false); pk.position.set(0, 0.655, 2.118); sasi.add(pk);

  // gece far hüzmesi: yere düşen ışık
  const huzme = new T.Mesh(new T.PlaneGeometry(5.4, 13), kivir(new T.MeshBasicMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false,
    map: tuval(128, 256, (c, w, h) => {
      // satır satır: öne doğru genişler, kenarları yumuşak (Safari tuvalde blur bilmiyor)
      for (let y = 0; y < h; y++) {
        const u = 1 - y / h, a = u < 0.16 ? (u / 0.16) * 0.85 : u < 0.42 ? 0.85 - ((u - 0.16) / 0.26) * 0.45 : 0.4 * (1 - (u - 0.42) / 0.58), b = w * (0.14 + 0.2 * u), k = c.createLinearGradient(w / 2 - b - 14, 0, w / 2 + b + 14, 0), p = 28 / (2 * b + 28), r = `rgba(255,229,162,${a})`;
        k.addColorStop(0, 'rgba(255,229,162,0)'); k.addColorStop(p, r); k.addColorStop(1 - p, r); k.addColorStop(1, 'rgba(255,229,162,0)'); c.fillStyle = k; c.fillRect(0, y, w, 1);
      }
    }),
  })));
  huzme.rotation.x = -Math.PI / 2; huzme.position.set(0, 0.05, -8.4); kok.add(huzme);
  return { kok, sasi, teker: tekerlekler(G, kok), far, stop, huzme };
}

/** Park etmiş, üstü kapalı araba. */
export function digerAraba(G, renk, hafif) {
  const kok = new T.Group(); temas(kok);
  kok.add(ag(G['hatch.boya'], golgeli(cila(renk, hafif), { kosePuruz: false, anahtar: 'hatch' })), ag(G['hatch.detay'], detay()));
  tekerlekler(G, kok); return kok;
}

// ---------------------------------------------------------------- yol kenarı

export function isikYap(G) {
  const kok = new T.Group(); kok.add(ag(G['isik.detay'], detay()));
  const mercek = tuval(128, 128, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2; for (let i = -w; i < 2 * w; i += 9) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + w, w); c.moveTo(i + w, 0); c.lineTo(i, w); c.stroke(); } });
  mercek.wrapS = mercek.wrapT = T.RepeatWrapping; mercek.repeat.set(4, 2);
  const cam = [[4.34, 0xf02314], [3.7, 0xffa812], [3.06, 0x1fd97c]].map(([y, c]) => {
    const l = ag(new T.SphereGeometry(0.262, 28, 14), mat(c, { emissive: c, emissiveIntensity: 0, roughness: 0.18, map: mercek, emissiveMap: mercek }), false);
    l.scale.z = 0.3; l.position.set(0, y, 0.3); kok.add(l); return l.material;
  });
  const hale = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), kivir(new T.MeshBasicMaterial({ map: tuval(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(0.22, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }))); hale.position.z = 0.42; kok.add(hale);
  /** a: yanan ışık (0 kırmızı, 1 sarı, 2 yeşil) */
  const R = [0xf02314, 0xffa812, 0x1fd97c], yak = (a) => { cam.forEach((x, i) => { const v = Math.max(0, 1 - Math.abs(a - i) * 2.2); x.emissiveIntensity = 0.03 + v * 0.95; x.color.set(R[i]).multiplyScalar(0.22 + 0.25 * v); }); const i = Math.round(a); hale.position.y = [4.34, 3.7, 3.06][i]; hale.material.color.set(R[i]).multiplyScalar(0.55 * Math.max(0, 1 - Math.abs(a - i) * 2.2)); };
  yak(0); return { kok, yak };
}

/** Direkli levha: ön yüz çizim, arka yüz gri sac. s: levha boyu, h: levhanın alt kenarı. */
export function levhaYap(doku, s = 1.4, h = 1.9) {
  const kok = new T.Group(), g = new T.PlaneGeometry(s, s);
  const on = mat(0xffffff, { map: doku, alphaTest: 0.5, roughness: 0.32, emissive: 0xffffff, emissiveMap: doku, emissiveIntensity: 0.22 });
  const arka = kivir(new T.MeshStandardMaterial({ color: 0xaab3b2, roughness: 0.5, metalness: 0.4, map: doku, alphaTest: 0.5 })); { const o = arka.onBeforeCompile; arka.userData.anahtar = 'sac'; arka.onBeforeCompile = (x, r) => { o(x, r); x.fragmentShader = x.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a *= texture2D(map, vMapUv).a;'); }; }
  for (let i = 0; i < 4; i++) { const a = ag(g, arka); a.position.set(0, h + s / 2, -0.011 * i); a.castShadow = i === 0; if (i === 3) a.rotation.y = Math.PI; a.receiveShadow = false; kok.add(a); }
  const o = ag(g, on); o.position.set(0, h + s / 2, 0.011); o.castShadow = false; kok.add(o);
  const boy = h + s * 0.78, sac = 0xa7b0b0;
  kok.add(ag(birlestir([
    [koy(silindir(0.045, 0.045, boy, 18), 0, boy / 2, -0.1), sac], [koy(new T.SphereGeometry(0.047, 16, 8, 0, 6.3, 0, 1.6), 0, boy, -0.1), 0x59656a],
    ...[0.3, 0.68].flatMap((k) => [[koy(kutu(s * 0.42, 0.05, 0.03, 0.01, 1), 0, h + s * k, -0.05), sac], [koy(kutu(0.13, 0.07, 0.13, 0.02, 1), 0, h + s * k, -0.1), 0x8b9696]]),
    [koy(kutu(0.42, 0.14, 0.42, 0.04, 2), 0, 0.05, -0.1), 0xb4b3aa], [koy(silindir(0.075, 0.09, 0.05, 18), 0, 0.14, -0.1), 0x59656a],
  ]), mat(0xffffff, { vertexColors: true, roughness: 0.42, metalness: 0.35 })));
  return kok;
}

/** Kurs binası. Ön yüzü +z. */
export function binaYap(G) {
  const kok = new T.Group(); kok.add(ag(G['bina.detay'], detay()));
  const t = tuval(1024, 192, (c, w, h) => { c.fillStyle = '#fffdf4'; c.font = '800 108px Sora, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '2px'; c.fillText('SÜRÜCÜ KURSU', w / 2, h / 2 + 8); });
  const ty = ag(new T.PlaneGeometry(4.9, 0.919), mat(0xffffff, { map: t, transparent: true, roughness: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 }), false); ty.position.set(0, 3.9, 2.226); kok.add(ty);
  // bayrak
  const bt = tuval(256, 160, (c, w, h) => { c.fillStyle = '#ffc533'; c.fillRect(0, 0, w, h); c.fillStyle = '#063b29'; c.font = '800 118px Sora, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('L', w / 2, h / 2 + 8); });
  const bg = new T.PlaneGeometry(1.25, 0.78, 12, 1), bp = bg.attributes.position; const b = ag(bg, mat(0xffffff, { map: bt, side: T.DoubleSide, roughness: 0.8 })); b.position.set(3.95, 6.98, 0.9); kok.add(b);
  return { kok, dalgalan(t2) { for (let i = 0; i < bp.count; i++) { const x = bp.getX(i) + 0.625; bp.setZ(i, Math.sin(x * 4.5 - t2 * 5) * 0.11 * x); } bp.needsUpdate = true; bg.computeVertexNormals(); } };
}

/** Bitiş kapısı: yolun iki yanında ayak, üstte sarı pankart. */
export function kapiYap(G, yazi) {
  const kok = new T.Group(); kok.add(ag(G['kapi.detay'], detay()));
  const t = tuval(2048, 300, (c, w, h) => { c.fillStyle = '#063B29'; c.font = '800 214px Sora, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '-6px'; c.fillText(yazi, w / 2, h / 2 + 12); });
  const y = new T.Mesh(new T.PlaneGeometry(10.6, 1.553), mat(0xffffff, { map: t, transparent: true, roughness: 0.7 })); y.position.set(0, 7.27, 0.225); kok.add(y);
  return kok;
}

// ---------------------------------------------------------------- telefon

/** Markasız, genel bir telefon (Apple, kendi cihazlarının 3B çizimine izin vermiyor). h = 4.1 birim. İki ekran arasında kayarak geçer (gecis 0..1). */
export function telefonYap(bos) {
  const kok = new T.Group(), w = 1.888, h = 4.1, r = 0.29;
  const cerceve = new T.ExtrudeGeometry(yuvarlak(w + 0.05, h + 0.05, r + 0.03), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 20 });
  cerceve.translate(0, 0, -0.17);
  kok.add(new T.Mesh(yumusat(cerceve), new T.MeshStandardMaterial({ color: 0x2c383e, metalness: 0.15, roughness: 0.4 })));
  const on = new T.Mesh(new T.ShapeGeometry(yuvarlak(w + 0.075, h + 0.075, r + 0.04), 20), new T.MeshBasicMaterial({ color: 0x07090a })); on.position.z = 0.001; kok.add(on);

  const eg = new T.ShapeGeometry(yuvarlak(w, h, r), 24), ep = eg.attributes.position, eu = eg.attributes.uv;
  for (let i = 0; i < ep.count; i++) eu.setXY(i, ep.getX(i) / w + 0.5, ep.getY(i) / h + 0.5);
  const ekran = new T.ShaderMaterial({
    uniforms: { a: { value: bos }, b: { value: bos }, g: { value: 0 }, parla: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D a, b; uniform float g, parla; varying vec2 v;
      void main(){
        float x = v.x + g;
        vec4 c = x < 1. ? texture2D(a, vec2(x, v.y), -.7) : texture2D(b, vec2(x - 1., v.y), -.7); // eksi pay: yazılar yumuşamasın
        c.rgb *= 1. - .28 * g * (1. - g) * 4. * step(x, 1.);
        float s = smoothstep(.0, .25, .25 - abs(v.x * .55 + v.y - parla));
        gl_FragColor = vec4(c.rgb + s * .1, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const e = new T.Mesh(eg, ekran); e.position.z = 0.004; kok.add(e);
  return { kok, ekran, w, h };
}

/** Kart resmini bir kademe keskin okur. */
const keskin = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, -.7);'); }; m.customProgramCacheKey = () => 'keskin'; return m; };

/** Ekrandan taşan kart: gölgesi ve hafif kalınlığı olan düz parça. */
export function kartYap(doku, w, oran, golge, arka) {
  const kok = new T.Group(), h = w * oran;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), keskin(new T.MeshBasicMaterial({ map: doku, transparent: true, side: arka ? T.FrontSide : T.DoubleSide })));
  const g = new T.Mesh(new T.PlaneGeometry(w * 1.24, h + w * 0.24), new T.MeshBasicMaterial({ map: golge, transparent: true, opacity: 0.5, depthWrite: false }));
  g.position.set(0, -w * 0.045, -0.05); m.renderOrder = 2; g.renderOrder = 1;
  kok.add(g, m);
  if (arka) { const a = new T.Mesh(m.geometry, keskin(new T.MeshBasicMaterial({ map: arka, transparent: true }))); a.rotation.y = Math.PI; a.renderOrder = 2; kok.add(a); }
  return kok;
}
