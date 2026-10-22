/* Pop-in: shortly after a modal opens, its × rises 86 px and grows from a dot (same motion as the gallery bar) while a magenta
   ring swells to 20 px, holds, then thins away and the tint fades (timed from Apple's colour picker). Closing drops it straight
   back down without the ring. Watches the .is-open class the head's modal module toggles. Skipped under reduced motion. */
document.addEventListener('DOMContentLoaded', function () {
  if (window.__recCloseInit) return;
  window.__recCloseInit = true;
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-rec-modal]').forEach(function (m) {
    var c = m.querySelector(':scope > [data-rec-close][role="button"]');
    if (!c) return;
    var open = false, t, out;
    var tl = gsap.timeline({ paused: true })
      .fromTo(c, { y: 86 }, { y: 0, duration: 0.7, ease: 'back.out(0.8)' }, 0)
      .fromTo(c, { scale: 0.01 }, { scale: 1, duration: 0.7, ease: 'back.out(0.9)' }, 0)
      .fromTo(c, { '--ring': '0px', '--ring-a': 0.45, '--tint': 1 }, { '--ring': '20px', '--ring-a': 1, duration: 0.2, ease: 'power2.out' }, 0.04)
      .to(c, { '--ring': '0px', duration: 0.1, ease: 'power2.in' }, 0.5)
      .to(c, { '--tint': 0, duration: 0.12, ease: 'none' }, 0.58);
    new MutationObserver(function () {
      var now = m.classList.contains('is-open');
      if (now === open) return;
      open = now;
      clearTimeout(t);
      if (out) out.kill();
      if (open) t = setTimeout(function () { tl.restart(); }, 500);
      else { tl.pause(); out = gsap.to(c, { y: 86, scale: 0.01, '--ring': '0px', '--tint': 0, duration: 0.3, ease: 'power2.in' }); }
    }).observe(m, { attributes: true, attributeFilter: ['class'] });
  });
});
