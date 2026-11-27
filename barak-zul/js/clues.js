/* Indices : décompte par révélation (règle des trois sources). */
(function () {
  const BZ = window.BZ, $ = BZ.$, $$ = BZ.$$;

  // [{ title, found, total, sources: [{ text, box }] }]
  BZ.clues = {
    list: () => $$('#clues [data-group]').map(g => {
      const boxes = $$('[data-clue]', g);
      return {
        title: BZ.text($('h3', g)),
        found: boxes.filter(b => b.checked).length,
        total: boxes.length,
        sources: boxes.map(b => ({ box: b, text: BZ.text(b.closest('label')) }))
      };
    })
  };

  BZ.renderers.push(() => {
    $$('#clues [data-group]').forEach(g => {
      const boxes = $$('[data-clue]', g), v = boxes.filter(x => x.checked).length;
      const c = $('.count', g);
      c.textContent = v + ' / ' + boxes.length + ' sources';
      c.classList.toggle('good', v >= 3);
    });
  });
})();
