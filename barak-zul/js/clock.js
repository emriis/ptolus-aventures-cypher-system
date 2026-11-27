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

  BZ.renderers.push(() => {
    const v = get();
    $('#clockNum').textContent = v;
    const st = $('#clockStatus');
    st.textContent = BZ.clock.name(); st.style.color = color(v);
    $('#clockBar2').style.width = (v / 6 * 100) + '%';
    $$('#stages .stage').forEach((e, i) => { e.classList.toggle('current', i === v); e.classList.toggle('done', i < v); });
  });
})();
