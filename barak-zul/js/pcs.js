/* Suivi des personnages-joueurs (réserves Cypher, état, XP). */
(function () {
  const BZ = window.BZ, $ = BZ.$, esc = BZ.esc;
  const POOLS = [['might', 'Puissance'], ['speed', 'Rapidité'], ['int', 'Intellect']];
  const DMG = ['En forme', 'Affaibli', 'Diminué', 'Mort'];
  const newPc = () => ({ name: '', tier: 1, might: { c: 10, m: 10 }, speed: { c: 10, m: 10 }, int: { c: 10, m: 10 },
    dmg: 0, armor: 0, xp: 0, cyph: '', notes: '' });
  const num = v => Math.max(0, Math.floor(Number(v) || 0));

  BZ.inits.push(() => {
    const host = $('#pcHost');
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-pa]'); if (!b) return;
      const pcs = BZ.store.pcs, i = Number(b.dataset.i), p = pcs[i];
      if (b.dataset.pa === 'add') pcs.push(newPc());
      else if (b.dataset.pa === 'del') { if (confirm('Supprimer ce personnage ?')) pcs.splice(i, 1); else return; }
      else if (b.dataset.pa === 'pool') { const q = p[b.dataset.k]; q.c = Math.max(0, Math.min(q.m, q.c + Number(b.dataset.d))); }
      else if (b.dataset.pa === 'full') POOLS.forEach(([k]) => { p[k].c = p[k].m; });
      BZ.commit();
    });
    host.addEventListener('input', e => {
      const f = e.target.dataset.f; if (!f) return;
      const p = BZ.store.pcs[Number(e.target.dataset.i)], k = e.target.dataset.k;
      if (k) { p[k].m = num(e.target.value); p[k].c = Math.min(p[k].c, p[k].m); }
      else p[f] = ['tier', 'armor', 'xp'].includes(f) ? num(e.target.value) : e.target.value;
      BZ.save();
    });
    host.addEventListener('change', e => {
      if (e.target.dataset.f === 'dmg') { BZ.store.pcs[Number(e.target.dataset.i)].dmg = Number(e.target.value); BZ.commit(); }
      else if (e.target.dataset.k) BZ.commit();
    });
  });

  function card(p, i) {
    const pools = POOLS.map(([k, label]) => `<div class="pool"><span class="sbl">${label}</span>
      <div><button class="btn mini" data-pa="pool" data-i="${i}" data-k="${k}" data-d="-1">−</button>
      <b class="${p[k].c === 0 ? 'zero' : ''}">${p[k].c}</b>/<input type="number" min="0" class="pmax" data-i="${i}" data-f="pool" data-k="${k}" value="${p[k].m}">
      <button class="btn mini" data-pa="pool" data-i="${i}" data-k="${k}" data-d="1">+</button></div></div>`).join('');
    return `<div class="card pc dmg-${p.dmg}"><div class="pch">
        <input type="text" data-i="${i}" data-f="name" value="${esc(p.name)}" placeholder="Nom du personnage">
        <button class="btn mini noprint" data-pa="full" data-i="${i}" title="Remet les réserves au maximum">Repos</button>
        <button class="btn mini noprint" data-pa="del" data-i="${i}">✕</button></div>
      <div class="pools">${pools}</div>
      <div class="pcrow"><label>État <select data-i="${i}" data-f="dmg">${DMG.map((d, n) => `<option value="${n}"${n === p.dmg ? ' selected' : ''}>${d}</option>`).join('')}</select></label>
        <label>Niveau <input type="number" min="0" data-i="${i}" data-f="tier" value="${p.tier}"></label>
        <label>Armure <input type="number" min="0" data-i="${i}" data-f="armor" value="${p.armor}"></label>
        <label>PX <input type="number" min="0" data-i="${i}" data-f="xp" value="${p.xp}"></label></div>
      <div class="field"><label>Chiffres / objets clés</label><input type="text" data-i="${i}" data-f="cyph" value="${esc(p.cyph)}"></div>
      <div class="field"><label>Notes (liens, intrusions utilisées, états)</label><textarea data-i="${i}" data-f="notes">${esc(p.notes)}</textarea></div></div>`;
  }

  BZ.renderers.push(() => {
    const host = $('#pcHost');
    if (host.contains(document.activeElement) && document.activeElement.matches('input[type=text],textarea')) return; // ne pas casser la saisie
    host.innerHTML = '<div class="actions noprint" style="justify-content:flex-start;margin-bottom:10px"><button class="btn primary" data-pa="add">+ Ajouter un PJ</button></div>' +
      (BZ.store.pcs.length ? '<div class="grid">' + BZ.store.pcs.map(card).join('') + '</div>' : '<p class="muted small">Aucun PJ pour l’instant.</p>');
  });
})();
