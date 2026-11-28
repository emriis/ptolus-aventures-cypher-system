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
      : 'Nouvelle séance : remet à zéro horloge, indices, salles, rencontres et chronomètre (notes, journal et PJ conservés). Une sauvegarde JSON sera d’abord téléchargée.';
    if (!confirm(msg)) return;
    BZ.exportJSON();
    const s = BZ.store;
    Object.assign(s, { rooms: {}, current: '', enc: {}, timer: { elapsed: 0, running: false, since: 0 }, game: { base: 0, running: false, since: 0, scale: 10, show: true } });
    $$('[data-clue]').forEach(e => { e.checked = false; });
    const r = $('input[name=clock][value="0"]'); if (r) r.checked = true;
    if (full) {
      s.journal = []; s.pcs = [];
      $$('[data-save]').forEach(e => { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    }
    BZ.rebase = true;
    BZ.commit();
    BZ.notify(full ? 'Dossier réinitialisé' : 'Nouvelle séance prête');
  }

  BZ.inits.push(() => {
    const menu = $('#toolsMenu');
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
