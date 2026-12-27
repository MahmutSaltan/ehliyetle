// Paralel park: arka aks gerçek bir direksiyon hareketiyle geri gider (önce sağ, sonra sol), sonra araba öne alınıp ortalanır.
// Uzunluklar metre. x sağa, s yol boyunca ileri; park yerinin ortası s = 0.
export const YER = { x: 5.55, yariEn: 1.3, yariBoy: 3.85 }; // koniler bu dikdörtgenin köşelerinde
export const BASLA = 2.5; // geri vitesten önce arabanın şeritteki yeri
const DINGIL = 2.46, ARKA = 1.22, KUYRUK = 2.1 - ARKA, YARICAP = 3.8, RAMPA = 0.7, ADIM = 400;
const SON = -YER.yariBoy + 0.4 + KUYRUK; // geri hareket bitince arka aksın yeri
export const GERI = 0.84; // u'nun bu kısmı geri gidiş, kalanı öne alıp ortalama

const izle = (sabit) => {
  const k = 1 / YARICAP, b = 4 * RAMPA + 2 * sabit, dq = b / ADIM, yol = [];
  const egri = (q) => (q < b / 2 ? 1 : -1) * k * Math.max(0, Math.min(1, (q < b / 2 ? Math.min(q, b / 2 - q) : Math.min(q - b / 2, b - q)) / RAMPA));
  let x = BASLA, s = 0, a = 0;
  for (let i = 0; i <= ADIM; i++) {
    const e = egri(i * dq), o = egri((i + 0.5) * dq), am = a + (o * dq) / 2;
    yol.push([x, s, a, e]); x += Math.sin(am) * dq; s -= Math.cos(am) * dq; a += o * dq;
  }
  return yol;
};
// yayların uzunluğu: araba tam park yerinin hizasına gelsin
let az = 0, cok = 6; for (let i = 0; i < 40; i++) { const o = (az + cok) / 2; if (izle(o)[ADIM][0] < YER.x) az = o; else cok = o; }
const yol = izle(az), kay = SON - yol[ADIM][1];
const yum = (t) => t * t * (3 - 2 * t);
const aks = (t) => { const n = Math.max(0, Math.min(1, t)) * ADIM, i = Math.min(ADIM - 1, Math.floor(n)), f = n - i; return yol[i].map((v, k) => v + (yol[i + 1][k] - v) * f + (k === 1 ? kay : 0)); };

/** u: 0 şeritte, 1 park etmiş. Arabanın ortası, gövde açısı ve ön tekerlek açısı. */
export function parkYeri(u) {
  const [x, s, aci, e] = aks(yum(Math.min(1, Math.max(0, u) / GERI)));
  const ileri = u > GERI ? yum(Math.min(1, (u - GERI) / (1 - GERI))) * -(SON + ARKA) : 0;
  return { x: x - ARKA * Math.sin(aci), s: s + ARKA * Math.cos(aci) + ileri, aci, teker: -Math.atan(DINGIL * e) };
}
/** Arka tekerleğin yerdeki izi (yan: -1 sol, 1 sağ). */
export const tekerIzi = (t, yan) => { const [x, s, a] = aks(t); return [x + yan * 0.78 * Math.cos(a), s + yan * 0.78 * Math.sin(a)]; };
