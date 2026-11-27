/* Journal de séance : notes manuelles + consignation automatique des changements d'état. */
(function () {
  const BZ = window.BZ, $ = BZ.$, esc = BZ.esc;
  const KINDS = { note: 'Note', dec: 'Décision', inc: 'Incident', auto: 'Auto' };
  const chrono = () => { const t = BZ.store.timer; return t.elapsed + (t.running ? Date.now() - t.since : 0); };
  const clk = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 3600) + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0'); };
  const hm = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  let prev = null, filter = '';

  BZ.log = (text, kind) => { BZ.store.journal.push({ t: Date.now(), m: chrono(), k: kind || 'note', x: text }); BZ.save(); };
  BZ.addNote = (text, kind) => { if (text && text.trim()) { BZ.log(text.trim(), kind); BZ.refresh(); } };

  BZ.journalText = () => BZ.store.journal.map(e =>
    `[${new Date(e.t).toLocaleString('fr-FR')} · chrono ${clk(e.m)}] ${KINDS[e.k] || e.k} : ${e.x}`).join('\n');

  BZ.inits.push(() => {
    const host = $('#jHost');
    host.innerHTML = `<div class="card noprint"><div class="jform">
        <select id="jKind">${['note', 'dec', 'inc'].map(k => `<option value="${k}">${KINDS[k]}</option>`).join('')}</select>
        <input type="text" id="jText" placeholder="Que s'est-il passé ? (Entrée pour ajouter)">
        <button class="btn primary" id="jAdd">Ajouter</button></div>
        <div class="jtools"><select id="jFilter"><option value="">Tout afficher</option>${Object.keys(KINDS).map(k => `<option value="${k}">${KINDS[k]}</option>`).join('')}</select>
        <button class="btn mini" id="jTxt">↓ Exporter en texte</button><button class="btn mini" id="jClear">Vider le journal</button></div></div>
      <div id="jList"></div>`;
    const add = () => { const i = $('#jText'); BZ.addNote(i.value, $('#jKind').value); i.value = ''; i.focus(); };
    $('#jAdd').onclick = add;
    $('#jText').addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
    $('#jFilter').onchange = e => { filter = e.target.value; renderList(); };
    $('#jTxt').onclick = () => {
      const url = URL.createObjectURL(new Blob([BZ.journalText()], { type: 'text/plain;charset=utf-8' }));
      const a = document.createElement('a'); a.href = url; a.download = 'barak-zul-journal.txt'; a.click(); URL.revokeObjectURL(url);
    };
    $('#jClear').onclick = () => { if (confirm('Vider tout le journal ?')) { BZ.store.journal = []; BZ.commit(); } };
    $('#jList').addEventListener('click', e => {
      const b = e.target.closest('[data-del]');
      if (b) { BZ.store.journal.splice(Number(b.dataset.del), 1); BZ.commit(); }
    });
  });

  function renderList() {
    const list = BZ.store.journal.map((e, i) => ({ e, i })).filter(o => !filter || o.e.k === filter).reverse();
    $('#jList').innerHTML = list.length ? list.map(({ e, i }) =>
      `<div class="jr k-${e.k}"><div class="jm"><span>${hm(e.t)}</span><span class="muted">⏱ ${clk(e.m)}</span><span class="jk">${KINDS[e.k] || e.k}</span></div>
        <div class="jx">${esc(e.x)}</div><button class="btn mini noprint" data-del="${i}" title="Supprimer">✕</button></div>`).join('')
      : '<p class="muted small">Aucune entrée.</p>';
  }

  function autoLog() {
    const E = BZ.encounters, states = BZ.data.encounterStates;
    const snap = {
      clock: BZ.clock.get(), cur: BZ.store.current,
      rev: BZ.clues.list().map(g => g.found >= 3),
      enc: E.list.map(e => E.state(e).st || '')
    };
    if (BZ.rebase) { prev = null; BZ.rebase = false; }
    if (prev) {
      if (snap.clock !== prev.clock) BZ.log(`Horloge de crise ${prev.clock} → ${snap.clock} (${BZ.clock.name()})`, 'auto');
      if (snap.cur !== prev.cur && snap.cur) BZ.log(`Salle courante : ${snap.cur} — ${BZ.rooms.byId[snap.cur].name}`, 'auto');
      BZ.clues.list().forEach((g, i) => { if (snap.rev[i] !== prev.rev[i]) BZ.log(`Révélation ${snap.rev[i] ? 'établie' : 'annulée'} : ${g.title}`, 'auto'); });
      E.list.forEach((e, i) => {
        if (snap.enc[i] !== prev.enc[i]) {
          const o = states.find(s => s.v === snap.enc[i]);
          BZ.log(`Rencontre « ${e.name} » : ${o ? o.label : snap.enc[i]}`, 'auto');
        }
      });
    }
    prev = snap;
  }

  BZ.renderers.push(() => { autoLog(); renderList(); });
})();
