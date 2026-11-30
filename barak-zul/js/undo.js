/* Annulation : revient à l'état d'avant la dernière action marquante (horloge, salles, indices, rencontres, cases de suivi, remises à zéro). */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$;
  const MAX = 30, stack = [];
  let last = null, restoring = false, skip = false;

  const checks = () => { const o = {}; $$('[data-save]').forEach((e, i) => { if (e.type === 'checkbox') o[e.id || 'field' + i] = e.checked; }); return o; };
  const snap = () => {
    const s = BZ.store;
    return JSON.parse(JSON.stringify({ rooms: s.rooms, current: s.current, enc: s.enc, timer: s.timer, game: s.game, jlen: s.journal.length,
      clues: $$('[data-clue]').map(e => e.checked), clock: BZ.clock.get(), checks: checks() }));
  };
  const sig = o => JSON.stringify([o.rooms, o.current, o.enc, o.clues, o.clock, o.checks]);
  const why = (a, b) => (a.clock !== b.clock ? 'Horloge de crise'
    : JSON.stringify(a.clues) !== JSON.stringify(b.clues) ? 'Indice'
    : JSON.stringify(a.enc) !== JSON.stringify(b.enc) ? 'Rencontre'
    : (JSON.stringify(a.rooms) !== JSON.stringify(b.rooms) || a.current !== b.current) ? 'Salle'
    : 'Case de suivi');

  function push(entry) { stack.push(entry); if (stack.length > MAX) stack.shift(); }

  // Appelé juste avant une remise à zéro : l'état courant devient un point de retour (avec les chronomètres si withTimers).
  function mark(label, withTimers) { push(Object.assign(snap(), { label, withTimers: withTimers !== false })); skip = true; }

  function restore(e) {
    const s = BZ.store;
    s.rooms = e.rooms; s.current = e.current; s.enc = e.enc;
    $$('[data-clue]').forEach((c, i) => { if (i < e.clues.length) c.checked = !!e.clues[i]; });
    const r = $('input[name=clock][value="' + e.clock + '"]'); if (r) r.checked = true;
    $$('[data-save]').forEach((c, i) => { const k = c.id || 'field' + i; if (c.type === 'checkbox' && k in e.checks) c.checked = !!e.checks[k]; });
    if (e.withTimers) { Object.assign(s.timer, e.timer); Object.assign(s.game, e.game); }
    s.journal = s.journal.filter((j, i) => i < e.jlen || j.k !== 'auto');
    BZ.rebase = true; restoring = true; BZ.commit(); restoring = false; last = snap();
  }

  function ui() {
    const b = $('#sbUndo'); if (!b) return;
    const e = stack[stack.length - 1];
    b.disabled = !e;
    b.title = e ? 'Annuler : ' + e.label + ' (Ctrl+Z)' : 'Rien à annuler';
  }

  BZ.undo = {
    mark,
    clear() { stack.length = 0; last = snap(); ui(); },
    can: () => stack.length > 0,
    run() {
      const e = stack.pop(); if (!e) { BZ.notify('Rien à annuler'); return; }
      restore(e); ui(); BZ.notify('Annulé : ' + e.label);
    }
  };

  const orig = BZ.commit;
  BZ.commit = function () {
    const before = last;
    orig.apply(this, arguments);
    const now = snap();
    if (!restoring && before && !skip && sig(before) !== sig(now)) push(Object.assign(before, { label: why(before, now), withTimers: false }));
    skip = false; last = now; ui();
  };

  BZ.inits.push(() => {
    const right = $('#statusbar .sb.right');
    right.insertAdjacentHTML('afterbegin', '<button class="btn mini" id="sbUndo" disabled>↶ Annuler</button>');
    $('#sbUndo').onclick = () => BZ.undo.run();
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !e.target.matches('input,textarea,select')) { e.preventDefault(); BZ.undo.run(); }
    });
  });
  // Premier point de référence : état chargé depuis la sauvegarde locale (main.js appelle BZ.refresh après le chargement)
  BZ.renderers.push(() => { if (last === null) { last = snap(); ui(); } });
})();
