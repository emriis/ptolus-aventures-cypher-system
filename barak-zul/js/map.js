/* Carte circulaire : temps de jeu (distinct du chronomètre réel), ronde de la sentinelle de commandement et tournée d'Alya. */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$;
  const G = () => BZ.store.game;
  const timerMs = () => { const t = BZ.store.timer; return t.elapsed + (t.running ? Date.now() - t.since : 0); };
  // Temps de jeu : soit son propre minuteur (Auto), soit lié au chronomètre du bandeau (link) à la vitesse choisie.
  const gameMin = () => { const g = G(); return g.base + (g.link ? (timerMs() - g.ref) / 60000 * g.scale : g.running ? (Date.now() - g.since) / 60000 * g.scale : 0); };
  // Lié : remettre le chronomètre à zéro remet aussi le temps de jeu à zéro (appelé avant la remise à zéro du chronomètre)
  BZ.game = { min: gameMin, onTimerReset() { const g = G(); if (g.link) { g.base = 0; g.ref = 0; g.running = false; g.since = 0; } } };
  const fmt = m => { const t = Math.max(0, Math.floor(m)); return Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0'); };

  // Prépare un trajet : points {x, y, label, stay}, durée de cycle, aller-retour éventuel
  function build(cfg) {
    const pts = cfg.p.map(a => ({ x: a[0], y: a[1], label: a[2], stay: a[3] }));
    let seq = pts.map(p => Object.assign({}, p));
    if (cfg.pp && pts.length > 2) seq = seq.concat(pts.slice(1, -1).reverse().map(p => Object.assign({}, p, { stay: 0 })));
    const n = seq.length;
    let L = 0, S = 0;
    seq.forEach((p, i) => { const q = seq[(i + 1) % n]; p.d = n > 1 ? Math.hypot(q.x - p.x, q.y - p.y) : 0; L += p.d; S += p.stay; });
    const travel = Math.max(cfg.period - S, cfg.period * 0.12);
    const v = L ? L / travel : 1;
    let t = 0;
    seq.forEach(p => { p.t0 = t; p.t1 = t + p.stay; p.t2 = p.t1 + (L ? p.d / v : 0); t = p.t2; });
    return { seq, total: t || cfg.period };
  }

  function at(r, minutes) {
    const m = ((minutes % r.total) + r.total) % r.total, s = r.seq, n = s.length;
    let i = s.findIndex(p => m >= p.t0 && m < p.t2);
    if (i < 0) i = n - 1;
    const p = s[i];
    if (m < p.t1 || p.t2 === p.t1) return { x: p.x, y: p.y, stay: true, label: p.label };
    const q = s[(i + 1) % n], f = (m - p.t1) / (p.t2 - p.t1);
    let next = '';
    for (let k = 1; k <= n && !next; k++) next = s[(i + k) % n].label;
    return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, stay: false, label: next };
  }

  const place = (el, pos) => el.setAttribute('transform', 'translate(' + pos.x.toFixed(1) + ',' + pos.y.toFixed(1) + ')');
  const say = (who, pos) => who + ' : ' + (pos.stay ? 'en poste, ' : 'en route vers ') + pos.label;

  let sent, alya = {};

  function render() {
    const g = G(); if (!g || !sent) return;
    const m = gameMin();
    $('#gtTime').textContent = fmt(m);
    $('#gtPlay').textContent = g.link ? '⏱ lié' : g.running ? '⏸ Pause' : '▶ Auto';
    $('#gtPlay').disabled = !!g.link;
    $('#gtLink').checked = !!g.link;
    $('#gtScale').value = String(g.scale);
    $('#gtShow').checked = !!g.show;
    const st = BZ.clock ? BZ.clock.get() : 0;
    const route = alya[st <= 2 ? 0 : st <= 4 ? 1 : 2];
    const ps = at(sent, m), pa = at(route, m);
    place($('#mkSent'), ps); place($('#mkAlya'), pa);
    $('#mkSent').style.display = $('#mkAlya').style.display = g.show ? '' : 'none';
    $('#gtWhere').textContent = say('Sentinelle de commandement', ps) + '  ·  ' + say('Alya', pa);
  }

  BZ.inits.push(() => {
    const svg = $('.encmap'); if (!svg) return;
    sent = build(JSON.parse($('#rtSent').dataset.route));
    alya = [0, 1, 2].map(i => build(JSON.parse($('#rtAlya').dataset['s' + i])));

    const upd = fn => { fn(G()); BZ.commit(); };
    $('#gtScale').closest('label').insertAdjacentHTML('afterend', '<label class="sbl" title="Le temps de jeu avance quand le chronomètre ⏱ du bandeau tourne, à la vitesse choisie"><input type="checkbox" id="gtLink"> suit le ⏱ du bandeau</label>');
    $$('.maptools [data-gt]').forEach(b => { b.onclick = () => upd(g => { g.base = Math.max(0, gameMin() + Number(b.dataset.gt)); if (g.running) g.since = Date.now(); if (g.link) g.ref = timerMs(); }); });
    $('#gtPlay').onclick = () => upd(g => { if (g.link) return; if (g.running) { g.base = gameMin(); g.running = false; } else { g.since = Date.now(); g.running = true; } });
    $('#gtReset').onclick = () => { if (confirm('Remettre le temps de jeu à 0 h 00 ?')) { if (BZ.undo) BZ.undo.mark('Temps de jeu'); upd(g => { if (g.link) Object.assign(BZ.store.timer, { elapsed: 0, running: false, since: 0 }); g.base = 0; g.running = false; g.since = 0; g.ref = timerMs(); }); } };
    $('#gtScale').onchange = e => upd(g => { g.base = gameMin(); if (g.running) g.since = Date.now(); if (g.link) g.ref = timerMs(); g.scale = Number(e.target.value); });
    $('#gtLink').onchange = e => upd(g => { const m = gameMin(); g.link = e.target.checked; g.base = m; g.running = false; g.since = 0; g.ref = timerMs(); });
    $('#gtShow').onchange = e => upd(g => { g.show = e.target.checked; });
    setInterval(() => { if (G().running || (G().link && BZ.store.timer.running)) render(); }, 1000);
  });

  BZ.renderers.push(render);
})();
