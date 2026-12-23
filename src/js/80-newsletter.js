/* Newsletter sign-up: inline blocks ([data-newsletter="footer|linki|..."]), one site pop-up, and the
   "zapis potwierdzony" toast after the Brevo double opt-in click (?newsletter=potwierdzony).
   Posts to the Supabase function "newsletter" (tcc-portal), which logs the consent text and sends the
   Brevo confirm e-mail (template 83). Nobody lands on the list without clicking that link. */
(function () {
  if (window.__tccNewsletter) return; // also shipped inline in Webflow until the bundle release is live
  window.__tccNewsletter = true;
  /* Polish only: the newsletter and its consent text exist in Polish, so English pages show no sign-up. */
  if (window.tccLang.en) {
    var hide = function () { document.querySelectorAll('[data-newsletter]').forEach(function (b) { b.style.display = 'none'; }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hide); else hide();
    return;
  }
  var ENDPOINT = 'https://znxgipxvrzsquogtbhaz.supabase.co/functions/v1/newsletter';
  var KEY = 'tcc_nl';
  var SNOOZE_DAYS = 60;
  var NO_POPUP = /^\/(kontakt|linki|targi|trade-show|polityka-prywatnosci|404)(\/|$)/;
  var T = {
    title: 'Nowe drukarki i promocje',
    intro: 'Promocje i nowe maszyny poznasz przed social mediami. Wcześniej dostaniesz też zaproszenia na targi i dni otwarte w demo room w Łodzi. Najwyżej 4 maile w miesiącu.',
    email: 'Twój e-mail',
    button: 'Zapisz się',
    sending: 'Wysyłam…',
    consent: 'Zgadzam się na otrzymywanie od AluBest Polska sp. z o.o. (The Color Company) newslettera na podany adres e-mail: nowości i nowe drukarki, zapowiedzi targów i dni otwartych, wiedza z branży oraz promocje. Najwyżej 4 maile w miesiącu. Zgodę mogę wycofać w każdej chwili linkiem w stopce maila.',
    privacy: 'Polityka prywatności',
    ok: 'Prawie gotowe. Sprawdź skrzynkę i kliknij link w mailu od nas. Bez tego kliknięcia nie wyślemy Ci newslettera.',
    errEmail: 'Wpisz poprawny adres e-mail.',
    errConsent: 'Zaznacz zgodę, żeby się zapisać.',
    errRate: 'Za dużo prób. Spróbuj za godzinę.',
    err: 'Coś poszło nie tak. Spróbuj ponownie albo napisz na biuro@thecolorcompany.pl.',
    later: 'Nie teraz',
    close: 'Zamknij',
    confirmed: 'Zapis potwierdzony. Dziękujemy, pierwszy newsletter dostaniesz przy najbliższej nowości.',
    introSplit: 'Najwyżej 4 maile w miesiącu. Wypiszesz się jednym kliknięciem.'
  };

  function store(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY) || '{}'); localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { return {}; } }
  function utm() {
    var p = new URLSearchParams(location.search), out = [];
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { if (p.get(k)) out.push(k.slice(4) + '=' + p.get(k)); });
    return out.join('&');
  }
  var uid = 0;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function build(source, opts) {
    opts = opts || {};
    var id = 'tcc-nl-' + (++uid);
    var compact = opts.variant === 'strip';
    var wrap = el('div', 'tcc-nl' + (opts.popup ? ' tcc-nl--popup' : '') + (opts.variant ? ' tcc-nl--' + opts.variant : ''));
    var main = wrap;
    if (compact) {
      var head = el('div', 'tcc-nl__head');
      head.appendChild(el('div', 'tcc-nl__label text-style-label footer_label', 'Newsletter'));
      head.appendChild(el('p', 'tcc-nl__title', T.title));
      head.appendChild(el('p', 'tcc-nl__intro', T.introSplit));
      wrap.appendChild(head);
      main = el('div', 'tcc-nl__body'); wrap.appendChild(main);
    } else if (!opts.noHead) {
      var h = el(opts.popup ? 'h2' : 'p', 'tcc-nl__title', T.title);
      if (opts.popup) h.id = id + '-t';
      main.appendChild(h);
      main.appendChild(el('p', 'tcc-nl__intro', T.intro));
    }
    var f = el('form', 'tcc-nl__form' + (compact ? ' tcc-nl__form--collapse' : '')); f.noValidate = true;
    if (compact) f.addEventListener('focusin', function () { f.classList.add('is-open'); });
    var row = el('div', 'tcc-nl__row');
    var lab = el('label', 'tcc-nl__sr', T.email); lab.htmlFor = id + '-e';
    var inp = el('input', 'tcc-nl__input'); inp.type = 'email'; inp.id = id + '-e'; inp.name = 'email'; inp.placeholder = T.email; inp.autocomplete = 'email'; inp.required = true;
    var btn = el('button', 'tcc-nl__btn', T.button); btn.type = 'submit';
    if (compact) { btn.setAttribute('aria-label', T.button); btn.innerHTML = '<span class="tcc-nl__btn-text">' + T.button + '</span><span class="tcc-nl__btn-arrow" aria-hidden="true">→</span>'; }
    row.appendChild(lab); row.appendChild(inp); row.appendChild(btn);
    var cons = el('label', 'tcc-nl__consent');
    var cb = el('input'); cb.type = 'checkbox'; cb.required = true; cb.name = 'consent';
    var span = el('span', null, T.consent + ' ');
    var a = el('a', null, T.privacy); a.href = '/polityka-prywatnosci'; a.target = '_blank';
    span.appendChild(a); span.appendChild(document.createTextNode('.'));
    cons.appendChild(cb); cons.appendChild(span);
    var hp = el('input', 'tcc-nl__hp'); hp.name = 'company'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true');
    var msg = el('p', 'tcc-nl__msg'); msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite');
    f.appendChild(row); f.appendChild(cons); f.appendChild(hp); f.appendChild(msg);
    main.appendChild(f);

    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var email = inp.value.trim();
      msg.className = 'tcc-nl__msg is-error';
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) { msg.textContent = T.errEmail; inp.focus(); return; }
      if (!cb.checked) { f.classList.add('is-open'); msg.textContent = T.errConsent; cb.focus(); return; }
      btn.disabled = true; btn.textContent = T.sending; msg.textContent = '';
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, consent: true, source: source, page: location.pathname, utm: utm(), hp: hp.value }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
        .then(function (res) {
          if (res.j && res.j.ok) {
            f.reset(); row.hidden = true; cons.hidden = true;
            msg.className = 'tcc-nl__msg is-ok'; msg.textContent = T.ok;
            var s = store(); s.sent = Date.now(); store(s);
            if (window.dataLayer) window.dataLayer.push({ event: 'newsletter_signup', newsletter_source: source });
            if (opts.onDone) opts.onDone();
            return;
          }
          msg.textContent = res.s === 429 ? T.errRate : res.j && res.j.error === 'email' ? T.errEmail : T.err;
        })
        .catch(function () { msg.textContent = T.err; })
        .then(function () { btn.disabled = false; if (compact) btn.innerHTML = '<span class="tcc-nl__btn-text">' + T.button + '</span><span class="tcc-nl__btn-arrow" aria-hidden="true">→</span>'; else btn.textContent = T.button; });
    });
    return wrap;
  }

  // Footer block: data-newsletter-layout="strip" renders the one-row layout (label + headline left, field right).
  function inline() {
    document.querySelectorAll('[data-newsletter]').forEach(function (box) {
      if (box.getAttribute('data-newsletter-ready')) return;
      box.setAttribute('data-newsletter-ready', '1');
      box.appendChild(build(box.getAttribute('data-newsletter') || 'strona', { noHead: box.hasAttribute('data-newsletter-bare'), variant: box.getAttribute('data-newsletter-layout') === 'strip' ? 'strip' : '' }));
    });
  }

  function toast(text) {
    var t = el('div', 'tcc-nl-toast', text); t.setAttribute('role', 'status');
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('is-in'); });
    setTimeout(function () { t.classList.remove('is-in'); setTimeout(function () { t.remove(); }, 400); }, 7000);
  }

  function confirmed() {
    var p = new URLSearchParams(location.search);
    if (p.get('newsletter') !== 'potwierdzony') return false;
    var s = store(); s.done = Date.now(); store(s);
    p.delete('newsletter');
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
    if (window.dataLayer) window.dataLayer.push({ event: 'newsletter_confirmed' });
    toast(T.confirmed);
    return true;
  }

  function popup() {
    if (NO_POPUP.test(location.pathname) || window.matchMedia('(max-width: 767px)').matches) return;
    var s = store();
    if (s.done || s.sent || (s.snooze && Date.now() - s.snooze < SNOOZE_DAYS * 864e5)) return;
    if (document.querySelector('[data-newsletter-nopopup]')) return;
    var start = Date.now(), shown = false;
    function maybe() {
      if (shown || Date.now() - start < 12000) return;
      var h = document.documentElement, depth = (window.scrollY + window.innerHeight) / h.scrollHeight;
      if (depth < 0.5) return;
      shown = true; window.removeEventListener('scroll', maybe); open();
    }
    window.addEventListener('scroll', maybe, { passive: true });
    setTimeout(maybe, 12500);
  }

  function open() {
    var last = document.activeElement;
    var ov = el('div', 'tcc-nl-pop'); ov.setAttribute('data-lenis-prevent', '');
    var box = el('div', 'tcc-nl-pop__box');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    var x = el('button', 'tcc-nl-pop__x', '×'); x.type = 'button'; x.setAttribute('aria-label', T.close);
    var later = el('button', 'tcc-nl-pop__later', T.later); later.type = 'button';
    var form = build('popup', { popup: true, onDone: function () { later.textContent = T.close; } });
    box.setAttribute('aria-labelledby', form.querySelector('.tcc-nl__title').id);
    box.appendChild(x); box.appendChild(form); box.appendChild(later);
    ov.appendChild(box); document.body.appendChild(ov);
    if (window.dataLayer) window.dataLayer.push({ event: 'newsletter_popup_shown' });
    requestAnimationFrame(function () { ov.classList.add('is-in'); });
    setTimeout(function () { var i = box.querySelector('input[type=email]'); if (i) i.focus({ preventScroll: true }); }, 250);
    function close() {
      var s = store(); if (!s.sent) { s.snooze = Date.now(); store(s); }
      ov.classList.remove('is-in'); document.removeEventListener('keydown', key);
      setTimeout(function () { ov.remove(); if (last && last.focus) last.focus({ preventScroll: true }); }, 300);
    }
    function key(e) {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab') return;
      var f = box.querySelectorAll('button, input:not(.tcc-nl__hp), a[href]'), first = f[0], end = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    }
    x.addEventListener('click', close); later.addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', key);
  }

  function init() { inline(); if (!confirmed()) popup(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
