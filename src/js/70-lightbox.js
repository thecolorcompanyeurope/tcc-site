/* Lightbox day/night ([data-lb]). Pinned scroll scene: 08:00 -> 22:00, the backlight flickers on, then the box splits into its layers.
   [data-lb-switch] jumps between day and night; [data-lb-clock], [data-lb-state] and [data-lb-step] follow the scene.
   Reduced motion or no GSAP: no pin, night state, the switch toggles directly. */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-lb]').forEach(function (sec) {
    var sw = sec.querySelector('[data-lb-switch]');
    var stateEl = sec.querySelector('[data-lb-state]');
    var clock = sec.querySelector('[data-lb-clock]');
    var steps = [].slice.call(sec.querySelectorAll('[data-lb-step]'));
    var poster = sec.querySelector('[data-lb-poster]');
    var s = { n: 0, x: 0 };

    function setPoster() {
      var src = poster && (poster.currentSrc || poster.src);
      if (src) sec.style.setProperty('--lb-poster', 'url("' + src + '")');
    }
    if (poster) { if (poster.complete) setPoster(); poster.addEventListener('load', setPoster); }

    function pad(v) { return (v < 10 ? '0' : '') + v; }
    function render() {
      sec.style.setProperty('--n', s.n.toFixed(3));
      sec.style.setProperty('--x', s.x.toFixed(3));
      if (clock) { var m = 480 + Math.round(s.n * 84) * 10; clock.textContent = pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
      var on = s.n > 0.5;
      if (sw) sw.setAttribute('aria-checked', on ? 'true' : 'false');
      if (stateEl) stateEl.textContent = on ? window.tccLang.t('wł.', 'on') : window.tccLang.t('wył.', 'off');
      var k = s.x > 0.5 ? 2 : on ? 1 : 0;
      steps.forEach(function (e, i) { e.classList.toggle('is-on', i === k); });
    }

    var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!window.gsap || !window.ScrollTrigger || reduced) {
      s.n = reduced ? 1 : 0; render();
      if (sw) sw.addEventListener('click', function (e) { e.preventDefault(); s.n = s.n > 0.5 ? 0 : 1; s.x = 0; render(); });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    var tl = gsap.timeline({
      defaults: { ease: 'none' }, onUpdate: render,
      scrollTrigger: { trigger: sec, start: 'top top', end: '+=260%', pin: true, scrub: 0.6, invalidateOnRefresh: true }
    });
    tl.to(s, { n: 0.35, duration: 1.2 })
      .to(s, { n: 0.12, duration: 0.08 }).to(s, { n: 0.7, duration: 0.06 }).to(s, { n: 0.3, duration: 0.06 }).to(s, { n: 1, duration: 0.3 })
      .addLabel('night')
      .to({}, { duration: 0.7 })
      .to(s, { x: 1, duration: 1.4, ease: 'power2.inOut' })
      .to({}, { duration: 0.6 });

    if (sw) sw.addEventListener('click', function (e) {
      e.preventDefault();
      var st = tl.scrollTrigger, on = s.n > 0.5;
      var top = on ? st.start : st.start + (st.end - st.start) * (tl.labels.night + 0.2) / tl.duration();
      if (window.lenis) window.lenis.scrollTo(top, { duration: 1.4 }); else window.scrollTo({ top: top, behavior: 'smooth' });
    });
    render();
  });
});
