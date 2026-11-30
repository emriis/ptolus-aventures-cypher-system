/* Visionneuse des illustrations : agrandir sans quitter la page, télécharger pour partager. */
(function () {
  let box;

  const close = () => { if (box) { box.remove(); box = null; } };

  const open = a => {
    close();
    const src = a.getAttribute('href'), name = a.getAttribute('download') || src.split('/').pop();
    box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML = '<div class="lb-inner"><img src="' + src + '" alt="' + (a.querySelector('img')?.alt || '') + '">'
      + '<div class="lb-bar"><a class="btn" href="' + src + '" download="' + name + '">Télécharger pour partager</a>'
      + '<button class="btn" type="button" data-lb-close>Fermer</button></div></div>';
    document.body.appendChild(box);
  };

  document.addEventListener('click', e => {
    const a = e.target.closest('a.pnj-img');
    if (a) { e.preventDefault(); open(a); return; }
    if (box && (e.target === box || e.target.closest('[data-lb-close]'))) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
