/* Barre d'état permanente : horloge, indices, salle courante, chronomètre, mode table, taille du texte. */
(function () {
  const BZ = window.BZ, $ = BZ.$, esc = BZ.esc;
  let tick;

  const elapsed = () => { const t = BZ.store.timer; return t.elapsed + (t.running ? Date.now() - t.since : 0); };
  const fmt = ms => {
    const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return (h ? h + ':' : '') + String(m).padStart(h ? 2 : 1, '0') + ':' + String(s % 60).padStart(2, '0');
  };

  BZ.inits.push(() => {
    const roomOpts = '<option value="">— aucune —</option>' + BZ.rooms.list.map(r => `<option value="${r.id}">${r.id} — ${esc(r.name)}</option>`).join('');
    $('#statusbar').innerHTML = `
      <div class="sb"><span class="sbl">Horloge</span><button class="btn mini" id="sbDown">−</button><b id="sbClock">0/6</b><button class="btn mini" id="sbUp">+</button><span id="sbClockName" class="sbn"></span></div>
      <div class="sb"><span class="sbl">Révélations</span><b id="sbRev">0/8</b><span class="sbl">Sources</span><b id="sbSrc">0/0</b></div>
      <div class="sb"><span class="sbl">Salle</span><select id="sbRoom">${roomOpts}</select><span class="sbl">Explorées</span><b id="sbExp">0/0</b></div>
      <div class="sb"><span class="sbl">⏱</span><b id="sbTime">0:00</b><button class="btn mini" id="sbPlay">▶</button><button class="btn mini" id="sbResetT" title="Remettre à zéro">↺</button></div>
      <div class="sb right"><button class="btn mini" id="sbTable" title="Masque le contexte et replie les fiches">Mode table</button>
        <button class="btn mini" id="sbFm">A−</button><button class="btn mini" id="sbFp">A+</button></div>`;

    $('#sbUp').onclick = () => BZ.clock.set(BZ.clock.get() + 1);
    $('#sbDown').onclick = () => BZ.clock.set(BZ.clock.get() - 1);
    $('#sbRoom').onchange = e => (e.target.value ? BZ.rooms.setCurrent(e.target.value) : BZ.rooms.mark(BZ.store.current, ''));
    $('#sbTable').onclick = () => BZ.layout.setTable(!BZ.store.ui.table);
    $('#sbFm').onclick = () => BZ.layout.font(-1);
    $('#sbFp').onclick = () => BZ.layout.font(1);
    $('#sbPlay').onclick = () => {
      const t = BZ.store.timer;
      if (t.running) { t.elapsed += Date.now() - t.since; t.running = false; } else { t.since = Date.now(); t.running = true; }
      BZ.commit();
    };
    $('#sbResetT').onclick = () => { if (confirm('Remettre le chronomètre à zéro ?')) { if (BZ.undo) BZ.undo.mark('Chronomètre'); if (BZ.game) BZ.game.onTimerReset(); Object.assign(BZ.store.timer, { elapsed: 0, running: false, since: 0 }); BZ.commit(); } };

    tick = setInterval(() => { if (BZ.store.timer.running) $('#sbTime').textContent = fmt(elapsed()); }, 1000);
    // Les menus fixes (nav, résultats) se calent sous l'en-tête, dont la hauteur varie
    const setH = () => document.documentElement.style.setProperty('--hh', $('#top').offsetHeight + 'px');
    new ResizeObserver(setH).observe($('#top')); setH();
  });

  BZ.renderers.push(() => {
    const v = BZ.clock.get(), cl = BZ.clues.list(), c = BZ.rooms.count();
    $('#sbClock').textContent = v + '/6';
    $('#sbClock').style.color = BZ.clock.color(v);
    $('#sbClockName').textContent = BZ.clock.name();
    $('#sbRev').textContent = cl.filter(g => g.found >= 3).length + '/' + cl.length;
    $('#sbSrc').textContent = cl.reduce((n, g) => n + g.found, 0) + '/' + cl.reduce((n, g) => n + g.total, 0);
    $('#sbRoom').value = BZ.store.current || '';
    $('#sbExp').textContent = c.done + '/' + c.total;
    $('#sbTime').textContent = fmt(elapsed());
    $('#sbPlay').textContent = BZ.store.timer.running ? '⏸' : '▶';
    $('#sbTable').classList.toggle('primary', !!BZ.store.ui.table);
  });
})();
