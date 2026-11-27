/* Rencontres : fiches compactes générées depuis le tableau « Rencontres et dangers » de l'enclave. */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$;
  const list = [];

  BZ.inits.push(() => {
    const th = $$('#enclave th').find(t => BZ.text(t) === 'Rencontre');
    if (!th) return;
    $$('tbody tr', th.closest('table')).forEach((tr, i) => {
      const c = $$('td', tr).map(BZ.text);
      const lvl = (c[1].match(/Niveau\s+(\d)/i) || [])[1];
      const pv = (c[1].match(/(\d+)\s*PV/i) || [])[1];
      list.push({ key: 'enc' + i, name: c[0], profile: c[1], where: c[2], alt: c[3], lvl, pv: pv ? Number(pv) : null, row: tr });
    });
  });

  const state = e => BZ.store.enc[e.key] || (BZ.store.enc[e.key] = { st: '', pv: e.pv });
  const isHere = e => {
    const cur = BZ.store.current;
    return !!cur && new RegExp('\\b' + cur + '\\b').test(e.where);
  };

  BZ.encounters = {
    list, state, isHere,
    setState(e, st) { state(e).st = st; BZ.commit(); },
    hp(e, d) { const s = state(e); s.pv = Math.max(0, Math.min(e.pv, (s.pv == null ? e.pv : s.pv) + d)); if (s.pv === 0 && !s.st) s.st = 'ko'; BZ.commit(); },
    open: e => BZ.reveal(e.row),
    pending: () => list.filter(e => !state(e).st).length
  };

  BZ.renderers.push(() => {
    list.forEach(e => { e.row.classList.toggle('resolved', !!state(e).st); });
  });
})();
