# Araçlar

Sitenin kendisi derleme istemez; bu klasör yalnızca aşağıdaki hazır dosyaları yeniden üretmek içindir.

| Dosya | Ürettiği | Komut (bu klasörde) |
| --- | --- | --- |
| `model.mjs`, `pisir.mjs` | `assets/model/ilk.gz`, `assets/model/sonra.gz` (araba, levha direkleri, evler, binalar) | `npm install && npm run model` |
| `three-entry.js` | `assets/js/three.js` (three.js'in kullanılan parçaları) | `npm run three` |
| `blog.py`, `blog/*.html` | `blog/` sayfaları ve `sitemap.xml` | `python3 blog.py` |
| `sorular.py`, `sorular.json` | `ehliyet-sinav-sorulari/` sayfaları ve `assets/sorular/1-5.json` denemeleri | `python3 sorular.py` |
| `bulut.py` | `assets/img/bulut.webp` | `python3 bulut.py ../assets/img/bulut.webp` |

Açılıştaki ilk görüntü değişirse `assets/img/afis-yatay.webp` ve `afis-dikey.webp` de yeni görüntüyle yenilenmeli. Bu iki resim, 3D sahne yüklenene kadar gösterilir.

## Blog

`blog/` klasöründeki sayfalara elle dokunma; `blog.py` üstüne yazar.

1. Yazıyı `araclar/blog/<adres>.html` olarak ekle. Üstteki bilgiler ve özel bloklar (`sss`, `kaynak`, `liste`) için var olan bir yazıya bak.
2. Kapağı `araclar/kapak/kapaklar.js` içine 1200×630 SVG olarak çiz (düz renk, 2B; `koni`, `oto`, `belge` gibi hazır parçalar var), sonra repo kökünde `node araclar/kapak/uret.cjs <adres>` çalıştır. `assets/img/blog/` içine `-2000`, `-1200`, `-800` webp ve paylaşım için `.jpg` yazar.
3. `python3 araclar/blog.py`. Var olan bir yazı değiştiyse `guncel: 2027-01-15` satırını ekle.
4. Elle yazılan bir sayfa değiştiyse `blog.py` içindeki `SAYFALAR` tarihini yenile, site haritası oradan üretilir.

Yazıdaki her sayı resmî kaynağa dayanır ve altta kaynağı yazar. e-Sınav ücreti ve harçlar her yıl değişir. Bir yazının telefondaki ilk açılışı 200 KB'ı geçmemeli.

## Soru çözme sayfaları

`ehliyet-sinav-sorulari/` ve `assets/sorular/` içine elle dokunma; `sorular.py` üstüne yazar.

- Sorular uygulamadaki metinlerle aynıdır. Uygulamada bir soru düzelirse `sorular.json` içindeki satırı da düzelt, sonra `python3 araclar/sorular.py`.
- Her dersin soru sayısı sınavdaki payının beş katıdır (115 / 60 / 45 / 30). Soru eklenip çıkarılırsa bu sayı korunmalı, yoksa üretim durur.
- Sorulara "çıkmış soru" denmez.
- Sayfa değiştiyse `blog.py` içindeki `SAYFALAR` tarihini yenileyip onu da çalıştır (menü, alt kısım ve site haritası oradan gelir).
