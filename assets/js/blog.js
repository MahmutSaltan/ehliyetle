// Blog yazılarındaki denenebilir parçalar. Yazı bu dosya olmadan da eksiksiz okunur.
import './menu.js';

const yap = (ad, ...ic) => { const e = document.createElement(ad); e.append(...ic); return e; };
const dugme = (yazi, tikla) => { const b = yap('button', yazi); b.type = 'button'; b.onclick = tikla; return b; };
/** Sürgü + eksi/artı düğmeleri. */
const surgu = (p, degis) => {
  const a = p.querySelector('.ayar'), r = a.querySelector('input'); a.hidden = false;
  const yaz = () => { r.style.setProperty('--o', ((r.value - r.min) / (r.max - r.min)) * 100 + '%'); degis(+r.value); };
  r.addEventListener('input', yaz);
  for (const b of a.querySelectorAll('[data-ad]')) b.onclick = () => { r.value = +r.value + +b.dataset.ad; yaz(); };
  yaz(); return { r, yaz };
};
const karistir = (d) => { for (let i = d.length; i > 1;) { const j = Math.floor(Math.random() * i--); [d[i], d[j]] = [d[j], d[i]]; } return d; };

const PARCA = {
  evrak(p) {
    const s = p.querySelector('.sayac'), kutular = [...p.querySelectorAll('input')];
    const say = () => { const g = kutular.filter((k) => !k.closest('li').hidden); s.textContent = `${g.filter((k) => k.checked).length} / ${g.length} hazır`; };
    p.querySelector('.secim').hidden = false;
    for (const b of p.querySelectorAll('[data-ac]')) {
      const l = p.querySelector(`[data-kosul=${b.dataset.ac}]`); l.hidden = true;
      b.onclick = () => { l.hidden = !l.hidden; b.setAttribute('aria-pressed', !l.hidden); say(); };
    }
    p.addEventListener('change', say); say();
  },
  adaylik(p) {
    const g = p.querySelector('input'), o = p.querySelector('output'), c = p.querySelector('.cizgi'), GUN = 864e5;
    const uzun = (t) => t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    g.addEventListener('input', () => {
      if (!g.value || g.value < '1950') return;
      const b = new Date(g.value), s = new Date(b); s.setUTCFullYear(s.getUTCFullYear() + 2);
      const n = new Date(), bugun = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()), kalan = Math.round((s - bugun) / GUN);
      c.style.setProperty('--o', Math.min(100, Math.max(0, ((bugun - b) / (s - b)) * 100)) + '%');
      o.textContent = kalan > 0 ? `${uzun(s)} günü bitiyor. ${kalan} gün kaldı.` : `${uzun(s)} günü bitti. Artık aday sürücü değilsin.`;
    });
  },
  puan(p) {
    const k = p.querySelector('.kutucuk'), y = p.querySelector('.yanlis'), s = p.querySelector('.sonuc');
    k.append(...Array.from({ length: 50 }, () => yap('i')));
    surgu(p, (n) => {
      y.textContent = n; [...k.children].forEach((e, i) => e.classList.toggle('y', i >= 50 - n));
      const ok = n <= 15; s.replaceChildren(yap('b', `${100 - 2 * n} puan`), ok ? ' Geçtin' : ' Kaldın'); s.classList.toggle('kaldi', !ok);
    });
  },
  yas(p) {
    const d = p.querySelector('.deger'), s = p.querySelector('.sayac'), l = [...p.querySelectorAll('[data-yas]')];
    surgu(p, (n) => {
      d.textContent = n; let v = 0; for (const e of l) { const a = n >= e.dataset.yas; e.classList.toggle('var', a); v += a; }
      s.textContent = v ? `${l.length} sınıftan ${v} tanesine yaşın yetiyor` : 'Henüz hiçbirine yaşın yetmiyor';
    });
  },
  hata(p) {
    const s = p.querySelector('.sonuc'), l = [...p.querySelectorAll('.sayaclar li')], n = l.map(() => 0), o = l.map(() => yap('output', '0'));
    const yaz = () => {
      o.forEach((e, i) => { e.textContent = n[i]; });
      const i = l.findIndex((e, i) => n[i] >= e.dataset.sinir), t = n.some(Boolean);
      s.classList.toggle('kaldi', i >= 0); s.replaceChildren(yap('b', i >= 0 ? 'Kaldın' : t ? 'Sınav sürüyor' : 'Hata yok'), i >= 0 ? `, ${l[i].dataset.sinir} ${l[i].firstElementChild.textContent.toLocaleLowerCase('tr')} hata oldu` : t ? ', dikkatli devam et' : '');
    };
    l.forEach((e, i) => {
      const ad = e.firstElementChild.textContent.toLocaleLowerCase('tr'), b = (yazi, ek, a) => { const d = dugme(yazi, () => { n[i] = Math.max(0, n[i] + ek); yaz(); }); d.setAttribute('aria-label', `${ad} hata ${a}`); return d; };
      e.append(yap('div', b('−', -1, 'azalt'), o[i], b('+', 1, 'ekle')));
    });
  },
  levha(p) {
    const alan = p.querySelector('.levha-soru'), s = p.querySelector('.sayac');
    const gruplar = [...document.querySelectorAll('[data-ikili]')].map((g) => [...g.querySelectorAll('figure')].map((f) => ({ src: f.querySelector('img').getAttribute('src'), ad: f.querySelector('b').textContent })));
    let sira = [], dogru = 0, no = 0;
    const basla = () => { sira = karistir(gruplar.map((g) => ({ g, q: g[Math.floor(Math.random() * g.length)] }))); dogru = no = 0; sor(); };
    const sor = () => {
      const { g, q } = sira[no], im = yap('img'); im.src = q.src; im.alt = 'Adını bulacağın levha'; im.width = 121; im.height = 120;
      s.textContent = `${no + 1} / ${sira.length}`;
      const k = yap('div'); k.className = 'siklar';
      k.append(...karistir([...g]).map((a) => { const b = dugme(a.ad, () => {
        const ok = a === q; dogru += ok; b.classList.add(ok ? 'dogru' : 'yanlis');
        for (const e of k.children) { e.disabled = true; if (e.textContent === q.ad) e.classList.add('dogru'); }
        no++; const i = dugme(no < sira.length ? 'Sıradaki' : 'Sonucu gör', no < sira.length ? sor : bitir); i.className = 'ileri'; alan.append(i); i.focus({ preventScroll: true });
      }); return b; }));
      alan.replaceChildren(im, k);
    };
    const bitir = () => { s.textContent = `${dogru} / ${sira.length} doğru`; const i = dugme('Yeniden dene', basla); i.className = 'ileri'; alan.replaceChildren(yap('p', dogru === sira.length ? 'Hepsi doğru. Bu levhalar artık karışmaz.' : 'Kaçırdıklarının farkına aşağıda bir kez daha bak.'), i); i.focus({ preventScroll: true }); };
    basla();
  },
  test(p) {
    for (const l of p.children) {
      const u = l.querySelector('ul'), d = l.querySelector('details'), c = +l.dataset.dogru, a = yap('div'); a.className = 'aciklama'; a.setAttribute('aria-live', 'polite');
      u.className = 'siklar';
      [...u.children].forEach((e, i) => { const b = dugme(e.textContent, () => {
        [...u.querySelectorAll('button')].forEach((x, j) => { x.disabled = true; if (j === c) x.classList.add('dogru'); }); if (i !== c) b.classList.add('yanlis');
        a.replaceChildren(yap('b', i === c ? 'Doğru. ' : 'Yanlış. '), d.querySelector('p').textContent); d.remove();
      }); e.replaceChildren(b); });
      l.append(a);
    }
  },
  async park(p) {
    const { parkYeri, tekerIzi, GERI } = await import('./park.js');
    const oto = p.querySelector('.oto'), iz = p.querySelector('.iz'), dir = p.querySelector('.dir g'), ad = p.querySelector('.dir span'), adim = [...p.querySelectorAll('[data-u]')], oynat = p.querySelector('.oynat');
    // kuşbakışı çizimde ileri = sağ, yolun sağı = aşağı
    const { r, yaz } = surgu(p, (v) => {
      const u = v / 1000, k = parkYeri(u), sag = -k.teker / 0.574;
      oto.setAttribute('transform', `translate(${k.s.toFixed(3)} ${k.x.toFixed(3)}) rotate(${(90 - k.aci * 57.296).toFixed(2)}) translate(-1.193 -2.385)`);
      const t = Math.min(1, u / GERI), son = t * t * (3 - 2 * t); let d = '';
      for (const yan of [-1, 1]) for (let i = 0; i <= 40; i++) { const [x, s] = tekerIzi((i / 40) * son, yan); d += `${i ? 'L' : 'M'}${s.toFixed(2)} ${x.toFixed(2)}`; }
      iz.setAttribute('d', u ? d : '');
      dir.setAttribute('transform', `rotate(${(sag * 200).toFixed(1)} 24 24)`); ad.textContent = sag > 0.15 ? 'Sağa' : sag < -0.15 ? 'Sola' : 'Düz';
      const i = adim.findLastIndex((e) => u >= +e.dataset.u - 1e-6); adim.forEach((e, j) => { e.classList.toggle('simdi', j === i); if (j === i) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
    });
    let kare = 0;
    const dur = () => { cancelAnimationFrame(kare); kare = 0; oynat.setAttribute('aria-label', 'Oynat'); };
    const oyna = (son) => {
      dur(); oynat.setAttribute('aria-label', 'Durdur'); let once = 0;
      const f = (t) => { if (once) { r.value = Math.min(son, +r.value + Math.max(1, Math.round((t - once) / 9))); yaz(); } once = t; if (+r.value >= son) dur(); else kare = requestAnimationFrame(f); };
      kare = requestAnimationFrame(f);
    };
    oynat.onclick = () => { if (kare) return dur(); if (+r.value >= 1000) r.value = 0; oyna(1000); };
    r.addEventListener('pointerdown', dur);
    // adıma dokununca o adım oynar
    adim.forEach((e, i) => { e.onclick = () => { r.value = e.dataset.u * 1000; yaz(); oyna(i + 1 < adim.length ? adim[i + 1].dataset.u * 1000 - 1 : 1000); }; });
    const s = yap('div'), sec = (yazi, a) => { const b = dugme(yazi, () => { p.classList.toggle('araba', a); for (const x of s.children) x.setAttribute('aria-pressed', x === b); }); b.setAttribute('aria-pressed', !a); return b; };
    s.className = 'secim'; s.append(sec('Sınavdaki koniler', false), sec('Sokaktaki araçlar', true)); p.prepend(s);
    p.classList.add('calisir');
    // ilk görüldüğünde bir kez kendiliğinden oynar
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) new IntersectionObserver((g, o) => { if (g[0].isIntersecting) { o.disconnect(); if (+r.value === 0) oyna(1000); } }, { threshold: 0.8 }).observe(p.querySelector('.sahne'));
  },
};
for (const p of document.querySelectorAll('[data-parca]')) PARCA[p.dataset.parca](p);
