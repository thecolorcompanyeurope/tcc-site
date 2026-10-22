/* Page modules (added 2026-09-29, first lived in the Webflow head block). Each returns early when its markup is absent. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) document.documentElement.classList.add('js-marker');
  function onView(el, fn, opts) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, opts || { threshold: 0.3 });
    io.observe(el);
  }
  function fmtDate(el) {
    var d = new Date(el.textContent.trim());
    if (isNaN(d)) return;
    el.textContent = ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear();
  }
  function slugify(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  }

  /* Fedar DTF path: speed bars fill once the path is 30% in view (CSS transitions, staggered in CSS) */
  function initDtfPath() {
    if (reduced) return;
    document.querySelectorAll('[data-dtf-path]').forEach(function (p) {
      p.setAttribute('data-dtf-ready', '');
      onView(p, function () { p.classList.add('is-in'); });
    });
  }

  /* Highlight marker reveal (Osmo, GSAP-free): one bar per rendered line, measured from the text's line boxes, so the title keeps its markup.
     data-marker-stagger sets the delay between lines in ms. Bars are removed once they have played. */
  function initMarker() {
    var els = document.querySelectorAll('[data-marker-reveal]');
    if (!els.length) return;
    els.forEach(function (el) {
      if (reduced) { el.classList.add('is-marker-ready'); return; }
      var stagger = parseFloat(el.getAttribute('data-marker-stagger')) || 100, bars = [], played = false;
      function build() {
        bars.forEach(function (b) { b.remove(); });
        var r = document.createRange(); r.selectNodeContents(el);
        var box = el.getBoundingClientRect(), pad = parseFloat(getComputedStyle(el).fontSize) * 0.055, lines = [];
        [].forEach.call(r.getClientRects(), function (c) {
          if (c.width < 1) return;
          var l = lines.filter(function (x) { return Math.abs(x.top - c.top) < c.height / 2; })[0];
          if (l) { l.left = Math.min(l.left, c.left); l.right = Math.max(l.right, c.right); l.top = Math.min(l.top, c.top); l.bottom = Math.max(l.bottom, c.bottom); }
          else lines.push({ left: c.left, right: c.right, top: c.top, bottom: c.bottom });
        });
        lines.sort(function (a, b) { return a.top - b.top; });
        bars = lines.map(function (l) {
          var b = document.createElement('span');
          b.className = 'marker-bar'; b.setAttribute('aria-hidden', 'true');
          b.style.cssText = 'left:' + (l.left - box.left) + 'px;top:' + (l.top - box.top - pad) + 'px;width:' + (l.right - l.left) + 'px;height:' + (l.bottom - l.top + pad * 2) + 'px';
          el.appendChild(b);
          return b;
        });
      }
      function play() {
        played = true;
        bars.forEach(function (b, i) { setTimeout(function () { b.classList.add('is-off'); }, i * stagger); });
        setTimeout(function () { bars.forEach(function (b) { b.remove(); }); }, bars.length * stagger + 900);
      }
      var start = function () {
        build();
        el.classList.add('is-marker-ready');
        window.addEventListener('resize', function () { if (!played) build(); });
        onView(el, function () { requestAnimationFrame(function () { requestAnimationFrame(play); }); }, { rootMargin: '0px 0px -10% 0px' });
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
    });
  }

  /* Blog listing: category chips filter [data-blog-item] rows by their bound category name; 6 rows, then "Załaduj więcej" */
  function initBlogList() {
    var root = document.querySelector('[data-blog]');
    if (!root) return;
    var items = [].slice.call(root.querySelectorAll('[data-blog-item]'));
    var chips = root.querySelectorAll('[data-blog-filter]');
    var count = root.querySelector('[data-blog-count]'), empty = root.querySelector('[data-blog-empty]'), more = root.querySelector('[data-blog-more]');
    var cat = '*', open = false, PAGE = 6;
    function catOf(li) { var c = li.querySelector('[data-blog-cat]'); return c ? c.textContent.trim() : ''; }
    function render() {
      var shown = items.filter(function (li) { return cat === '*' || catOf(li) === cat; });
      items.forEach(function (li) { li.hidden = true; });
      shown.forEach(function (li, i) { li.hidden = !open && i >= PAGE; });
      if (count) {
        var n = shown.length, m10 = n % 10, m100 = n % 100, word = n === 1 ? 'artykuł' : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) ? 'artykuły' : 'artykułów';
        count.textContent = n;
        if (count.nextSibling && count.nextSibling.nodeType === 3) count.nextSibling.textContent = ' ' + word;
      }
      if (empty) empty.hidden = shown.length > 0;
      if (more) more.hidden = open || shown.length <= PAGE;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-blog-filter') === cat)); });
    }
    chips.forEach(function (c) {
      c.setAttribute('role', 'button');
      c.addEventListener('click', function (e) { e.preventDefault(); cat = c.getAttribute('data-blog-filter'); open = false; render(); });
    });
    if (more) { more.setAttribute('role', 'button'); more.addEventListener('click', function (e) { e.preventDefault(); open = true; render(); }); }
    render();
  }

  /* Blog post: TOC from the body's H2s, machine cards at the {maszyny} marker, FAQ rich text (H3 + answer) into the site's accordion
     plus FAQPage schema, related articles (curated list first, else the latest posts minus this one) */
  function initPost() {
    var body = document.querySelector('[data-post-body] .w-richtext');
    if (!body) return;
    var marker = [].filter.call(body.querySelectorAll('p'), function (p) { return p.textContent.trim() === '{maszyny}'; })[0];
    var machines = document.querySelector('[data-post-machines]');
    if (marker) {
      var ok = machines && machines.querySelector('.w-dyn-item') && !machines.querySelector('[data-multiref-pending]');
      if (ok) marker.replaceWith(machines); else marker.remove();
    }
    document.querySelectorAll('[data-tech-label]').forEach(function (t) {
      var map = { 'Sublimation': 'Sublimacja', 'Direct Textile': 'Druk bezpośredni', 'DTF': 'DTF', 'Eco-solvent': 'Eco-solwent', 'Other': 'Inne' };
      var v = t.textContent.trim(); if (map[v]) t.textContent = map[v];
    });
    document.querySelectorAll('.pcard [data-unit]').forEach(function (u) { if (/^\d[\d\s]*$/.test(u.textContent.trim())) u.textContent = u.textContent.trim() + ' ' + u.getAttribute('data-unit'); });

    var faqWrap = document.querySelector('[data-post-faq]'), faqRich = document.querySelector('[data-faq-target] .w-richtext'), qa = [];
    if (faqRich && faqRich.querySelector('h3')) {
      var cur = null, list = document.createDocumentFragment();
      [].slice.call(faqRich.children).forEach(function (n) {
        if (n.tagName === 'H3') {
          cur = { q: n.textContent.trim(), a: document.createElement('div') };
          cur.a.className = 'faq_answer-text'; qa.push(cur);
        } else if (cur) cur.a.appendChild(n);
      });
      qa.forEach(function (x, i) {
        var d = document.createElement('details'); d.className = 'faq_item'; if (!i) d.open = true;
        d.innerHTML = '<summary class="faq_question"><div class="faq_question-text"></div><div aria-hidden="true" class="faq_icon"><div class="faq_icon-line"></div><div class="faq_icon-line is-vertical"></div></div></summary><div class="faq_answer"></div>';
        d.querySelector('.faq_question-text').textContent = x.q;
        d.querySelector('.faq_answer').appendChild(x.a);
        list.appendChild(d);
      });
      faqRich.replaceWith(list);
      var ld = document.createElement('script'); ld.type = 'application/ld+json';
      ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa.map(function (x) { return { '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a.textContent.trim() } }; }) });
      document.head.appendChild(ld);
    }

    var toc = document.querySelector('[data-toc]'), heads = [].slice.call(body.querySelectorAll('h2'));
    if (qa.length && faqWrap) { var fh = faqWrap.querySelector('h2'); if (fh) heads.push(fh); }
    if (toc && heads.length > 1) {
      var used = {};
      heads.forEach(function (h) {
        var id = h.id || slugify(h.textContent) || 'sekcja';
        while (used[id] || (document.getElementById(id) && document.getElementById(id) !== h)) id += '-2';
        used[id] = true; h.id = id; h.style.scrollMarginTop = '110px';
        var a = document.createElement('a'); a.className = 'post-toc_link'; a.href = '#' + id; a.textContent = h.textContent.trim();
        toc.appendChild(a);
      });
      var links = toc.querySelectorAll('a'), tick = false;
      window.addEventListener('scroll', function () {
        if (tick) return; tick = true;
        requestAnimationFrame(function () {
          tick = false; var c = -1;
          heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < 160) c = i; });
          links.forEach(function (a, i) { if (i === c) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        });
      }, { passive: true });
    } else {
      var tw = document.querySelector('[data-toc-wrap]'); if (tw) tw.hidden = true;
    }

    var rel = document.querySelector('[data-related]');
    if (rel) {
      var curated = rel.querySelector('[data-related-curated]'), recent = rel.querySelector('[data-related-recent]');
      var useCurated = curated && !curated.hasAttribute('data-multiref-pending') && curated.querySelector('.w-dyn-item');
      if (useCurated) { if (recent) recent.hidden = true; }
      else if (recent) {
        var here = location.pathname.replace(/\/$/, '').split('/').pop(), n = 0;
        recent.querySelectorAll('.w-dyn-item').forEach(function (it) {
          var s = it.querySelector('[data-cms-slug]');
          if ((s && s.textContent.trim() === here) || n >= 3) it.remove(); else n++;
        });
        if (!n) rel.hidden = true;
      }
    }
  }

  function init() {
    document.querySelectorAll('[data-blog-date]').forEach(fmtDate);
    initDtfPath(); initMarker(); initBlogList(); initPost();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
