/* Menu Outils : impression ciblée, nouvelle séance, réinitialisation. Ajoute aussi dés et note rapide à la barre d'état. */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$;

  function printPage(id) {
    const page = id && $('#' + id + '.page');
    if (page) { document.body.dataset.print = id; page.classList.add('print-me'); }
    const done = () => { delete document.body.dataset.print; $$('.print-me').forEach(p => p.classList.remove('print-me')); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  }

  function reset(full) {
    const msg = full ? 'Tout effacer (horloge, indices, salles, rencontres, notes, journal, PJ) ? Une sauvegarde JSON sera d’abord téléchargée.'
      : 'Nouvelle séance : remet à zéro horloge, indices, salles, rencontres, chronomètres et cases de suivi (notes écrites, journal et PJ conservés). Une sauvegarde JSON sera d’abord téléchargée.';
    if (!confirm(msg)) return;
    BZ.exportJSON();
    if (BZ.undo) BZ.undo.mark(full ? 'Tout réinitialiser' : 'Nouvelle séance');
    const s = BZ.store;
    Object.assign(s, { rooms: {}, current: '', enc: {}, timer: { elapsed: 0, running: false, since: 0 }, game: { base: 0, running: false, since: 0, scale: 10, show: true } });
    $$('[data-clue]').forEach(e => { e.checked = false; });
    $$('[data-save]').forEach(e => { if (e.type === 'checkbox') e.checked = false; });
    const r = $('input[name=clock][value="0"]'); if (r) r.checked = true;
    if (full) {
      s.journal = []; s.pcs = [];
      $$('[data-save]').forEach(e => { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    }
    BZ.rebase = true;
    BZ.commit();
    BZ.notify(full ? 'Dossier réinitialisé' : 'Nouvelle séance prête');
  }

  // Remises à zéro ciblées : chacune demande confirmation et reste annulable (bouton Annuler du bandeau).
  const PARTS = {
    'rz-timers': ['Chronomètre du bandeau et temps de jeu de la carte', 'Chronomètres', () => {
      Object.assign(BZ.store.timer, { elapsed: 0, running: false, since: 0 });
      Object.assign(BZ.store.game, { base: 0, running: false, since: 0, ref: 0 });
    }],
    'rz-clock': ['L’horloge de crise (stade 0)', 'Horloge de crise', () => { const r = $('input[name=clock][value="0"]'); if (r) r.checked = true; }],
    'rz-clues': ['Toutes les cases d’indices', 'Indices', () => { $$('[data-clue]').forEach(e => { e.checked = false; }); }],
    'rz-rooms': ['L’exploration des salles (explorées, salle courante)', 'Salles', () => { BZ.store.rooms = {}; BZ.store.current = ''; }],
    'rz-enc': ['L’état des rencontres (résolues, PV)', 'Rencontres', () => { BZ.store.enc = {}; }],
    'rz-fields': ['Les champs de suivi et notes de la route et de l’enclave (cases et textes)', 'Champs de suivi', () => {
      $$('#route [data-save], #enclave [data-save]').forEach(e => { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    }]
  };
  function resetPart(key) {
    const p = PARTS[key]; if (!p) return;
    if (!confirm('Remettre à zéro : ' + p[0] + ' ?\nTu pourras annuler avec le bouton « ↶ Annuler » du bandeau.')) return;
    BZ.undo.mark(p[1]);
    p[2]();
    BZ.rebase = true; BZ.commit(); BZ.notify(p[1] + ' remis à zéro');
  }

  // Mode test : instantané de tout le dossier ; on peut tester librement puis restaurer l'état exact d'avant.
  const TKEY = BZ.KEY + '-test';
  const testOn = () => { try { return !!localStorage.getItem(TKEY); } catch (e) { return false; } };
  function testUI() {
    const on = testOn();
    $$('[data-tool=test-start]').forEach(b => { b.hidden = on; });
    $$('[data-tool=test-restore], [data-tool=test-keep]').forEach(b => { b.hidden = !on; });
    const bar = $('#testBar'); if (bar) bar.hidden = !on;
  }
  function testStart() {
    if (testOn()) return;
    try { localStorage.setItem(TKEY, JSON.stringify(BZ.collect())); } catch (e) { alert('Instantané impossible : stockage local indisponible.'); return; }
    BZ.undo.clear(); testUI(); BZ.notify('Mode test : l’état actuel est mémorisé');
  }
  function testEnd(restore) {
    const raw = localStorage.getItem(TKEY); if (!raw) return;
    if (restore) {
      if (!confirm('Terminer le test et restaurer l’état d’avant (horloge, indices, salles, rencontres, notes, journal, PJ, chronomètres) ?')) return;
      BZ.apply(JSON.parse(raw)); BZ.rebase = true;
    } else if (!confirm('Terminer le test en gardant tout ce qui a été modifié ?')) return;
    localStorage.removeItem(TKEY);
    BZ.undo.clear(); BZ.commit(); testUI();
    BZ.notify(restore ? 'État d’avant le test restauré' : 'Test terminé, modifications conservées');
  }

  BZ.inits.push(() => {
    const menu = $('#toolsMenu');
    $('#top').insertAdjacentHTML('beforeend', '<div class="testbar" id="testBar" hidden><b>MODE TEST</b> : tout ce que tu fais est provisoire. <button class="btn mini" data-tool="test-restore">Restaurer l’état d’avant</button><button class="btn mini" data-tool="test-keep">Garder les changements</button></div>');
    $('#testBar').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (!b) return; if (b.dataset.tool === 'test-restore') testEnd(true); else testEnd(false); });
    testUI();
    $('#tools').onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; };
    document.addEventListener('click', e => { if (!e.target.closest('.menuwrap')) menu.hidden = true; });
    menu.addEventListener('click', e => {
      const b = e.target.closest('[data-tool]'); if (!b) return;
      menu.hidden = true;
      const t = b.dataset.tool;
      if (t === 'print-session') printPage('session');
      else if (t === 'print-journal') printPage('journal');
      else if (t === 'print-all') printPage('');
      else if (t === 'new') reset(false);
      else if (t === 'wipe') reset(true);
      else if (t === 'test-start') testStart();
      else if (t === 'test-restore') testEnd(true);
      else if (t === 'test-keep') testEnd(false);
      else if (t === 'undo') BZ.undo.run();
      else if (t.indexOf('rz-') === 0) resetPart(t);
    });

    const right = $('#statusbar .sb.right');
    right.insertAdjacentHTML('afterbegin', '<button class="btn mini" id="sbDice" title="Lanceur de dés">🎲 Dés</button><button class="btn mini" id="sbNote" title="Note rapide au journal (touche n)">📝 Note</button>');
    $('#sbDice').onclick = () => BZ.dice.toggle();
    const note = () => { const t = prompt('Note rapide pour le journal :'); if (t) BZ.addNote(t, 'note'); };
    $('#sbNote').onclick = note;
    document.addEventListener('keydown', e => {
      if (e.key === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches('input,textarea,select')) { e.preventDefault(); note(); }
    });
  });
})();
