/* Noyau : état, sauvegarde locale, navigation, utilitaires. */
(function () {
  const BZ = window.BZ;
  BZ.KEY = 'barak-zul-dossier-mj-v1'; // même clé que l'ancienne version : les sauvegardes restent lisibles
  BZ.inits = [];      // fonctions exécutées une fois la page construite
  BZ.renderers = [];  // fonctions rappelées à chaque changement d'état
  BZ.store = {
    rooms: {},        // { E3: 'cur' | 'done' }
    current: '',      // salle courante
    enc: {},          // { clé: { st, pv } }
    timer: { elapsed: 0, running: false, since: 0 },
    game: { base: 0, running: false, since: 0, scale: 10, show: true, link: false, ref: 0 }, // temps de jeu de la carte (minutes), distinct du chronomètre
    journal: [],      // [{ t, m, k, x }] horodatage, chrono, type, texte
    pcs: [],          // personnages-joueurs
    ui: { table: false, font: 0, tab: '' }
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  BZ.$ = $; BZ.$$ = $$;
  BZ.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Normalisation sans accents, longueur conservée pour retrouver les positions dans le texte d'origine
  BZ.norm = s => Array.from(s).map(c => (c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() || c)[0]).join('');
  BZ.text = el => el.textContent.replace(/\s+/g, ' ').trim();
  BZ.tabLabel = id => (BZ.data.tabs.find(t => t.id === id) || {}).label || id;

  let toastTimer;
  BZ.notify = t => {
    const el = $('#toast');
    el.textContent = t; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1700);
  };

  BZ.collect = () => {
    const d = { version: 3, fields: {}, clues: [], clock: Number($('input[name=clock]:checked')?.value || 0) };
    $$('[data-save]').forEach((e, i) => { d.fields[e.id || 'field' + i] = e.type === 'checkbox' ? e.checked : e.value; });
    $$('[data-clue]').forEach(e => d.clues.push(e.checked));
    Object.keys(BZ.store).forEach(k => { d[k] = BZ.store[k]; });
    return d;
  };

  BZ.apply = d => {
    if (!d || typeof d !== 'object') throw Error('invalid');
    $$('[data-save]').forEach((e, i) => {
      const k = e.id || 'field' + i;
      if (d.fields && Object.prototype.hasOwnProperty.call(d.fields, k)) {
        if (e.type === 'checkbox') e.checked = !!d.fields[k]; else e.value = d.fields[k];
      }
    });
    $$('[data-clue]').forEach((e, i) => { if (d.clues && i < d.clues.length) e.checked = !!d.clues[i]; });
    const r = $('input[name=clock][value="' + Math.max(0, Math.min(6, Number(d.clock) || 0)) + '"]');
    if (r) r.checked = true;
    Object.keys(BZ.store).forEach(k => {
      if (d[k] === undefined) return;
      const merge = typeof BZ.store[k] === 'object' && !Array.isArray(BZ.store[k]) && k !== 'rooms' && k !== 'enc';
      BZ.store[k] = merge ? Object.assign(BZ.store[k], d[k]) : d[k];
    });
  };

  BZ.exportJSON = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(BZ.collect(), null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'barak-zul-sauvegarde.json'; a.click();
    URL.revokeObjectURL(url); BZ.notify('Export JSON préparé');
  };

  BZ.save = (silent = true) => {
    try {
      localStorage.setItem(BZ.KEY, JSON.stringify(BZ.collect()));
      if (!silent) BZ.notify('Dossier sauvegardé dans ce navigateur');
    } catch (e) { if (!silent) BZ.notify('Sauvegarde locale indisponible'); }
  };

  BZ.refresh = () => { BZ.renderers.forEach(fn => fn()); };
  BZ.commit = () => { BZ.save(); BZ.refresh(); };

  BZ.goto = (id, keepScroll) => {
    if (!$('#' + id + '.page')) return;
    $$('.page').forEach(p => p.classList.toggle('active', p.id === id));
    $$('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === id));
    BZ.store.ui.tab = id;
    if (!keepScroll) window.scrollTo({ top: 0 });
  };

  // Rend visible un élément : bon onglet, blocs dépliés, défilement, surbrillance
  BZ.reveal = el => {
    const page = el.closest('.page');
    if (page) BZ.goto(page.id, true);
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (p.tagName === 'DETAILS') p.open = true;
      if (p.classList && p.classList.contains('collapsed')) p.classList.remove('collapsed');
    }
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 2200);
  };
})();
