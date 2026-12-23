/* Language layer for the Webflow locales. Loads first; every other module reads window.tccLang.
   tccLang.en: true on the English locale (<html lang="en">). tccLang.t(pl, en) picks a string. tccLang.url('/kontakt') adds the locale folder.
   On English pages it also: adds /en to typed-in site links (Webflow rewrites only links set to a page), translates CMS option labels
   (options are shared between locales), aria-labels, static image alts and breadcrumb schema (the localization API cannot reach them), the cookie banner, keeps the cookie settings link in the footer, and marks form leads as EN.
   Language switcher: [data-lang-switch] stays hidden until the page has a published twin (Webflow's hreflang link), so it never leads to a 404.
   Inside it, a[data-lang="pl|en"] gets the address of the same page in that language. */
(function () {
  var d = document, en = /^en\b/i.test(d.documentElement.lang || '');
  var base = en && /^\/en(\/|$)/.test(location.pathname) ? '/en' : '';
  function url(p) { return base && /^\/(?!\/)/.test(p) && !/^\/en([\/?#]|$)/.test(p) ? base + (p === '/' ? '' : p) : p; }
  window.tccLang = { en: en, base: base, url: url, t: function (pl, e) { return en ? e : pl; } };

  var OPTIONS = {
    'Direct Textile': 'Direct-to-fabric', 'Kalandra termotransferowa': 'Calender', 'Prasa termotransferowa': 'Heat press',
    'Na start': 'Starting out', 'Produkcja przemysłowa': 'Industrial production', 'Tłoczenie': 'Embossing',
    'Taśmy i wąskie tkaniny': 'Ribbons and narrow fabrics', 'Uniwersalne': 'All-purpose'
  };
  var COOKIES = {
    'Pliki cookies': 'Cookies',
    'Niezbędne (zawsze aktywne)': 'Necessary (always on)', 'Analityczne (Google Analytics)': 'Analytics (Google Analytics)',
    'Marketingowe (Google Ads, Meta, Brevo)': 'Marketing (Google Ads, Meta, Brevo)', 'Zapisz wybór': 'Save my choice',
    'Akceptuj': 'Accept', 'Odrzuć': 'Reject', 'Ustawienia': 'Settings', 'polityce prywatności': 'privacy policy',
    'Niezbędne pliki cookies utrzymują stronę w działaniu. Za Twoją zgodą włączymy też Google Analytics (statystyki) oraz Google Ads, Meta (Facebook) i Brevo (pomiar skuteczności reklam, remarketing, czat na stronie i dopasowanie naszych e-maili do odwiedzanych stron). Szczegóły w':
      'Necessary cookies keep the site running. With your consent we also turn on Google Analytics (statistics), and Google Ads, Meta (Facebook) and Brevo (ad measurement, remarketing, on-site chat, and matching our emails to the pages you visit). Details in our'
  };
  /* aria-label and alt values */
  var ATTRS = {
    'Ścieżka': 'Breadcrumb', 'Okruszki': 'Breadcrumb', 'Sekcje strony': 'Page sections', 'Spis treści': 'Contents', 'Najważniejsze parametry': 'Key specs',
    'Odtwórz wideo': 'Play video', 'Maszyny': 'Machines', 'Materiały': 'Supplies', 'Oferta': 'Solutions', 'Firma': 'Company', 'Wróć do menu': 'Back to the menu',
    'Skopiuj email do schowka': 'Copy the email address', 'The Color Company – strona główna': 'The Color Company home page',
    'Drukarka HERCULES w centrum demonstracyjnym w Łodzi': 'DGI-d.gen Hercules printer in the demo center in Łódź',
    'Stoisko Atexco z drukarkami i próbkami zadrukowanych tkanin': 'Atexco stand with printers and printed fabric samples',
    'Zastosowania druku tekstylnego: głowice drukujące w drukarce przemysłowej': 'Textile printing applications: printheads in an industrial printer',
    'Drukarka do flag: szeroki wydruk sublimacyjny na poliestrze': 'Flag printer: wide sublimation print on polyester',
    'Drukarka do reklamy na tekstyliach: zadrukowane panele tekstylne': 'Soft signage printer: printed textile panels',
    'Druk na odzieży sportowej: drukarka sublimacyjna DGI·d.gen Hercules': 'Sportswear printing: DGI-d.gen Hercules sublimation printer',
    'Druk na tkaninach modowych: DGI·d.gen Teleios Omni Pro': 'Fashion fabric printing: DGI-d.gen Teleios Omni Pro',
    'Druk tekstyliów domowych: druk bezpośredni na tkaninie z belki': 'Home textile printing: direct-to-fabric printing from the roll',
    'Sublimacja czy DTF: operator przy przemysłowej drukarce tekstylnej': 'Sublimation vs DTF: operator at an industrial textile printer',
    'Drukarka tekstylna pracująca na hali produkcyjnej': 'Textile printer running on a production floor',
    'Druk sublimacyjny na drukarce DGI·d.gen Poseidon II, wydruk na papierze transferowym': 'Sublimation printing on a DGI-d.gen Poseidon II, print on transfer paper',
    'Druk bezpośredni na tkaninie, kolorowe wzory na tkaninie z roli': 'Direct-to-fabric printing, colorful patterns on fabric from the roll',
    'Druk DTF (direct to film) przeniesiony prasą na bawełnianą koszulkę': 'DTF (direct-to-film) print pressed onto a cotton T-shirt'
  };
  var SCHEMA = { 'Strona główna': 'Home', 'Marki': 'Brands', 'Maszyny': 'Machines', 'Drukarki': 'Printers', 'Wykończenie druku': 'Calenders and presses', 'Barwienie cyfrowe': 'Digital dyeing', 'Technologia': 'Technology', 'Zastosowania': 'Applications', 'Materiały': 'Supplies', 'Kontakt': 'Contact' };
  var SITE = 'https://www.thecolorcompany.pl';
  function schema(o) {
    if (!o || typeof o !== 'object') return;
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (typeof v === 'object') return schema(v);
      if (typeof v !== 'string') return;
      if (k === 'inLanguage') o[k] = 'en';
      else if (k === 'name' && o['@type'] === 'ListItem' && SCHEMA[v]) o[k] = SCHEMA[v];
      else if (/^(url|item|@id|mainEntityOfPage)$/.test(k) && v.indexOf(SITE) === 0 && !/^\/?(#|$)/.test(v.slice(SITE.length))) o[k] = SITE + url(v.slice(SITE.length));
      else if (k === 'item' && v.replace(/\/$/, '') === SITE) o[k] = SITE + base;
    });
  }
  /* Buttons whose English label promises the form, on links that only jump down the page in Polish */
  var ASK = { 'Get a quote': 'wycena', 'Get the price': 'wycena', 'Talk to an engineer': 'inzynier', 'Print my fabric': 'demo', 'Send a photo': 'serwis' };
  function swap(root, map) {
    var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var v = n.nodeValue.trim();
      if (Object.prototype.hasOwnProperty.call(map, v)) n.nodeValue = n.nodeValue.replace(v, function () { return map[v]; });
    }
  }
  function banner(el) {
    el.setAttribute('aria-label', 'Cookie settings');
    swap(el, COOKIES);
    el.querySelectorAll('a[href^="/"]').forEach(function (a) { a.setAttribute('href', url(a.getAttribute('href'))); });
  }

  function twin(lang) {
    var l = d.querySelector('link[rel="alternate"][hreflang="' + lang + '"], link[rel="alternate"][hreflang^="' + lang + '-"]');
    if (!l) return '';
    try { return new URL(l.href).pathname; } catch (e) { return ''; }
  }
  function switcher() {
    var pl = twin('pl'), eng = twin('en');
    if (!pl || !eng) return;
    d.querySelectorAll('[data-lang-switch]').forEach(function (s) {
      s.querySelectorAll('a[data-lang]').forEach(function (a) {
        var l = a.getAttribute('data-lang'), on = (l === 'en') === en;
        a.setAttribute('href', (l === 'en' ? eng : pl) + location.search);
        a.setAttribute('hreflang', l); a.setAttribute('lang', l);
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      s.setAttribute('data-lang-ready', '');
    });
  }

  function english() {
    d.querySelectorAll('a[href]:not([data-lang])').forEach(function (a) {
      var h = a.getAttribute('href'), t = ASK[a.textContent.trim()];
      if (h.indexOf(SITE + '/') === 0) h = h.slice(SITE.length);
      if (t && /^#./.test(h) && h !== '#formularz' && !a.hasAttribute('data-topic')) h = '/kontakt?temat=' + t + '#formularz';
      if (/^\//.test(h)) a.setAttribute('href', url(h));
    });
    d.querySelectorAll('[aria-label], img[alt]').forEach(function (e) {
      ['aria-label', 'alt'].forEach(function (k) { var v = ATTRS[e.getAttribute(k)]; if (v) e.setAttribute(k, v); });
    });
    d.querySelectorAll('script[type="application/ld+json"]').forEach(function (s) {
      try { var o = JSON.parse(s.textContent); schema(o); s.textContent = JSON.stringify(o); } catch (e) {}
    });
    setTimeout(function () { swap(d.body, OPTIONS); }, 0); /* after the filters have read the original option names */
    var p = d.querySelector('footer a[href*="polityka-prywatnosci"], footer a[href*="privacy-policy"]'), c = d.querySelector('[data-cookie-settings]');
    if (!c && p) { c = p.cloneNode(false); c.href = '#'; c.removeAttribute('aria-current'); c.setAttribute('data-cookie-settings', ''); p.after(c); }
    if (c && /^(Ustawienia cookies)?$/.test(c.textContent.trim())) c.textContent = 'Cookie settings';
    d.querySelectorAll('.w-form form').forEach(function (f) {
      if (f.querySelector('input[name="Jezyk"]')) return;
      var i = d.createElement('input'); i.type = 'hidden'; i.name = 'Jezyk'; i.value = 'EN'; i.setAttribute('data-name', 'Jezyk'); f.appendChild(i);
    });
  }

  if (en) {
    var ck = d.querySelector('.tcc-ck'); if (ck) banner(ck);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.classList && n.classList.contains('tcc-ck')) banner(n); }); });
    }).observe(d.documentElement, { childList: true, subtree: true });
  }
  function init() { if (en) english(); switcher(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
