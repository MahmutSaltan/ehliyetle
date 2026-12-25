// Sahnedeki katı modellerin kaynağı. Tarayıcıda çalışmaz: pisir.mjs bunları okuyup gölgeli,
// sıkıştırılmış tek dosyaya (assets/model/modeller.bin.gz) çevirir. Birim metre, burun -z.
import * as T from 'three';

// renk, pürüz, metal
export const MALZEME = {
  krom: ['#e9eef0', 0.16, 1], lastik: ['#17191b', 0.92, 0], beyazYanak: ['#ece7da', 0.75, 0], jant: ['#f3efe4', 0.38, 0],
  siyah: ['#14181a', 0.55, 0], plastik: ['#22292d', 0.7, 0], halı: ['#2a2622', 1, 0], deri: ['#b8692a', 0.52, 0], deriAcik: ['#cf8239', 0.5, 0], deriKoyu: ['#8d4c1d', 0.55, 0],
  kumas: ['#1f4a3a', 0.95, 0], govde: ['#f6f2e7', 0.35, 0], sari: ['#ffc21a', 0.45, 0], beyaz: ['#f4f6f2', 0.6, 0], turuncu: ['#ff7414', 0.55, 0], kirmizi: ['#d8382c', 0.4, 0],
  celik: ['#a9b4b5', 0.45, 0.7], celikKoyu: ['#3b474b', 0.55, 0.3], direk: ['#5d6b6e', 0.5, 0.5], ahsap: ['#6d5138', 0.95, 0], beton: ['#b9bab2', 0.95, 0], betonKoyu: ['#8f928b', 0.95, 0],
  siva: ['#f6e3c0', 0.95, 0], sivaKoyu: ['#e3c691', 0.95, 0], tas: ['#b3a68f', 0.95, 0], cerceve: ['#fbfaf5', 0.6, 0], cam: ['#2b4d55', 0.06, 0], camAcik: ['#6fa0a4', 0.06, 0], kapi: ['#0d7a4c', 0.5, 0], yesil: ['#0b7d4d', 0.55, 0],
  kiremit: ['#c0593a', 0.9, 0], kiremitKoyu: ['#a3472d', 0.9, 0], badana: ['#f5efe2', 0.95, 0], panjur: ['#3f7f91', 0.8, 0], badanaSicak: ['#efd9b2', 0.95, 0], ampul: ['#fff2c9', 0.4, 0], reflektor: ['#ff4d2e', 0.25, 0],
  stopKirmizi: ['#c3261d', 0.18, 0], sinyal: ['#ff9d1e', 0.2, 0], icFar: ['#cfd6d6', 0.2, 0.8],
};

// ---------------------------------------------------------------- yardımcılar
export function yumusat(g, esik = 0.62) {
  g = g.index ? g.toNonIndexed() : g;
  const p = g.attributes.position, n = p.count, fn = [], kova = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const key = (i) => `${Math.round(p.getX(i) * 4e3)},${Math.round(p.getY(i) * 4e3)},${Math.round(p.getZ(i) * 4e3)}`, ks = [];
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
export function yuvarlak(w, h, r) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y).lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
/** Bütün kenarları yuvarlak kutu. */
export function kutu(w, h, d, r = 0.05, seg = 2) {
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  const g = new T.ExtrudeGeometry(yuvarlak(w - 2 * r, h - 2 * r, 1e-4), { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: seg, curveSegments: 1 });
  return yumusat(g.translate(0, 0, -(d - 2 * r) / 2));
}
/** Köşeleri dikdörtgende yuvarlak, kalınlığı pahlı levha (z kalınlık). */
const plaka = (w, h, d, r, pah = 0.01) => { const g = new T.ExtrudeGeometry(yuvarlak(w - 2 * pah, h - 2 * pah, r), { depth: d - 2 * pah, bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelSegments: 1, curveSegments: 4 }); return yumusat(g.translate(0, 0, -(d - 2 * pah) / 2)); };
export const koy = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
const sil = (r1, r2, h, n = 20, acik = false) => new T.CylinderGeometry(r1, r2, h, n, 1, acik);
const kure = (rx, ry = rx, rz = rx, a = 20, b = 14) => { const g = new T.SphereGeometry(1, a, b); g.scale(rx, ry, rz); const p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.set(p.getX(i) / rx ** 2, p.getY(i) / ry ** 2, p.getZ(i) / rz ** 2).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; };
const boru = (noktalar, r, n = 32, k = 8, kapali = false, gerilim = 0.5) => new T.TubeGeometry(new T.CatmullRomCurve3(noktalar.map((p) => new T.Vector3(...p)), kapali, 'catmullrom', gerilim), n, r, k, kapali);
const torna = (nk, seg = 32) => yumusat(new T.LatheGeometry(nk.map(([r, y]) => new T.Vector2(r, y)), seg), 0.8);
/** Yataya yakın bir yol boyunca elips kesitli şerit (rIc: yana, rDik: yukarı). */
function supur(yol, rYan, rDik, k = 8, kapali = false) {
  const P = [], I = [], n = yol.length;
  for (let i = 0; i < n; i++) {
    const a = yol[kapali ? (i - 1 + n) % n : Math.max(0, i - 1)], b = yol[kapali ? (i + 1) % n : Math.min(n - 1, i + 1)], tx = b[0] - a[0], tz = b[2] - a[2], L = Math.hypot(tx, tz) || 1, nx = tz / L, nz = -tx / L;
    for (let j = 0; j < k; j++) { const t = (j / k) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 0.75, u = Math.sign(c) * Math.abs(c) ** e * rYan, v = Math.sign(s) * Math.abs(s) ** e * rDik; P.push(yol[i][0] + nx * u, yol[i][1] + v, yol[i][2] + nz * u); }
  }
  for (let i = 0; i < (kapali ? n : n - 1); i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + ((j + 1) % k), c = ((i + 1) % n) * k + j, d = ((i + 1) % n) * k + ((j + 1) % k); I.push(a, b, c, b, d, c); }
  if (!kapali) for (const [u, ters] of [[0, 1], [n - 1, 0]]) for (let j = 1; j < k - 1; j++) { const a = u * k, b = u * k + j, c = u * k + j + 1; ters ? I.push(a, c, b) : I.push(a, b, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); return yumusat(g, 0.5);
}
const izgara = (P, sat, sut, ters = false) => { // sat x sut nokta ağı
  const I = []; for (let i = 0; i < sat - 1; i++) for (let j = 0; j < sut - 1; j++) { const a = i * sut + j, b = a + 1, c = a + sut, d = c + 1; ters ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
/** Verilen noktalardan taşmadan geçen yumuşak eğri. */
function egri(nk) {
  const n = nk.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((nk[i + 1][1] - nk[i][1]) / (nk[i + 1][0] - nk[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (x) => { if (x <= nk[0][0]) return nk[0][1]; if (x >= nk[n - 1][0]) return nk[n - 1][1]; let i = 0; while (x > nk[i + 1][0]) i++; const h = nk[i + 1][0] - nk[i][0], u = (x - nk[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * nk[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * nk[i + 1][1] + (u3 - u2) * h * m[i + 1]; };
}
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), yum = (x, a, b) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- araba gövdesi
/** Boydan boya kesitlerle örülen gövde. aciklik verilirse üstte kabin boşluğu kalır. */
function govde({ L = 2.1, W = 0.88, n = 4.4, ust, tepe = 0.05, alt = 0.29, tekerlek = [-1.24, 1.22], R = 0.445, kx, icOn, icArka, aciklik }) {
  const w = (z) => W * Math.max(0, 1 - (Math.abs(z) / L) ** n) ** (1 / n);
  const ac = (z) => { if (!aciklik) return 0; const { z0, z1, en, m } = aciklik, t = (z - (z0 + z1) / 2) / ((z1 - z0) / 2); return Math.abs(t) >= 1 ? 0 : en * (1 - Math.abs(t) ** m) ** (1 / m); };
  const Z = new Set([0]); const ek = (z) => Z.add(+z.toFixed(4));
  for (let k = 0; k <= 46; k++) { const f = -Math.PI / 2 + (Math.PI * k) / 46, s = Math.sin(f); ek(L * Math.sign(s) * Math.abs(s) ** (2 / n)); }
  for (const zw of tekerlek) for (let k = 0; k <= 14; k++) ek(zw + R * Math.cos((k / 14) * Math.PI));
  if (aciklik) for (let k = 0; k <= 26; k++) { const s = Math.sin(-Math.PI / 2 + (Math.PI * k) / 26); ek((aciklik.z0 + aciklik.z1) / 2 + ((aciklik.z1 - aciklik.z0) / 2) * Math.sign(s) * Math.abs(s) ** (2 / aciklik.m)); }
  for (let z = -1.9; z <= 1.9; z += 0.14) ek(z);
  let zs = [...Z].sort((a, b) => a - b); zs = zs.filter((z, i) => i === 0 || i === zs.length - 1 || z - zs[i - 1] > 0.006 || Math.abs(z) > L - 0.05);
  const altY = (z) => { let y = alt + 0.05 * yum(Math.abs(z), 1.75, L); for (const zw of tekerlek) { const d = Math.abs(z - zw); if (d < R) y = Math.max(y, 0.35 + Math.sqrt(R * R - d * d)); } return y; };
  const ic = (z, y) => z * (1 - (z < 0 ? icOn(y) : icArka(y)) * yum(Math.abs(z), 0.9, L));
  const kabar = (z, y) => { let k = 0; for (const zw of tekerlek) k += Math.exp(-(((z - zw) / 0.42) ** 2)); return 1 + 0.028 * k * Math.exp(-(((y - 0.66) / 0.24) ** 2)); };
  const ns = 13, no = 5, nt = 6, par = [];
  for (const yon of [1, -1]) {
    const P = [];
    for (const z of zs) {
      const ww = w(z), yt = ust(z), yo = yt - tepe - 0.055, yb = Math.min(altY(z), yo - 0.02);
      for (let j = 0; j < ns; j++) { const y = yb + ((yo - yb) * j) / (ns - 1); P.push(yon * ww * kx(y) * kabar(z, y), y, ic(z, y)); }
      const X0 = ww * kx(yo) * kabar(z, yo), rr = Math.min(0.13, X0 * 0.55), x1 = X0 - rr, xi = Math.min(ac(z), x1 - 0.01);
      for (let k = 1; k <= no; k++) { const a = (k / no) * (Math.PI / 2), y = yo + 0.055 * Math.sin(a); P.push(yon * (x1 + rr * Math.cos(a)), y, ic(z, y)); }
      for (let k = 1; k <= nt; k++) { const x = x1 + (Math.max(0, xi) - x1) * (k / nt), y = yo + 0.055 + tepe * (1 - (x1 > 1e-6 ? (x / x1) ** 2 : 1)); P.push(yon * x, y, ic(z, y)); }
    }
    const g = izgara(P, zs.length, ns + no + nt, yon > 0), N = g.attributes.normal, Q = g.attributes.position;
    for (let i = 0; i < N.count; i++) if (Math.abs(Q.getX(i)) < 1e-6) { const v = new T.Vector3(0, N.getY(i), N.getZ(i)); if (v.lengthSq() < 1e-6) v.set(0, 0, Math.sign(Q.getZ(i))); v.normalize(); N.setXYZ(i, v.x, v.y, v.z); }
    par.push(g);
  }
  const yan = (z, y) => w(z) * kx(y) * kabar(z, y); // yüzeyin x'i
  const uc = (x, y, on) => { const s = on ? -1 : 1, t = Math.max(0, 1 - (Math.abs(x) / (W * kx(y))) ** n) ** (1 / n); return ic(s * L * t, y); }; // burun ya da kuyruk yüzeyinin z'si
  const ustY = (x, z) => { const yt = ust(z), yo = yt - tepe - 0.055, X0 = w(z) * kx(yo), x1 = X0 - Math.min(0.13, X0 * 0.55); return yo + 0.055 + tepe * (1 - Math.min(1, (x / x1) ** 2)); };
  return { par, yan, uc, ic, ac, ustY, w, altY };
}
/** Çamurluğun içi: tekerleğin üstünü saran, dışa açık yarım kovan. */
const camurlukIci = (x, z) => { const P = [], n = 16, X = [0.86, 0.5]; for (const xx of X) for (let i = 0; i <= n; i++) { const a = -0.22 + (i / n) * (Math.PI + 0.44); P.push(x * xx, 0.35 + 0.45 * Math.sin(a), z + 0.45 * Math.cos(a)); } for (let i = 0; i <= n; i++) P.push(x * 0.5, 0.35, z); return izgara(P, 3, n + 1, x < 0); };
const kesitX = egri([[0.27, 0.925], [0.4, 0.972], [0.56, 1], [0.7, 0.995], [0.84, 0.965], [0.95, 0.915], [1.02, 0.88]]);

function kurs() {
  const aciklik = { z0: -0.66, z1: 1.3, en: 0.69, m: 5 };
  const ust = egri([[-2.1, 0.79], [-1.75, 0.885], [-1.2, 0.965], [-0.66, 1.012], [0.3, 1.02], [1.3, 1.02], [1.7, 0.985], [2.1, 0.86]]);
  const g = govde({ ust, kx: kesitX, icOn: egri([[0.3, 0.035], [0.48, 0], [0.62, 0.004], [0.8, 0.045], [0.95, 0.1]]), icArka: egri([[0.3, 0.05], [0.48, 0], [0.62, 0.004], [0.78, 0.03], [0.95, 0.085]]), aciklik });
  const d = [], ek = (geo, m) => d.push([geo, m]);
  // kabin: kenar fitili, iç duvar, taban
  const M = 56, halka = (k, y, dz = 0) => Array.from({ length: M }, (_, i) => { const a = (i / M) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), x = aciklik.en * k * Math.sign(s) * Math.abs(s) ** (2 / aciklik.m), z = (aciklik.z0 + aciklik.z1) / 2 + ((aciklik.z1 - aciklik.z0) / 2) * k * Math.sign(c) * Math.abs(c) ** (2 / aciklik.m); return [x, y ?? g.ustY(x, z), z + dz]; });
  ek(supur(halka(0.992).map(([x, y, z]) => [x, y + 0.012, z]), 0.022, 0.02, 6, true), 'siyah');
  { const P = [], ys = [[0.985, null, -0.0], [0.975, null, -0.05], [0.968, 0.82], [0.96, 0.66], [0.94, 0.52]]; for (const [k, y, dy] of ys) { const h = halka(k, y); for (let i = 0; i <= M; i++) { const p = h[i % M]; P.push(p[0], p[1] + (dy || 0), p[2]); } } const w1 = izgara(P, 5, M + 1, true); ek(w1, 'deriKoyu'); }
  { const h = halka(0.945, 0.525), s = new T.Shape(h.map(([x, , z]) => new T.Vector2(x, -z))); ek(new T.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, 0.525, 0), 'halı'); }
  // alt gövde ve çamurluk içi
  ek(koy(kutu(1.24, 0.3, 3.5, 0.06), 0, 0.42, 0), 'siyah');
  for (const z of [-1.24, 1.22]) for (const x of [-1, 1]) {
    ek(camurlukIci(x, z), 'siyah');
    ek(boru(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI, y = 0.35 + 0.452 * Math.sin(a), zz = z + 0.452 * Math.cos(a); return [x * (g.yan(zz, y) + 0.004), y, zz]; }), 0.02, 26, 5), 'plastik');
  }
  // marşpiyel
  for (const x of [-1, 1]) ek(koy(kutu(0.07, 0.07, 1.5, 0.03), x * 0.825, 0.3, -0.01), 'krom');
  // tamponlar
  const cevre = (y, z0, pay, arka) => { const p = []; for (let i = 0; i <= 36; i++) { const f = -1 + (2 * i) / 36, t = Math.sign(f) * (1 - (1 - Math.abs(f)) ** 1.6), x = t * 0.87; let z = Math.abs(t) > 0.999 ? 0 : g.uc(x, y, !arka); p.push([x, y, z]); } const q = p.filter(([, , z]) => Math.abs(z) > z0); return q.map(([x, yy, z]) => { const L = Math.hypot(x / 0.9, z / 2.1); return [x + (x / 0.9 / L) * pay * 0.9, yy, z + (arka ? 1 : -1) * pay * (Math.abs(x) < 0.7 ? 1 : 0.5)]; }); };
  ek(supur(cevre(0.44, 1.62, 0.055, true), 0.034, 0.055, 8), 'krom'); ek(supur(cevre(0.44, 1.62, 0.055, false), 0.034, 0.055, 8), 'krom');
  for (const x of [-0.42, 0.42]) { ek(koy(kutu(0.07, 0.17, 0.07, 0.03), x, 0.44, g.uc(x, 0.44, false) + 0.09), 'krom'); ek(koy(kutu(0.07, 0.17, 0.07, 0.03), x, 0.44, g.uc(x, 0.44, true) - 0.09), 'krom'); }
  // arka lambalar, plaka yuvası, egzoz, kaput arması
  const stop = [], far = [];
  for (const x of [-0.615, 0.615]) {
    const z = g.uc(x, 0.72, false), ry = x * 0.42;
    const ta = (geo) => geo.rotateX(-0.1).rotateY(ry).translate(x, 0.72, z);
    ek(ta(new T.TorusGeometry(0.098, 0.017, 7, 26)), 'krom'); ek(ta(koy(sil(0.097, 0.1, 0.05, 28), 0, 0, -0.02, Math.PI / 2)), 'krom');
    stop.push(ta(kure(0.088, 0.088, 0.04, 18, 8)));
    const ku = (geo) => geo.rotateY(ry).translate(x * 0.93, 0.58, g.uc(x * 0.93, 0.58, false)); ek(ku(new T.TorusGeometry(0.044, 0.01, 6, 18)), 'krom'); ek(ku(kure(0.04, 0.04, 0.022, 12, 6)), 'sinyal');
    const zo = g.uc(x, 0.68, true), fo = (geo) => geo.rotateX(0.08).rotateY(-ry).translate(x, 0.68, zo);
    ek(fo(new T.TorusGeometry(0.128, 0.02, 8, 28)), 'krom'); ek(fo(koy(sil(0.125, 0.125, 0.07, 28), 0, 0, 0.02, Math.PI / 2)), 'icFar'); far.push(fo(kure(0.118, 0.118, 0.055, 22, 10)));
  }
  { const z = g.uc(0, 0.68, false); ek(koy(plaka(0.7, 0.2, 0.03, 0.03), 0, 0.665, z + 0.004), 'plastik'); ek(koy(kutu(0.42, 0.035, 0.06, 0.015), 0, 0.785, z + 0.012), 'krom'); }
  ek(koy(sil(0.034, 0.034, 0.2, 18, true), 0.5, 0.285, 2.03, Math.PI / 2), 'krom'); ek(koy(sil(0.028, 0.028, 0.18, 16), 0.5, 0.285, 2.02, Math.PI / 2), 'siyah');
  { const z = g.uc(0, 0.72, true); ek(koy(plaka(0.62, 0.05, 0.03, 0.02), 0, 0.73, z - 0.004), 'krom'); ek(koy(plaka(0.74, 0.1, 0.03, 0.04), 0, 0.57, g.uc(0, 0.57, true) - 0.002), 'siyah'); }
  // kapı kolu, aynalar, anten
  for (const x of [-1, 1]) {
    ek(koy(new T.CapsuleGeometry(0.014, 0.11, 4, 10).rotateX(Math.PI / 2), x * (g.yan(0.32, 0.87) + 0.022), 0.87, 0.32), 'krom');
    ek(boru([[x * 0.83, 0.985, -0.5], [x * 0.9, 1.03, -0.5], [x * 0.95, 1.07, -0.49]], 0.014, 10, 8), 'krom');
    ek(koy(kure(0.1, 0.07, 0.055, 16, 10), x * 0.985, 1.095, -0.49), 'krom'); ek(koy(kure(0.082, 0.054, 0.012, 14, 6), x * 0.985, 1.095, -0.441), 'camAcik');
  }
  ek(boru([[0.72, 0.95, -0.92], [0.735, 1.2, -0.86], [0.75, 1.46, -0.77]], 0.006, 8, 5), 'siyah'); ek(koy(kure(0.014, 0.014, 0.014, 10, 8), 0.75, 1.47, -0.767), 'krom');
  // ön cam çerçevesi ve silecekler
  const cAlt = (x) => [x, 1.0, -0.76 + 0.17 * (x / 0.7) ** 2], cUst = (x) => [x, 1.515, -0.4 + 0.12 * (x / 0.63) ** 2], ad = 12, cy = [];
  for (let i = 0; i <= ad; i++) cy.push(cAlt(-0.7 + (1.4 * i) / ad)); for (let i = 0; i <= ad; i++) cy.push(cUst(0.63 - (1.26 * i) / ad));
  ek(boru(cy, 0.026, 52, 7, true, 0.35), 'govde'); ek(boru(cy.map(([x, y, z]) => [x * 0.965, 1.257 + (y - 1.257) * 0.93, z + 0.004]), 0.011, 52, 4, true, 0.35), 'siyah');
  const cam = (() => { const P = [], s = 10, k = 16; for (let i = 0; i <= s; i++) for (let j = 0; j <= k; j++) { const f = i / s, t = -1 + (2 * j) / k, a = cAlt(t * 0.69), b = cUst(t * 0.62); P.push(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f - 0.03 * Math.sin(f * Math.PI)); } return izgara(P, s + 1, k + 1); })();
  for (const x of [-0.42, 0.12]) ek(boru([[x, 1.012, -0.755], [x + 0.2, 1.05, -0.745], [x + 0.4, 1.085, -0.72]], 0.007, 8, 5), 'siyah');
  ek(koy(kutu(0.2, 0.06, 0.03, 0.014), 0, 1.44, -0.375), 'siyah'); ek(boru([[0, 1.5, -0.4], [0, 1.47, -0.385]], 0.008, 3, 6), 'siyah');
  // ön panel ve direksiyon
  ek(koy(kutu(1.28, 0.2, 0.26, 0.09, 3), 0, 0.93, -0.5), 'siyah'); ek(koy(kutu(1.2, 0.1, 0.05, 0.025, 3), 0, 0.9, -0.36), 'deriAcik');
  for (const x of [-0.45, -0.29]) { ek(koy(new T.TorusGeometry(0.052, 0.008, 8, 22), x, 0.965, -0.365), 'krom'); ek(koy(sil(0.05, 0.05, 0.02, 20), x, 0.965, -0.37, Math.PI / 2), 'beyaz'); }
  { const D = (geo) => geo.rotateX(-0.42).translate(-0.37, 1.02, -0.27); ek(D(new T.TorusGeometry(0.165, 0.016, 6, 28)), 'siyah'); ek(D(koy(kure(0.045, 0.045, 0.02, 16, 10), 0, 0, 0)), 'krom'); for (const a of [0.1, Math.PI - 0.1, -Math.PI / 2]) ek(D(koy(kutu(0.13, 0.026, 0.012, 0.005, 1), 0.085, 0, 0, 0, 0, a)), 'krom'); ek(boru([[-0.37, 1.02, -0.28], [-0.37, 0.94, -0.44]], 0.02, 4, 8), 'siyah'); }
  // koltuklar: dikişli deri dilimler
  const dilim = (x, y, z, en, boy, kal, adet, egim, m = 'deri', m2 = 'deriAcik') => { const a = en / adet; for (let i = 0; i < adet; i++) ek(koy(kutu(a * 0.985, boy, kal, Math.min(0.045, a * 0.42), 2), x - en / 2 + a * (i + 0.5), 0, 0).rotateX(egim).translate(0, y, z), i % 2 && adet > 5 ? m2 : m); };
  const yatay = (x, y, z, en, der, adet) => { const a = der / adet; for (let i = 0; i < adet; i++) ek(koy(kutu(en, 0.14, a * 0.985, Math.min(0.05, a * 0.42), 2), x, y, z - der / 2 + a * (i + 0.5)), 'deri'); };
  yatay(0.35, 0.79, 0.03, 0.52, 0.52, 4); dilim(0.35, 1.02, 0.39, 0.5, 0.52, 0.14, 4, 0.17); ek(koy(kutu(0.56, 0.6, 0.09, 0.05, 3).rotateX(0.17), 0.35, 1.02, 0.45), 'deriKoyu');
  ek(koy(kutu(0.3, 0.16, 0.1, 0.05, 4).rotateX(0.12), 0.35, 1.38, 0.475), 'deriAcik'); for (const x of [0.29, 0.41]) ek(koy(sil(0.01, 0.01, 0.1, 8), x, 1.29, 0.46), 'krom');
  ek(koy(kutu(0.62, 0.2, 0.62, 0.06, 3), -0.35, 0.77, 0.04), 'deri'); // Koni'nin minderi
  yatay(0, 0.8, 0.8, 1.22, 0.38, 3); dilim(0, 1.0, 1.08, 1.24, 0.38, 0.13, 8, 0.16, 'deri', 'deri'); ek(koy(kutu(1.28, 0.06, 0.13, 0.03, 3), 0, 1.185, 1.125), 'deriAcik');
  ek(koy(kutu(0.1, 0.1, 0.5, 0.03), 0, 0.62, -0.05), 'siyah'); ek(koy(sil(0.012, 0.016, 0.14, 10), 0, 0.73, -0.18, -0.15), 'krom'); ek(koy(kure(0.026), 0, 0.805, -0.19), 'siyah');
  // katlanmış bez tavan: üst üste iki kabarık kat, uçları yuvarlak
  for (const [r, y, ic2, dz] of [[0.1, 1.085, 0.0, 0.0], [0.078, 1.205, 0.03, -0.025]]) {
    const P = [], n = 28, k = 11, yol = []; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI, s1 = Math.sin(a), c = Math.cos(a); yol.push([(0.71 - ic2) * Math.sign(s1) * Math.abs(s1) ** 0.42, y + 0.012 * c, 1.06 + dz + (0.36 - ic2) * Math.abs(c) ** 0.55]); }
    for (let i = 0; i <= n; i++) { const p = yol[i], q = yol[Math.min(n, i + 1)], o = yol[Math.max(0, i - 1)], tx = q[0] - o[0], tz = q[2] - o[2], L = Math.hypot(tx, tz) || 1, e = Math.min(i, n - i) / 4, f = e >= 1 ? 1 : 0.04 + 0.96 * Math.sqrt(1 - (1 - e) ** 2); for (let j = 0; j <= k; j++) { const t = -(j / k) * Math.PI * 2, kr = 1 + 0.035 * Math.sin(i * 1.7 + y * 40) * Math.max(0, Math.sin(t)); P.push(p[0] - (tz / L) * Math.cos(t) * r * 1.2 * f * kr, p[1] + Math.sin(t) * r * f * kr, p[2] + (tx / L) * Math.cos(t) * r * 1.2 * f * kr); } }
    ek(izgara(P, n + 1, k + 1, true), 'kumas');
  }
  for (const x of [-0.4, 0.4]) ek(koy(kutu(0.05, 0.21, 0.02, 0.008, 1), x, 1.13, 1.535, -0.05), 'deriKoyu');
  // sarı L tabelası
  ek(koy(plaka(0.62, 0.27, 0.13, 0.07, 0.03), 0, 1.72, -0.44), 'sari'); for (const x of [-0.2, 0.2]) ek(koy(sil(0.014, 0.014, 0.1, 8), x, 1.555, -0.42), 'krom');
  const yazi = [1, -1].map((yon) => { const P = [], a = 5, b = 14; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) { const y = 0.36 + (0.25 * i) / a, z = -0.62 + (1.24 * j) / b; P.push(yon * (g.yan(z, y) + 0.004), y, z); } return izgara(P, a + 1, b + 1, yon < 0); });
  return { boya: g.par, detay: d, cam: [cam], far, stop, yazi };
}

function teker() {
  const d = [], yat = (g) => g.rotateZ(-Math.PI / 2);
  d.push([yat(torna([[0.215, -0.085], [0.25, -0.1], [0.3, -0.105], [0.338, -0.095], [0.356, -0.072], [0.36, -0.03], [0.352, -0.026], [0.352, -0.02], [0.36, -0.016], [0.36, 0.016], [0.352, 0.02], [0.352, 0.026], [0.36, 0.03], [0.356, 0.072], [0.338, 0.095], [0.3, 0.105], [0.25, 0.1], [0.215, 0.085]], 36)), 'lastik']);
  for (const y of [-1, 1]) {
    const s = y > 0 ? (a) => a : (a) => a.map(([r, h]) => [r, -h]).reverse();
    d.push([yat(torna(s([[0.306, 0.1065], [0.286, 0.1085], [0.268, 0.1075]].reverse()).reverse(), 36)), 'beyazYanak']);
    d.push([yat(torna(s([[0.0, 0.052], [0.1, 0.058], [0.15, 0.05], [0.185, 0.04], [0.205, 0.058], [0.222, 0.09], [0.236, 0.097], [0.244, 0.092]].reverse()), 28)), 'jant']);
    d.push([yat(torna(s([[0.0, 0.112], [0.045, 0.106], [0.078, 0.088], [0.092, 0.062], [0.096, 0.05]].reverse()), 20)), 'krom']);
    d.push([yat(koy(new T.TorusGeometry(0.236, 0.009, 5, 32), 0, 0, 0, Math.PI / 2).translate(0, y * 0.095, 0)), 'krom']);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; d.push([yat(koy(kure(0.017, 0.012, 0.024, 7, 4), 0, 0, 0).rotateY(-a).translate(Math.cos(a) * 0.152, y * 0.05, Math.sin(a) * 0.152)), 'siyah']); }
  }
  return { detay: d };
}

function hatch() {
  const ust = egri([[-2.1, 0.76], [-1.7, 0.87], [-1.05, 0.95], [-0.6, 0.985], [1.4, 1.0], [1.8, 0.985], [2.1, 0.93]]);
  const g = govde({ ust, kx: kesitX, icOn: egri([[0.3, 0.035], [0.48, 0], [0.62, 0.006], [0.8, 0.05], [0.95, 0.12]]), icArka: egri([[0.3, 0.04], [0.48, 0], [0.7, 0.006], [0.95, 0.03]]) });
  const d = [], ek = (geo, m) => d.push([geo, m]), boya = [...g.par];
  // cam kuşağı: alttaki ve üstteki çerçeve arasında örülür
  const cer = (t) => { const f = kis(t), zo = -0.92 + 0.86 * f ** 0.95, za = 1.86 - 0.5 * f ** 1.6, w = 0.775 - 0.165 * f ** 1.2, y = 0.955 + 0.5 * Math.sin((f * Math.PI) / 2) ** 0.9; return (a) => { const c = Math.cos(a), s = Math.sin(a), n = 4.2; return [w * Math.sign(s) * Math.abs(s) ** (2 / n), y, (zo + za) / 2 + ((za - zo) / 2) * Math.sign(c) * Math.abs(c) ** (2 / n)]; }; };
  { const P = [], s = 9, k = 64; for (let i = 0; i <= s; i++) { const h = cer(i / s); for (let j = 0; j <= k; j++) P.push(...h((j / k) * Math.PI * 2)); } ek(izgara(P, s + 1, k + 1, true), 'cam'); }
  { const P = [], s = 7, k = 64, h = cer(1); for (let i = 0; i <= s; i++) for (let j = 0; j <= k; j++) { const p = h((j / k) * Math.PI * 2), f = i / s, r = f === 0 ? 1.012 : 1 - f; P.push(p[0] * r, p[1] + (i === 0 ? -0.012 : 0.012 + 0.045 * (1 - r * r)), 0.65 + (p[2] - 0.65) * r); } boya.push(izgara(P, s + 1, k + 1, true)); }
  for (const a of [0.52, 1.6, 2.6]) for (const y of [1, -1]) { const n = []; for (let i = 0; i <= 8; i++) { const p = cer(i / 8)(a * y); n.push([p[0] * 1.004, p[1], p[2] + (p[2] > 0.6 ? 0.004 : -0.004)]); } boya.push(boru(n, a === 1.6 ? 0.03 : 0.036, 10, 7)); }
  ek(koy(kutu(1.24, 0.3, 3.5, 0.06), 0, 0.42, 0), 'siyah');
  for (const z of [-1.24, 1.22]) for (const x of [-1, 1]) { ek(camurlukIci(x, z), 'siyah'); ek(boru(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI, y = 0.35 + 0.452 * Math.sin(a), zz = z + 0.452 * Math.cos(a); return [x * (g.yan(zz, y) + 0.004), y, zz]; }), 0.02, 26, 5), 'plastik'); }
  for (const x of [-1, 1]) { ek(koy(kutu(0.07, 0.07, 1.5, 0.03), x * 0.825, 0.3, -0.01), 'plastik'); ek(koy(kutu(0.02, 0.03, 0.13, 0.009, 1), x * (g.yan(0.3, 0.86) + 0.015), 0.86, 0.3), 'krom'); boya.push(koy(kure(0.1, 0.065, 0.06, 16, 10), x * 0.96, 1.05, -0.62)); ek(boru([[x * 0.8, 0.98, -0.62], [x * 0.92, 1.03, -0.62]], 0.018, 4, 6), 'siyah'); }
  const tam = (y, on) => { const p = []; for (let i = 0; i <= 26; i++) { const x = -0.8 + (1.6 * i) / 26; p.push([x, y, g.uc(x, y, on) + (on ? -0.02 : 0.02)]); } return supur(p, 0.03, 0.05, 8); };
  ek(tam(0.4, false), 'plastik'); ek(tam(0.4, true), 'plastik');
  for (const x of [-0.6, 0.6]) { const z = g.uc(x, 0.76, false); ek(koy(plaka(0.2, 0.17, 0.05, 0.05, 0.015).rotateY(x * 0.5), x, 0.76, z), 'stopKirmizi'); const zo = g.uc(x, 0.68, true); ek(koy(kure(0.14, 0.1, 0.06, 20, 12).rotateY(-x * 0.5), x, 0.68, zo), 'icFar'); }
  ek(koy(plaka(0.52, 0.12, 0.02, 0.015, 0.004), 0, 0.62, g.uc(0, 0.62, false) + 0.012), 'beyaz'); ek(koy(plaka(0.7, 0.12, 0.03, 0.04), 0, 0.6, g.uc(0, 0.6, true) - 0.004), 'siyah');
  ek(boru([[-0.3, 1.0, 1.9], [0, 1.045, 1.885], [0.24, 1.085, 1.86]], 0.009, 6, 5), 'siyah');
  return { boya, detay: d };
}

// ---------------------------------------------------------------- yol kenarı
function isik() {
  const d = [], ek = (g, m) => d.push([g, m]);
  ek(koy(torna([[0, 0.16], [0.09, 0.16], [0.1, 0.13], [0.22, 0.1], [0.25, 0.06], [0.25, 0]].reverse(), 28)), 'celikKoyu'); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; ek(koy(sil(0.02, 0.02, 0.05, 8), Math.cos(a) * 0.18, 0.12, Math.sin(a) * 0.18), 'celik'); }
  ek(koy(sil(0.07, 0.085, 3.0, 24), 0, 1.6, 0), 'direk'); ek(koy(sil(0.095, 0.095, 0.07, 24), 0, 2.62, 0), 'celikKoyu');
  ek(koy(kutu(0.2, 0.3, 0.14, 0.04, 3), 0, 1.35, 0.1), 'sari'); ek(koy(sil(0.045, 0.045, 0.03, 18), 0, 1.38, 0.18, Math.PI / 2), 'krom');
  ek(koy(plaka(0.98, 2.24, 0.05, 0.2, 0.012), 0, 3.7, -0.03), 'beyaz'); ek(koy(plaka(0.92, 2.18, 0.06, 0.18, 0.012), 0, 3.7, -0.02), 'siyah');
  for (const y of [4.34, 3.7, 3.06]) {
    ek(koy(kutu(0.68, 0.61, 0.34, 0.07, 3), 0, y, 0.13), 'plastik');
    ek(koy(torna([[0.29, 0], [0.29, 0.05], [0.262, 0.055], [0.25, 0.01]].reverse(), 36), 0, y, 0.29, Math.PI / 2), 'siyah');
    // siperlik: önü eğik kesik yarım boru
    const P = [], s = 26, u = 5; for (const r of [0.3, 0.285]) for (let j = 0; j <= u; j++) for (let i = 0; i <= s; i++) { const a = -0.18 + (i / s) * (Math.PI + 0.36), boy = 0.1 + 0.3 * Math.max(0, Math.sin(a)) ** 0.7; P.push(Math.cos(a) * r, y + Math.sin(a) * r, 0.3 + (boy * j) / u); }
    const dis = P.slice(0, (u + 1) * (s + 1) * 3), icte = P.slice((u + 1) * (s + 1) * 3); ek(izgara(dis, u + 1, s + 1, true), 'siyah'); ek(izgara(icte, u + 1, s + 1), 'siyah');
  }
  return { detay: d };
}

function direk() {
  const d = [];
  d.push([torna([[0, 0.34], [0.1, 0.34], [0.11, 0.3], [0.13, 0.28], [0.13, 0.1], [0.2, 0.07], [0.21, 0]].reverse(), 18), 'celikKoyu']);
  const P = [], nk = new T.CatmullRomCurve3([[0, 0.3, 0], [0, 1.6, 0], [0, 3.2, 0], [0.04, 4.1, 0], [0.32, 4.72, 0], [0.8, 4.93, 0], [1.2, 4.93, 0]].map((p) => new T.Vector3(...p))), n = 30, k = 9;
  const f = nk.computeFrenetFrames(n, false); for (let i = 0; i <= n; i++) { const p = nk.getPointAt(i / n), r = 0.075 - 0.038 * (i / n); for (let j = 0; j <= k; j++) { const a = (j / k) * 6.2832; P.push(p.x + (f.normals[i].x * Math.cos(a) + f.binormals[i].x * Math.sin(a)) * r, p.y + (f.normals[i].y * Math.cos(a) + f.binormals[i].y * Math.sin(a)) * r, p.z + (f.normals[i].z * Math.cos(a) + f.binormals[i].z * Math.sin(a)) * r); } }
  d.push([izgara(P, n + 1, k + 1), 'direk']);
  d.push([koy(torna([[0, 0.2], [0.05, 0.2], [0.07, 0.16], [0.2, 0.09], [0.33, 0.0], [0.33, -0.03], [0.3, -0.03]].reverse(), 26), 1.4, 4.76, 0), 'celikKoyu']); d.push([koy(sil(0.05, 0.05, 0.16, 12), 1.24, 4.93, 0, 0, 0, Math.PI / 2), 'celikKoyu']);
  return { detay: d };
}

function duba() { // park konisi
  const d = [[koy(kutu(0.42, 0.05, 0.42, 0.02, 2), 0, 0.028, 0), 'siyah']], r = (y) => 0.158 - 0.225 * (y - 0.05);
  const dl = (a, b, m, p = 0) => d.push([torna([[r(a) + p, a], [r((a + b) / 2) + p, (a + b) / 2], [r(b) + p, b]], 26), m]);
  d.push([torna([[0.19, 0.05], [0.172, 0.062], [r(0.08), 0.08]], 26), 'turuncu']); dl(0.08, 0.2, 'turuncu'); dl(0.2, 0.32, 'beyaz', 0.002); dl(0.32, 0.5, 'turuncu'); d.push([torna([[r(0.5), 0.5], [r(0.5) - 0.008, 0.512], [0.03, 0.512], [0.028, 0.47]], 20), 'turuncu']);
  return { detay: d };
}
function dikme() { // yol kenar dikmesi
  return { detay: [[koy(kutu(0.13, 0.66, 0.1, 0.03, 1), 0, 0.33, 0), 'beyaz'], [koy(kutu(0.132, 0.24, 0.102, 0.03, 1), 0, 0.78, 0), 'siyah'], [koy(kutu(0.13, 0.12, 0.1, 0.03, 1), 0, 0.95, 0), 'beyaz'], [koy(kutu(0.06, 0.15, 0.02, 0.008, 1), 0, 0.78, 0.052), 'reflektor']] };
}
function telgraf() {
  const d = [[koy(sil(0.09, 0.15, 8.4, 12), 0, 4.2, 0), 'ahsap'], [koy(kutu(2.3, 0.13, 0.11, 0.02, 1), 0, 7.7, 0.12), 'ahsap'], [koy(kutu(1.7, 0.12, 0.1, 0.02, 1), 0, 6.95, 0.12), 'ahsap']];
  for (const [x, y] of [[-1.05, 7.7], [-0.4, 7.7], [0.4, 7.7], [1.05, 7.7]]) d.push([koy(torna([[0.03, 0], [0.03, 0.08], [0.07, 0.09], [0.05, 0.14], [0.065, 0.15], [0.03, 0.22], [0, 0.23]], 10), x, y + 0.06, 0.12), 'cerceve']);
  for (const x of [-1, 1]) d.push([boru([[x * 0.8, 7.64, 0.12], [x * 0.06, 6.98, 0.05]], 0.02, 3, 5), 'celikKoyu']);
  return { detay: d };
}

function ev(k) {
  const d = [], ek = (g, m) => d.push([g, m]), W = k ? 6.4 : 8, D = k ? 5.4 : 6, H = k ? 3 : 4.6, duv = k ? 'badanaSicak' : 'badana';
  ek(koy(kutu(W + 0.2, 0.5, D + 0.2, 0.05, 1), 0, 0.2, 0), 'tas'); ek(koy(kutu(W, H, D, 0.06, 1), 0, H / 2 + 0.3, 0), duv);
  // kırma çatı
  const s = 0.55, y0 = H + 0.28, y1 = H + (k ? 1.7 : 2), a = W / 2 + s, b = D / 2 + s, m = W / 2 - D / 2 + 0.5, P = [], ucg = (...v) => P.push(...v.flat());
  const A = [-a, y0, b], B = [a, y0, b], C = [a, y0, -b], E = [-a, y0, -b], F = [-m, y1, 0], G = [m, y1, 0]; ucg(A, B, G); ucg(A, G, F); ucg(C, E, F); ucg(C, F, G); ucg(B, C, G); ucg(E, A, F);
  const c = new T.BufferGeometry(); c.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); c.computeVertexNormals(); ek(c, 'kiremit'); ek(koy(kutu(2 * a, 0.14, 2 * b, 0.03, 1), 0, y0 - 0.06, 0), 'cerceve'); ek(boru([F, G], 0.11, 4, 6), 'kiremitKoyu'); for (const [p, q] of [[A, F], [E, F], [B, G], [C, G]]) ek(boru([p, q], 0.09, 4, 6), 'kiremitKoyu');
  ek(koy(kutu(0.7, 1.5, 0.7, 0.04, 1), W * 0.22, y1 - 0.2, -0.6), duv); ek(koy(kutu(0.86, 0.14, 0.86, 0.03, 1), W * 0.22, y1 + 0.58, -0.6), 'kiremitKoyu');
  const pen = (x, y, w = 1, h = 1.25) => { ek(koy(kutu(w + 0.24, h + 0.24, 0.12, 0.03, 1), x, y, D / 2 + 0.02), 'cerceve'); ek(koy(kutu(w, h, 0.14, 0.02, 1), x, y, D / 2 + 0.025), 'cam'); ek(koy(kutu(0.06, h, 0.16, 0.01, 1), x, y, D / 2 + 0.03), 'cerceve'); for (const q of [-1, 1]) ek(koy(kutu(0.42, h + 0.16, 0.08, 0.02, 1), x + q * (w / 2 + 0.34), y, D / 2 + 0.05), 'panjur'); };
  if (k) { pen(-1.8, 1.9); pen(1.8, 1.9); } else { pen(-2.5, 1.7); pen(2.5, 1.7); pen(-2.5, 3.8); pen(0, 3.8); pen(2.5, 3.8); }
  ek(koy(kutu(1.2, 2.3, 0.14, 0.04, 1), 0, 1.35, D / 2 + 0.02), 'cerceve'); ek(koy(kutu(0.96, 2.1, 0.18, 0.03, 1), 0, 1.3, D / 2 + 0.03), 'kapi');
  return { detay: d };
}

function bina() {
  const kutu1 = (w, h, dd, r) => kutu(w, h, dd, r), d = [], ek = (g, m) => d.push([g, m]);
  ek(koy(kutu1(8.8, 0.28, 6.2, 0.05), 0, 0.12, 0.4), 'beton'); ek(koy(kutu1(2.4, 0.16, 0.7, 0.04), 0, 0.3, 2.5), 'betonKoyu');
  ek(koy(kutu1(7.6, 4.2, 4.4, 0.05), 0, 2.35, -0.2), 'siva'); ek(koy(kutu1(7.74, 0.62, 4.54, 0.04), 0, 0.55, -0.2), 'tas');
  for (const x of [-3.62, 3.62]) ek(koy(kutu1(0.5, 4.0, 0.3, 0.04), x, 2.45, 1.95), 'sivaKoyu');
  ek(koy(kutu1(8.02, 0.2, 4.82, 0.05), 0, 4.32, -0.2), 'cerceve'); ek(koy(kutu1(7.8, 0.44, 4.6, 0.05), 0, 4.6, -0.2), 'siva'); ek(koy(kutu1(8.1, 0.13, 4.9, 0.05), 0, 4.87, -0.2), 'cerceve');
  // giriş
  ek(koy(kutu1(1.86, 2.62, 0.16, 0.05), 0, 1.66, 2.02), 'cerceve'); ek(koy(kutu1(1.6, 2.4, 0.18, 0.03), 0, 1.6, 2.03), 'kapi');
  for (const x of [-0.4, 0.4]) { ek(koy(kutu1(0.6, 1.5, 0.2, 0.03), x, 1.86, 2.04), 'cam'); ek(koy(kutu1(0.6, 0.42, 0.21, 0.02), x, 0.8, 2.04), 'yesil'); ek(koy(new T.CapsuleGeometry(0.02, 0.4, 4, 8), x * 0.2, 1.5, 2.18), 'krom'); }
  // vitrinler
  for (const x of [-2.35, 2.35]) {
    ek(koy(kutu1(2.16, 1.92, 0.16, 0.05), x, 1.98, 2.02), 'cerceve'); for (const q of [-0.5, 0.5]) ek(koy(kutu1(0.94, 1.66, 0.18, 0.02), x + q, 1.98, 2.03), 'cam'); ek(koy(kutu1(1.94, 0.05, 0.21, 0.015), x, 2.42, 2.035), 'cerceve');
    ek(koy(kutu1(2.36, 0.12, 0.4, 0.04), x, 0.97, 2.12), 'cerceve');
    // saksı
    ek(koy(kutu1(1.9, 0.42, 0.5, 0.05), x, 0.5, 2.72), 'ahsap'); ek(koy(kutu1(1.78, 0.05, 0.38, 0.01), x, 0.7, 2.72), 'halı');
    // tente: çizgili, önü dilimli
    const en = 2.5, n = 10, a = en / n; for (let i = 0; i < n; i++) { const X = x - en / 2 + a * (i + 0.5), m = i % 2 ? 'beyaz' : 'turuncu'; ek(koy(kutu1(a * 1.001, 0.045, 1.02, 0.012), X, 3.2, 2.5, 0.46), m); const s = new T.Shape(); s.moveTo(-a / 2, 0).lineTo(-a / 2, -0.12).absarc(0, -0.12, a / 2, Math.PI, 0, false).lineTo(a / 2, 0); ek(koy(yumusat(new T.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false, curveSegments: 5 })), X, 2.985, 2.94), m); }
    for (const q of [-1.22, 1.22]) ek(boru([[x + q, 3.4, 2.05], [x + q, 2.98, 2.94]], 0.018, 3, 6), 'celik');
  }
  // tabela, aydınlatma kolları
  ek(koy(plaka(5.3, 1.0, 0.2, 0.12, 0.03), 0, 3.9, 2.12), 'yesil'); ek(koy(plaka(5.44, 1.14, 0.12, 0.14, 0.02), 0, 3.9, 2.08), 'cerceve');
  for (const x of [-1.9, 0, 1.9]) { ek(boru([[x, 4.6, 2.0], [x, 4.9, 2.25], [x, 4.85, 2.6], [x, 4.68, 2.7]], 0.022, 14, 6), 'celikKoyu'); ek(koy(torna([[0.12, -0.06], [0.1, 0.0], [0.05, 0.07], [0, 0.08]], 16), x, 4.63, 2.72, 0.3), 'celikKoyu'); }
  // bayrak direği, klima, boru
  ek(koy(sil(0.03, 0.04, 2.6, 12), 3.3, 6.15, 0.9), 'celik'); ek(koy(kure(0.06, 0.06, 0.06, 10, 6), 3.3, 7.48, 0.9), 'sari'); ek(koy(kutu1(1.1, 0.75, 0.6, 0.06), -2.3, 5.2, -0.6), 'cerceve'); ek(koy(sil(0.27, 0.27, 0.03, 24), -2.15, 5.2, -0.29, Math.PI / 2), 'celikKoyu');
  // yan duvar
  for (const z of [-1.2, 0.6]) for (const x of [-1, 1]) { ek(koy(kutu1(0.14, 1.5, 1.1, 0.04), x * 3.82, 2.2, z), 'cerceve'); ek(koy(kutu1(0.16, 1.28, 0.88, 0.02), x * 3.83, 2.2, z), 'cam'); }
  return { detay: d };
}

function kapi() {
  const d = [], ek = (g, m) => d.push([g, m]);
  for (const x of [-5.6, 5.6]) {
    ek(koy(kutu(1.5, 0.3, 1.5, 0.07, 3), x, 0.15, 0), 'betonKoyu'); ek(koy(kutu(1.2, 0.2, 1.2, 0.05, 3), x, 0.38, 0), 'siyah');
    for (let i = 0; i < 6; i++) ek(koy(torna([[0, 0.99], [0.3, 0.99], [0.325, 0.96], [0.335, 0.9], [0.335, 0.08], [0.325, 0.03], [0.3, 0], [0, 0]].reverse(), 28), x, 0.48 + i, 0), i % 2 ? 'beyaz' : 'turuncu');
    ek(koy(torna([[0, 0.16], [0.3, 0.16], [0.4, 0.1], [0.4, 0]].reverse(), 28), x, 6.48, 0), 'siyah');
  }
  // pankart: hafif şişkin
  { const P = [], s = 10, k = 40; for (const y of [1, -1]) { const Q = []; for (let i = 0; i <= s; i++) for (let j = 0; j <= k; j++) { const u = -1 + (2 * j) / k, v = -1 + (2 * i) / s, h = 1.02 - 0.05 * u * u; Q.push(u * 5.95, 7.35 - 0.1 * (1 - u * u) + v * h, y * (0.09 + 0.11 * (1 - u ** 4) * (1 - v ** 4))); } ek(izgara(Q, s + 1, k + 1, y > 0), "sari"); } }
  for (const y of [8.4, 6.28]) ek(boru([[-6, y - 0.04, 0], [0, y - 0.1, 0], [6, y - 0.04, 0]], 0.055, 20, 8), 'cerceve');
  for (const x of [-5.95, 5.95]) ek(koy(sil(0.07, 0.07, 2.3, 14), x, 7.35, 0), 'celikKoyu');
  return { detay: d };
}

export const MODELLER = { kurs, teker, hatch, isik, direk, duba, dikme, telgraf, ev1: () => ev(0), ev2: () => ev(1), bina, kapi };
