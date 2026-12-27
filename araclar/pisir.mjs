// node pisir.mjs <çıktı klasörü> : modellerin çevre gölgesini hesaplar, sıkıştırıp iki dosyaya yazar. (npm i three three-mesh-bvh)
// ilk.gz: açılışta görünenler, sonra.gz: yolun ilerisindekiler. Biçimi assets/js/model.js çözer.
import * as T from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { gzipSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { MODELLER, MALZEME } from './model.mjs';

const adlar = Object.keys(MALZEME), YUZER = new Set(['teker']); // yere değmeyen
const UZAK = { teker: 0.4, duba: 0.5, dikme: 0.6, bina: 1.6, ev1: 2, ev2: 2, kapi: 1.4 }, BOL = { bina: 0.95, ev1: 1.8, ev2: 1.8, kurs: 0.5, hatch: 0.5 };
const DOSYA = { ilk: ['kurs', 'teker', 'isik', 'dikme', 'telgraf', 'ev2'], sonra: ['ev1', 'direk', 'hatch', 'duba', 'bina', 'kapi'] };

/** Uzun kenarları ortadan böler: gölge büyük düz yüzlerde de düzgün dağılsın. */
function bol(T3, L) {
  for (let tur = 0; tur < 5; tur++) {
    const o = []; let d = false;
    for (const t of T3) {
      const [a, b, c] = t, u = (p, q) => Math.hypot(p.p[0] - q.p[0], p.p[1] - q.p[1], p.p[2] - q.p[2]) > L, m = (p, q) => { const n = [0, 1, 2].map((i) => p.n[i] + q.n[i]), k = Math.hypot(...n) || 1; return { p: [0, 1, 2].map((i) => (p.p[i] + q.p[i]) / 2), n: n.map((x) => x / k), m: p.m }; };
      const ab = u(a, b), bc = u(b, c), ca = u(c, a), k = ab + bc + ca; if (!k) { o.push(t); continue; } d = true;
      const M = ab && m(a, b), N = bc && m(b, c), K = ca && m(c, a);
      if (k === 3) o.push([a, M, K], [M, b, N], [K, N, c], [M, N, K]);
      else if (k === 1) { if (ab) o.push([a, M, c], [M, b, c]); else if (bc) o.push([b, N, a], [N, c, a]); else o.push([c, K, b], [K, a, b]); }
      else if (!ab) o.push([N, c, K], [a, b, N], [a, N, K]); else if (!bc) o.push([a, M, K], [M, b, c], [M, c, K]); else o.push([M, b, N], [a, M, N], [a, N, c]);
    }
    T3 = o; if (!d) break;
  }
  return T3;
}
const isin = (n) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, f = i * 2.399963, r = Math.sqrt(u); return [r * Math.cos(f), Math.sqrt(1 - u), r * Math.sin(f)]; });
const COK = isin(96), AZ = isin(20);

function pisir(ad) {
  const m = MODELLER[ad](), kume = {}, cikti = [], bas = {}, kayit = [];
  for (const [k, l] of Object.entries(m)) {
    const u = (kume[k] = []);
    for (const e of l) {
      const [g0, ml] = Array.isArray(e) ? e : [e, null], g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, mi = ml === null ? 0 : adlar.indexOf(ml); if (mi < 0) throw new Error(ml);
      for (let i = 0; i < p.count; i += 3) { const v = [0, 1, 2].map((q) => ({ p: [p.getX(i + q), p.getY(i + q), p.getZ(i + q)], n: [n.getX(i + q), n.getY(i + q), n.getZ(i + q)], m: mi })); if (new T.Vector3(...v[1].p).sub(new T.Vector3(...v[0].p)).cross(new T.Vector3(...v[2].p).sub(new T.Vector3(...v[0].p))).length() > 1e-9) u.push(v); }
    }
  }
  const agac = () => { const G = []; for (const [k, l] of Object.entries(kume)) if (k !== 'cam' && k !== 'yazi') for (const t of l) for (const v of t) G.push(...v.p); if (!YUZER.has(ad)) { const b = 60; G.push(-b, 0, -b, -b, 0, b, b, 0, b, -b, 0, -b, b, 0, b, b, 0, -b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(G), 3)); return new MeshBVH(g); };
  const r = new T.Ray(), N = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3();
  const her = (bvh, p, n, yon, uz, f) => { N.set(...n); X.set(Math.abs(N.y) > 0.9 ? 1 : 0, Math.abs(N.y) > 0.9 ? 0 : 1, 0).cross(N).normalize(); Y.copy(N).cross(X); r.origin.set(...p).addScaledVector(N, 0.004); for (const [a, b, c] of yon) { r.direction.set(0, 0, 0).addScaledVector(X, a).addScaledVector(N, b).addScaledVector(Y, c).normalize(); f(bvh.raycastFirst(r, T.DoubleSide, 0, uz)); } };
  // başka bir katının içinde kalan, hiç görünmeyecek üçgenleri at
  let bvh = agac(), atilan = 0;
  for (const k in kume) if (k === 'detay') kume[k] = kume[k].filter((t) => {
    const o = [0, 1, 2].map((q) => (t[0].p[q] + t[1].p[q] + t[2].p[q]) / 3); if (o[1] < -0.02 && !YUZER.has(ad)) { atilan++; return false; }
    const fn = new T.Vector3(...t[1].p).sub(new T.Vector3(...t[0].p)).cross(new T.Vector3(...t[2].p).sub(new T.Vector3(...t[0].p))).normalize().toArray();
    for (const p of [o, ...t.map((v) => v.p.map((x, q) => x * 0.96 + o[q] * 0.04))]) { let ic = 0; her(bvh, p, fn, AZ, 60, (v) => { if (v && v.face.normal.dot(r.direction) > 0) ic++; }); if (ic < AZ.length) return true; }
    atilan++; return false;
  });
  for (const k in kume) if (BOL[ad] && k !== 'cam' && k !== 'yazi') kume[k] = bol(kume[k], BOL[ad]);
  bvh = agac(); const uz = UZAK[ad] || 0.9;
  for (const [k, l] of Object.entries(kume)) {
    const harita = new Map(), V = [], I = [], alt = [1e9, 1e9, 1e9], ust = [-1e9, -1e9, -1e9];
    for (const t of l) for (const v of t) { const a = [...v.p.map((x) => Math.round(x * 2500)), ...v.n.map((x) => Math.round(x * 24)), v.m].join(); let i = harita.get(a); if (i === undefined) { i = V.length; harita.set(a, i); V.push(v); v.p.forEach((x, q) => { alt[q] = Math.min(alt[q], x); ust[q] = Math.max(ust[q], x); }); } I.push(i); }
    for (const v of V) { let s = 0; her(bvh, v.p, v.n, COK, uz, (x) => { s += x ? Math.min(1, x.distance / uz) ** 0.7 : 1; }); v.g = s / COK.length; }
    const n = V.length, en = Math.max(...ust.map((x, q) => x - alt[q])), P = new Int16Array(n * 3), O = new Int8Array(n * 2), M = new Uint8Array(n), A = new Uint8Array(n), J = new Uint16Array(I.length);
    const kon = (i, q) => Math.round(((V[i].p[q] - alt[q]) / en) * 8191);
    V.forEach((v, i) => { for (let q = 0; q < 3; q++) P[q * n + i] = kon(i, q) - (i ? kon(i - 1, q) : 0); let [x, y, z] = v.n; const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; z /= s; if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x >= 0 ? 1 : -1), (1 - Math.abs(x)) * (y >= 0 ? 1 : -1)]; O[i] = Math.round(x * 63) * 2; O[n + i] = Math.round(y * 63) * 2; M[i] = v.m; A[i] = Math.round(v.g * 63) * 4; });
    let en2 = -1; I.forEach((v, i) => { J[i] = en2 + 1 - v; if (v > en2) en2 = v; });
    const yaz = (t) => { const b = new Uint8Array(t.buffer, t.byteOffset, t.byteLength); if (t.BYTES_PER_ELEMENT === 1) return b; const o = new Uint8Array(b.length), h = b.length / 2; for (let i = 0; i < h; i++) { o[i] = b[i * 2]; o[h + i] = b[i * 2 + 1]; } return o; };
    bas[`${ad}.${k}`] = [n, I.length, ...alt.map((x) => +x.toFixed(4)), +en.toFixed(5)]; const parca = [P, O, M, A, J].map(yaz); cikti.push(...parca);
    kayit.push(`${`${ad}.${k}`.padEnd(14)} ${n} köşe ${I.length / 3} üçgen ${(gzipSync(Buffer.concat(parca)).length / 1024).toFixed(1)} KB`);
  }
  return { ad, bas, veri: Buffer.concat(cikti), kayit, atilan };
}

if (!isMainThread) for (const ad of workerData) parentPort.postMessage(pisir(ad));
else {
  const istenen = process.argv[3]?.split(',') || Object.keys(MODELLER), sonuc = {}, n = 4, is = Array.from({ length: n }, () => []);
  istenen.sort((a, b) => ['bina', 'kurs', 'hatch', 'ev1'].includes(b) - ['bina', 'kurs', 'hatch', 'ev1'].includes(a)).forEach((a, i) => is[i % n].push(a));
  await Promise.all(is.filter((l) => l.length).map((l) => new Promise((ok, hata) => new Worker(new URL(import.meta.url), { workerData: l }).on('message', (x) => { sonuc[x.ad] = x; console.log(x.kayit.join('\n'), `(${x.atilan} gizli üçgen atıldı)`); }).on('error', hata).on('exit', ok))));
  for (const [d, l] of Object.entries(process.argv[3] ? { dene: istenen } : DOSYA)) {
    const h = Buffer.from(JSON.stringify({ malzeme: adlar.map((a) => { const [r, p, m] = MALZEME[a]; return [parseInt(r.slice(1), 16), Math.round(p * 255), Math.round(m * 255)]; }), parca: Object.assign({}, ...l.map((a) => sonuc[a].bas)) })), u = Buffer.alloc(4); u.writeUInt32LE(h.length);
    const z = gzipSync(Buffer.concat([u, h, ...l.map((a) => sonuc[a].veri)]), { level: 9 }); writeFileSync(`${process.argv[2] || 'out'}/${d}.gz`, z); console.log(d, (z.length / 1024).toFixed(1), 'KB');
  }
}
