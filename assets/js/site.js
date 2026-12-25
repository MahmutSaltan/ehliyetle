// Ana sayfa: kaydırmayı yolculuğa çevirir, soru kartını ve ilerleme çubuğunu çalıştırır.
import './menu.js';

const $ = (id) => document.getElementById(id), kok = document.documentElement;
const sikis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yolculuk = $('yolculuk'), duraklar = [...yolculuk.children], N = duraklar.length;
const uc = kok.classList.contains('uc');

// ---------------------------------------------------------------- ilerleme çubuğu
const rota = $('rota'), liste = rota.querySelector('ol');
liste.innerHTML = duraklar.map((d) => `<li><a href="#${d.id}"><span>${d.dataset.ad}</span></a></li>`).join('')
  + `<li class="gecilen" aria-hidden="true"></li><li class="oto" aria-hidden="true"><svg viewBox="0 0 76 36"><g transform="translate(76 0) scale(-1 1)"><path d="M4 26.5L3.2 21Q3 17.2 7.6 16.3L19.5 14.6Q25.5 8.4 31.5 6.9Q34 6.3 37 6.3L51 6.3Q57.5 6.3 61.5 10.2L66 14.6Q72.6 15.6 73.8 19.2L74 26Q74 28 72 28L6 28Q4 28 4 26.5Z" fill="#fff"/><path d="M21.6 14.4Q26.6 9.4 31.8 8.4L39.6 8.2V14.4ZM42.6 8.2H50.6Q55.8 8.4 59.4 11.6L62 14.4H42.6Z" fill="#2b414e"/><rect x="38" y="0" width="15" height="6" rx="1.6" fill="#ffc21a"/><circle cx="17" cy="27" r="7" fill="#10181c"/><circle cx="17" cy="27" r="3.6" fill="#d7dee2"/><circle cx="59" cy="27" r="7" fill="#10181c"/><circle cx="59" cy="27" r="3.6" fill="#d7dee2"/></g></svg></li><li class="ipucu">Kaydır, yola çıkalım</li>`;
const noktalar = [...liste.querySelectorAll('a')], gecilen = liste.querySelector('.gecilen'), oto = liste.querySelector('.oto');

// ---------------------------------------------------------------- kaydırma → P
let olcu = [], ekran = innerHeight;
const olc = () => { ekran = innerHeight; const b = scrollY; olcu = duraklar.map((d) => { const r = d.getBoundingClientRect(); return { ust: r.top + b, boy: r.height }; }); };
/** Durak numarası + durak içi ilerleme. Yazının sabit kaldığı bölüm 0-0,7; geçiş 0,7-1. */
const hesapla = (y) => {
  let i = 0; while (i < N - 1 && y >= olcu[i + 1].ust) i++;
  const o = olcu[i], p = sikis((y - o.ust) / o.boy), kal = 1 - ekran / o.boy;
  return i + (p < kal ? (0.7 * p) / kal : 0.7 + (0.3 * (p - kal)) / (1 - kal));
};

const yazilar = duraklar.map((d) => d.querySelector('.yazi'));
const alt = $('ozellikler'), ust = $('ust');

function sayfa(P) {
  // yazılar: gelirken belirir, giderken söner
  for (let i = 0; i < N; i++) {
    const f = P - i, gel = i === 0 ? 1 : sikis((f + 0.13) / 0.13), git = i === N - 1 ? 1 : 1 - sikis((f - 0.7) / 0.13), tunel = i === 3 && uc ? 1 - sikis((f - 0.1) / 0.06) * (1 - sikis((f - 0.47) / 0.06)) : 1, a = Math.min(gel, git, tunel);
    const y = yazilar[i]; y.style.opacity = a; y.style.visibility = a < 0.01 ? 'hidden' : '';
  }
  const x = sikis(P / (N - 1)) * 100;
  gecilen.style.width = oto.style.left = x + '%';
  noktalar.forEach((n, i) => { n.classList.toggle('gecti', P >= i - 0.04); });
  rota.classList.toggle('basta', P < 0.12); ust.classList.toggle('gunes', P > 6.93);
  denemeYaz(P); parkYaz(P);
}

const tSoru = $('tSoru'), tDogru = $('tDogru'), tYanlis = $('tYanlis'), tSure = $('tSure');
let dunya = null, sonN = -1;
function denemeYaz(P) {
  if (!dunya || P < 3.6 || P > 5) return;
  const n = P < 3.95 ? 0 : sikis(dunya.lambaSayisi(), 0, 50); if (n === sonN) return; sonN = n;
  let y = 0; for (const i of dunya.YANLIS) if (i < n) y++;
  const s = Math.round(2700 - (n / 50) * 1907);
  tSoru.textContent = n; tYanlis.textContent = y; tDogru.textContent = n - y;
  tSure.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
const durum = $('durum');
function parkYaz(P) {
  if (P < 4.8 || P > 6) return;
  const m = P < 5.09 ? 'Yerine yanaş' : P < 5.231 ? 'Sağa kır, geri gel' : P < 5.382 ? 'Şimdi sola topla' : P < 5.44 ? 'Öne al, ortala' : 'Park tamam';
  if (durum.textContent !== m) { durum.textContent = m; durum.classList.toggle('tamam', P >= 5.44); }
}

// ---------------------------------------------------------------- soru kartı
const SORULAR = [
  { g: 'levha-dur', alt: 'Dur levhası', m: '“Dur” levhası bulunan kavşakta yol tamamen boşsa sürücü ne yapmalıdır?', s: ['Yavaşlayıp durmadan geçmelidir', 'Yine de tam durmalı, sonra geçmelidir', 'Korna çalıp geçmelidir', 'Sadece gece durmalıdır'], d: 1, a: 'Dur levhasında yol durumu ne olursa olsun tam durulur, sonra yol hakkı olanlara yol verilerek geçilir.' },
  { g: 'p-lamba', genis: 1, alt: 'Yağdanlık biçiminde kırmızı ikaz lambası', m: 'Seyir hâlindeyken gösterge panelinde şekildeki ikaz lambası yanarsa sürücü ne yapmalıdır?', s: ['Güvenli bir yerde durup motoru hemen durdurmalıdır', 'Motor devrini yükseltip lambanın sönmesini beklemelidir', 'Yakıt alıp yola devam etmelidir', 'İlk servise kadar yavaşça devam etmelidir'], d: 0, a: 'Bu, motor yağı basınç lambasıdır. Yağlama yetersizdir; motor çalışmaya devam ederse ağır hasar görür.' },
  { m: 'Kanayan yere konan bez kanla ıslanırsa ne yapılmalıdır?', s: ['Bez kaldırılıp yenisi konmalıdır', 'İlk bez kaldırılmadan üzerine ikinci bez konup basınç artırılmalıdır', 'Bez çıkarılıp yara açık bırakılmalıdır', 'Baskı bırakılmalıdır'], d: 1, a: 'Kanama durmazsa ikinci bir bez konarak basınç artırılır; ilk bez kaldırılmaz.' },
];
let soruNo = 0;
const sSik = $('sSik'), sCevap = $('sCevap'), sAcik = $('sAcik'), sSonraki = $('sSonraki'), sGorsel = $('sGorsel');
function soruKoy(i) {
  const q = SORULAR[i]; soruNo = i;
  $('sMetin').textContent = q.m; sGorsel.hidden = !q.g; if (q.g) { sGorsel.src = `assets/img/${q.g}.webp`; sGorsel.alt = q.alt; } sGorsel.classList.toggle('genis', !!q.genis);
  sSik.replaceChildren(...q.s.map((m, k) => { const b = document.createElement('button'), h = document.createElement('i'); b.type = 'button'; h.textContent = 'ABCD'[k]; b.append(h, m); b.onclick = () => cevapla(k); return b; }));
  sSik.classList.remove('cevapli'); sCevap.classList.remove('acik'); sSonraki.hidden = true; sAcik.textContent = '';
}
function cevapla(k) {
  const q = SORULAR[soruNo], ok = k === q.d, b = [...sSik.children];
  b.forEach((x) => { x.disabled = true; }); b[q.d].classList.add('dogru'); if (!ok) b[k].classList.add('yanlis');
  const g = document.createElement('strong'); g.textContent = ok ? ['Tam isabet!', 'Çok iyi!', 'Harika gidiyorsun!'][soruNo] : 'Bu sefer olmadı'; sAcik.replaceChildren(g, q.a);
  sSik.classList.add('cevapli'); sCevap.classList.add('acik'); sSonraki.hidden = soruNo === SORULAR.length - 1;
  dunya?.olaylar[ok ? 'dogru' : 'yanlis']();
}
sSonraki.addEventListener('click', () => { soruKoy(soruNo + 1); sSik.firstChild.focus({ preventScroll: true }); });
soruKoy(0);

// ---------------------------------------------------------------- alttaki kartlar
if (matchMedia('(hover:hover)').matches && uc) for (const k of document.querySelectorAll('.kutular > li')) {
  k.addEventListener('pointermove', (e) => { const r = k.getBoundingClientRect(); k.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 5 + 'deg'); k.style.setProperty('--rx', (0.5 - (e.clientY - r.top) / r.height) * 5 + 'deg'); });
  k.addEventListener('pointerleave', () => { k.style.removeProperty('--rx'); k.style.removeProperty('--ry'); });
}

// ---------------------------------------------------------------- ortak kaydırma
const cubuk = () => {
  const a = alt.getBoundingClientRect().top; ust.classList.toggle('dolu', a < 60);
  rota.classList.toggle('bitti', a < ekran * 0.9);
};
addEventListener('scroll', cubuk, { passive: true });
olc(); cubuk();
new ResizeObserver(() => { olc(); cubuk(); }).observe(document.body);

// ---------------------------------------------------------------- 3B dünya
if (uc) baslat().catch((e) => { console.error(e); kok.className = 'duz'; dunya = null; for (const y of yazilar) y.style.cssText = ''; });

async function baslat() {
  const canvas = $('sahne'), dar = Math.min(innerWidth, innerHeight) < 700;
  let P = hesapla(scrollY); sayfa(P);
  // dünya hazır olana kadar da yazılar kaydırmayı izlesin; giriş resmi yalnız yolun başında dursun
  const afis = $('afis'), bekle = () => { P = hesapla(scrollY); sayfa(P); afis.style.opacity = 1 - sikis((P - 0.55) / 0.3); };
  bekle(); addEventListener('scroll', bekle, { passive: true });
  const { dunyaKur } = await import('./dunya.js');
  dunya = await dunyaKur(canvas, { hafif: dar, onCanvas: $('on') });
  let oran = Math.min(devicePixelRatio, dar ? 2 : 1.75);
  const boyutla = () => dunya.boyut(canvas.clientWidth, canvas.clientHeight, oran);
  boyutla(); new ResizeObserver(boyutla).observe(canvas);

  const fare = { x: 0, y: 0, hx: 0, hy: 0 };
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { fare.hx = (e.clientX / innerWidth) * 2 - 1; fare.hy = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

  // Yavaş cihazda arkadaki yolun çözünürlüğü kademe kademe iner. İnmek hızlandırmıyorsa (iPhone'un
  // düşük güç modu zaten 30 karede tutar) geri alınır ki görüntü boş yere bulanmasın.
  const taban = Math.min(oran, dar ? 1.5 : 1), sureler = []; let olc_ = false, onceki = 0;
  const hizBak = (ms) => {
    if (!olc_ || ms > 150) return; sureler.push(ms); if (sureler.length < 50) return;
    const orta = sureler.sort((a, b) => a - b)[25]; sureler.length = 0;
    if (onceki && orta > onceki * 0.93) { oran += 0.25; olc_ = false; boyutla(); return; }
    if (orta < 22) { onceki = 0; return; }
    if (oran - 0.25 < taban) { olc_ = false; return; }
    onceki = orta; oran -= 0.25; boyutla();
  };

  let once = 0, atla = false;
  const adim = (t) => {
    requestAnimationFrame(adim);
    if (alt.getBoundingClientRect().top <= 0 || document.hidden) { once = t; return; } // sahne görünmüyor
    // telefonda, kaydırma durunca kare hızını yarıya indir: pil ve ısınma
    const sakin = dar && P > 0.3 && P < 7.2 && P === hesapla(scrollY) && !dunya.hareketli();
    if (sakin && (atla = !atla)) return;
    const ham = t - once, dt = sikis(ham / 1000, 0, 0.05); once = t; if (!sakin) hizBak(ham);
    // menüden uzak bir durağa atlayınca bütün yolu sarma, yakınından gir
    const hedef = hesapla(scrollY); if (Math.abs(hedef - P) > 1.6) P = hedef - Math.sign(hedef - P) * 0.3;
    P += (hedef - P) * (1 - Math.exp(-dt * 8)); if (Math.abs(hedef - P) < 0.0004) P = hedef;
    fare.x += (fare.hx - fare.x) * (1 - Math.exp(-dt * 5)); fare.y += (fare.hy - fare.y) * (1 - Math.exp(-dt * 5));
    dunya.ciz(P, dt, fare); sayfa(P);
  };
  removeEventListener('scroll', bekle);
  dunya.ciz(P, 0, fare); kok.classList.add('hazir'); requestAnimationFrame(adim);
  setTimeout(() => { afis.remove(); dunya.arka().catch(console.error).then(() => { olc_ = true; }); }, 800); // geçiş bitince
}
