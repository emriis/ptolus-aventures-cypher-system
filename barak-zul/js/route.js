(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  document.addEventListener('click', e => {
    const v = e.target.closest('[data-voie]');
    if (v) {
      if (BZ.rooms) BZ.rooms.open('T2');
      const d = document.getElementById(v.dataset.voie);
      if (d) { d.open = true; BZ.reveal ? BZ.reveal(d) : d.scrollIntoView({ block: 'start' }); }
      return;
    }
    const a = e.target.closest('a[href="#sentinelles"]');
    if (a) {
      e.preventDefault();
      const t = document.getElementById('sentinelles');
      if (t) { const d = t.closest('details'); if (d) d.open = true; t.scrollIntoView({ block: 'start' }); }
    }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.mapn[data-voie]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
})();
