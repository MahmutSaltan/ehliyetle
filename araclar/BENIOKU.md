# Araçlar

Sitenin kendisi derleme istemez; bu klasör yalnızca aşağıdaki hazır dosyaları yeniden üretmek içindir.

| Dosya | Ürettiği | Komut (bu klasörde) |
| --- | --- | --- |
| `model.mjs`, `pisir.mjs` | `assets/model/ilk.gz`, `assets/model/sonra.gz` (araba, levha direkleri, evler, binalar) | `npm install && npm run model` |
| `three-entry.js` | `assets/js/three.js` (three.js'in kullanılan parçaları) | `npm run three` |
| `bulut.py` | `assets/img/bulut.webp` | `python3 bulut.py ../assets/img/bulut.webp` |

Açılıştaki ilk görüntü değişirse `assets/img/afis-yatay.webp` ve `afis-dikey.webp` de yeni görüntüyle yenilenmeli. Bu iki resim, 3D sahne yüklenene kadar gösterilir.
