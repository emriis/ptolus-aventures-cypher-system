/* Tableau de bord de l'onglet « Séance » : fiche d'ouverture, salles, révélations, rencontres. */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$, esc = BZ.esc;
  let clueBoxes = [];

  BZ.inits.push(() => {
    const host = document.createElement('div');
    host.id = 'dashboard';
    host.innerHTML = `
      <div class="section"><div><h2>Tableau de bord</h2><p>Tout ce qu'il faut sous les yeux pendant la partie. Les états sont sauvegardés automatiquement.</p></div></div>
      <div class="card gold collapsible" id="dOpening"><h3>Fiche d'ouverture</h3>${BZ.data.opening}</div>
      <div class="card" id="dRooms"><h3>Salles</h3><div class="chips" id="dChips"></div>
        <p class="small muted">Clique une salle pour la définir comme salle courante (la précédente passe en « explorée »). Vert = explorée, or = ici.</p></div>
      <div id="dCurrent"></div>
      <div class="grid dash">
        <div class="card" id="dClues"><h3>Révélations</h3><div id="dCluesBody"></div></div>
        <div class="card" id="dEnc"><h3>Rencontres et dangers</h3><div id="dEncBody"></div></div>
      </div>
      <div class="card"><div class="field"><label>Notes prioritaires du MJ</label>
        <textarea data-save id="overviewNotes" placeholder="Décisions importantes à ne pas oublier..."></textarea></div></div>`;
    $('#session').prepend(host);

    host.addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const act = b.dataset.act, id = b.dataset.id;
      if (act === 'room') { if (BZ.store.current !== id) BZ.rooms.setCurrent(id); }
      else if (act === 'open-room') BZ.rooms.open(id);
      else if (act === 'mark') BZ.rooms.mark(id, b.dataset.st);
      else if (act === 'give') { clueBoxes[Number(b.dataset.ci)].checked = true; BZ.commit(); }
      else if (act === 'goto') BZ.goto(b.dataset.tab);
      else if (act === 'hp') BZ.encounters.hp(BZ.encounters.list[Number(b.dataset.i)], Number(b.dataset.d));
      else if (act === 'enc-open') BZ.encounters.open(BZ.encounters.list[Number(b.dataset.i)]);
    });
    host.addEventListener('change', e => {
      const s = e.target.closest('select[data-act=enc-st]');
      if (s) BZ.encounters.setState(BZ.encounters.list[Number(s.dataset.i)], s.value);
    });
  });

  const chipRow = letter => BZ.rooms.list.filter(r => r.id[0] === letter).map(r =>
    `<button class="chip s-${BZ.rooms.status(r.id) || 'none'}" data-act="room" data-id="${r.id}" title="${esc(r.name)}">${r.id}</button>`).join('');

  const cleanClone = node => {
    const c = node.cloneNode(true);
    $$('[id]', c).forEach(n => n.removeAttribute('id'));
    $$('[data-save],[data-clue]', c).forEach(n => { n.removeAttribute('data-save'); n.removeAttribute('data-clue'); n.disabled = true; });
    $$('.rbadge', c).forEach(n => n.remove());
    return c;
  };

  function currentPanel() {
    const id = BZ.store.current, r = id && BZ.rooms.byId[id];
    if (!r) return '<div class="callout small">Aucune salle courante. Choisis une salle ci-dessus pour afficher sa fiche ici.</div>';
    let body = '';
    if (r.el.tagName === 'DETAILS') {
      [r.el, ...r.extras].forEach(d => {
        const c = cleanClone(d), s = $('summary', c);
        const title = s ? BZ.text(s) : '';
        if (s) s.remove();
        body += `<div class="rf"><h4>${esc(title)}</h4>${c.innerHTML}</div>`;
      });
    } else if (r.el.classList.contains('card')) {
      const c = cleanClone(r.el); $('h3', c)?.remove();
      body = `<div class="rf">${c.innerHTML}</div>`;
    } else {
      body = '<p class="muted small">La fiche détaillée de cette étape se trouve dans l’onglet « Chemin vers Barak-Zûl ».</p>';
    }
    return `<div class="card blue curroom"><div class="curhead"><h3>${r.id} — ${esc(r.name)}</h3>
      <div class="actions"><button class="btn" data-act="open-room" data-id="${r.id}">Ouvrir dans le dossier</button>
      <button class="btn" data-act="mark" data-id="${r.id}" data-st="done">✔ Marquer explorée</button>
      <button class="btn" data-act="mark" data-id="${r.id}" data-st="">Quitter</button></div></div>${body}</div>`;
  }

  function cluesBody() {
    clueBoxes = [];
    return BZ.clues.list().map(g => {
      const cls = g.found >= 3 ? 'ok' : g.found ? 'mid' : 'low';
      const lab = g.found >= 3 ? 'établie' : g.found ? 'en cours' : 'non découverte';
      let hint = '';
      const next = g.sources.find(s => !s.box.checked);
      if (g.found < 3 && next) {
        clueBoxes.push(next.box);
        const t = next.text.length > 170 ? next.text.slice(0, 167) + '…' : next.text;
        hint = `<div class="hint">Relance possible : <em>${esc(t)}</em> <button class="btn mini" data-act="give" data-ci="${clueBoxes.length - 1}">✓ donnée</button></div>`;
      }
      return `<div class="rv ${cls}"><div class="rvh"><strong>${esc(g.title)}</strong><span class="rvs">${g.found}/${g.total} · ${lab}</span></div>${hint}</div>`;
    }).join('') + '<p class="small muted"><a href="#" data-goto="clues">Détail des sources et révélations 5 à 7 →</a></p>';
  }

  function encBody() {
    const E = BZ.encounters, here = e => E.isHere(e), res = e => !!E.state(e).st;
    const order = E.list.map((e, i) => ({ e, i })).sort((a, b) =>
      (res(a.e) - res(b.e)) || (here(b.e) - here(a.e)) || (a.i - b.i));
    return order.map(({ e, i }) => {
      const s = E.state(e);
      const hp = e.pv == null ? '' : `<span class="hp"><button class="btn mini" data-act="hp" data-i="${i}" data-d="-1">−</button><b>${s.pv == null ? e.pv : s.pv}</b>/${e.pv} PV<button class="btn mini" data-act="hp" data-i="${i}" data-d="1">+</button></span>`;
      const opts = BZ.data.encounterStates.map(o => `<option value="${o.v}"${o.v === s.st ? ' selected' : ''}>${o.label}</option>`).join('');
      return `<div class="enc${here(e) ? ' here' : ''}${res(e) ? ' resolved' : ''}">
        <div class="ench"><span class="lvl">${e.lvl ? 'N' + e.lvl : '—'}</span><strong>${esc(e.name)}</strong>${here(e) ? '<span class="rbadge cur">ici</span>' : ''}</div>
        <div class="encb">${hp}<select data-act="enc-st" data-i="${i}">${opts}</select><button class="btn mini" data-act="enc-open" data-i="${i}">fiche</button></div>
        <div class="encd">${esc(e.profile)}<br><span class="muted">${esc(e.where)} — <em>${esc(e.alt)}</em></span></div></div>`;
    }).join('');
  }

  BZ.renderers.push(() => {
    $('#dChips').innerHTML = `<span class="chipgrp">Chemin</span>${chipRow('T')}<span class="chipgrp">Enclave</span>${chipRow('E')}`;
    $('#dCurrent').innerHTML = currentPanel();
    $('#dCluesBody').innerHTML = cluesBody();
    $('#dEncBody').innerHTML = encBody();
  });
})();
