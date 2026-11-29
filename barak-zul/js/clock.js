/* Horloge de crise : état porté par les boutons radio de l'onglet « Horloge de crise ». */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$;

  const get = () => Number($('input[name=clock]:checked')?.value || 0);
  const set = v => {
    const r = $('input[name=clock][value="' + Math.max(0, Math.min(6, v)) + '"]');
    if (r) { r.checked = true; BZ.commit(); }
  };
  const color = v => (v < 2 ? 'var(--green)' : v < 4 ? 'var(--gold)' : 'var(--red)');
  BZ.clock = { get, set, color, name: () => BZ.data.clockNames[get()] };

  BZ.inits.push(() => {
    $('#clockUp').onclick = () => set(get() + 1);
    $('#clockDown').onclick = () => set(get() - 1);
    $('#clockReset').onclick = () => { if (confirm('Réinitialiser l’horloge au stade 0 ?')) set(0); };
  });

  // Bandeau « Maintenant » : construit à partir des fiches de stade de la page (aucune donnée en double).
  const PHASE = ['régulier', 'régulier', 'régulier', 'hésitant', 'hésitant', 'désaccordé', 'désaccordé'];
  function renderNow(v) {
    const box = $('#clockNow'), stages = $$('#stages .stage');
    if (!box || !stages.length) return;
    const row = (i, c) => stages[i].querySelector(c + ' span').innerHTML;
    const rules = [];
    for (let i = 1; i <= v; i++) rules.push('<li><span class="muted">Stade ' + i + ' :</span> ' + row(i, '.sg-r') + '</li>');
    box.innerHTML =
      '<div class="now-h"><b>Maintenant</b> · stade ' + v + ' · ' + BZ.clock.name() + ' · pouls <em>' + PHASE[v] + '</em></div>' +
      '<div class="now-g"><div><div class="muted small">À décrire</div>' + row(v, '.sg-d') + '</div>' +
      '<div><div class="muted small">Alya et automates</div>' + row(v, '.sg-a') + '</div></div>' +
      '<div class="muted small">Règles en vigueur</div>' +
      (rules.length ? '<ul>' + rules.join('') + '</ul>' : '<p class="small">' + row(0, '.sg-r') + '</p>');
    const ph = v < 3 ? 0 : v < 5 ? 1 : 2;
    $$('.phase').forEach(e => e.classList.toggle('cur', Number(e.dataset.ph) === ph));
    $$('td[data-st]').forEach(e => { const [a, b] = e.dataset.st.split('-').map(Number); e.classList.toggle('cur', v >= a && v <= b); });
  }

  BZ.renderers.push(() => {
    const v = get();
    $('#clockNum').textContent = v;
    const st = $('#clockStatus');
    st.textContent = BZ.clock.name(); st.style.color = color(v);
    $('#clockBar2').style.width = (v / 6 * 100) + '%';
    $$('#stages .stage').forEach((e, i) => { e.classList.toggle('current', i === v); e.classList.toggle('done', i < v); });
    renderNow(v);
  });
})();
