// Sahnedeki modeller: Koni, kurs arabası, levha direği, trafik ışığı, bina, kapı, telefon.
// Hepsi kodla çizilir; dışarıdan model dosyası indirilmez.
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
  const gm = mat(0xffffff, { map: doku, roughness: 0.5, emissive: 0xffffff, emissiveMap: doku, emissiveIntensity: 0.2 });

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

// ---------------------------------------------------------------- araba

const yanGovde = () => {
  // yandan görünüş, burun -x; tekerlek yuvaları oyuk
  const s = new T.Shape(), tk = 0.43;
  s.moveTo(-1.98, 0.36).quadraticCurveTo(-2.1, 0.62, -1.9, 0.76).quadraticCurveTo(-1.3, 0.93, -0.72, 0.96);
  s.lineTo(1.5, 1.0).quadraticCurveTo(1.98, 0.98, 2.02, 0.72).lineTo(2.0, 0.36).quadraticCurveTo(1.98, 0.28, 1.9, 0.28);
  s.lineTo(1.22 + tk, 0.28).absarc(1.22, 0.34, tk, 0, Math.PI, false).lineTo(1.22 - tk, 0.28);
  s.lineTo(-1.24 + tk, 0.28).absarc(-1.24, 0.34, tk, 0, Math.PI, false).lineTo(-1.24 - tk, 0.28);
  s.lineTo(-1.9, 0.28).quadraticCurveTo(-1.98, 0.28, -1.98, 0.36);
  return s;
};
/** Yan profili araba gövdesine çevirir: burun -z. */
const govdeGeo = () => {
  const g = new T.ExtrudeGeometry(yanGovde(), { depth: 1.44, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.09, bevelSegments: 5, curveSegments: 18 });
  return yumusat(g.translate(0, 0, -0.72).rotateY(-Math.PI / 2));
};

function tekerlekler(kok) {
  const geo = birlestir([
    [koy(new T.TorusGeometry(0.255, 0.105, 14, 32), 0, 0, 0, 0, Math.PI / 2), 0x1b2328],
    [koy(silindir(0.24, 0.24, 0.17, 28), 0, 0, 0, 0, 0, Math.PI / 2), 0xd7dee2],
    [koy(silindir(0.075, 0.075, 0.2, 16), 0, 0, 0, 0, 0, Math.PI / 2), 0x6f7c83],
    ...[0, 1, 2, 3, 4].map((i) => [koy(kutu(0.185, 0.16, 0.05, 0.015, 1), 0, 0.135, 0).rotateX((i * Math.PI * 2) / 5), 0x9aa7ae]),
  ]);
  const m = mat(0xffffff, { vertexColors: true, roughness: 0.6 }), t = [];
  for (const [x, z] of [[-0.78, -1.24], [0.78, -1.24], [-0.78, 1.22], [0.78, 1.22]]) {
    const d = new T.Group(), a = ag(geo, m); // d: direksiyon açısı, a: dönüş
    d.position.set(x, 0.35, z); d.add(a); kok.add(d); t.push({ d, a, on: z < 0 });
  }
  return t;
}

/** Üstü açık kurs arabası. Koni sol ön koltuğa oturur. */
export function arabaYap() {
  const kok = new T.Group(), sasi = new T.Group();
  kok.add(sasi);
  const boya = mat(0xf8fbfa, { roughness: 0.28 });
  sasi.add(ag(govdeGeo(), boya));

  const ic = 0x23303a, deri = 0xf0a23a, deriK = 0xd98a22;
  const koltuk = (x, z) => [
    [koy(kutu(0.56, 0.16, 0.56, 0.07), x, 1.03, z), deri],
    [koy(kutu(0.56, 0.58, 0.17, 0.08), x, 1.26, z + 0.31, 0.14), deri],
    [koy(kutu(0.34, 0.18, 0.13, 0.06), x, 1.62, z + 0.37, 0.14), deriK],
  ];
  sasi.add(ag(birlestir([
    // kabin tabanı
    [koy(kutu(1.4, 0.1, 2.0, 0.05), 0, 0.985, 0.33), ic],
    [koy(kutu(1.5, 0.12, 0.3, 0.06), 0, 1.04, -0.62), 0x2f3e49],
    ...koltuk(0.37, 0.05),
    [koy(kutu(1.3, 0.16, 0.42, 0.07), 0, 1.04, 0.86), deri],
    [koy(kutu(1.3, 0.4, 0.16, 0.07), 0, 1.2, 1.12, 0.14), deri],
    // ön cam çerçevesi
    [koy(kutu(0.07, 0.66, 0.07, 0.03), -0.72, 1.24, -0.66, 0.5), 0xe3eae7],
    [koy(kutu(0.07, 0.66, 0.07, 0.03), 0.72, 1.24, -0.66, 0.5), 0xe3eae7],
    [koy(kutu(1.51, 0.075, 0.08, 0.03), 0, 1.52, -0.505), 0xe3eae7],
    // direksiyon
    [koy(new T.TorusGeometry(0.17, 0.028, 10, 28), -0.37, 1.24, -0.42, -0.5), 0x141c21],
    // aynalar
    [koy(kutu(0.2, 0.13, 0.1, 0.045), -0.93, 1.16, -0.62), 0xf8fbfa],
    [koy(kutu(0.2, 0.13, 0.1, 0.045), 0.93, 1.16, -0.62), 0xf8fbfa],
    // tampon ve ızgara
    [koy(kutu(1.2, 0.16, 0.1, 0.045), 0, 0.45, -2.06), 0x2a3438],
    [koy(kutu(1.3, 0.13, 0.1, 0.045), 0, 0.42, 2.09), 0x2a3438],
    [koy(kutu(1.76, 0.06, 1.55, 0.028), 0, 0.33, 0), 0x2a3438],
  ]), mat(0xffffff, { vertexColors: true, roughness: 0.6 })));

  const cam = mat(0xbfe9e0, { transparent: true, opacity: 0.28, roughness: 0.08 });
  const cm = ag(koy(new T.PlaneGeometry(1.4, 0.6), 0, 1.24, -0.655, 0.5 - 0.0), cam, false);
  cam.side = T.DoubleSide; sasi.add(cm);

  // farlar ve stoplar
  const far = mat(0xfff3cf, { emissive: 0xffe29a, emissiveIntensity: 0.35, roughness: 0.3 });
  const stop = mat(0xc92f25, { emissive: 0xe2463b, emissiveIntensity: 0.25, roughness: 0.35 });
  for (const x of [-0.6, 0.6]) {
    const f = ag(new T.SphereGeometry(1, 24, 16), far, false); f.scale.set(0.17, 0.13, 0.07); f.position.set(x, 0.68, -2.02); sasi.add(f);
    const s = ag(kutu(0.3, 0.14, 0.08, 0.035), stop, false); s.position.set(x, 0.76, 2.08); sasi.add(s);
  }
  // sarı L levhası
  const L = tuval(256, 128, (c, w, h) => {
    c.fillStyle = '#FFC21A'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1D2A31'; c.font = '800 104px Sora, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('L', w / 2, h / 2 + 8);
  });
  const lk = ag(kutu(0.62, 0.3, 0.14, 0.05), mat(0xffc21a, { roughness: 0.5 })); lk.position.set(0, 1.72, -0.48); sasi.add(lk);
  const lm = mat(0xffffff, { map: L, roughness: 0.5 });
  for (const [z, ry] of [[-0.556, Math.PI], [-0.404, 0]]) { const p = ag(new T.PlaneGeometry(0.5, 0.25), lm, false); p.position.set(0, 1.72, z); p.rotation.y = ry; sasi.add(p); }

  // kapıdaki yazı
  const yz = tuval(1024, 256, (c, w, h) => {
    c.fillStyle = '#0D9259'; c.font = '800 150px Sora, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ehliyetle', w / 2, h / 2);
  });
  const ym = mat(0xffffff, { map: yz, transparent: true, roughness: 0.5 });
  for (const yon of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(1.5, 0.375), ym); p.position.set(yon * 0.878, 0.68, 0); p.rotation.y = (yon * Math.PI) / 2; sasi.add(p); }

  // plaka
  const pl = tuval(512, 112, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1A4FA8'; c.fillRect(0, 0, 52, h);
    c.fillStyle = '#161A1C'; c.font = '700 84px Sora, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EHLİYET', w / 2 + 24, h / 2 + 6);
  });
  const pm = mat(0xffffff, { map: pl });
  const pk = new T.Mesh(new T.PlaneGeometry(0.62, 0.136), pm); pk.position.set(0, 0.6, 2.115); sasi.add(pk);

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

  return { kok, sasi, teker: tekerlekler(kok), far, stop, huzme };
}

/** Park etmiş, üstü kapalı sade araba. */
export function digerAraba(renk) {
  const kok = new T.Group();
  kok.add(ag(govdeGeo(), mat(renk, { roughness: 0.32 })));
  const s = new T.Shape();
  s.moveTo(-0.72, 0).quadraticCurveTo(-0.3, 0.5, 0.05, 0.54).lineTo(0.85, 0.54).quadraticCurveTo(1.2, 0.5, 1.5, 0).lineTo(-0.72, 0);
  const cam = new T.ExtrudeGeometry(s, { depth: 1.14, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.05, bevelSegments: 3 }).translate(0, 0.97, -0.57).rotateY(-Math.PI / 2);
  kok.add(ag(yumusat(cam), mat(0x24343e, { roughness: 0.15 })));
  const tavan = ag(kutu(1.2, 0.1, 1.02, 0.045), mat(renk, { roughness: 0.32 })); tavan.position.set(0, 1.555, 0.46); kok.add(tavan);
  const u = birlestir([-0.6, 0.6].flatMap((x) => [[koy(kutu(0.3, 0.15, 0.08, 0.035), x, 0.7, -2.02), 0xfff0c4], [koy(kutu(0.3, 0.14, 0.08, 0.035), x, 0.76, 2.08), 0xc92f25]]));
  kok.add(ag(u, mat(0xffffff, { vertexColors: true })));
  tekerlekler(kok);
  return kok;
}

// ---------------------------------------------------------------- yol kenarı

export function isikYap() {
  const kok = new T.Group();
  const p = [
    [koy(silindir(0.075, 0.09, 3.2, 20), 0, 1.6, 0), 0xe4ece8],
    [koy(silindir(0.22, 0.26, 0.14, 24), 0, 0.07, 0), 0x2a3438],
    [koy(kutu(0.82, 2.1, 0.5, 0.2, 5), 0, 3.7, 0), 0x27333a],
  ];
  for (const y of [4.34, 3.7, 3.06]) {
    p.push([koy(silindir(0.275, 0.275, 0.06, 32), 0, y, 0.25, Math.PI / 2), 0x151c20]);
    p.push([koy(new T.CylinderGeometry(0.31, 0.31, 0.3, 28, 1, true, Math.PI / 2, Math.PI), 0, y, 0.38, Math.PI / 2), 0x11181c]);
  }
  const m = mat(0xffffff, { vertexColors: true, roughness: 0.55 }); m.side = T.DoubleSide;
  kok.add(ag(birlestir(p), m));
  const cam = [[4.34, 0xff4b3e], [3.7, 0xffb31a], [3.06, 0x2fe08a]].map(([y, c]) => {
    const l = ag(new T.SphereGeometry(0.235, 28, 18), mat(c, { emissive: c, emissiveIntensity: 0, roughness: 0.25 }), false);
    l.scale.z = 0.4; l.position.set(0, y, 0.27); kok.add(l); return l.material;
  });
  /** a: yanan ışık (0 kırmızı, 1 sarı, 2 yeşil) */
  const yak = (a) => cam.forEach((x, i) => { const v = Math.max(0, 1 - Math.abs(a - i) * 2.2); x.emissiveIntensity = 0.06 + v * 1.15; x.color.set([0xff4b3e, 0xffb31a, 0x2fe08a][i]).multiplyScalar(0.3 + 0.7 * v); });
  yak(0);
  return { kok, yak };
}

/** Direkli levha: ön yüz çizim, arka yüz gri. s: levha boyu, h: levhanın alt kenarı. */
export function levhaYap(doku, s = 1.4, h = 1.9) {
  const kok = new T.Group();
  const on = mat(0xffffff, { map: doku, alphaTest: 0.5, roughness: 0.5, emissive: 0xffffff, emissiveMap: doku, emissiveIntensity: 0.38 });
  const arka = mat(0x9fb0a8, { map: doku, alphaTest: 0.5, metalness: 0.2 });
  const g = new T.PlaneGeometry(s, s);
  for (let i = 0; i < 4; i++) { const a = ag(g, arka); a.position.set(0, h + s / 2, -0.012 * i); a.castShadow = i === 0; if (i === 3) a.rotation.y = Math.PI; a.receiveShadow = false; kok.add(a); }
  const o = ag(g, on); o.position.set(0, h + s / 2, 0.012); o.castShadow = false; kok.add(o);
  kok.add(ag(birlestir([
    [koy(silindir(0.055, 0.065, h + s * 0.6, 16), 0, (h + s * 0.6) / 2, -0.1), 0xe4ece8],
    [koy(silindir(0.16, 0.2, 0.1, 20), 0, 0.05, -0.1), 0x2a3438],
  ]), mat(0xffffff, { vertexColors: true, roughness: 0.5 })));
  return kok;
}

/** Uygulamadaki kurs binası çiziminin üç boyutlu hali. Ön yüzü +z. */
export function binaYap() {
  const kok = new T.Group();
  const duvar = 0xffe7bf, kenar = 0xf4cf90, yesil = 0x0d9259, cam = 0x9fd4ea, cerceve = 0xffffff;
  const p = [
    [koy(kutu(8.6, 0.3, 5.4, 0.08), 0, 0.15, 0), 0xd9e4de],
    [koy(kutu(7.6, 4.1, 4.4, 0.12), 0, 2.3, -0.2), duvar],
    [koy(kutu(8.0, 0.42, 4.8, 0.1), 0, 4.5, -0.2), kenar],
    [koy(kutu(7.7, 0.35, 0.16, 0.05), 0, 0.5, 2.02), kenar],
    // kapı
    [koy(kutu(1.5, 2.5, 0.14, 0.06), 0, 1.55, 2.02), cerceve],
    [koy(kutu(1.2, 2.2, 0.16, 0.05), 0, 1.5, 2.04), 0x2d6fb8],
    [koy(kutu(0.9, 1.1, 0.18, 0.05), 0, 1.9, 2.05), cam],
    [koy(new T.SphereGeometry(0.06, 12, 8), 0.44, 1.4, 2.15), 0xffc533],
  ];
  for (const x of [-2.4, 2.4]) {
    p.push([koy(kutu(1.9, 1.7, 0.14, 0.06), x, 1.95, 2.02), cerceve]);
    for (const dx of [-0.42, 0.42]) p.push([koy(kutu(0.74, 1.42, 0.16, 0.04), x + dx, 1.95, 2.04), cam]);
    p.push([koy(kutu(2.1, 0.12, 0.34, 0.04), x, 1.05, 2.12), kenar]);
  }
  // çizgili tente
  for (let i = 0; i < 14; i++) p.push([koy(kutu(0.55, 0.09, 1.15, 0.03, 1), -3.575 + i * 0.55, 3.15, 2.45, 0.42), i % 2 ? 0xffffff : 0xff7a1a]);
  // bayrak direği
  p.push([koy(silindir(0.045, 0.05, 2.2, 12), 3.2, 5.7, 0.4), 0xe4ece8]);
  p.push([koy(kutu(1.0, 0.58, 0.05, 0.02, 1), 3.74, 6.45, 0.4), 0xffb31a]);
  kok.add(ag(birlestir(p), mat(0xffffff, { vertexColors: true, roughness: 0.75 })));
  const t = tuval(1024, 192, (c, w, h) => {
    c.fillStyle = '#0D9259'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.font = '800 104px Sora, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SÜRÜCÜ KURSU', w / 2, h / 2 + 8);
  });
  const tb = ag(kutu(5.1, 1.0, 0.26, 0.1), mat(yesil)); tb.position.set(0, 4.95, 2.1); kok.add(tb);
  const tm = mat(0xffffff, { map: t });
  const ty = new T.Mesh(new T.PlaneGeometry(4.75, 0.89), tm); ty.position.set(0, 4.95, 2.24); kok.add(ty);
  return kok;
}

/** Bitiş kapısı: yolun iki yanında ayak, üstte sarı pankart. */
export function kapiYap(yazi) {
  const kok = new T.Group();
  const p = [];
  for (const x of [-5.6, 5.6]) {
    p.push([koy(kutu(1.3, 0.4, 1.3, 0.1), x, 0.2, 0), 0x2a3438]);
    for (let i = 0; i < 6; i++) p.push([koy(kutu(0.62, 1.02, 0.62, 0.06), x, 0.9 + i * 1.0, 0), i % 2 ? 0xffffff : 0xff7a1a]);
  }
  kok.add(ag(birlestir(p), mat(0xffffff, { vertexColors: true })));
  const b = ag(kutu(12.6, 2.1, 0.5, 0.2, 4), mat(0xffc533, { roughness: 0.5 })); b.position.y = 7.0; kok.add(b);
  const t = tuval(2048, 300, (c, w, h) => {
    c.fillStyle = '#063B29'; c.font = '800 214px Sora, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '-6px'; c.fillText(yazi, w / 2, h / 2 + 12);
  });
  const m = mat(0xffffff, { map: t, transparent: true });
  const y = new T.Mesh(new T.PlaneGeometry(11.6, 1.7), m); y.position.set(0, 7.0, 0.27); kok.add(y);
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
