"""Blog sayfalarını ve site haritasını üretir. Kullanım (repo kökünde): python3 araclar/blog.py
Yazılar araclar/blog/<adres>.html dosyalarındadır: üstte "anahtar: değer" satırları, --- çizgisi, altında yazının HTML'i.
Özel bloklar:
  <!--sss-->      S: soru / C: cevap satırları. Sayfada açılır liste, arama motoru için FAQPage olur.
  <!--kaynak-->   "- Ad | adres" satırları.
h2 başlıklarına adres (id) ve "Bu yazıda" listesi kendiliğinden eklenir."""
import datetime, html, json, pathlib, re

R = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://ehliyetle.com/'
AYLAR = 'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split()
# Elle yazılan sayfalar ve son değiştikleri gün: site haritası için
SAYFALAR = {'': '2026-12-27', **{'ehliyet-sinav-sorulari/' + s: '2026-12-27' for s in ('', 'trafik-ve-cevre-bilgisi.html', 'ilk-yardim.html', 'arac-teknigi.html', 'trafik-adabi.html')}, 'kurslar.html': '2026-12-27', 'destek.html': '2026-12-27', 'gizlilik.html': '2026-12-27', 'kvkk.html': '2026-12-27', 'acik-riza.html': '2026-12-27', 'kosullar.html': '2026-12-27'}
KURUM = {'@type': 'Organization', '@id': SITE + '#kurum', 'name': 'Ehliyetle', 'url': SITE, 'logo': {'@type': 'ImageObject', 'url': SITE + 'assets/img/ikon-180.png', 'width': 180, 'height': 180}}


def tarih(g):
    d = datetime.date.fromisoformat(g)
    return f'{d.day} {AYLAR[d.month - 1]} {d.year}'


def adres(s):
    s = html.unescape(re.sub(r'<[^>]+>', '', s)).replace('İ', 'i').replace('I', 'ı').lower()
    return re.sub(r'[^a-z0-9]+', '-', s.translate(str.maketrans('çğıöşüâî', 'cgiosuai'))).strip('-')


duz = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()
nitelik = lambda s: html.escape(s, quote=True)
ldjson = lambda *g: '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@graph': list(g)}, ensure_ascii=False, separators=(',', ':')) + '</script>'


def kirinti(*p):
    return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': a, 'item': SITE + u} for i, (a, u) in enumerate(p)]}


def bas(baslik, aciklama, yol, resim, resim_alt, ek, simdi, tur='article', bolum='blog'):
    # bolum: sayfanın klasörü; menüdeki kendi bağlantısı "./" olur, css ve js dosyası da oradan seçilir
    blog = bolum == 'blog'
    ek_css = '' if blog else '<link rel="stylesheet" href="../assets/sorular.css">'
    ek_js = 'blog' if blog else 'sorular'
    m_soru = '<a href="../ehliyet-sinav-sorulari/">' if blog else f'<a aria-current="{simdi}" href="./">'
    m_blog = f'<a aria-current="{simdi}" href="./">' if blog else '<a href="../blog/">'
    return f'''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="{SITE}{yol}">
<title>{baslik}</title>
<meta name="description" content="{nitelik(aciklama)}">
<meta name="robots" content="max-image-preview:large">
<meta name="theme-color" content="#0a6b47">
<meta property="og:type" content="{tur}"><meta property="og:site_name" content="Ehliyetle"><meta property="og:locale" content="tr_TR"><meta property="og:url" content="{SITE}{yol}">
<meta property="og:title" content="{nitelik(baslik.replace(' · Ehliyetle', ''))}"><meta property="og:description" content="{nitelik(aciklama)}">
<meta property="og:image" content="{SITE}{resim}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{nitelik(resim_alt)}"><meta name="twitter:card" content="summary_large_image">
{ek}
<link rel="icon" href="../assets/img/koni.svg" type="image/svg+xml"><link rel="icon" href="../favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="../assets/img/ikon-180.png">
<link rel="preload" href="../assets/fonts/sora-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../assets/site.css"><link rel="stylesheet" href="../assets/blog.css">{ek_css}
<script type="module" src="../assets/js/{ek_js}.js"></script>
</head>
<body class="metin {bolum}">
<a class="atla" href="#icerik">İçeriğe geç</a>
<header class="ust ic-sayfa" id="ust">
  <a class="marka" href="../" aria-label="Ehliyetle ana sayfa"><img src="../assets/img/koni.svg" alt="" width="30" height="33">ehliyetle</a>
  <button class="ac" id="ac" aria-expanded="false" aria-controls="menu" aria-label="Menü"><i></i><i></i></button>
  <nav id="menu" aria-label="Ana menü">
    <a href="../#dersler">Uygulama</a>
    {m_soru}Soru çöz</a>
    <a href="../kurslar.html">Sürücü kursları</a>
    {m_blog}Blog</a>
    <a href="../#sss">SSS</a>
    <a href="../destek.html">Destek</a>
    <div class="yasal">
      <button aria-expanded="false" aria-controls="yasal">Yasal <svg viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 1.8 6 6.2l4.5-4.4"/></svg></button>
      <ul id="yasal">
        <li><a href="../gizlilik.html">Gizlilik Politikası</a></li>
        <li><a href="../kvkk.html">KVKK Aydınlatma Metni</a></li>
        <li><a href="../acik-riza.html">Açık Rıza Metni</a></li>
        <li><a href="../kosullar.html">Kullanım Koşulları</a></li>
      </ul>
    </div>
  </nav>
</header>
'''


ALT = '''<footer class="alt"><div class="ic">
  <div class="cols">
    <p>Yakında App Store ve Google Play’de.</p>
    <div><h2>Ehliyetle</h2><ul><li><a href="../">Ana sayfa</a></li><li><a href="../kurslar.html">Sürücü kursları</a></li><li><a href="./">Blog</a></li><li><a href="../destek.html">Destek ve iletişim</a></li></ul></div>
    <div><h2>Yasal</h2><ul><li><a href="../gizlilik.html">Gizlilik Politikası</a></li><li><a href="../kvkk.html">KVKK Aydınlatma Metni</a></li><li><a href="../acik-riza.html">Açık Rıza Metni</a></li><li><a href="../kosullar.html">Kullanım Koşulları</a></li></ul></div>
  </div>
  <div class="dev" aria-hidden="true">ehliyetle</div>
  <div class="kucuk"><p>Ehliyetle, bağımsız bir eğitim uygulamasıdır. T.C. Milli Eğitim Bakanlığı veya herhangi bir resmi kurumla bağlantısı yoktur.</p><p>App Store, iPhone ve iPad, Apple Inc.’in ABD’de ve diğer ülkelerde kayıtlı markalarıdır. Google Play, Google LLC’nin markasıdır. © 2026 Ehliyetle</p></div>
</div></footer>
</body>
</html>
'''


def oku(p):
    ust, govde = p.read_text().split('\n---\n', 1)
    y = dict(re.split(r':\s*', s, maxsplit=1) for s in ust.strip().splitlines())
    y.update(ad=p.stem, govde=govde.strip(), yol=f'blog/{p.stem}.html', resim=f'assets/img/blog/{p.stem}')
    y.setdefault('guncel', y['tarih'])
    return y


def resim(y, sinif, tembel=True):
    # telefona 800, bilgisayara 1200, yazı başındaki büyük kapakta keskin ekrana 2000 piksellik görüntü iner
    k = '../' + y['resim']
    ek = 'alt="" width="1200" height="630" loading="lazy"' if tembel else f'srcset="{k}-2000.webp 2x" alt="{nitelik(y["kapak"])}" width="1200" height="630" fetchpriority="high"'
    return f'<picture><source media="(max-width:680px)" srcset="{k}-800.webp"><img src="{k}-1200.webp" {ek}></picture>'


def kart(y, h):
    return f'<li><a href="{y["ad"]}.html">{resim(y, "")}<{h}>{y["kart"]}</{h}><p>{y["ozet"]}</p></a></li>'


def yazi(y, hepsi):
    g, sorular = y['govde'], []

    def sss(m):
        for s, c in re.findall(r'^S:\s*(.+?)\nC:\s*(.+?)$', m[1], re.M):
            sorular.append((s, c))
        return '<h2>Sık sorulan sorular</h2>\n<div class="sorular">\n' + '\n'.join(f'<details><summary>{s}</summary><p>{c}</p></details>' for s, c in sorular) + '\n</div>'

    def kaynak(m):
        return '<div class="kaynaklar"><h2 data-listesiz>Resmî kaynaklar</h2><ul>' + ''.join(f'<li><a href="{u.strip()}" rel="noopener">{a.strip()}</a></li>' for a, u in (s[2:].rsplit('|', 1) for s in m[1].strip().splitlines())) + '</ul></div>'

    g = re.sub(r'<!--sss-->\n(.*?)\n<!--/sss-->', sss, g, flags=re.S)
    g = re.sub(r'<!--kaynak-->\n(.*?)\n<!--/kaynak-->', kaynak, g, flags=re.S)
    liste = []

    def h2(m):
        n, ic = m[1], m[2]
        if 'data-listesiz' in n:
            return f'<h2>{ic}</h2>'
        k = re.search(r'data-kisa="([^"]+)"', n)
        i = adres(ic)
        liste.append((i, k[1] if k else ic))
        return f'<h2 id="{i}">{ic}</h2>'

    g = re.sub(r'<h2([^>]*)>(.*?)</h2>', h2, g)
    ic = '<nav class="icindekiler" aria-label="Bu yazıda"><p>Bu yazıda</p><ol>' + ''.join(f'<li><a href="#{i}">{a}</a></li>' for i, a in liste) + '</ol></nav>'
    assert '<!--liste-->' in g, y['ad']
    g = g.replace('<!--liste-->', ic)
    ilgili = [next(o for o in hepsi if o['ad'] == a.strip()) for a in y['ilgili'].split(',')]
    veri = [{'@type': 'BlogPosting', '@id': SITE + y['yol'] + '#yazi', 'headline': y['h1'], 'description': y['aciklama'], 'image': [SITE + y['resim'] + '.jpg'], 'datePublished': y['tarih'] + 'T09:00:00+03:00', 'dateModified': y['guncel'] + 'T09:00:00+03:00', 'inLanguage': 'tr-TR', 'mainEntityOfPage': SITE + y['yol'], 'isPartOf': {'@type': 'Blog', '@id': SITE + 'blog/#blog', 'name': 'Ehliyetle Blog'}, 'author': KURUM, 'publisher': {'@id': SITE + '#kurum'}},
            kirinti(('Ehliyetle', ''), ('Blog', 'blog/'), (y['h1'], y['yol']))]
    if sorular:
        veri.append({'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': duz(s), 'acceptedAnswer': {'@type': 'Answer', 'text': duz(c)}} for s, c in sorular]})
    return bas(y['baslik'] + ' · Ehliyetle', y['aciklama'], y['yol'], y['resim'] + '.jpg', y['kapak'], ldjson(*veri), 'true') + f'''<main id="icerik">
<div class="baslik yazi-bas"><div class="ic">
  <nav class="konum" aria-label="Konum"><a href="../">Ehliyetle</a><a href="./">Blog</a></nav>
  <h1>{y["h1"]}</h1>
  <p>{y["giris"]}</p>
</div></div>
<figure class="kapak">{resim(y, "", False)}</figure>
<article class="govde yazi-govde">
<p class="guncel">Güncellendi: <time datetime="{y["guncel"]}">{tarih(y["guncel"])}</time></p>
{g}
</article>
<aside class="uygula"><div>
  <img src="../assets/img/koni-sevincli.svg" alt="" width="124" height="134" loading="lazy">
  <div><h2>{y.get("cagri", "Sınava kısa derslerle hazırlan")}</h2><p>Ehliyetle’de 115 kısa ders, 1.100’den fazla açıklamalı soru ve gerçek sınav gibi denemeler var. Yakında App Store ve Google Play’de.</p><a class="dugme" href="../">Uygulamaya göz at</a></div>
</div></aside>
<section class="band acik-band"><div class="ic">
  <h2>Sıradaki yazılar</h2>
  <ul class="yazilar uclu">{"".join(kart(o, "h3") for o in ilgili)}</ul>
</div></section>
</main>
''' + ALT


def liste(hepsi):
    acik = 'Ehliyet nasıl alınır, sınav kaç soru, stajyer sürücü nedir, paralel park nasıl yapılır? Ehliyet adayları için resmî kaynaklı, kısa ve güncel yazılar.'
    veri = [{'@type': 'Blog', '@id': SITE + 'blog/#blog', 'name': 'Ehliyetle Blog', 'description': acik, 'url': SITE + 'blog/', 'inLanguage': 'tr-TR', 'publisher': KURUM, 'blogPost': [{'@type': 'BlogPosting', 'headline': y['h1'], 'url': SITE + y['yol'], 'datePublished': y['tarih']} for y in hepsi]}, kirinti(('Ehliyetle', ''), ('Blog', 'blog/'))]
    return bas('Ehliyet Rehberi: Sınav, Direksiyon ve Levhalar · Ehliyetle', acik, 'blog/', 'assets/img/blog/blog.jpg', 'Ehliyet rehberi: Koni ve trafik levhaları', ldjson(*veri), 'page', 'website') + f'''<main id="icerik">
<div class="baslik blog-bas"><div class="ic">
  <div><h1>Ehliyet rehberi</h1><p>Kayıttan direksiyon sınavına kadar en çok sorulan konular. Bilgiler resmî kaynaklardan, değiştikçe yenilenir.</p></div>
  <img src="../assets/img/koni-dusunen.svg" alt="" width="124" height="134">
</div></div>
<section class="band acik-band"><div class="ic">
  <h2 class="gizli">Yazılar</h2>
  <ul class="yazilar">{"".join(kart(y, "h3") for y in hepsi)}</ul>
</div></section>
</main>
''' + ALT


def uret():
    hepsi = sorted((oku(p) for p in (R / 'araclar/blog').glob('*.html')), key=lambda y: int(y['sira']))
    (R / 'blog').mkdir(exist_ok=True)
    for y in hepsi:
        assert len(y['baslik']) <= 50 and 110 <= len(y['aciklama']) <= 160, (y['ad'], len(y['baslik']), len(y['aciklama']))
        (R / y['yol']).write_text(yazi(y, hepsi))
    (R / 'blog/index.html').write_text(liste(hepsi))
    son = max((y['guncel'] for y in hepsi), default='')
    harita = [*SAYFALAR.items(), ('blog/', son), *((y['yol'], y['guncel']) for y in hepsi)]
    (R / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{t}</lastmod></url>\n' for u, t in harita) + '</urlset>\n')
    print(len(hepsi), 'yazı,', len(harita), 'adres')


if __name__ == '__main__':
    uret()
