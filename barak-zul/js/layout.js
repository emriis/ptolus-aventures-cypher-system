/* Mise en page : blocs repliables, « tout replier / déplier », mode table, taille du texte. */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$;
  const inPage = (p, sel) => $$(sel, p).filter(n => !n.closest('#dashboard'));

  function fold(page, collapse) {
    inPage(page, '.card.collapsible').forEach(c => c.classList.toggle('collapsed', collapse));
    inPage(page, 'details').forEach(d => { d.open = !collapse; });
  }

  BZ.layout = {
    setTable(on) {
      BZ.store.ui.table = on;
      if (on) {
        $$('.page').forEach(p => fold(p, true));
        const cur = BZ.data.tabs.find(t => t.id === BZ.store.ui.tab);
        if (cur && cur.group === 'ctx') BZ.goto(BZ.data.defaultTab);
      }
      BZ.commit();
    },
    font(d) { BZ.store.ui.font = Math.max(-2, Math.min(4, BZ.store.ui.font + d)); BZ.commit(); }
  };

  BZ.inits.push(() => {
    $$('.card').forEach(c => {
      if (c.closest('#dashboard')) return;
      const h = [...c.children].find(x => x.tagName === 'H3');
      if (h && c.textContent.length > 600) c.classList.add('collapsible');
    });
    document.addEventListener('click', e => {
      const h = e.target.closest('.collapsible > h3');
      if (h && !e.target.closest('a,button,input')) h.parentElement.classList.toggle('collapsed');
    });
    $$('.page').forEach(p => {
      const bar = document.createElement('div');
      bar.className = 'pagebar';
      bar.innerHTML = '<button class="btn mini" data-fold="1">Tout replier</button><button class="btn mini" data-fold="0">Tout déplier</button>';
      bar.addEventListener('click', e => { const b = e.target.closest('[data-fold]'); if (b) fold(p, b.dataset.fold === '1'); });
      p.prepend(bar);
    });
  });

  BZ.renderers.push(() => {
    document.body.classList.toggle('table', !!BZ.store.ui.table);
    document.body.style.fontSize = (15 + BZ.store.ui.font) + 'px';
  });
})();
