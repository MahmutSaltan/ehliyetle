// Soru çözme sayfaları: tek tek çözülen sorular ve 50 soruluk deneme. Sorular bu dosya olmadan da cevaplarıyla okunur.
import './menu.js';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const yap = (ad, sinif, ...ic) => { const e = document.createElement(ad); if (sinif) e.className = sinif; e.append(...ic); return e; };
const dugme = (sinif, yazi, tikla) => { const b = yap('button', sinif, yazi); b.type = 'button'; b.onclick = tikla; return b; };
const HARF = 'ABCD', DERS = { trafik: 'Trafik ve çevre bilgisi', 'ilk-yardim': 'İlk yardım bilgisi', motor: 'Araç tekniği', adap: 'Trafik adabı' };
document.documentElement.classList.add('js');

/** Soruyu cevaplanmış gösterir: doğru şık yeşil, seçilen yanlışsa kırmızı, altında açıklama. secim: 0-3 ya da null (boş). */
function goster(s, secim) {
  const dogru = +s.dataset.dogru, d = $('details', s), b = d && $('b', d);
  $$('.sk button', s).forEach((x, i) => { x.disabled = true; x.removeAttribute('aria-pressed'); x.classList.toggle('dogru', i === dogru); x.classList.toggle('yanlis', i === secim && i !== dogru); });
  s.classList.add('bitti');
  const p = $('p', d), son = secim === dogru ? 'Doğru.' : `${secim === null ? 'Boş bıraktın' : 'Yanlış'}. Doğrusu ${HARF[dogru]}.`;
  b.textContent = son; p.className = 'aciklama'; p.setAttribute('role', 'status'); d.replaceWith(p);
  return secim === dogru;
}

// ---- ders sayfaları ve örnek sorular: dokununca cevap açılır
const pil = $('.ilerle'); let cozulen = 0, dogrular = 0;
document.addEventListener('click', (e) => {
  const b = e.target.closest('.sk button'), s = b?.closest('.sr');
  if (!s || s.classList.contains('bitti') || s.closest('.sinav')) return;
  dogrular += goster(s, $$('.sk button', s).indexOf(b)); cozulen++;
  const g = s.closest('.grup');
  if (g) { const n = $$('.sr', g).length, c = $$('.bitti', g).length; $('.say', g).textContent = c === n ? 'Bitti' : `${c} / ${n}`; g.classList.toggle('tamam', c === n); }
  if (pil) { pil.hidden = false; pil.replaceChildren(yap('b', '', `${dogrular} doğru`), ` / ${cozulen} soru`); }
});

// konu listesinden gidilen grup açık gelsin
const grupAc = (ad) => { const g = document.getElementById(ad || ' '); if (g?.matches('.grup')) g.open = true; };
for (const a of $$('.konular a')) a.addEventListener('click', () => grupAc(a.hash.slice(1)));
grupAc(location.hash.slice(1));

// ---- deneme
const form = $('#basla'), alan = $('#sinav'), SURE = 45 * 60;
if (form) {
  let sn = null; // süren deneme
  const veri = {};
  const secili = (ad) => new FormData(form).get(ad);
  const yukle = async (no) => { const y = await fetch(`../assets/sorular/${no}.json`); if (!y.ok) throw new Error(y.status); return y.json(); };
  // başlat düğmesine yaklaşınca seçili deneme inmeye başlar
  const hazirla = () => { const n = secili('deneme'); return (veri[n] ??= yukle(n).catch((h) => { delete veri[n]; throw h; })); };
  $('.dugme', form).addEventListener('pointerenter', () => hazirla().catch(() => {}));

  const ac = () => { document.body.classList.add('sinavda'); alan.hidden = false; scrollTo(0, 0); };
  const kapat = () => { document.body.classList.remove('sinavda'); alan.hidden = true; clearInterval(sn?.saat); scrollTo(0, 0); $('.dugme', form).textContent = sn && !sn.bitti ? 'Denemeye devam et' : 'Denemeye başla'; };
  // geri tuşu denemeden çıkarır, sayfadan değil
  const git = () => { try { history.pushState({ sinav: 1 }, ''); } catch { /* önizlemede geçmiş kapalı olabilir */ } };
  const cik = () => { if (history.state?.sinav) history.back(); else kapat(); };
  addEventListener('popstate', () => { if (!alan.hidden) kapat(); });
  form.addEventListener('change', () => { if (sn && !sn.bitti) $('.dugme', form).textContent = sn.no === secili('deneme') && sn.mod === secili('mod') ? 'Denemeye devam et' : 'Yeni denemeye başla'; });

  const baslat = async () => {
    const no = secili('deneme'), mod = secili('mod'), b = $('.dugme', form), h = $('.hata', form);
    h.hidden = true; b.disabled = true;
    try {
      if (!sn || sn.bitti || sn.no !== no || sn.mod !== mod) { const sorular = await hazirla(); sn = { no, mod, sorular, cevap: sorular.map(() => null), i: 0, kalan: SURE, bitti: false }; }
      git(); ac(); kur();
    } catch (hata) { console.error(hata); h.hidden = false; } finally { b.disabled = false; }
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); baslat(); });

  const sureYaz = () => { const t = $('.sure', alan); if (t) { t.textContent = `${Math.floor(sn.kalan / 60)}:${String(sn.kalan % 60).padStart(2, '0')}`; t.classList.toggle('az', sn.kalan <= 300); } };

  /** Deneme ekranının iskeleti: üstte sayaç, ortada soru, altta ileri geri, yanda (telefonda alttan) soru listesi. */
  function kur() {
    const cikis = dugme('cik', '', cik); cikis.setAttribute('aria-label', 'Denemeden çık'); cikis.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16"/></svg>';
    const liste = dugme('liste-ac', 'Sorular', () => harita(true)); liste.setAttribute('aria-expanded', 'false');
    const ust = yap('div', 'sn-ust', cikis, yap('div', 'sn-no'), sn.mod === 'sinav' ? yap('div', 'sure') : yap('div', 'puan'), liste, yap('div', 'sn-cizgi', yap('i')));
    const kutular = yap('ol', '', ...sn.sorular.map((_, i) => yap('li', '', dugme('', `${i + 1}`, () => { sn.i = i; harita(false); ciz(); }))));
    const perde = yap('div', 'perde'); perde.onclick = () => harita(false);
    const yan = yap('aside', 'harita', yap('h2', '', `Deneme ${sn.no}`), yap('p', 'bos'), kutular, dugme('bitir', 'Denemeyi bitir', bitir), dugme('geri', 'Sorulara dön', () => harita(false)));
    alan.replaceChildren(ust, yap('div', 'sn-ic', yap('div', 'sn-soru'), yan), perde, yap('div', 'sn-alt', dugme('once', 'Önceki', () => { sn.i--; ciz(); }), dugme('dugme sonra', 'Sonraki', ileri)));
    clearInterval(sn.saat);
    if (sn.mod === 'sinav') { let son = Date.now(); sureYaz(); sn.saat = setInterval(() => { const s = Math.floor((Date.now() - son) / 1000); if (!s) return; son += s * 1000; sn.kalan = Math.max(0, sn.kalan - s); sureYaz(); if (!sn.kalan) bitir(); }, 250); }
    ciz();
  }
  const harita = (a) => { alan.classList.toggle('listede', a); $('.liste-ac', alan).setAttribute('aria-expanded', a); if (a) $('.harita .simdi button', alan)?.focus({ preventScroll: true }); };
  const ileri = () => { if (sn.i < 49) { sn.i++; ciz(); } else harita(true); };

  function ciz() {
    const { i, sorular, cevap, mod } = sn, k = $('.sn-soru', alan);
    k.innerHTML = sorular[i].h; k.prepend(yap('p', 'ders', DERS[sorular[i].ders]));
    const s = $('.sr', k), b = $$('.sk button', s);
    if (mod === 'sinav') $('details', s).remove();
    if (mod === 'calis' && cevap[i] !== null) goster(s, cevap[i]);
    else b.forEach((x, n) => {
      if (mod === 'sinav') x.setAttribute('aria-pressed', cevap[i] === n);
      x.onclick = () => { cevap[i] = n; if (mod === 'calis') goster(s, n); else b.forEach((y, m) => y.setAttribute('aria-pressed', m === n)); durum(); };
    });
    durum(); k.classList.remove('gel'); void k.offsetWidth; k.classList.add('gel'); scrollTo(0, 0);
  }
  function durum() {
    const { i, sorular, cevap, mod } = sn, dolu = cevap.filter((c) => c !== null).length, ok = (n) => cevap[n] === dogruSik(sorular[n]);
    $('.sn-no', alan).replaceChildren(yap('b', '', `${i + 1}`), ' / 50');
    $('.sn-cizgi i', alan).style.width = `${dolu * 2}%`;
    if (mod === 'calis') $('.puan', alan).textContent = `${cevap.filter((c, n) => c !== null && ok(n)).length} doğru`;
    $$('.harita li', alan).forEach((l, n) => { l.className = [n === i && 'simdi', cevap[n] !== null && (mod === 'calis' ? (ok(n) ? 'ok' : 'x') : 'dolu')].filter(Boolean).join(' '); $('button', l).setAttribute('aria-label', `Soru ${n + 1}${cevap[n] === null ? ', boş' : ''}`); });
    $('.bos', alan).textContent = dolu === 50 ? 'Bütün soruları cevapladın.' : `${50 - dolu} soru boş. Boş soru puan kazandırmaz.`;
    $('.once', alan).disabled = !i; $('.sonra', alan).textContent = i < 49 ? 'Sonraki' : 'Bitir';
  }
  const dogruSik = (s) => (s.d ??= +/data-dogru="(\d)"/.exec(s.h)[1]);

  function bitir() {
    clearInterval(sn.saat); sn.bitti = true; alan.classList.remove('listede');
    const { sorular, cevap, no } = sn, ok = sorular.map((s, i) => cevap[i] === dogruSik(s)), d = ok.filter(Boolean).length, bos = cevap.filter((c) => c === null).length, gecti = d >= 35;
    const koni = yap('img'); koni.src = `../assets/img/koni-${gecti ? 'sevincli' : 'dusunen'}.svg`; koni.alt = ''; koni.width = 124; koni.height = 134;
    const kart = yap('div', `sonuc ${gecti ? 'gecti' : 'kaldi'}`, yap('div', '', yap('h2', '', gecti ? 'Geçtin' : 'Bu kez olmadı'), yap('p', 'not', yap('b', '', `${d * 2}`), ' puan'), yap('p', '', gecti ? `${d} doğru yaptın. Geçmek için 35 doğru yetiyordu.` : `${d} doğru yaptın. Geçmek için ${35 - d} doğru daha gerekiyordu.`)), koni);
    const say = yap('dl', 'say3', ...[['Doğru', d], ['Yanlış', 50 - d - bos], ['Boş', bos]].map(([a, n]) => yap('div', '', yap('dt', '', a), yap('dd', '', `${n}`))));
    const ders = yap('ul', 'dagilim', ...Object.entries(DERS).map(([k, ad]) => { const l = sorular.map((s, i) => (s.ders === k ? ok[i] : null)).filter((x) => x !== null), n = l.filter(Boolean).length, e = yap('li', `d-${k}`, ad, yap('i'), yap('b', '', `${n} / ${l.length}`)); e.style.setProperty('--w', `${(n / l.length) * 100}%`); return e; }));
    const yeni = dugme('dugme', no < 5 ? `Deneme ${+no + 1} çöz` : 'Deneme 1 çöz', async () => {
      const n = no < 5 ? +no + 1 : 1; $(`[name=deneme][value="${n}"]`, form).checked = true;
      try { const s = await hazirla(); sn = { no: `${n}`, mod: secili('mod'), sorular: s, cevap: s.map(() => null), i: 0, kalan: SURE, bitti: false }; kur(); } catch { yeni.textContent = 'Yüklenemedi, yeniden dene'; }
    });
    const kapa = dugme('cizgili', 'Soru sayfasına dön', cik), ic = [kart, say, ders, yap('div', 'dugmeler', yeni, kapa)];
    const yan = sorular.map((s, i) => [s, i]).filter(([, i]) => !ok[i]);
    if (yan.length) {
      const l = yap('ol', 'srl');
      for (const [s, i] of yan) { const e = yap('li'); e.value = i + 1; e.innerHTML = s.h; const sr = $('.sr', e); goster(sr, cevap[i]); $('.aciklama', sr).removeAttribute('role'); sr.prepend(yap('p', 'kacinci', `Soru ${i + 1}`)); l.append(e); }
      ic.push(yap('h2', '', 'Kaçırdığın sorular'), l);
    }
    const u = $('.uygula').cloneNode(true); ic.push(u);
    alan.replaceChildren(yap('div', 'sn-son', ...ic)); scrollTo(0, 0);
    kart.tabIndex = -1; kart.focus({ preventScroll: true });
  }
}
