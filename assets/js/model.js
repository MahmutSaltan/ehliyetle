// Önceden hesaplanmış modelleri (assets/model/*.gz) çözer. Kaynağı ve biçimi: araclar/pisir.mjs
import * as T from './three.js';

const srgb = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);

/** Dosyadaki her parça için bir geometri: konum, normal, renk ve orm (çevre gölgesi, pürüz, metal). */
export async function modelleriOku(yol) {
  const y = await fetch(yol); if (!y.ok) throw new Error(yol + ' ' + y.status);
  let ham = await y.arrayBuffer(); const im = new Uint8Array(ham, 0, 2);
  // bazı sunucular .gz dosyasını açıp gönderir; o zaman yeniden açmaya gerek yok
  if (im[0] === 0x1f && im[1] === 0x8b) ham = await new Response(new Blob([ham]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const bas = new DataView(ham).getUint32(0, true), { malzeme, parca } = JSON.parse(new TextDecoder().decode(new Uint8Array(ham, 4, bas)));
  const B = new Uint8Array(ham); let o = 4 + bas; const g = {};
  const renk = malzeme.map(([r]) => [srgb((r >> 16) / 255), srgb(((r >> 8) & 255) / 255), srgb((r & 255) / 255)].map((x) => Math.round(x * 65535)));
  // iki baytlık sayılar düşük ve yüksek baytları ayrı yazılmış durur: daha iyi sıkışır
  const iki = (n) => { const a = new Uint16Array(n); for (let i = 0; i < n; i++) a[i] = B[o + i] | (B[o + n + i] << 8); o += n * 2; return a; };
  for (const ad in parca) {
    const [N, I, x0, y0, z0, en] = parca[ad], k = [x0, y0, z0];
    const P = iki(N * 3), pos = new Float32Array(N * 3);
    for (let q = 0; q < 3; q++) { let t = 0; for (let i = 0; i < N; i++) { t = (t + P[q * N + i]) & 65535; pos[i * 3 + q] = k[q] + (t / 8191) * en; } }
    const O = new Int8Array(ham, o, N * 2), nor = new Int8Array(N * 4); o += N * 2;
    for (let i = 0; i < N; i++) { let x = O[i] / 127, y = O[N + i] / 127; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x >= 0 ? 1 : -1), (1 - Math.abs(x)) * (y >= 0 ? 1 : -1)]; const u = 127 / Math.hypot(x, y, z); nor[i * 4] = x * u; nor[i * 4 + 1] = y * u; nor[i * 4 + 2] = z * u; }
    const M = B.subarray(o, (o += N)), A = B.subarray(o, (o += N)), r = new Uint16Array(N * 4), orm = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) { const m = M[i]; r.set(renk[m], i * 4); r[i * 4 + 3] = 65535; orm[i * 4] = A[i]; orm[i * 4 + 1] = malzeme[m][1]; orm[i * 4 + 2] = malzeme[m][2]; orm[i * 4 + 3] = m; }
    const J = iki(I), sira = new (N > 65535 ? Uint32Array : Uint16Array)(I); let ust = -1; for (let i = 0; i < I; i++) { const v = ust + 1 - J[i]; sira[i] = v; if (v > ust) ust = v; }
    const s = (g[ad] = new T.BufferGeometry());
    s.setAttribute('position', new T.BufferAttribute(pos, 3)); s.setAttribute('normal', new T.BufferAttribute(nor, 4, true)); s.setAttribute('color', new T.BufferAttribute(r, 4, true)); s.setAttribute('orm', new T.BufferAttribute(orm, 4, true)); s.setIndex(new T.BufferAttribute(sira, 1));
  }
  return g;
}
