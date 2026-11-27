/* Lanceur de dés : test Cypher (d20 contre 3 × niveau) et dés simples. */
(function () {
  const BZ = window.BZ, $ = BZ.$;
  const hist = [];
  const roll = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + a[0] % n; };

  function cypher() {
    const lvl = Number($('#dLvl').value), net = Number($('#dMod').value);
    const eff = Math.max(0, Math.min(10, lvl - net)), target = 3 * eff, r = roll(20);
    const notes = [];
    if (r === 1) notes.push('1 naturel : intrusion du MJ');
    if (r >= 17 && r < 20) notes.push('effet mineur possible');
    if (r === 20) notes.push('effet majeur possible');
    if (target > 20) notes.push('cible > 20 : à réduire par facilités');
    const ok = r >= target;
    push(`<b>d20 = ${r}</b> vs ${target} (niv. ${eff}) → <b class="${ok ? 'ok' : 'ko'}">${ok ? 'Réussite' : 'Échec'}</b>${notes.length ? ' · ' + notes.join(' · ') : ''}`);
  }

  function push(html) { hist.unshift(html); hist.length = Math.min(hist.length, 8); render(); }
  function render() { $('#dHist').innerHTML = hist.map((h, i) => `<div class="dh${i ? ' old' : ''}">${h}</div>`).join(''); }

  BZ.inits.push(() => {
    const panel = document.createElement('div');
    panel.className = 'dice noprint'; panel.id = 'dice'; panel.hidden = true;
    const lv = [...Array(11).keys()].map(n => `<option value="${n}"${n === 3 ? ' selected' : ''}>Niveau ${n} (${3 * n})</option>`).join('');
    const mod = [3, 2, 1, 0, -1, -2, -3].map(n => `<option value="${n}"${n === 0 ? ' selected' : ''}>${n > 0 ? n + ' facilité' + (n > 1 ? 's' : '') : n < 0 ? -n + ' entrave' + (n < -1 ? 's' : '') : 'Aucune modif.'}</option>`).join('');
    panel.innerHTML = `<h4>Dés</h4>
      <div class="drow"><select id="dLvl">${lv}</select><select id="dMod">${mod}</select></div>
      <button class="btn primary" id="dGo" style="width:100%;margin:6px 0">Test Cypher (d20)</button>
      <div class="drow">${[4, 6, 8, 10, 12, 20, 100].map(n => `<button class="btn mini" data-d="${n}">d${n}</button>`).join('')}</div>
      <div id="dHist" class="dhist"></div>`;
    document.body.appendChild(panel);
    $('#dGo').onclick = cypher;
    panel.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) push(`d${b.dataset.d} = <b>${roll(Number(b.dataset.d))}</b>`); });
    BZ.dice = { toggle: () => { panel.hidden = !panel.hidden; } };
    document.addEventListener('keydown', e => { if (e.key === 'Escape') panel.hidden = true; });
  });
})();
