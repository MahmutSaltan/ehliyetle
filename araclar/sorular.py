"""Soru çözme sayfalarını (ehliyet-sinav-sorulari/) ve denemelerin verisini üretir. Kullanım (repo kökünde): python3 araclar/sorular.py
Sorular araclar/sorular.json dosyasındadır: konu grupları, her satırda bir soru. Uygulamadaki soru metinleriyle aynıdır.
250 soru, sınavdaki dağılımla (23 / 12 / 9 / 6) beş denemeye bölünür; aynı sorular ders sayfalarında konu konu durur."""
import html, json, pathlib, re

from blog import ALT, KURUM, R, SITE, bas, kirinti, ldjson

KLASOR = 'ehliyet-sinav-sorulari/'
GRUPLAR = json.loads((pathlib.Path(__file__).parent / 'sorular.json').read_text())
SORU = {s['id']: s for g in GRUPLAR for s in g['sorular']}
HARF = 'ABCD'
DENEME = 5
ALT = ALT.replace('<a href="./">Blog</a>', '<a href="./">Ehliyet sınav soruları</a></li><li><a href="../blog/">Blog</a>')
kacis = lambda s: html.escape(s, quote=False)

HAC = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="8" y="22" width="84" height="66" rx="16" fill="#e2463b"/><path d="M36 22v-6a8 8 0 0 1 8-8h12a8 8 0 0 1 8 8v6" fill="none" stroke="#9c231a" stroke-width="7"/><path d="M43 38h14v11h11v14H57v11H43V63H32V49h11z" fill="#fff"/></svg>'
DERSLER = {
    'trafik': dict(
        ad='Trafik ve çevre bilgisi', kisa='Trafik ve çevre', sinav=23, dosya='trafik-ve-cevre-bilgisi', simge=SORU['tc-e8-s-TT-2']['levha'],
        baslik='Trafik ve Çevre Bilgisi Soruları ve Cevapları', h1='Trafik ve çevre bilgisi soruları',
        aciklama='Levhalar, kavşakta geçiş hakkı, hız, park ve alkol soruları. Ehliyet sınavına hazırlık için 115 trafik sorusu, cevapları ve kısa açıklamalarıyla ücretsiz.',
        giris='Sınavdaki 50 sorunun 23’ü bu dersten gelir. Şıkka dokun, doğrusunu ve nedenini hemen gör.'),
    'ilk-yardim': dict(
        ad='İlk yardım bilgisi', kisa='İlk yardım', sinav=12, dosya='ilk-yardim', simge=HAC,
        baslik='Ehliyet İlk Yardım Soruları ve Cevapları', h1='İlk yardım soruları',
        aciklama='Temel yaşam desteği, kanama, şok, kırık ve taşıma soruları. Ehliyet sınavına hazırlık için 60 ilk yardım sorusu, cevapları ve kısa açıklamalarıyla ücretsiz.',
        giris='Sınavdaki 50 sorunun 12’si bu dersten gelir. Sayılar ve sıralamalar çok sorulur, açıklamaları atlama.'),
    'motor': dict(
        ad='Araç tekniği', kisa='Araç tekniği', sinav=9, dosya='arac-teknigi', simge=SORU['at-b2-p1']['cizim'],
        baslik='Araç Tekniği (Motor) Soruları ve Cevapları', h1='Araç tekniği soruları',
        aciklama='İkaz lambaları, motor parçaları, bakım ve arıza soruları. Ehliyet sınavına hazırlık için 45 araç tekniği (motor) sorusu, cevapları ve açıklamalarıyla ücretsiz.',
        giris='Sınavdaki 50 sorunun 9’u bu dersten gelir. Eski adıyla motor dersi. Önce ikaz lambalarını tanı.'),
    'adap': dict(
        ad='Trafik adabı', kisa='Trafik adabı', sinav=6, dosya='trafik-adabi', simge='<img src="../assets/img/koni-sevincli.svg" alt="" width="124" height="134" loading="lazy">',
        baslik='Trafik Adabı Soruları ve Cevapları', h1='Trafik adabı soruları',
        aciklama='Empati, hoşgörü, öfke kontrolü ve sosyal baskı soruları. Ehliyet sınavına hazırlık için 30 trafik adabı sorusu, cevapları ve kısa açıklamalarıyla ücretsiz.',
        giris='Sınavdaki 50 sorunun 6’sı bu dersten gelir. Kavramların adını bilirsen kolay puan kazandırır.'),
}


def cizim(svg, sinif):
    # resmin adı cevabı ele vermesin diye genel bir ad okunur
    return f'<div class="{sinif}">' + svg.replace('<svg ', '<svg role="img" aria-label="Sorunun resmi" ', 1) + '</div>'


def metin(t):
    """Maddeli sorularda I, II, III satırları ayrı bir liste olur."""
    ic, madde = '', []

    def bosalt():
        nonlocal ic
        if madde:
            ic += '<ul class="madde">' + ''.join(f'<li><b>{n}</b><span>{kacis(m)}</span></li>' for n, m in madde) + '</ul>'
            madde.clear()

    for s in filter(None, map(str.strip, t.split('\n'))):
        m = re.match(r'(I{1,3}|IV)\.\s+(.*)', s)
        if m:
            madde.append(m.groups())
        else:
            bosalt()
            ic += f'<p>{kacis(s)}</p>'
    bosalt()
    return ic


def soru(s, etiket='li', ust=''):
    resimli = s.get('sikcizim')
    kafa = metin(s['metin'])
    if s.get('levha'):
        kafa = f'<div class="yan">{cizim(s["levha"], "levha")}<div>{kafa}</div></div>'
    elif s.get('cizim'):
        kafa = cizim(s['cizim'], 'cizim') + kafa
    siklar = ''.join(
        f'<button type="button"><i>{HARF[i]}</i>' + (f'<span class="r" aria-hidden="true">{resimli[i]}</span><span class="ad">{kacis(o)}</span>' if resimli else f'<span>{kacis(o)}</span>') + '</button>'
        for i, o in enumerate(s['siklar']))
    return f'<{etiket} class="sr" data-dogru="{s["dogru"]}">{ust}<div class="sm">{kafa}</div><div class="sk{" resimli" if resimli else ""}">{siklar}</div><details><summary>Cevabı gör</summary><p><b>Doğru cevap {HARF[s["dogru"]]}.</b> {kacis(s["aciklama"])}</p></details></{etiket}>'


def denemeler():
    """Her dersin soruları konu sırasıyla beşe dağıtılır; böylece her denemede her konudan soru olur."""
    d = [[] for _ in range(DENEME)]
    for k, ders in DERSLER.items():
        hepsi = [s for g in GRUPLAR if g['ders'] == k for s in g['sorular']]
        assert len(hepsi) == ders['sinav'] * DENEME, (k, len(hepsi))
        for i, s in enumerate(hepsi):
            d[i % DENEME].append({'ders': k, 'h': soru(s, 'div')})
    return d


def ders_kartlari(haric=None):
    ic = ''
    for k, d in DERSLER.items():
        if k == haric:
            continue
        konular = [g['baslik'] for g in GRUPLAR if g['ders'] == k]
        ic += f'<li class="dk-{k}"><a href="{d["dosya"]}.html"><span class="simge" aria-hidden="true">{d["simge"]}</span><h3>{d["ad"]}</h3><p>{d["sinav"] * DENEME} soru, {len(konular)} konu</p></a></li>'
    return f'<ul class="ders-kart{" uclu" if haric else ""}">{ic}</ul>'


UYGULA = '''<aside class="uygula"><div>
  <img src="../assets/img/koni-sevincli.svg" alt="" width="124" height="134" loading="lazy">
  <div><h2>Devamı uygulamada</h2><p>Ehliyetle’de 1.100’den fazla açıklamalı soru, 115 kısa ders ve 164 levha var. Uygulama yanlışlarını aklında tutar, sana yeniden sorar. Yakında App Store ve Google Play’de.</p><a class="dugme" href="../">Uygulamaya göz at</a></div>
</div></aside>
'''
BASLIK = lambda h1, p, img, konum='': f'''<div class="baslik soru-bas"><div class="ic">
  <div>{konum}<h1>{h1}</h1><p>{p}</p></div>
  <img src="../assets/img/{img}.svg" alt="" width="124" height="134">
</div></div>
'''


def ders_sayfasi(k):
    d = DERSLER[k]
    gruplar = [g for g in GRUPLAR if g['ders'] == k]
    yol = KLASOR + d['dosya'] + '.html'
    veri = [{'@type': 'WebPage', '@id': SITE + yol, 'name': d['h1'], 'description': d['aciklama'], 'inLanguage': 'tr-TR', 'isPartOf': {'@id': SITE + '#site'}, 'publisher': KURUM},
            kirinti(('Ehliyetle', ''), ('Ehliyet sınav soruları', KLASOR), (d['h1'], yol))]
    konum = '<nav class="konum" aria-label="Konum"><a href="../">Ehliyetle</a><a href="./">Soru çöz</a></nav>'
    ic = ''.join(f'<details class="grup" id="{g["ad"]}"{" open" if i == 0 else ""}><summary><h2>{g["baslik"]}</h2><span class="say">{len(g["sorular"])} soru</span></summary><ol class="srl">{"".join(soru(s) for s in g["sorular"])}</ol></details>\n' for i, g in enumerate(gruplar))
    konular = '<nav class="konular" aria-label="Konular"><ol>' + ''.join(f'<li><a href="#{g["ad"]}">{g["baslik"]}</a></li>' for g in gruplar) + '</ol></nav>'
    return bas(d['baslik'] + ' · Ehliyetle', d['aciklama'], yol, 'assets/img/paylasim.jpg', 'Ehliyetle, ehliyet sınavına hazırlık', ldjson(*veri), 'true', 'website', 'soru-sayfa') + f'''<main id="icerik">
{BASLIK(d["h1"], d["giris"], "koni-dusunen", konum)}<section class="ders-ic">
{konular}
{ic}</section>
<section class="band acik-band"><div class="ic">
  <h2>Diğer dersler</h2>
  {ders_kartlari(k)}
  <p class="deneme-git"><a class="dugme" href="./">50 soruluk deneme çöz</a></p>
</div></section>
{UYGULA}</main>
<output class="ilerle" hidden aria-live="off"></output>
''' + ALT


ORNEK = [
    ('tc-e10-s-TT-41a', 'Levha sorusu', 'Önce şekle ve renge bak. Üçgen uyarır, kırmızı daire yasaklar, mavi daire zorunluluk bildirir.'),
    ('iy-3b-x3', 'Maddeli soru', 'Maddeleri tek tek doğru ya da yanlış diye ayır, şıklara sonra bak.'),
    ('tc-h2-p7', 'Kavşak çizimi', 'Önce ışığa ve levhaya bak. Sağdan gelen kuralı ancak ikisi de yoksa işler.'),
    ('at-b2-p3', 'İkaz lambası', 'Rengi yol gösterir. Kırmızı “hemen dur”, sarı “kontrol ettir” demektir.'),
]
SSS = [
    ('Bu sorular çıkmış sorular mı?', 'Hayır. Sorular sınav müfredatına göre özgün olarak hazırlandı ve sınavın biçimine uyar. e-Sınav soruları yayımlanmıyor, “dün çıkan sorular” diye dolaşan listeler resmî değildir.'),
    ('Kaç yanlışla sınavı geçerim?', 'En fazla 15 yanlışla. Her doğru 2 puan, geçme notu 70, yani en az 35 doğru gerekir. Yanlışlar doğruları götürmez ama boş soru da puan kazandırmaz. Ayrıntısı <a href="../blog/ehliyet-sinavi-kac-soru.html">sınav kuralları yazımızda</a>.'),
    ('Soru çözmek ücretli mi?', 'Hayır. Bu sayfalardaki 250 soru ücretsizdir ve üyelik istemez.'),
    ('Cevaplarım kaydediliyor mu?', 'Hayır. Cevapların yalnızca açık olan sayfada durur. Sayfayı kapatınca silinir.'),
]


def ana():
    acik = 'Ehliyet sınavı gibi 50 soru, 45 dakika. Beş ücretsiz deneme ve derslere göre 250 ehliyet sınav sorusu, cevapları ve kısa açıklamalarıyla. Üyelik gerekmez.'
    veri = [{'@type': 'WebPage', '@id': SITE + KLASOR, 'name': 'Ehliyet sınav soruları', 'description': acik, 'url': SITE + KLASOR, 'inLanguage': 'tr-TR', 'isPartOf': {'@id': SITE + '#site'}, 'publisher': KURUM},
            kirinti(('Ehliyetle', ''), ('Ehliyet sınav soruları', KLASOR))]
    deneme = ''.join(f'<label><input type="radio" name="deneme" value="{i}"{" checked" if i == 1 else ""}><span>{i}</span></label>' for i in range(1, DENEME + 1))
    dagilim = ''.join(f'<li class="d-{k}" style="--w:{d["sinav"] / 23 * 100:.0f}%">{d["kisa"]}<i></i><b>{d["sinav"]}</b></li>' for k, d in DERSLER.items())
    ornek = ''.join(f'<li><h3>{ad}</h3><p>{ipucu}</p>{soru(SORU[i], "div")}</li>' for i, ad, ipucu in ORNEK)
    sss = ''.join(f'<details><summary>{s}</summary><p>{c}</p></details>' for s, c in SSS)
    return bas('Ehliyet Sınav Soruları 2027: Ücretsiz Deneme Çöz · Ehliyetle', acik, KLASOR, 'assets/img/paylasim.jpg', 'Ehliyetle, ehliyet sınavına hazırlık', ldjson(*veri), 'page', 'website', 'soru-sayfa') + f'''<main id="icerik">
{BASLIK("Ehliyet sınav soruları", "Gerçek sınav gibi 50 soru çöz, puanını gör. Ücretsiz, üyelik istemez.", "koni")}<section class="basla-band"><div class="ic">
  <form class="basla" id="basla">
    <h2>Deneme çöz</h2>
    <fieldset class="no"><legend>Hangi deneme?</legend><div>{deneme}</div></fieldset>
    <fieldset class="mod"><legend>Nasıl çözmek istersin?</legend><div>
      <label><input type="radio" name="mod" value="sinav" checked><span><b>Sınav gibi</b>45 dakika süre işler, doğrular en sonda açılır.</span></label>
      <label><input type="radio" name="mod" value="calis"><span><b>Öğrenerek</b>Süre yok, her cevabın açıklaması hemen çıkar.</span></label>
    </div></fieldset>
    <button class="dugme" type="submit">Denemeye başla</button>
    <p class="hata" role="alert" hidden>Sorular yüklenemedi. Bağlantını kontrol edip yeniden dene.</p>
    <noscript><p>Deneme için tarayıcında JavaScript açık olmalı. Soruları aşağıdaki ders sayfalarında da okuyabilirsin.</p></noscript>
  </form>
  <div class="bilgi">
    <dl><div><dt>soru</dt><dd>50</dd></div><div><dt>dakika</dt><dd>45</dd></div><div><dt>doğruyla geçersin</dt><dd>35</dd></div></dl>
    <ul class="dagilim">{dagilim}</ul>
  </div>
</div></section>
<section class="band acik-band"><div class="ic">
  <h2>Derse göre çöz</h2>
  {ders_kartlari()}
</div></section>
<section class="band"><div class="ic">
  <h2>Sınavda nasıl sorular çıkar?</h2>
  <ul class="ornek">{ornek}</ul>
</div></section>
<section class="band acik-band sss-band"><div class="ic">
  <h2>Merak edilenler</h2>
  <div class="sorular">{sss}</div>
</div></section>
{UYGULA}</main>
<section class="sinav" id="sinav" aria-label="Deneme sınavı" hidden></section>
''' + ALT


if __name__ == '__main__':
    assert len(SORU) == 250
    for s in SORU.values():
        assert len(s['siklar']) == 4 == len(set(s['siklar'])) and 0 <= s['dogru'] < 4 and s['aciklama'], s['id']
    for d in DERSLER.values():
        assert len(d['baslik']) <= 50 and 110 <= len(d['aciklama']) <= 160, (d['ad'], len(d['baslik']), len(d['aciklama']))
    (R / KLASOR).mkdir(exist_ok=True)
    (R / KLASOR / 'index.html').write_text(ana())
    for k, d in DERSLER.items():
        (R / KLASOR / (d['dosya'] + '.html')).write_text(ders_sayfasi(k))
    veri = R / 'assets/sorular'
    veri.mkdir(exist_ok=True)
    for i, d in enumerate(denemeler(), 1):
        assert len(d) == 50
        (veri / f'{i}.json').write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
    print('5 sayfa,', DENEME, 'deneme')
