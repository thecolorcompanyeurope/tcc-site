/* Click guard: registered before Lenis, so it runs first on window. A click a module already handled
   (preventDefault, e.g. finder chips on href="#") must not reach Lenis's anchor handler, which scrolls "#" to the top. */
window.addEventListener('click', function (e) { if (e.defaultPrevented) e.stopImmediatePropagation(); });
/* CMS card links: the API cannot link a list card to its own item page, so each card carries its bound slug in
   [data-cms-slug] and the collection path in [data-cms-base] (on the slug node or the card link). Fallback href = listing page. */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-cms-slug]').forEach(function (s) {
    var a = s.closest('a'), v = s.textContent.trim();
    var base = s.getAttribute('data-cms-base') || (a && a.getAttribute('data-cms-base'));
    if (a && base && v) a.setAttribute('href', window.tccLang.url(base + v));
  });
});
/* Recommendation modals (situation pages): [data-rec-open="id"] opens [data-rec-modal="id"]; [data-rec-close] (backdrop, ×) and Escape close.
   The open/close sequence is CSS (.is-ready/.is-open, design: tsmodal). The + sits inside the card link, so its click is prevented from navigating. */
(function () {
  var settle;
  function prep() {
    document.querySelectorAll('[data-rec-modal]').forEach(function (m) {
      if (m.classList.contains('is-ready')) return;
      m.hidden = false; m.inert = true;
      m.setAttribute('aria-hidden', 'true');
      m.setAttribute('data-lenis-prevent', '');
      m.classList.add('is-ready');
    });
  }
  function close(m) {
    if (!m || !m.classList.contains('is-open')) return;
    clearTimeout(settle);
    m.classList.remove('is-open', 'is-settled');
    m.inert = true; m.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('is-modal-open');
    if (window.lenis) window.lenis.start();
    if (m._opener) m._opener.focus({ preventScroll: true });
  }
  function open(o) {
    var m = document.querySelector('[data-rec-modal="' + o.getAttribute('data-rec-open') + '"]');
    if (!m) return;
    prep();
    void m.offsetWidth;
    m._opener = o; m.inert = false; m.setAttribute('aria-hidden', 'false');
    m.classList.add('is-open');
    document.documentElement.classList.add('is-modal-open');
    if (window.lenis) window.lenis.stop();
    settle = setTimeout(function () { m.classList.add('is-settled'); }, 1000);
    setTimeout(function () { var c = m.querySelector('[data-rec-close][role="button"]'); if (c) c.focus({ preventScroll: true }); }, 60);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', prep); else prep();
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-rec-open]');
    if (o) { e.preventDefault(); open(o); return; }
    var c = e.target.closest('[data-rec-close]');
    if (c) { e.preventDefault(); close(c.closest('[data-rec-modal]')); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(document.querySelector('[data-rec-modal].is-open')); return; }
    var o = e.target.closest && e.target.closest('[data-rec-open]');
    if (o && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(o); }
  });
})();
/* Line-grid spark (design: wire.js): once a [data-wire] grid is 35% in view, a magenta segment travels along the top edge
   of its first row and down the right edge, every 7s. Redrawn on resize; off for reduced motion. */
document.addEventListener('DOMContentLoaded', function () {
  var grids = document.querySelectorAll('[data-wire]');
  if (!grids.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var NS = 'http://www.w3.org/2000/svg', CYCLE = 7000;
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function run(g) {
    var old = g.querySelector(':scope > .wire'); if (old) old.remove();
    var cells = [].slice.call(g.children).filter(function (c) { return !(c instanceof SVGElement); });
    if (!cells.length) return;
    var tops = [], lefts = [];
    cells.forEach(function (c) { if (tops.indexOf(c.offsetTop) < 0) tops.push(c.offsetTop); if (lefts.indexOf(c.offsetLeft) < 0) lefts.push(c.offsetLeft); });
    tops.sort(function (a, b) { return a - b; }); lefts.sort(function (a, b) { return a - b; });
    var M = {};
    cells.forEach(function (c) { M[tops.indexOf(c.offsetTop) + ':' + lefts.indexOf(c.offsetLeft)] = { T: c.offsetTop - 0.5, R: c.offsetLeft + c.offsetWidth - 0.5, B: c.offsetTop + c.offsetHeight - 0.5 }; });
    var rows = tops.length, cols = lefts.length, y = -0.5, d = 'M-0.5 -0.5';
    function L(nx, ny) { y = ny; d += 'L' + nx + ' ' + ny; }
    for (var i = 0; i < cols; i++) {
      var r = Math.min(i, rows - 1); while (r >= 0 && !M[r + ':' + i]) r--; if (r < 0) break;
      var c = M[r + ':' + i];
      if (Math.abs(y - c.T) < 1) { L(c.R, c.T); L(c.R, c.B); } else if (Math.abs(y - c.B) < 1) { L(c.R, c.B); } else break;
    }
    var svg = el('svg', { 'class': 'wire', width: g.clientWidth, height: g.clientHeight, 'aria-hidden': 'true' });
    var p = el('path', { d: d }); svg.appendChild(p); g.appendChild(svg);
    var len = p.getTotalLength(), seg = Math.min(200, len * 0.15), travel = Math.min(0.7, Math.max(0.5, (len / 0.6) / CYCLE));
    p.style.strokeDasharray = seg + ' ' + (len + seg);
    p.animate([
      { strokeDashoffset: seg, opacity: 1, offset: 0 },
      { strokeDashoffset: -len, opacity: 1, offset: travel },
      { strokeDashoffset: -len, opacity: 0, offset: Math.min(1, travel + 0.001) },
      { strokeDashoffset: -len, opacity: 0, offset: 1 }
    ], { duration: CYCLE, iterations: Infinity, easing: 'linear' });
  }
  grids.forEach(function (g) {
    var on = false, t;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !on) { on = true; run(g); io.disconnect(); } }); }, { threshold: 0.35 });
    io.observe(g);
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (on) run(g); }, 200); });
  });
});
