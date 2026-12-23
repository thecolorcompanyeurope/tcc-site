/* TCC site script. One file, loaded once on every page. Each module returns early when its markup is absent.
   Hooks are data-* attributes only; never select by class. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mega nav (Osmo "Directional Hover", ported to the Web Animations API so it runs without GSAP; same timings).
     Desktop: hover intent, container height morph, panels swap sideways in the direction of travel.
     Mobile (<=991px): burger opens the glass list; a dropdown slides over it and the logo swaps for "Wróć". */
  function initNav() {
    var wrap = document.querySelector('[data-menu-wrap]');
    if (!wrap) return;
    function q(s) { return wrap.querySelector(s); }
    function qa(s, r) { return [].slice.call((r || wrap).querySelectorAll(s)); }
    var list = q('[data-nav-list]'), dWrap = q('[data-dropdown-wrapper]'), box = q('[data-dropdown-container]'), bd = q('[data-menu-backdrop]'),
      burger = q('[data-burger-toggle]'), backBtn = q('[data-mobile-back]'), logo = q('[data-menu-logo]'),
      toggles = qa('[data-dropdown-toggle]'), panels = qa('[data-nav-content]'), mq = window.matchMedia('(max-width: 991px)');
    if (!list || !box || !dWrap) return;
    var O3 = 'cubic-bezier(0.215,0.61,0.355,1)', I2 = 'cubic-bezier(0.55,0.085,0.68,0.53)', O2 = 'cubic-bezier(0.25,0.46,0.45,0.94)', IO2 = 'cubic-bezier(0.455,0.03,0.515,0.955)';
    var st = { open: null, mob: false, mp: null, ht: 0, lt: 0 };
    var HIDE = { opacity: '0', visibility: 'hidden', pointerEvents: 'none' }, SHOW = { opacity: '1', visibility: 'visible', pointerEvents: 'auto' };

    function kill(el) { if (el && el.getAnimations) el.getAnimations().forEach(function (a) { try { a.commitStyles(); } catch (e) {} a.cancel(); }); }
    function set(el, p) { if (!el) return; kill(el); for (var k in p) el.style[k] = p[k]; }
    // Tween from the current (or given) values to `to`; the end state is written inline, the animation only covers the way there.
    function tw(el, to, dur, delay, ease, from) {
      if (!el) return;
      var cs = getComputedStyle(el), f = {}, k;
      for (k in to) f[k] = from && from[k] != null ? from[k] : cs[k];
      set(el, to);
      if (reduced || !el.animate) return;
      el.animate([f, to], { duration: dur * 1000, delay: (delay || 0) * 1000, easing: ease || O3, fill: 'backwards' });
    }
    function stag(n, total) { return n <= 1 ? 0 : total / (n - 1); }
    function fades(p) { return qa('[data-menu-fade]', p); }
    function items() { return qa('[data-nav-list-item]', list); }
    function panel(n) { return wrap.querySelector('[data-nav-content="' + n + '"]'); }
    function idx(n) { for (var i = 0; i < toggles.length; i++) if (toggles[i].getAttribute('data-dropdown-toggle') === n) return i; return -1; }
    function aria(n) { toggles.forEach(function (t) { t.setAttribute('aria-expanded', String(t.getAttribute('data-dropdown-toggle') === n)); }); }
    function measure(p) { var v = p.style.visibility; p.style.visibility = 'visible'; var h = p.getBoundingClientRect().height; p.style.visibility = v; return h; }
    function boxH() { return box.getBoundingClientRect().height + 'px'; }

    /* Desktop */
    function resetDesktop() {
      panels.forEach(function (p) { set(p, HIDE); p.style.transform = ''; fades(p).forEach(function (f) { set(f, { opacity: '0', transform: 'none' }); }); });
      set(box, { height: '0px' }); set(bd, { opacity: '0', visibility: 'hidden' });
      st.open = null; wrap.setAttribute('data-menu-open', 'false'); aria(null);
    }
    function open(n) {
      if (st.open === n) return;
      if (st.open) return swap(st.open, n);
      var p = panel(n); if (!p) return;
      var h = measure(p); if (!h) return;
      panels.forEach(function (x) { if (x !== p) set(x, HIDE); });
      st.open = n; wrap.setAttribute('data-menu-open', 'true'); aria(n);
      tw(bd, { opacity: '1', visibility: 'visible' }, 0.3, 0, O2);
      tw(box, { height: h + 'px' }, 0.35, 0, O3, { height: boxH() });
      set(p, SHOW);
      var f = fades(p), s = stag(f.length, 0.25);
      f.forEach(function (el, i) { tw(el, { opacity: '1', transform: 'translate(0px, 0px)' }, 0.3, 0.1 + i * s, O3, { opacity: '0', transform: 'translate(0px, 8px)' }); });
    }
    function close() {
      var p = panel(st.open); if (!p) return;
      st.open = null; wrap.setAttribute('data-menu-open', 'false'); aria(null);
      fades(p).forEach(function (el) { tw(el, { opacity: '0', transform: 'translate(0px, -4px)' }, 0.14, 0, I2); });
      tw(box, { height: '0px' }, 0.25, 0.05, I2, { height: boxH() });
      tw(bd, { opacity: '0', visibility: 'hidden' }, 0.2, 0, O2);
      tw(p, HIDE, 0.01, 0.3, 'linear', SHOW);
    }
    function swap(a, b) {
      var pa = panel(a), pb = panel(b); if (!pa || !pb) return;
      var h = measure(pb); if (!h) return;
      var dir = idx(b) > idx(a) ? 1 : -1;
      panels.forEach(function (x) { if (x !== pa && x !== pb) set(x, HIDE); });
      st.open = b; aria(b); set(bd, { opacity: '1', visibility: 'visible' });
      fades(pa).forEach(function (el) { tw(el, { opacity: '0', transform: 'translate(' + (-30 * dir) + 'px, 0px)' }, 0.2, 0, I2); });
      tw(pa, HIDE, 0.01, 0.2, 'linear', SHOW);
      tw(box, { height: h + 'px' }, 0.4, 0.05, O3, { height: boxH() });
      set(pb, SHOW);
      var f = fades(pb), s = stag(f.length, 0.25);
      f.forEach(function (el, i) { tw(el, { opacity: '1', transform: 'translate(0px, 0px)' }, 0.3, 0.12 + i * s, O3, { opacity: '0', transform: 'translate(' + (30 * dir) + 'px, 0px)' }); });
    }
    function enter(n) { clearTimeout(st.lt); clearTimeout(st.ht); st.ht = setTimeout(function () { open(n); }, st.open ? 0 : 120); }
    function leave() { clearTimeout(st.ht); st.lt = setTimeout(close, 150); }
    function focusFirst(n) { setTimeout(function () { var a = panel(n) && panel(n).querySelector('a'); if (a) a.focus(); }, 80); }

    /* Mobile */
    function space() { wrap.style.setProperty('--nav-space', Math.round(list.parentElement.getBoundingClientRect().bottom + 20) + 'px'); }
    function lock(on) { document.documentElement.classList.toggle('is-nav-open', on); if (window.lenis) on ? window.lenis.stop() : window.lenis.start(); }
    function setupMobile() {
      panels.forEach(function (p) { set(p, HIDE); p.style.transform = ''; fades(p).forEach(function (f) { set(f, { opacity: '0', transform: 'none' }); }); });
      items().forEach(function (i) { set(i, { opacity: '', transform: '' }); });
      set(list, { opacity: '', visibility: '' }); set(backBtn, { opacity: '', visibility: '' }); set(logo, { opacity: '' });
      set(box, { height: '' }); set(bd, { opacity: '', visibility: '' });
    }
    function openMenu() {
      st.mob = true; space(); lock(true);
      wrap.setAttribute('data-menu-open', 'true'); burger.setAttribute('aria-expanded', 'true');
      tw(list, { opacity: '1', visibility: 'visible' }, 0.3, 0, O2);
      items().forEach(function (el, i) { tw(el, { opacity: '1', transform: 'translate(0px, 0px)' }, 0.3, 0.15 + i * 0.04, O3, { opacity: '0', transform: 'translate(0px, 12px)' }); });
    }
    function closeMenu() {
      var p = st.mp && panel(st.mp);
      st.mob = false; st.mp = null; lock(false);
      wrap.setAttribute('data-menu-open', 'false'); burger.setAttribute('aria-expanded', 'false'); aria(null);
      if (p) { tw(p, HIDE, 0.3, 0.05, IO2); tw(backBtn, { opacity: '0', visibility: 'hidden' }, 0.2, 0.05, I2); tw(logo, { opacity: '1' }, 0.25, 0.15, O2); }
      tw(list, { opacity: '0', visibility: 'hidden' }, 0.3, 0.05, IO2);
    }
    function openPanel(n) {
      var p = panel(n); if (!p) return;
      st.mp = n; aria(n);
      items().forEach(function (el, i) { tw(el, { opacity: '0', transform: 'translate(-10%, 0px)' }, 0.35, i * 0.03, I2); });
      tw(logo, { opacity: '0' }, 0.2, 0, I2);
      tw(backBtn, { opacity: '1', visibility: 'visible' }, 0.25, 0.15, IO2);
      tw(p, { opacity: '1', visibility: 'visible', pointerEvents: 'auto', transform: 'translate(0%, 0px)' }, 0.01, 0.2, 'linear', { opacity: '0', visibility: 'hidden', transform: 'translate(0%, 0px)' });
      var f = fades(p), s = stag(f.length, 0.25);
      f.forEach(function (el, i) { tw(el, { opacity: '1', transform: 'translate(0%, 0px)' }, 0.3, 0.25 + i * s, O3, { opacity: '0', transform: 'translate(8%, 0px)' }); });
    }
    function closePanel() {
      var p = st.mp && panel(st.mp); if (!p) return;
      st.mp = null; aria(null);
      tw(p, { opacity: '0', visibility: 'hidden', pointerEvents: 'none', transform: 'translate(20%, 0px)' }, 0.3, 0, I2);
      tw(backBtn, { opacity: '0', visibility: 'hidden' }, 0.2, 0, I2);
      tw(logo, { opacity: '1' }, 0.25, 0.15, O2);
      items().forEach(function (el, i) { tw(el, { opacity: '1', transform: 'translate(0%, 0px)' }, 0.35, 0.25 + i * 0.03, O3, { opacity: '0', transform: 'translate(-20%, 0px)' }); });
    }

    /* Events */
    toggles.forEach(function (t) {
      var n = t.getAttribute('data-dropdown-toggle');
      t.addEventListener('mouseenter', function () { if (!mq.matches) enter(n); });
      t.addEventListener('mouseleave', function () { if (!mq.matches) leave(); });
      t.addEventListener('click', function (e) { if (mq.matches && st.mob) { e.preventDefault(); openPanel(n); } });
      t.addEventListener('keydown', function (e) {
        if (mq.matches) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (st.open === n) close(); else { open(n); focusFirst(n); } }
        else if (e.key === 'ArrowDown') { e.preventDefault(); if (st.open !== n) open(n); focusFirst(n); }
        else if (e.key === 'Tab' && !e.shiftKey && st.open === n) { var a = panel(n).querySelector('a'); if (a) { e.preventDefault(); a.focus(); } }
      });
    });
    dWrap.addEventListener('mouseenter', function () { if (!mq.matches) clearTimeout(st.lt); });
    dWrap.addEventListener('mouseleave', function () { if (!mq.matches) leave(); });
    panels.forEach(function (p) {
      p.setAttribute('data-lenis-prevent', '');
      p.addEventListener('keydown', function (e) {
        if (mq.matches || !st.open) return;
        var links = qa('a', panel(st.open)), i = links.indexOf(document.activeElement), t = toggles[idx(st.open)];
        if (e.key === 'ArrowDown') { e.preventDefault(); links[(i + 1) % links.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (i <= 0) t.focus(); else links[i - 1].focus(); }
        else if (e.key === 'Tab' && !e.shiftKey && i === links.length - 1) { e.preventDefault(); var nx = toggles[idx(st.open) + 1]; close(); (nx || t).focus(); }
        else if (e.key === 'Tab' && e.shiftKey && i === 0) { e.preventDefault(); t.focus(); }
      });
    });
    list.setAttribute('data-lenis-prevent', '');
    if (bd) bd.addEventListener('click', close);
    document.addEventListener('click', function (e) { if (!mq.matches && st.open && !wrap.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (mq.matches) { if (st.mp) closePanel(); else if (st.mob) { closeMenu(); burger.focus(); } }
      else if (st.open) { var t = toggles[idx(st.open)]; close(); if (t) t.focus(); }
    });
    [burger, backBtn].forEach(function (b) { if (b) (b.querySelector('a') || b).setAttribute('role', 'button'); });
    if (burger) burger.addEventListener('click', function (e) { e.preventDefault(); st.mob ? closeMenu() : openMenu(); });
    if (backBtn) backBtn.addEventListener('click', function (e) { e.preventDefault(); closePanel(); });
    window.addEventListener('resize', function () { if (st.mob) space(); });
    mq.addEventListener('change', function () {
      clearTimeout(st.ht); clearTimeout(st.lt);
      if (st.mob) { st.mob = false; st.mp = null; lock(false); burger.setAttribute('aria-expanded', 'false'); }
      if (mq.matches) { resetDesktop(); setupMobile(); } else { setupMobile(); resetDesktop(); }
    });
    if (mq.matches) setupMobile(); else resetDesktop();
  }

  /* Logo slider: clone the list once for a seamless loop, speed ~40px/s */
  function initLogoSlider() {
    document.querySelectorAll('[data-logo-slider]').forEach(function (root) {
      var list = root.querySelector('[data-logo-slider-list]');
      if (!list || reduced) return;
      var track = list.parentNode;
      var clone = list.cloneNode(true);
      clone.removeAttribute('data-logo-slider-list');
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('img').forEach(function (img) { img.alt = ''; });
      track.appendChild(clone);
      function start() {
        track.style.setProperty('--logo-slider-duration', Math.max(20, list.offsetWidth / 40) + 's');
        track.classList.add('is-running');
      }
      if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
    });
  }

  /* Copy email to clipboard (Osmo). Falls back to the mailto: link without JS. */
  function initCopyEmail() {
    document.querySelectorAll('[data-copy-email]').forEach(function (button) {
      function reset() {
        button.removeAttribute('data-copy-button');
        button.setAttribute('aria-label', window.tccLang.t('Skopiuj email do schowka', 'Copy the email address'));
      }
      button.addEventListener('click', function (e) {
        if (!navigator.clipboard) return;
        e.preventDefault();
        navigator.clipboard.writeText(button.getAttribute('data-copy-email')).then(function () {
          button.setAttribute('data-copy-button', 'copied');
          button.setAttribute('aria-label', window.tccLang.t('Email skopiowany do schowka', 'Email address copied'));
        });
      });
      button.addEventListener('mouseleave', function () { reset(); button.blur(); });
      button.addEventListener('blur', reset);
    });
  }

  /* Current year in the footer */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* Elements reveal on scroll (Osmo, TCC timing: top 98%, power3.out 0.5s, stagger capped at 0.05s) */
  function initReveal() {
    if (!window.gsap || !window.ScrollTrigger || reduced) return;
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
      var stagger = Math.min((parseFloat(group.getAttribute('data-stagger')) || 100) / 1000, 0.05);
      var distance = group.getAttribute('data-distance') || '2em';
      var start = group.getAttribute('data-start') || 'top 98%';
      var items = [].slice.call(group.children).filter(function (el) { return el.getAttribute('data-ignore') !== 'true'; });
      if (!items.length) items = [group];
      gsap.set(items, { y: distance, autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: group, start: start, once: true,
        onEnter: function () {
          gsap.to(items, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out',
            stagger: items.length > 1 ? Math.min(stagger, 0.25 / (items.length - 1)) : 0, clearProps: 'all' });
        }
      });
    });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }


  /* Smooth scroll (Lenis, inlined above). Anchor offset clears the floating nav. Off for reduced motion. */
  function initLenis() {
    /* Framed (Designer preview, embeds): Lenis would hijack the frame's wheel events, so native scroll there. */
    if (reduced || !window.Lenis || window.lenis || window.self !== window.top) return;
    var lenis = new Lenis({ lerp: 0.1, anchors: { offset: -96 } });
    window.lenis = lenis;
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (time) { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  /* Number odometer (design: Osmo number-odometer). Every digit is a rolling column; plain CSS transitions, so it runs without GSAP.
     data-count-group triggers once in view; data-count marks a number; data-count-start sets the starting value. Text stays correct without JS. */
  function initCount() {
    if (reduced || !('IntersectionObserver' in window)) return;
    var EASE = 'cubic-bezier(0.215, 0.61, 0.355, 1)', CELLS = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9\n0\n1\n2\n3\n4\n5\n6\n7\n8\n9';
    document.querySelectorAll('[data-count-group]').forEach(function (group) {
      var items = [].slice.call(group.querySelectorAll('[data-count]')).map(function (el) {
        var text = el.textContent.trim(), cs = getComputedStyle(el);
        var step = cs.lineHeight === 'normal' ? 1.2 : parseFloat(cs.lineHeight) / parseFloat(cs.fontSize);
        var count = text.replace(/\D/g, '').length;
        if (!count) return null;
        var start = String(Math.floor(Math.abs(parseFloat(el.getAttribute('data-count-start')) || 0))).padStart(count, '0').slice(-count);
        var rollers = [], di = 0;
        el.style.fontVariantNumeric = 'tabular-nums';
        el.setAttribute('aria-label', text);
        el.textContent = '';
        [].forEach.call(text, function (ch) {
          var span = document.createElement('span');
          span.setAttribute('aria-hidden', 'true');
          if (!/\d/.test(ch)) { span.style.whiteSpace = 'pre'; span.textContent = ch; el.appendChild(span); return; }
          var from = +start[di++], to = +ch, roll = document.createElement('span');
          span.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;height:' + step + 'em;line-height:' + step;
          roll.style.cssText = 'display:block;white-space:pre;transform:translateY(' + (-from * step) + 'em)';
          roll.textContent = CELLS;
          span.appendChild(roll); el.appendChild(span);
          rollers.push({ el: roll, pos: to > from ? to : 10 + to });
        });
        return { el: el, text: text, step: step, rollers: rollers };
      }).filter(Boolean);
      if (!items.length) return;
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        items.forEach(function (it, i) {
          void it.el.offsetWidth;
          var n = it.rollers.length, last = 0;
          it.rollers.forEach(function (r, j) {
            var delay = i * 0.12 + (n - 1 - j) * 0.04;
            last = Math.max(last, delay);
            r.el.style.transition = 'transform 1.4s ' + EASE + ' ' + delay + 's';
            r.el.style.transform = 'translateY(' + (-r.pos * it.step) + 'em)';
          });
          setTimeout(function () { it.el.textContent = it.text; it.el.removeAttribute('aria-label'); }, (last + 1.5) * 1000);
        });
      }, { rootMargin: '0px 0px -5% 0px' });
      io.observe(group);
    });
  }

  /* Timeline (Firma): rail fills and items light up as they pass 60% of the viewport. Without JS every item reads as active. */
  function initTimeline() {
    document.querySelectorAll('[data-timeline]').forEach(function (list) {
      var items = [].slice.call(list.children);
      list.setAttribute('data-timeline-ready', '');
      if (reduced) { list.style.setProperty('--tl-progress', '1'); items.forEach(function (i) { i.classList.add('is-on'); }); return; }
      var ticking = false;
      function update() {
        ticking = false;
        var r = list.getBoundingClientRect(), mid = window.innerHeight * 0.6;
        list.style.setProperty('--tl-progress', Math.min(1, Math.max(0, (mid - r.top) / r.height)).toFixed(3));
        items.forEach(function (it) { it.classList.toggle('is-on', it.getBoundingClientRect().top < mid); });
      }
      function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
      update();
      window.addEventListener('scroll', request, { passive: true });
      window.addEventListener('resize', request);
    });
  }

  /* Contact form: ?temat=demo|wycena|serwis|inzynier|finansowanie preselects a topic chip; [data-topic] links on the page do the same. */
  function initContactTopic() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;
    function pick(topic) {
      var input = topic && form.querySelector('input[data-topic="' + topic + '"]');
      if (input) input.checked = true;
    }
    pick(new URLSearchParams(location.search).get('temat'));
    document.querySelectorAll('a[data-topic]').forEach(function (a) {
      a.addEventListener('click', function () { pick(a.getAttribute('data-topic')); });
    });
  }

  /* Marki finder: [data-filter-group]/[data-filter-value] chips filter [data-finder-item] cards by brand, technology and width bucket; 9 per page. */
  function initFinder() {
    var root = document.querySelector('[data-finder]');
    if (!root) return;
    var items = Array.prototype.slice.call(root.querySelectorAll('[data-finder-item]'));
    if (!items.length) return;
    var chips = root.querySelectorAll('[data-filter-group]');
    var countEl = root.querySelector('[data-finder-count]');
    var moreBtn = root.querySelector('[data-finder-more]');
    var PAGE = 9, shown = PAGE, state = { brand: 'all', tech: 'all', width: 'all' };
    var MAIN = ['sublimation', 'direct textile', 'dtf'];
    function txt(el, sel) { var n = el.querySelector(sel); return n ? n.textContent.trim().toLowerCase() : ''; }
    var data = items.map(function (el) {
      var nums = (txt(el, '[data-finder-width]').replace(/[\s.,](?=\d{3}\b)/g, '').match(/\d+/g) || []).map(Number);
      var w = nums.length ? Math.max.apply(null, nums) : 0;
      return { el: el, brand: txt(el, '[data-finder-brand]'), tech: txt(el, '[data-finder-tech]'), width: !w ? '' : w <= 1400 ? 's' : w <= 2200 ? 'm' : 'l' };
    });
    function match(d) {
      if (state.brand !== 'all' && d.brand !== state.brand) return false;
      if (state.tech === 'other' ? MAIN.indexOf(d.tech) > -1 : state.tech !== 'all' && d.tech !== state.tech) return false;
      if (state.width !== 'all' && d.width !== state.width) return false;
      return true;
    }
    function render() {
      var hits = data.filter(match);
      data.forEach(function (d) { d.el.hidden = true; });
      hits.forEach(function (d, i) { d.el.hidden = i >= shown; });
      if (countEl) countEl.textContent = hits.length;
      if (moreBtn) moreBtn.hidden = hits.length <= shown;
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', String(state[c.getAttribute('data-filter-group')] === c.getAttribute('data-filter-value').toLowerCase()));
      });
    }
    function set(group, value) { if (!(group in state)) return; state[group] = (value || 'all').toLowerCase(); shown = PAGE; render(); }
    chips.forEach(function (c) {
      c.addEventListener('click', function (e) { e.preventDefault(); set(c.getAttribute('data-filter-group'), c.getAttribute('data-filter-value')); });
    });
    if (moreBtn) moreBtn.addEventListener('click', function (e) { e.preventDefault(); shown += PAGE; render(); });
    document.querySelectorAll('[data-finder-jump]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var parts = a.getAttribute('data-finder-jump').split(':');
        e.preventDefault();
        state = { brand: 'all', tech: 'all', width: 'all' };
        set(parts[0], parts[1]);
        if (window.lenis) window.lenis.scrollTo(root, { offset: -96 }); else root.scrollIntoView({ behavior: 'smooth' });
      });
    });
    render();
  }

  /* Section nav (technology pages): shows after the page header, tracks the section in view, scrolls with the nav offset. */
  function initSubnav() {
    var nav = document.querySelector('[data-subnav]');
    if (!nav) return;
    var links = [].slice.call(nav.querySelectorAll('[data-subnav-link]'));
    var secs = links.map(function (a) { var h = a.getAttribute('href'); return h && h.charAt(0) === '#' ? document.querySelector(h) : null; });
    var bar = nav.querySelector('[data-subnav-bar]');
    var prog = nav.querySelector('[data-subnav-progress]');
    var head = document.querySelector('[data-nav]');
    var hero = nav.nextElementSibling;
    var main = nav.closest('main');
    var first = secs.filter(Boolean)[0], last = secs.filter(Boolean).pop();
    var current = -1;
    function tick() {
      var y = window.scrollY, vh = window.innerHeight;
      if (head) nav.style.top = (head.getBoundingClientRect().bottom + 12) + 'px';
      var start = hero ? hero.offsetTop + hero.offsetHeight - 120 : 400;
      var end = main ? main.offsetTop + main.offsetHeight - vh * 0.6 : Infinity;
      nav.classList.toggle('is-on', y > start && y < end);
      if (prog && first && last) {
        var s0 = first.offsetTop, e0 = last.offsetTop + last.offsetHeight - vh;
        prog.style.transform = 'scaleX(' + Math.max(0, Math.min(1, (y - s0) / Math.max(1, e0 - s0))) + ')';
      }
      var cur = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * 0.4) cur = i; });
      if (cur === current) return;
      current = cur;
      links.forEach(function (a, i) {
        a.classList.toggle('is-active', i === cur);
        if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      var act = links[cur];
      if (act && bar && nav.classList.contains('is-on')) bar.scrollTo({ left: act.offsetLeft - bar.clientWidth / 2 + act.offsetWidth / 2, behavior: 'smooth' });
    }
    var raf = 0;
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; tick(); }); }, { passive: true });
    window.addEventListener('resize', tick);
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('[data-subnav-link]');
      if (!a) return;
      var t = secs[links.indexOf(a)];
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      if (window.lenis) window.lenis.scrollTo(t, { offset: -150 }); else window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 150, behavior: reduced ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
    }, true);
    tick();
  }

  /* Contact form (design: kontakt.js): validates before Webflow submits. An invalid field marks its wrapper .is-bad and
     aria-invalid, [data-form-error] shows and the first bad field takes focus. On success focus moves to [data-form-done]. */
  function initContactForm() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;
    var err = form.querySelector('[data-form-error]');
    var done = form.parentNode.querySelector('[data-form-done]');
    form.noValidate = true;
    function check(el) {
      var bad = !el.checkValidity();
      el.parentNode.classList.toggle('is-bad', bad);
      if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
      return !bad;
    }
    form.addEventListener('input', function (e) { if (e.target.parentNode.classList.contains('is-bad')) check(e.target); });
    form.addEventListener('change', function (e) { if (e.target.type === 'checkbox') check(e.target); });
    /* Capture on document runs before Webflow's own submit handler, so an invalid form never reaches it. */
    document.addEventListener('submit', function (e) {
      if (e.target !== form) return;
      var first = null;
      form.querySelectorAll('[required]').forEach(function (el) { if (!check(el) && !first) first = el; });
      if (err) err.hidden = !first;
      if (first) { e.preventDefault(); e.stopImmediatePropagation(); first.focus(); }
    }, true);
    if (done && 'MutationObserver' in window) {
      new MutationObserver(function () { if (done.style.display === 'block') done.focus(); }).observe(done, { attributes: true, attributeFilter: ['style'] });
    }
  }

  function init() {
    if (window.__tccInit) return;
    window.__tccInit = true;
    initLenis();
    initNav();
    initLogoSlider();
    initCopyEmail();
    initYear();
    initReveal();
    initCount();
    initTimeline();
    initContactTopic();
    initFinder();
    initSubnav();
    initContactForm();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
