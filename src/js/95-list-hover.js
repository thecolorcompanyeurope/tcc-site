/* List hover (design: Osmo directional list hover): on [data-list-hover], a fill (::before in 70-list-hover.css) moves to the hovered row.
   The first row entered fades in; moving between rows slides the fill. Mouse and trackpad only; no slide for reduced motion. */
(function () {
  function init() {
    var lists = document.querySelectorAll('[data-list-hover]');
    if (!lists.length || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    lists.forEach(function (list) {
      var current = null;
      function show(row) {
        if (current === row) return;
        if (current && !reduced) list.setAttribute('data-list-hover-slide', ''); else list.removeAttribute('data-list-hover-slide');
        if (current) current.removeAttribute('data-list-hover-on');
        list.style.setProperty('--lh-y', row.offsetTop + 'px');
        list.style.setProperty('--lh-h', row.offsetHeight + 'px');
        row.setAttribute('data-list-hover-on', '');
        list.setAttribute('data-list-hover-state', 'on');
        current = row;
      }
      [].slice.call(list.children).forEach(function (row) {
        if (row instanceof SVGElement) return;
        row.addEventListener('mouseenter', function () { show(row); });
      });
      list.addEventListener('mouseleave', function () {
        list.removeAttribute('data-list-hover-state');
        if (current) current.removeAttribute('data-list-hover-on');
        current = null;
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
