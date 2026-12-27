// Blog kapaklarının 2B çizimleri (1200 x 630). uret.cjs bunları webp ve jpg olarak kaydeder.
const R = { koyu: '#063b29', yesil: '#0a6b47', canli: '#0d9259', nane: '#dcf7e8', sari: '#ffc533', turuncu: '#ff7a1a', kirmizi: '#e2463b', mavi: '#3f7ff0', murekkep: '#0e2a20', cizgi: '#d8e9e0', lastik: '#20292c' };
const koni = (x, y, en, yuz = '') => `<image href="../../assets/img/koni${yuz}.svg" x="${x}" y="${y}" width="${en}" height="${en * 134 / 124}"/>`;
const yazi = (x, y, boy, t, renk = R.murekkep, ek = '') => `<text class="s" x="${x}" y="${y}" font-size="${boy}" fill="${renk}" ${ek}>${t}</text>`;
const not = (x, y, boy, t, renk = '#4d655b', ek = '') => `<text class="i" x="${x}" y="${y}" font-size="${boy}" fill="${renk}" ${ek}>${t}</text>`;
const orta = 'text-anchor="middle"';
const tik = (x, y, r, renk = '#fff') => `<path d="M${x - r * .45} ${y + r * .02}l${r * .32} ${r * .34}l${r * .6} ${-r * .68}" fill="none" stroke="${renk}" stroke-width="${r * .24}" stroke-linecap="round" stroke-linejoin="round"/>`;
const teker = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${R.lastik}"/><circle cx="${x}" cy="${y}" r="${r * .56}" fill="#e9efec"/><circle cx="${x}" cy="${y}" r="${r * .2}" fill="${R.lastik}"/>`;
const golge = (id, renk) => `<filter id="${id}" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="22" stdDeviation="20" flood-color="${renk}" flood-opacity=".32"/></filter>`;

// otomobil: 462 x 190, zemini y = 190, sağa bakar
let no = 0;
const oto = (x, y, k, { ust = '#fffaf0', alt = R.yesil } = {}) => {
  const c = `c${++no}`;
  const govde = 'M16 138V112Q16 88 42 82L98 72L142 26Q154 13 172 13H276Q294 13 306 25L352 73L418 84Q446 90 446 116V138Q446 152 432 152H30Q16 152 16 138Z';
  const on = 'M232 72V30H274Q284 30 291 37L325 72Z';
  return `<g transform="translate(${x} ${y}) scale(${k})"><defs><clipPath id="${c}"><path d="${govde}"/></clipPath></defs>
  <g clip-path="url(#${c})"><rect width="462" height="160" fill="${ust}"/><rect y="112" width="462" height="50" fill="${alt}"/><circle cx="104" cy="150" r="52" fill="#16211d"/><circle cx="358" cy="150" r="52" fill="#16211d"/><rect x="14" y="92" width="16" height="22" rx="6" fill="${R.kirmizi}"/><rect x="424" y="94" width="26" height="24" rx="9" fill="${R.sari}"/></g>
  <path d="M124 72L160 36Q166 30 175 30H216V72Z" fill="#bfe3ee"/><path d="${on}" fill="#bfe3ee"/>
  <path d="M224 78V146" stroke="#0e2a20" stroke-opacity=".16" stroke-width="3"/><rect x="190" y="88" width="24" height="7" rx="3.500" fill="#0e2a20" opacity=".3"/>
  ${teker(104, 150, 40)}${teker(358, 150, 40)}</g>`;
};

// üstü açık otomobil, direksiyonda Koni; ölçüleri otomobille aynı
const acikOto = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><defs><clipPath id="acik"><path d="M16 138V108Q16 84 42 79Q90 70 150 72L340 74L418 84Q446 90 446 116V138Q446 152 432 152H30Q16 152 16 138Z"/></clipPath></defs>
  <path d="M322 82L282 12" stroke="#2a3438" stroke-width="8" stroke-linecap="round"/><path d="M326 82L288 16L296 82Z" fill="#bfe3ee"/>
  <rect x="146" y="36" width="44" height="70" rx="16" fill="#8a4b22"/>${koni(168, -26, 104)}
  <path d="M286 46L270 74" stroke="#2a3438" stroke-width="8" stroke-linecap="round"/>
  <path d="M44 80Q44 58 66 58H132Q150 58 150 80Z" fill="${R.koyu}"/>
  <g clip-path="url(#acik)"><rect width="462" height="160" fill="#fffaf0"/><rect y="112" width="462" height="50" fill="${R.yesil}"/><circle cx="104" cy="150" r="52" fill="#16211d"/><circle cx="358" cy="150" r="52" fill="#16211d"/><rect x="14" y="92" width="16" height="22" rx="6" fill="${R.kirmizi}"/><rect x="424" y="94" width="26" height="24" rx="9" fill="${R.sari}"/></g>
  <path d="M178 78V146M290 78V146" stroke="#0e2a20" stroke-opacity=".16" stroke-width="3"/><rect x="190" y="90" width="26" height="7" rx="3.500" fill="#0e2a20" opacity=".3"/>
  ${teker(104, 150, 40)}${teker(358, 150, 40)}</g>`;

// kuşbakışı otomobil, metre cinsinden: 1.8 x 4.2, burnu yukarı, ortası 0,0
const kus = (renk, cam = '#22343a') => `<path d="M-.9 -1.450Q-.9 -2.100 -.3 -2.100H.3Q.9 -2.100 .9 -1.450V1.600Q.9 2.100 .45 2.100H-.45Q-.9 2.100 -.9 1.600Z" fill="${renk}"/><path d="M-.72 -.75Q0 -1.180 .72 -.75L.6 -.22Q0 -.42 -.6 -.22Z" fill="${cam}"/><path d="M-.6 1.250Q0 1.380 .6 1.250L.68 1.620Q0 1.800 -.68 1.620Z" fill="${cam}"/><path d="M-.78 -.45L-.68 -.05V1.050L-.78 1.350ZM.78 -.45L.68 -.05V1.050L.78 1.350Z" fill="${cam}"/><rect x="-.8" y="-2.060" width=".36" height=".2" rx=".1" fill="#fff3c4"/><rect x=".44" y="-2.060" width=".36" height=".2" rx=".1" fill="#fff3c4"/><rect x="-.78" y="1.920" width=".34" height=".15" rx=".07" fill="${R.kirmizi}"/><rect x=".44" y="1.920" width=".34" height=".15" rx=".07" fill="${R.kirmizi}"/><path d="M-.9 -.62l-.2 .1v.16l.2 .02ZM.9 -.62l.2 .1v.16l-.2 .02Z" fill="${renk}"/>`;

const direksiyon = (x, y, r, renk = R.murekkep, gobek = R.sari) => `<g transform="translate(${x} ${y}) scale(${r / 100})"><circle r="88" fill="none" stroke="${renk}" stroke-width="24"/><path d="M-82 -6Q0 -30 82 -6L78 18Q44 20 30 38L16 84H-16L-30 38Q-44 20 -78 18Z" fill="${renk}"/><circle cy="10" r="25" fill="${gobek}"/></g>`;

const belge = (x, y, aci, k = 1) => `<g transform="translate(${x} ${y}) rotate(${aci}) scale(${k})"><rect width="560" height="352" rx="34" fill="#fff" filter="url(#g)"/><path d="M0 34Q0 0 34 0H526Q560 0 560 34V84H0Z" fill="${R.sari}"/>${yazi(34, 58, 38, 'Ehliyet')}<rect x="462" y="20" width="66" height="44" rx="14" fill="${R.murekkep}"/>${yazi(495, 54, 34, 'B', '#fff', orta)}
  <clipPath id="foto"><rect x="34" y="114" width="164" height="204" rx="22"/></clipPath><rect x="34" y="114" width="164" height="204" rx="22" fill="${R.nane}"/><g clip-path="url(#foto)">${koni(38, 148, 156)}</g>
  <g fill="${R.cizgi}"><rect x="228" y="124" width="236" height="24" rx="12"/><rect x="228" y="168" width="298" height="24" rx="12"/><rect x="228" y="212" width="180" height="24" rx="12"/></g>
  <g transform="translate(228 266)">${oto(0, 0, .27, { ust: R.canli, alt: R.canli })}</g></g>`;

const K = {
  'ehliyet-nasil-alinir': () => {
    const d = [[118, 492], [300, 372], [150, 214], [366, 118]];
    const n = ([x, y], ic, renk = '#fff') => `<circle cx="${x}" cy="${y + 7}" r="58" fill="#04301f"/><circle cx="${x}" cy="${y}" r="58" fill="${renk}"/><g transform="translate(${x} ${y})">${ic}</g>`;
    return `<rect width="1200" height="630" fill="${R.yesil}"/><defs>${golge('g', '#02170f')}</defs>
    <path d="M60 690C60 560 90 520 118 492C190 420 330 470 300 372C274 290 120 310 150 214C176 130 280 112 366 118C470 124 500 190 610 250" fill="none" stroke="#0e8558" stroke-width="54" stroke-linecap="round"/>
    <path d="M60 690C60 560 90 520 118 492C190 420 330 470 300 372C274 290 120 310 150 214C176 130 280 112 366 118C470 124 500 190 610 250" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-dasharray="20 20"/>
    ${n(d[0], `<path d="M-20 -30H8L24 -14V30H-20Z" fill="${R.canli}"/><path d="M8 -30V-14H24" fill="#7fd3ac"/><path d="M-9 2H13M-9 15H7" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`)}
    ${n(d[1], `<path d="M0 -18Q-14 -28 -34 -24V20Q-14 16 0 26Q14 16 34 20V-24Q14 -28 0 -18Z" fill="${R.mavi}"/><path d="M0 -16V24" stroke="#fff" stroke-width="4"/>`)}
    ${n(d[2], tik(0, 0, 52, R.turuncu))}
    ${n(d[3], direksiyon(0, 0, 36), R.sari).replace(new RegExp(`(<circle cy="10" r="25" fill=")${R.sari}`), '$1#fff')}
    ${belge(540, 176, 5, 1.08)}`;
  },
  'stajyer-surucu-nedir': () => {
    const tabela = (x, t, a, zemin, yz) => `<rect x="${x - 7}" y="250" width="14" height="250" fill="#5b4300"/><rect x="${x - 92}" y="150" width="184" height="124" rx="26" fill="${zemin}"/>${yazi(x, 214, 58, t, yz, orta)}${not(x, 250, 25, a, yz, orta)}`;
    return `<rect width="1200" height="630" fill="${R.sari}"/><circle cx="905" cy="430" r="330" fill="#ffd566"/>
    ${tabela(150, '1', 'yıl', '#fff', R.murekkep)}${tabela(1030, '2', 'yıl', R.yesil, '#fff')}
    <rect y="496" width="1200" height="134" fill="#38433f"/><rect y="496" width="1200" height="9" fill="#fff" opacity=".9"/>
    <path d="M-20 574H1220" stroke="#fff" stroke-width="9" stroke-dasharray="74 54"/>
    <ellipse cx="636" cy="541" rx="380" ry="13" fill="#1d2623"/>${acikOto(232, 209, 1.75)}`;
  },
  'ehliyet-sinavi-kac-soru': () => {
    let kutu = '';
    // 50 soru: 35 doğru, 15 yanlış = 70 puan
    for (let i = 0; i < 50; i++) { const x = 44 + (i % 10) * 61, y = 122 + Math.floor(i / 10) * 61, iyi = ![3, 7, 12, 16, 18, 21, 25, 29, 30, 34, 38, 41, 43, 46, 49].includes(i); kutu += `<rect x="${x}" y="${y}" width="51" height="51" rx="14" fill="${iyi ? '#22b573' : '#ffd9d4'}"/>` + (iyi ? tik(x + 25.5, y + 25.5, 23) : `<path d="M${x + 18} ${y + 18}l15 15m0 -15l-15 15" stroke="${R.kirmizi}" stroke-width="6" stroke-linecap="round"/>`); }
    return `<rect width="1200" height="630" fill="${R.turuncu}"/><defs>${golge('g', '#5a1f00')}</defs>
    <g transform="translate(86 92) rotate(-4)"><rect width="690" height="600" rx="40" fill="#fff" filter="url(#g)"/>${yazi(44, 78, 44, '50 soru')}<rect x="500" y="36" width="148" height="54" rx="27" fill="${R.nane}"/>${not(574, 73, 27, '45 dakika', '#08784a', orta)}${kutu}${not(44, 486, 30, '35 doğru', '#08784a')}${not(646, 486, 30, '15 yanlış', '#c2352b', 'text-anchor="end"')}</g>
    <g transform="translate(968 322)"><circle r="196" fill="${R.murekkep}"/><circle r="154" fill="none" stroke="#ffffff2b" stroke-width="28"/><circle r="154" fill="none" stroke="${R.sari}" stroke-width="28" stroke-linecap="round" pathLength="100" stroke-dasharray="70 100" transform="rotate(-90)"/>${yazi(-4, 28, 128, '70', '#fff', orta)}${not(0, 74, 34, 'puan', '#fff', orta)}</g>`;
  },
  'ehliyet-yasi': () => {
    const s = [['16', 420, 42], ['18', 354, 322], ['21', 288, 602], ['24', 222, 882]];
    const sutun = s.map(([n, y, x]) => `<rect x="${x}" y="${y}" width="262" height="460" rx="30" fill="${n === '18' ? R.canli : '#fff'}"/>${yazi(x + 128, y + 128, 118, n, n === '18' ? '#fff' : R.murekkep, orta)}${not(x + 131, y + 170, 28, 'yaş', n === '18' ? '#d6f5e5' : '#4d655b', orta)}`).join('');
    const motor = `<g transform="translate(75 288)">${teker(40, 100, 32)}${teker(160, 100, 32)}<path d="M132 14H154L172 74" fill="none" stroke="#2a3438" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M140 34Q158 38 160 62L166 74Q184 74 190 92H146Q136 92 130 100H82Q76 70 44 68Q22 68 10 86Q4 60 26 50H92Q104 52 106 78H126Q130 54 140 34Z" fill="${R.sari}"/><rect x="24" y="36" width="76" height="17" rx="8.500" fill="#2a3438"/><circle cx="158" cy="42" r="9" fill="#fff"/><rect x="4" y="64" width="14" height="13" rx="5" fill="${R.kirmizi}"/></g>`;
    const kamyon = `<g transform="translate(608 126)"><rect x="0" y="4" width="164" height="112" rx="14" fill="${R.turuncu}"/><path d="M32 22V98M64 22V98M96 22V98M128 22V98" stroke="#d95f0a" stroke-width="7" stroke-linecap="round"/><path d="M172 38Q172 28 182 28H212Q222 28 227 38L246 78Q250 84 250 92V130H172Z" fill="${R.koyu}"/><path d="M190 44H209Q214 44 216 49L229 78H190Z" fill="#bfe3ee"/><rect x="238" y="98" width="14" height="15" rx="6" fill="${R.sari}"/><rect x="4" y="116" width="246" height="18" rx="6" fill="#2a3438"/>${teker(42, 134, 28)}${teker(104, 134, 28)}${teker(212, 134, 28)}</g>`;
    const otobus = `<g transform="translate(886 52)"><path d="M0 28Q0 8 20 8H222Q240 8 245 26L254 92V128Q254 140 242 140H12Q0 140 0 128Z" fill="${R.mavi}"/><path d="M0 104H254V128Q254 140 242 140H12Q0 140 0 128Z" fill="#2a5fc0"/><g fill="#d5ecf5"><rect x="16" y="28" width="42" height="42" rx="9"/><rect x="66" y="28" width="42" height="42" rx="9"/><rect x="116" y="28" width="42" height="42" rx="9"/><path d="M200 28H220Q227 28 229 36L237 82H200Z"/></g><rect x="168" y="28" width="26" height="104" rx="7" fill="#d5ecf5"/><rect x="242" y="108" width="13" height="15" rx="6" fill="${R.sari}"/>${teker(56, 142, 28)}${teker(214, 142, 28)}</g>`;
    return `<rect width="1200" height="630" fill="#cfe2ff"/>${sutun}${motor}${oto(333, 256, .52)}${kamyon}${otobus}`;
  },
  'direksiyon-sinavi': () => {
    const satir = (y, renk, n, t) => { let g = ''; for (let i = 0; i < n; i++) g += `<circle cx="${486 - i * 50}" cy="${y}" r="20" fill="${renk}"/><path d="M${479 - i * 50} ${y - 7}l14 14m0 -14l-14 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`; return `<rect x="34" y="${y - 48}" width="492" height="96" rx="26" fill="${renk}" fill-opacity=".13"/>${yazi(60, y + 13, 37, t)}${g}`; };
    return `<rect width="1200" height="630" fill="#ffe3df"/><defs>${golge('g', '#78140a')}</defs>
    ${direksiyon(300, 352, 300)}
    <g transform="translate(604 78) rotate(4)"><rect width="560" height="620" rx="38" fill="#fff" filter="url(#g)"/><rect x="190" y="-26" width="180" height="58" rx="18" fill="${R.murekkep}"/><circle cx="280" cy="-4" r="9" fill="#fff"/>
    ${yazi(36, 100, 40, 'Kaç hatada kalınır?')}${satir(186, R.kirmizi, 1, 'Kırmızı')}${satir(298, '#e39a00', 2, 'Sarı')}${satir(410, R.mavi, 5, 'Mavi')}</g>`;
  },
  'paralel-park-nasil-yapilir': async () => {
    const { parkYeri, tekerIzi, GERI } = await import('../../assets/js/park.js');
    const u = .47, k = parkYeri(u), t = u / GERI, son = t * t * (3 - 2 * t);
    const iz = (a, b) => [-1, 1].map((yan) => Array.from({ length: 61 }, (_, i) => { const [x, s] = tekerIzi(a + (b - a) * i / 60, yan); return `${i ? 'L' : 'M'}${s.toFixed(3)} ${x.toFixed(3)}`; }).join('')).join('');
    const koy = (s, x, a, g) => `<g transform="translate(${s} ${x}) rotate(${a})">${g}</g>`;
    const b = parkYeri(0);
    return `<svg viewBox="-6.900 .55 14.400 7.560" width="1200" height="630"><rect x="-8" y="-1" width="18" height="10" fill="#3c4845"/><rect x="-8" y="6.900" width="18" height="3" fill="#6cc48f"/><rect x="-8" y="6.900" width="18" height=".24" fill="#eef4f0"/>
    <path d="M-8 .95H10" stroke="#fff" stroke-width=".13" stroke-dasharray="1.300 1"/>
    <path d="M-3.850 6.900V4.250H3.850V6.900" fill="none" stroke="#fff" stroke-width=".12"/>
    <path d="${iz(son, 1)}" fill="none" stroke="#ffc533" stroke-opacity=".75" stroke-width=".13" stroke-dasharray=".01 .34" stroke-linecap="round"/><path d="${iz(0, son)}" fill="none" stroke="#ffc533" stroke-width=".17" stroke-linecap="round"/>
    ${koy(b.s, b.x, 90, `<path d="M-.9 -1.450Q-.9 -2.100 -.3 -2.100H.3Q.9 -2.100 .9 -1.450V1.600Q.9 2.100 .45 2.100H-.45Q-.9 2.100 -.9 1.600Z" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".6" stroke-width=".07" stroke-dasharray=".22 .16"/>`)}
    ${koy(6.35, 5.550, 90, kus(R.kirmizi))}${koy(-6.35, 5.550, 90, kus(R.mavi))}
    ${koy(k.s.toFixed(3), k.x.toFixed(3), (90 - k.aci * 57.296).toFixed(2), kus('#fffaf0') + `<rect x="-.42" y=".22" width=".84" height=".5" rx=".14" fill="${R.sari}"/><path d="M-.1 .33V.6H.12" fill="none" stroke="${R.murekkep}" stroke-width=".09"/>`)}</svg>`;
  },
  'karistirilan-trafik-levhalari': () => {
    const levha = (x, y, r, cift) => `<rect x="${x - 11}" y="${y}" width="22" height="600" fill="#8fa39a"/><circle cx="${x}" cy="${y}" r="${r + 10}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="#d5262c"/><circle cx="${x}" cy="${y}" r="${r * .79}" fill="#1c5fb8"/><g stroke="#d5262c" stroke-width="${r * .19}"><path d="M${x - r * .6} ${y - r * .6}L${x + r * .6} ${y + r * .6}"/>${cift ? `<path d="M${x + r * .6} ${y - r * .6}L${x - r * .6} ${y + r * .6}"/>` : ''}</g>`;
    return `<rect width="1200" height="630" fill="#bfeed6"/><path d="M0 560Q600 470 1200 560V630H0Z" fill="#8fdcb5"/>
    ${levha(262, 262, 196, false)}${levha(938, 262, 196, true)}
    ${koni(476, 344, 248, '-dusunen')}
    <circle cx="600" cy="196" r="74" fill="#fff"/><circle cx="600" cy="298" r="15" fill="#fff"/><circle cx="600" cy="331" r="8" fill="#fff"/><path d="M572 184H628M572 212H628" stroke="${R.murekkep}" stroke-width="13" stroke-linecap="round"/><path d="M620 156L580 240" stroke="${R.kirmizi}" stroke-width="13" stroke-linecap="round"/>`;
  },
  'ehliyet-sinavi-ilk-yardim-konulari': () => `<rect width="1200" height="630" fill="#ff7466"/><defs>${golge('g', '#6d0f06')}</defs>
    <g transform="translate(806 92) rotate(6)"><rect width="286" height="560" rx="46" fill="#1b2724" filter="url(#g)"/><rect x="14" y="14" width="258" height="532" rx="34" fill="#fff"/>${yazi(140, 176, 98, '112', R.murekkep, orta)}${not(143, 222, 27, 'Acil çağrı', '#4d655b', orta)}<circle cx="143" cy="338" r="56" fill="#22b573"/><path d="M121 316q-4 18 14 36t36 15q6-2 7-9l-1-8q-1-4-5-4l-11-2q-4 0-6 3l-3 4q-12-6-18-18l4-4q3-2 2-6l-3-11q-1-4-5-4h-6q-5 1-5 8Z" fill="#fff"/></g>
    <g transform="translate(122 210)"><g transform="translate(74 -112) rotate(-12)"><rect width="108" height="190" rx="20" fill="#fff"/><rect y="44" width="108" height="62" fill="#cfe2ff"/></g><g transform="translate(222 -58)"><circle cx="66" cy="66" r="82" fill="#fff"/><circle cx="66" cy="66" r="54" fill="none" stroke="#e3dcd2" stroke-width="7"/><circle cx="66" cy="66" r="26" fill="#ff7466"/></g><g transform="translate(380 -92) rotate(14)"><rect width="74" height="210" rx="37" fill="#ffd9a8"/><rect y="66" width="74" height="78" fill="#f3b874"/><g fill="#c98b45"><circle cx="25" cy="92" r="5"/><circle cx="49" cy="92" r="5"/><circle cx="25" cy="118" r="5"/><circle cx="49" cy="118" r="5"/></g></g>
    <rect y="74" width="560" height="420" rx="52" fill="${R.yesil}"/><path d="M0 126Q0 74 52 74H508Q560 74 560 126V156H0Z" fill="${R.koyu}"/><rect x="244" y="132" width="72" height="50" rx="14" fill="${R.sari}"/><path d="M280 224V376M204 300H356" stroke="#fff" stroke-width="54" stroke-linecap="round"/></g>`,
  blog: () => {
    const levhalar = [['dur', 742, 66, 190, -7], ['azami-hiz-sinirlamasi', 968, 40, 170, 6], ['yol-ver', 984, 238, 176, -5]];
    return `<rect width="1200" height="630" fill="${R.yesil}"/>${yazi(78, 268, 118, 'Ehliyet', '#fff')}${yazi(78, 384, 118, 'rehberi', '#fff')}${not(84, 452, 34, 'Sınav, direksiyon ve levhalar', R.nane)}
    ${levhalar.map(([a, x, y, e, d]) => `<image href="../../assets/img/levha/${a}.webp" x="${x}" y="${y}" width="${e}" height="${e}" transform="rotate(${d} ${x + e / 2} ${y + e / 2})"/>`).join('')}${koni(690, 292, 330)}`;
  },
};
for (const [ad, ciz] of Object.entries(K)) {
  const s = await ciz();
  document.body.insertAdjacentHTML('beforeend', `<svg class="k" id="${ad}" viewBox="0 0 1200 630">${s}</svg>`);
}
await document.fonts.ready; document.body.dataset.hazir = 1;
