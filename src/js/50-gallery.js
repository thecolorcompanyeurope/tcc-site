document.addEventListener('DOMContentLoaded', function () {
  if (window.__galleryInit) return;
  window.__galleryInit = true;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Carousel (design: peeking card carousel). The active card is centred and its neighbours bleed off both edges; the rail loops
     seamlessly through clone sets. Autoplay runs through every slide once while in view (each data-gallery-interval ms, the active
     dot fills as progress), then stops on the last slide and the play button turns into replay, which starts again from slide 1.
     Hover does not pause. Keyboard focus, a hidden tab and the pause button do; pausing banks the elapsed time and resuming continues
     from there. Off under reduced motion. Swipe and arrow keys move it. */
  document.querySelectorAll('[data-gallery]').forEach(function (root) {
    var vp = root.querySelector('[data-gallery-viewport]');
    var track = vp && vp.firstElementChild;
    if (!track) return;
    var real = [].slice.call(track.querySelectorAll(':scope > figure'));
    var n = real.length;
    if (n < 2) return;
    var dotsWrap = root.querySelector('[data-gallery-dots]');
    var play = root.querySelector('[data-gallery-play]');
    var interval = parseInt(root.getAttribute('data-gallery-interval'), 10) || 3000;
    var idx = 0, pos = n, timer = null, userPaused = reduced, ended = false, softPaused = false, inView = false, dots = [];

    function clone(c) { var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.setAttribute('data-gallery-clone', ''); k.removeAttribute('aria-label'); k.inert = true; return k; }
    real.forEach(function (c) { track.appendChild(clone(c)); });
    for (var b = n - 1; b >= 0; b--) track.insertBefore(clone(real[b]), track.firstChild);
    var all = [].slice.call(track.children);

    function place(animate) {
      var c = all[pos];
      var x = vp.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2);
      if (!animate) root.setAttribute('data-gallery-snap', '');
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
      if (!animate) { void track.offsetWidth; root.removeAttribute('data-gallery-snap'); }
      all.forEach(function (k, i) { k.classList.toggle('is-active', i === pos); });
      real.forEach(function (k, i) { k.setAttribute('aria-hidden', String(i !== idx)); });
    }
    function running() { return !userPaused && !ended && !softPaused && inView && !document.hidden; }
    var elapsed = 0, startedAt = 0;
    function sync() {
      clearTimeout(timer);
      if (startedAt) { elapsed += performance.now() - startedAt; startedAt = 0; }
      var run = running(), left = Math.max(0, interval - elapsed);
      dots.forEach(function (d, i) {
        d.setAttribute('aria-current', String(i === idx));
        var bar = d.querySelector('i');
        bar.style.transition = 'none'; bar.style.width = i === idx ? Math.min(elapsed / interval, 1) * 100 + '%' : '0';
        if (i === idx && run) { void bar.offsetWidth; bar.style.transition = 'width ' + left + 'ms linear'; bar.style.width = '100%'; }
      });
      if (run) { startedAt = performance.now(); timer = setTimeout(function () { if (idx === n - 1) finish(); else step(1); }, left); }
    }
    function restart() { elapsed = 0; startedAt = 0; sync(); }
    /* End state: the last slide's dot stays full and the button offers replay */
    function finish() { ended = true; elapsed = interval; startedAt = 0; state(); sync(); }
    function go(target, animate) {
      pos = target;
      idx = ((pos - n) % n + n) % n;
      place(animate !== false && !reduced);
      restart();
    }
    /* A rapid click can land before the last move's snap-back; settle onto the real set first so pos never runs off the clones. */
    function step(d) { if (pos < n || pos >= 2 * n) { pos = n + idx; place(false); } go(pos + d); }
    /* After a move lands inside a clone set, jump silently to the real card at the same spot. */
    track.addEventListener('transitionend', function (e) {
      if (e.target !== track || e.propertyName !== 'transform') return;
      if (pos < n || pos >= 2 * n) { pos = n + idx; place(false); }
    });

    real.forEach(function (c, i) {
      c.setAttribute('role', 'group');
      c.setAttribute('aria-roledescription', window.tccLang.t('slajd', 'slide'));
      c.setAttribute('aria-label', (i + 1) + window.tccLang.t(' z ', ' of ') + n);
      if (!dotsWrap) return;
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'gallery_dot';
      btn.setAttribute('aria-label', window.tccLang.t('Zdjęcie ', 'Photo ') + (i + 1));
      btn.innerHTML = '<span><i></i></span>';
      btn.addEventListener('click', function () { go(n + i); });
      dotsWrap.appendChild(btn); dots.push(btn);
    });
    all.forEach(function (c, i) { c.addEventListener('click', function () { if (i !== pos) go(i); }); });
    function state() {
      if (!play) return;
      play.setAttribute('data-state', ended ? 'ended' : userPaused ? 'paused' : 'playing');
      play.setAttribute('aria-pressed', String(userPaused && !ended));
      play.setAttribute('aria-label', ended ? window.tccLang.t('Odtwórz pokaz od początku', 'Play the slideshow again') : userPaused ? window.tccLang.t('Wznów pokaz', 'Resume the slideshow') : window.tccLang.t('Wstrzymaj pokaz', 'Pause the slideshow'));
    }
    if (play) {
      play.setAttribute('role', 'button');
      play.addEventListener('click', function (e) {
        e.preventDefault();
        if (ended) {
          /* Replay: back to slide 1 (forward from the last slide, so the rail keeps moving the same way) and autoplay again */
          ended = false; userPaused = false; state();
          if (idx === n - 1) step(1); else go(n);
          return;
        }
        userPaused = !userPaused;
        state();
        sync();
      });
      state();
    }
    function soft(v) { if (softPaused !== v) { softPaused = v; sync(); } }
    root.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) soft(true); });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) soft(false); });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
    document.addEventListener('visibilitychange', sync);

    var sx = null;
    vp.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    vp.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    });
    vp.addEventListener('pointercancel', function () { sx = null; });

    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { place(false); }, 150); });
    root.setAttribute('data-gallery-ready', '');
    place(false);
    requestAnimationFrame(function () { place(false); });
    window.addEventListener('load', function () { place(false); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; sync(); }, { threshold: 0.25 }).observe(root);
    } else { inView = true; sync(); }
  });

  /* Nav pop-in: one 56 px circle rises and grows with a magenta ring that swells and thins away, then splits into the dot pill +
     play button; the button's icon appears only as the split settles. Plays when 60% of the section is in view, reverses when it leaves. Transform + clip-path only, so the flex
     layout never changes and reverse/resize are safe. Skipped under reduced motion. */
  if (!window.gsap || !window.ScrollTrigger || reduced) return;
  gsap.registerPlugin(ScrollTrigger);
  document.querySelectorAll('[data-gallery]').forEach(function (root) {
    var bar = root.querySelector('[data-gallery-ui]');
    var pill = bar && bar.querySelector('[data-gallery-dots]');
    var play = bar && bar.querySelector('[data-gallery-play]');
    if (!pill || !play) return;
    var gap = function () { return parseFloat(getComputedStyle(bar).columnGap) || 14; };
    /* Collapsed: pill clipped to a centred 56 px circle, both moved onto the pair's centre. */
    var inset = function () { return 'inset(0px ' + Math.max(0, (pill.offsetWidth - 56) / 2) + 'px round 28px)'; };
    var tl = gsap.timeline({ paused: true })
      .fromTo(bar, { y: 86 }, { y: 0, duration: 0.7, ease: 'back.out(0.8)' }, 0)
      .fromTo([pill, play], { scale: 0.01 }, { scale: 1, duration: 0.7, ease: 'back.out(0.9)' }, 0)
      .fromTo(pill, { x: function () { return (gap() + 56) / 2; }, clipPath: inset },
        { x: 0, clipPath: 'inset(0px 0px round 28px)', duration: 0.55, ease: 'back.out(0.8)' }, 0.73)
      .fromTo(play, { x: function () { return -(pill.offsetWidth + gap()) / 2; } },
        { x: 0, duration: 0.55, ease: 'back.out(0.8)' }, 0.73)
      .fromTo(pill.children, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, stagger: 0.02 }, 0.8)
      /* The play/pause/replay icon stays hidden through the rise, ring and split, and fades in as the split settles */
      .fromTo(play.querySelectorAll('svg'), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: 'power2.out' }, 1.05);
    /* The ring sits on the play circle, which covers the clipped pill while they are stacked. It runs only when the bar
       opens from fully collapsed; leaving reverses the bar without it. */
    var ring = gsap.timeline({ paused: true })
      .fromTo(play, { '--ring': '0px', '--ring-a': 0.45, '--tint': 1 }, { '--ring': '20px', '--ring-a': 1, duration: 0.2, ease: 'power2.out' }, 0.04)
      .to(play, { '--ring': '0px', duration: 0.1, ease: 'power2.in' }, 0.5)
      .to(play, { '--tint': 0, duration: 0.12, ease: 'none' }, 0.58);
    var show = function () { if (tl.progress() === 0) ring.restart(); tl.timeScale(1).play(); };
    var hide = function () { ring.pause(); gsap.set(play, { '--ring': '0px', '--tint': 0 }); tl.timeScale(1.4).reverse(); };
    ScrollTrigger.create({
      trigger: root, start: '60% bottom', end: 'bottom 75%',
      onEnter: show, onEnterBack: show, onLeave: hide, onLeaveBack: hide,
      onRefresh: function () { var p = tl.progress(); tl.invalidate().progress(p); }
    });
    /* Keyboard users tabbing into a collapsed bar get it opened. */
    bar.addEventListener('focusin', show);
  });
});
