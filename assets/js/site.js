// Ana sayfa: kaydırmayı yolculuğa çevirir, soru kartını ve ilerleme çubuğunu çalıştırır.
import './menu.js';

const $ = (id) => document.getElementById(id), kok = document.documentElement;
const sikis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yolculuk = $('yolculuk'), duraklar = [...yolculuk.children], N = duraklar.length;
// Ekran kartı olmayan yerde (eski bilgisayar, Google'ın sayfayı deneyen robotu) 3B yol işlemciyle çizilir ve sayfayı
// kilitler; orada düz sayfa kalır. Tuval burada açılır, dunya.js aynı tuvali kullanır.
const kartVar = () => {
  const gl = $('sahne').getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  const b = gl?.getExtension('WEBGL_debug_renderer_info');
  return !!gl && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(b ? b.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
};
const uc = kok.classList.contains('uc') && kartVar();
kok.className = uc ? 'uc hareket' : 'duz';

// ---------------------------------------------------------------- ilerleme çubuğu
const rota = $('rota'), liste = rota.querySelector('ol');
// durakların levhaları: uygulamadaki çizimlerin küçük boyda okunan halleri
const LEVHA = {
  giris: '<rect x="27" y="2" width="46" height="96" rx="15" fill="#10181b" stroke="#fff" stroke-width="5"/><circle cx="50" cy="23" r="10.5" fill="#5a2420"/><circle cx="50" cy="50" r="10.5" fill="#5c4514"/><circle cx="50" cy="77" r="11.5" fill="#35e08d"/>',
  dersler: '<path d="M50 5 96 87q2 6-4 6H8q-6 0-4-6Z" fill="#d7261e"/><path d="M50 24 82 82H18Z" fill="#fff"/><g fill="none" stroke="#161a1c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="m43 53-4 13-6 11M39 66l8 11M42 54l9 6M60 57l-2 10-5 10M58 67l6 10"/></g><circle cx="45" cy="45" r="5" fill="#161a1c"/><circle cx="61" cy="50" r="4.4" fill="#161a1c"/>',
  soru: '<path d="M31 3h38l28 28v38L69 97H31L3 69V31Z" fill="#fff"/><path d="M33.500 9h33L91 33.500v33L66.500 91h-33L9 66.500v-33Z" fill="#d7261e"/><text x="50" y="61.500" font-size="30" fill="#fff" textLength="68" lengthAdjust="spacingAndGlyphs">DUR</text>',
  levhalar: '<path d="M5 12Q3 6 9 6h82q6 0 4 6L52 91q-2 4-4 0Z" fill="#d7261e"/><path d="M22 18h56L50 70Z" fill="#fff"/>',
  deneme: '<circle cx="50" cy="50" r="47" fill="#d7261e"/><circle cx="50" cy="50" r="36" fill="#fff"/><text x="50" y="65" font-size="41" fill="#161a1c">50</text>',
  park: '<rect x="4" y="4" width="92" height="92" rx="14" fill="#1a4fa8" stroke="#fff" stroke-width="4"/><text x="50" y="75" font-size="70" fill="#fff">P</text>',
  kurs: '<rect x="2" y="20" width="96" height="60" rx="16" fill="#ffc533" stroke="#fff" stroke-width="4"/><text x="50" y="68" font-size="50" fill="#17242b">L</text>',
  bitis: '<path d="M50 98V5" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M53 8h69v50H53Z" fill="#fff"/><path d="M53 8h17v17H53ZM88 8h17v17H88ZM70 25h18v17H70ZM105 25h17v17h-17ZM53 42h17v16H53ZM88 42h17v16H88Z" fill="#10181b"/>',
};
const OTO = `<svg viewBox="0 0 128 66"><g class="gvd">
  <path d="M86 27 77 8.500q-1-2 1-2l2.500 0L95 28Z" fill="#cfe9e6" opacity=".45"/><path d="M78.500 6 94 29" stroke="#f4eedf" stroke-width="3.200" stroke-linecap="round"/>
  <g class="kn"><path d="M59 31 64 9.500q.6-2 2.600-2h3q2 0 2.600 2L77 31Z" fill="#ff7a1a"/><path d="M61.300 21h13.500l1.200 5H60.200Z" fill="#fff"/><circle cx="72.600" cy="15.600" r="2.900" fill="#fff"/><circle cx="73.500" cy="15.700" r="1.500" fill="#161a1c"/></g>
  <path d="M44 31V17.500q0-2.500 2.500-2.500h3.500q2.500 0 3 2.500L55 31Z" fill="#b8692a"/>
  <path d="M10 27q0-9 10-9.500l15 0q6 .5 6 6v6H12Z" fill="#1f4a3a"/><path d="M12 23.500h28" stroke="#163629" stroke-width="1.400"/>
  <path d="M6 45Q3 44 3.500 38L5 31.500Q6 28 11 27.800L84 27.500Q104 28 116 33q6 2.500 7 8l.5 4Z" fill="#f4eedf"/>
  <path d="M3.300 41.500 123.300 41.500 124 48Q124 53 119 53L9 53Q3.500 53 3.300 48Z" fill="#0d7a4c"/><path d="M3.400 41.500H123.300" stroke="#dfe5e4" stroke-width="1.800"/>
  <path d="M46.500 28v21q0 2 2 2h30q2 0 2-2V28" fill="none" stroke="#0a2a1d" stroke-opacity=".34" stroke-width="1.200"/><path d="M50 33.500h7" stroke="#9aa7a8" stroke-width="2" stroke-linecap="round"/>
  <rect x="1" y="45" width="13" height="5" rx="2.500" fill="#d9e0e1"/><rect x="114" y="45" width="13" height="5" rx="2.500" fill="#d9e0e1"/>
  <circle cx="117" cy="36.500" r="4.800" fill="#fff6dc" stroke="#c6d0d1" stroke-width="1.600"/><rect x="3.600" y="32.500" width="4.500" height="7.500" rx="2.200" fill="#d2261c"/>
  <rect x="72" y="-3.500" width="16" height="9" rx="2.600" fill="#ffc21a" transform="translate(-3 1.500)"/><path d="M75.500-.3v4.300h3" fill="none" stroke="#17242b" stroke-width="1.500"/></g>
  ${[27, 101].map((x) => `<path d="M${x - 14.500} 51a14.500 14.500 0 0 1 29 0Z" fill="#10181b"/><g class="tkr" style="transform-origin:${x}px 53px"><circle cx="${x}" cy="53" r="11.500" fill="#17191b"/><circle cx="${x}" cy="53" r="8.300" fill="#ece7da"/><circle cx="${x}" cy="53" r="6.600" fill="#17191b"/><circle cx="${x}" cy="53" r="5.900" fill="#f3efe4"/>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="49" r="1.050" fill="#3a4446" transform="rotate(${a} ${x} 53)"/>`).join('')}<circle cx="${x}" cy="53" r="2.300" fill="#b9c4c6"/></g>`).join('')}</svg>`;
liste.innerHTML = '<li class="yol" aria-hidden="true"><i></i></li>' + duraklar.map((d) => `<li class="d"><a href="#${d.id}"><svg viewBox="0 0 100 100" aria-hidden="true">${LEVHA[d.id]}</svg><span>${d.dataset.ad}</span></a></li>`).join('')
  + `<li class="oto" aria-hidden="true">${OTO}</li><li class="ipucu" aria-hidden="true">${matchMedia('(hover:hover)').matches ? 'Kaydır ya da arabayı sürükle' : 'Kaydır ya da arabayı çek'}</li>`;
const noktalar = [...liste.querySelectorAll('.d a')], gecilen = liste.querySelector('.yol i'), oto = liste.querySelector('.oto');

// ---------------------------------------------------------------- kaydırma → P
let olcu = [], ekran = innerHeight;
const olc = () => { ekran = innerHeight; const b = scrollY; olcu = duraklar.map((d) => { const r = d.getBoundingClientRect(); return { ust: r.top + b, boy: r.height }; }); };
/** Durak numarası + durak içi ilerleme. Yazının sabit kaldığı bölüm 0-0,7; geçiş 0,7-1. */
const hesapla = (y) => {
  let i = 0; while (i < N - 1 && y >= olcu[i + 1].ust) i++;
  const o = olcu[i], p = sikis((y - o.ust) / o.boy), kal = 1 - ekran / o.boy;
  return i + (p < kal ? (0.7 * p) / kal : 0.7 + (0.3 * (p - kal)) / (1 - kal));
};

/** hesapla'nın tersi: yolun bu noktası için sayfanın neresine gidilir. */
const nereye = (P) => { const i = Math.min(N - 1, Math.floor(P)), f = Math.min(P - i, 0.98), o = olcu[i], kal = 1 - ekran / o.boy; return o.ust + (f < 0.7 ? (f / 0.7) * kal : kal + ((f - 0.7) / 0.3) * (1 - kal)) * o.boy; };

const yazilar = duraklar.map((d) => d.querySelector('.yazi'));
const alt = $('ozellikler'), ust = $('ust');

let sonDurak = -1, etiket = 0;
function sayfa(P) {
  // yazılar kaydırmayla solmaz: sırası gelince belirir, geçince kaybolur; arada yarı saydam kalmaz
  let gorunen = false;
  for (let i = 0; i < N; i++) {
    const f = P - i, a = (i === 0 || f > -0.07) && (i === N - 1 || f < 0.76) && !(i === 3 && uc && f > 0.12 && f < 0.5);
    yazilar[i].classList.toggle('gor', a); gorunen ||= a;
  }
  kok.classList.toggle('yazisiz', !gorunen); kok.classList.toggle('safak', P > 6.9);
  const x = suruk ?? sikis(P / (N - 1)); rota.style.setProperty('--x', x); rota.style.setProperty('--don', x * 9000 + 'deg');
  const d = Math.min(N - 1, Math.floor((suruk === null ? P : x * (N - 1)) + 0.1));
  if (d !== sonDurak) {
    kok.dataset.durak = d;
    noktalar.forEach((n, i) => { n.classList.toggle('gecti', i <= d); n.classList.toggle('simdi', i === d); if (i === d) n.setAttribute('aria-current', 'step'); else n.removeAttribute('aria-current'); });
    // yeni durağın adı bir süre görünür
    if (sonDurak >= 0) { rota.classList.add('adli'); clearTimeout(etiket); etiket = setTimeout(() => rota.classList.remove('adli'), 1800); } sonDurak = d;
  }
  rota.classList.toggle('basta', P < 0.12 && suruk === null); ust.classList.toggle('gunes', P > 6.93);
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

// ---------------------------------------------------------------- arabayı sürükleyerek yolda ilerleme
let suruk = null;
{
  let bas = null, tasindi = false;
  const oran = (e) => { const r = liste.getBoundingClientRect(); return sikis((e.clientX - r.left) / r.width); };
  const git = (e) => { suruk = oran(e); scrollTo({ top: nereye(suruk * (N - 1)), behavior: 'instant' }); if (!uc) return; rota.style.setProperty('--x', suruk); };
  rota.addEventListener('pointerdown', (e) => { if (e.button) return; bas = e.clientX; tasindi = false; });
  addEventListener('pointermove', (e) => { if (bas === null) return; if (!tasindi && Math.abs(e.clientX - bas) > 5) { tasindi = true; rota.setPointerCapture(e.pointerId); rota.classList.add('suruk'); } if (tasindi) git(e); });
  const birak = () => { if (bas === null) return; bas = null; suruk = null; rota.classList.remove('suruk'); };
  addEventListener('pointerup', birak); addEventListener('pointercancel', birak);
  rota.addEventListener('click', (e) => { if (tasindi) { e.preventDefault(); tasindi = false; } }, true);
  rota.addEventListener('dragstart', (e) => e.preventDefault());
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
if (uc) baslat().catch((e) => { console.error(e); kok.className = 'duz'; dunya = null; });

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
  const taban = Math.min(oran, dar ? 1.5 : 1), sureler = []; let olc_ = false, onceki = 0, sade = false;
  const hizBak = (ms) => {
    if (!olc_ || ms > 150) return; sureler.push(ms); if (sureler.length < 50) return;
    const orta = sureler.sort((a, b) => a - b)[25]; sureler.length = 0;
    if (onceki && orta > onceki * 0.93) { oran += 0.25; olc_ = false; boyutla(); return; }
    if (orta < 22) { onceki = 0; return; }
    if (oran - 0.25 < taban) { if (sade) olc_ = false; else { sade = true; onceki = 0; dunya.sadelestir(); } return; }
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
