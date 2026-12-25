// Üst menü: telefonda açılır ekran, bilgisayarda "Yasal" listesi. Bütün sayfalar kullanır.
const ust = document.getElementById('ust'), ac = document.getElementById('ac'), menu = document.getElementById('menu');
const yasal = ust.querySelector('.yasal > button');

const menuAc = (a) => {
  ac.setAttribute('aria-expanded', a); menu.classList.toggle('acik', a); ust.classList.toggle('menuda', a);
  document.documentElement.style.overflow = a ? 'hidden' : '';
};
ac.addEventListener('click', () => menuAc(ac.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menuAc(false); });
yasal.addEventListener('click', () => yasal.setAttribute('aria-expanded', yasal.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', (e) => { if (!e.target.closest('.yasal')) yasal.setAttribute('aria-expanded', false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menuAc(false); yasal.setAttribute('aria-expanded', false); } });

// Telefonda tablolar satır satır okunur: her hücre kendi başlığını taşır (ilk sütun hariç).
for (const t of document.querySelectorAll('.govde table')) {
  const b = [...t.rows[0].cells].map((c) => c.textContent);
  for (const r of [...t.rows].slice(1)) [...r.cells].forEach((c, i) => { if (i) c.dataset.l = b[i]; });
}
