/* Salles : liste T1–T4 (chemin) et E1–E15 (enclave), statut et salle courante. */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$;
  const list = [], byId = {};

  const add = (id, name, el, anchor, extras) => {
    const r = { id, name, el, anchor, extras: extras || [], page: el.closest('.page').id };
    list.push(r); byId[id] = r;
    [anchor, ...r.extras.map(d => $('summary', d))].forEach(h => {
      if (!h) return;
      const b = document.createElement('span');
      b.className = 'rbadge'; b.dataset.room = id;
      h.appendChild(b);
    });
  };

  BZ.inits.push(() => {
    $$('#route h2, #route h3').forEach(h => {
      const m = BZ.text(h).match(/^[ÉE]tape\s+(\d)\s*[—-]\s*(.+)$/);
      if (m && !byId['T' + m[1]]) add('T' + m[1], m[2], h.closest('.card, .section'), h);
    });
    const sums = $$('#enclave details > summary').map(s => ({ s, m: BZ.text(s).match(/^(E\d+)\s*[—-]\s*([^:]+?)\s*(?::.*)?$/) })).filter(x => x.m);
    sums.forEach(({ s, m }) => {
      if (byId[m[1]]) byId[m[1]].extras.push(s.parentElement);
      else add(m[1], m[2], s.parentElement, s);
    });
    // add() ne pose pas de pastille sur les compléments ajoutés après coup
    Object.values(byId).forEach(r => r.extras.forEach(d => {
      const s = $('summary', d);
      if (s && !$('.rbadge', s)) { const b = document.createElement('span'); b.className = 'rbadge'; b.dataset.room = r.id; s.appendChild(b); }
    }));
    list.sort((a, b) => (a.id[0] === b.id[0] ? Number(a.id.slice(1)) - Number(b.id.slice(1)) : a.id[0] < b.id[0] ? 1 : -1));
    $$('.mapn[data-goto]').forEach(g => g.addEventListener('click', () => BZ.rooms.open(g.dataset.goto)));
  });

  const status = id => BZ.store.rooms[id] || '';
  BZ.rooms = {
    list, byId, status,
    mark(id, st) {
      if (st) BZ.store.rooms[id] = st; else delete BZ.store.rooms[id];
      if (st !== 'cur' && BZ.store.current === id) BZ.store.current = '';
      BZ.commit();
    },
    setCurrent(id) {
      const prev = BZ.store.current;
      if (prev && prev !== id && status(prev) === 'cur') BZ.store.rooms[prev] = 'done';
      BZ.store.current = id;
      if (id) BZ.store.rooms[id] = 'cur';
      BZ.commit();
    },
    open(id) {
      const r = byId[id]; if (!r) return;
      r.extras.forEach(d => { d.open = true; });
      const target = r.anchor.closest('details') || r.el;
      if (target.tagName === 'DETAILS') target.open = true;
      BZ.reveal(target);
    },
    count: () => ({ done: list.filter(r => status(r.id) === 'done').length, total: list.length })
  };

  BZ.renderers.push(() => {
    $$('.mapn[data-goto]').forEach(g => {
      const s = status(g.dataset.goto);
      g.setAttribute('class', 'mapn' + (s ? ' ' + s : ''));
    });
    $$('.rbadge').forEach(b => {
      const s = status(b.dataset.room);
      b.textContent = s === 'cur' ? '● ici' : s === 'done' ? '✔ explorée' : '';
      b.className = 'rbadge' + (s ? ' ' + s : '');
    });
  });
})();
