/* Recherche globale (touche « / ») dans tous les onglets. */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$, esc = BZ.esc;
  let index = null, hits = [], sel = 0;

  function build() {
    index = [];
    $$('main .page').forEach(p => {
      $$('p, li, tr, summary, h2, h3, h4, .callout, .stage small', p).forEach(el => {
        if (el.closest('#dashboard') || el.closest('.pagebar')) return;
        if (el.matches('.callout') && el.querySelector('p, li')) return;
        const t = BZ.text(stripBadges(el));
        if (t.length < 3) return;
        index.push({ el, page: p.id, t, n: BZ.norm(t) });
      });
    });
  }
  const stripBadges = el => { const c = el.cloneNode(true); $$('.rbadge', c).forEach(b => b.remove()); return c; };

  const context = el => {
    const d = el.closest('details'), c = el.closest('.card, .clue');
    const h = (d && $('summary', d)) || (c && $('h3', c)) || $('h2', el.closest('.page'));
    return h && h !== el ? BZ.text(stripBadges(h)) : '';
  };

  function run(q) {
    if (!index) build();
    const words = BZ.norm(q).split(/\s+/).filter(w => w.length > 1);
    hits = [];
    if (!words.length) return render();
    for (const e of index) {
      if (words.every(w => e.n.includes(w))) { hits.push(e); if (hits.length >= 40) break; }
    }
    sel = 0; render(words[0]);
  }

  function snippet(e, w) {
    const i = Math.max(0, e.n.indexOf(w)), s = Math.max(0, i - 45), end = Math.min(e.t.length, i + w.length + 110);
    return (s ? '…' : '') + esc(e.t.slice(s, i)) + '<mark>' + esc(e.t.slice(i, i + w.length)) + '</mark>' + esc(e.t.slice(i + w.length, end)) + (end < e.t.length ? '…' : '');
  }

  function render(w) {
    const box = $('#results');
    if (!hits.length) {
      box.hidden = !$('#search').value.trim();
      box.innerHTML = '<div class="res none">Aucun résultat.</div>';
      return;
    }
    box.hidden = false;
    box.innerHTML = hits.map((e, i) => `<div class="res${i === sel ? ' sel' : ''}" data-i="${i}">
      <div class="rm"><span class="rp">${esc(BZ.tabLabel(e.page))}</span> ${esc(context(e.el))}</div><div>${snippet(e, w)}</div></div>`).join('');
  }

  const close = () => { $('#results').hidden = true; };
  const choose = i => { const e = hits[i]; if (!e) return; close(); BZ.reveal(e.el); };

  BZ.inits.push(() => {
    const input = $('#search');
    input.addEventListener('input', () => run(input.value));
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') { input.value = ''; close(); input.blur(); }
      else if (e.key === 'Enter') choose(sel);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = Math.max(0, Math.min(hits.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1)));
        render(BZ.norm(input.value).split(/\s+/)[0]);
        $('.res.sel')?.scrollIntoView({ block: 'nearest' });
      }
    });
    $('#results').addEventListener('mousedown', e => { const r = e.target.closest('.res[data-i]'); if (r) { e.preventDefault(); choose(Number(r.dataset.i)); } });
    input.addEventListener('blur', () => setTimeout(close, 120));
    input.addEventListener('focus', () => { if (input.value) run(input.value); });
    document.addEventListener('keydown', e => {
      if (e.key === '/' && !e.target.matches('input, textarea, select')) { e.preventDefault(); input.focus(); input.select(); }
    });
  });
})();
