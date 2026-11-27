/* Point d'entrée : construit la navigation et les pages, lance les modules, charge l'état. */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$;
  const D = BZ.data;

  // Navigation groupée
  let nav = '';
  Object.keys(D.groups).forEach(g => {
    nav += `<small class="navlabel" data-group="${g}">${D.groups[g]}</small>`;
    D.tabs.filter(t => t.group === g).forEach(t => {
      nav += `<button data-tab="${t.id}" data-group="${g}"><span>${t.icon}</span>${t.label}</button>`;
    });
  });
  $('#nav').innerHTML = nav;

  // Pages, dans l'ordre historique (clés de sauvegarde stables) puis réordonnées par la navigation
  $('#main').innerHTML = Object.keys(BZ.content).map(id => `<section class="page" id="${id}">${BZ.content[id]}</section>`).join('') +
    '<div class="footer">Dossier de maîtrise évolutif · Sauvegarde automatique dans ce navigateur · Export JSON conseillé avant tout changement d’appareil</div>';

  BZ.inits.forEach(fn => fn());

  try {
    const old = localStorage.getItem(BZ.KEY);
    if (old) BZ.apply(JSON.parse(old));
  } catch (e) { BZ.notify('Ancienne sauvegarde illisible'); }

  BZ.goto(BZ.store.ui.tab && $('#' + BZ.store.ui.tab + '.page') ? BZ.store.ui.tab : D.defaultTab, true);
  BZ.refresh();

  $('#nav').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) BZ.goto(b.dataset.tab); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-goto]');
    if (a) { e.preventDefault(); BZ.goto(a.dataset.goto); }
  });

  // Saisie libre : sauvegarde sans re-rendre. Cases, listes : sauvegarde + rafraîchissement.
  document.addEventListener('input', e => { if (e.target.matches('[data-save]')) BZ.save(); });
  document.addEventListener('change', e => { if (e.target.matches('[data-save], [data-clue], input[name=clock]')) BZ.commit(); });

  $('#save').onclick = () => BZ.save(false);
  $('#export').onclick = BZ.exportJSON;
  const file = $('#file');
  $('#import').onclick = () => file.click();
  file.onchange = async () => {
    if (!file.files[0]) return;
    try {
      const d = JSON.parse(await file.files[0].text());
      if (confirm('Importer cette sauvegarde et remplacer les données affichées ?')) { BZ.apply(d); BZ.rebase = true; BZ.commit(); BZ.notify('Sauvegarde importée'); }
    } catch (e) { alert('Fichier JSON invalide ou incompatible.'); }
    file.value = '';
  };
})();
