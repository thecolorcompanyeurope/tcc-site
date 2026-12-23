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
  /* Loose text in spans, table cells and drawings that has no node in the localization API. Matched on the whole text of a node, so it can only hit these exact strings. */
  var LOOSE = {
    'Oficjalny i autoryzowany dystrybutor · od 2017': 'Official distributor in Poland · since 2017', 'Oficjalny i autoryzowany dystrybutor · od 2024': 'Official distributor in Poland · since 2024',
    'Autoryzowany dystrybutor · od 2023': 'Our own machine brand · since 2023', 'Nowość w ofercie · 2026': 'New in our range · 2026', 'Oficjalny dystrybutor w Europie · od 2024': 'Official distributor in Europe · since 2024',
    'Marka': 'Brand', 'Sublimacja': 'Sublimation', 'Druk bezpośredni': 'Direct-to-fabric', 'Wykańczanie': 'Finishing', 'Szerokość': 'Width', 'Dwustronny i UV': 'Double-sided and UV', 'modele': 'models', 'modeli': 'models',
    'od 2017': 'since 2017', 'od 2023': 'since 2023', 'od 2024': 'since 2024', 'od 2026': 'since 2026',
    'VEGA 9180DI': 'Vega 9180DI', 'Seria DP · DM': 'DP · DM series', 'Seria DR': 'DR series',
    '300+ instalacji w Europie': 'More than 300 installations in Europe', 'Części z magazynu w Polsce w 48 h': 'Parts shipped from Poland within 48 hours', 'Jeden serwis dla wszystkich pięciu marek': 'One service team for all five brands',
    'DGI·d.gen · centrum demo': 'DGI-d.gen · demo center', 'strefa maszyn': 'machine area', 'hala demonstracyjna': 'demo hall', 'w budowie': 'under construction',
    'Rysunek techniczny: hala centrum demonstracyjnego DGI-d.gen w budowie, z dźwigiem i rusztowaniem': 'Technical drawing: the DGI-d.gen demo center under construction, with a crane and scaffolding',
    'Pokaż więcej': 'Show more',
    'Oferta · Wsparcie serwisowe': 'What we offer · Supplier gone', 'Wysyłanie…': 'Uploading…',
    'Skopiuj adres': 'Copy address', 'Skopiowano!': 'Copied!',
    /* Forms and company page */
    'Czego potrzebujesz?': 'What do you need?',
    'Obecne potrzeby druku (możesz zaznaczyć kilka)': 'What you print now (choose as many as apply)',
    'Dodaj zdjęcie: przód': 'Add photo: front',
    'Dodaj zdjęcie: tył': 'Add photo: back',
    'Dodaj zdjęcie: lewa strona': 'Add photo: left side',
    'Dodaj zdjęcie: prawa strona': 'Add photo: right side',
    'Dodaj zdjęcie testu dysz': 'Add a photo of the nozzle check',
    'JPG lub PNG, do 10 MB.': 'JPG or PNG, up to 10 MB.',
    '25 lat doświadczenia na hali produkcyjnej': 'Our team has 25 years of experience on production floors',
    '5 marek pokrywających każdą skalę produkcji': '5 brands for every scale of production',
    'Centrum demonstracyjne 2800 m² w Łodzi': '2,800 m² demo center in Łódź',
    'Zespoły w Polsce i Niemczech, lokalny serwis': 'Service in Poland and nearby European countries',
    /* Supplies and service pages: spec rows, captions */
    'Autoryzowany serwis': 'Authorized service',
    'Rodzaje': 'Types',
    'Marki': 'Brands',
    'Opakowanie': 'Packaging',
    'Kanistry 5 kg': '5 kg canisters',
    'Papier': 'Paper',
    'Sublimacyjny, ochronny': 'Sublimation, protection',
    'Role': 'Rolls',
    'Standardowe i jumbo': 'Standard and jumbo',
    'Folia': 'Film',
    'W rolach': 'In rolls',
    'Proszek': 'Powder',
    'Klejowy': 'Adhesive',
    'Głowice': 'Printheads',
    'Magazyn': 'Warehouse',
    'Polska': 'Poland',
    'Przykłady': 'Examples',
    'Głowice, stacje kapujące': 'Printheads, capping stations',
    'DGI·d.gen': 'DGI-d.gen',
    'Tkanina': 'Fabric',
    'Poliester': 'Polyester',
    'Bawełna i mieszanki': 'Cotton and blends',
    'Bawełna, wiskoza, len': 'Cotton, viscose, linen',
    'Jedwab, wełna, poliamid': 'Silk, wool, polyamide',
    'Utrwalenie': 'Fixing',
    'Transfer w kalandrze': 'Transfer in a calender',
    'Ciepło, druk prosto na tkaninę': 'Heat, printed straight on the fabric',
    'Ciepło, bez parowania i prania': 'Heat, no steaming or washing',
    'Parowanie i pranie': 'Steaming and washing',
    'Kolory': 'Colors',
    'Certyfikat': 'Certificate',
    'Seria': 'Series',
    'Atexco · sublimacja · 5 kg': 'Atexco · sublimation · 5 kg',
    'd.gen TS-1KR · sublimacja': 'd.gen TS-1KR · sublimation',
    'd.gen SD-1KR · dyspersja': 'd.gen SD-1KR · disperse',
    'Atexco · sublimacyjny · 5 kg': 'Atexco · sublimation · 5 kg',
    'Atexco · dyspersyjny · 5 kg': 'Atexco · disperse · 5 kg',
    'Atexco · pigmentowy · 5 kg': 'Atexco · pigment · 5 kg',
    'Atexco · reaktywny · 5 kg': 'Atexco · reactive · 5 kg',
    'Atexco · kwasowy · 5 kg': 'Atexco · acid · 5 kg',
    'Papier sublimacyjny · rola': 'Sublimation paper · roll',
    'Folia DTF · rola': 'DTF film · roll',
    'Proszek klejowy DTF': 'DTF adhesive powder',
    'Proszek DTF': 'DTF powder',
    'CL-1KR · opakowania': 'CL-1KR · packs'
  };
  function loose() {
    /* Polish claim with no proof behind it: not shown in English */
    d.querySelectorAll('.check-list_item').forEach(function (li) { if (li.textContent.indexOf('Zero awarii') > -1) li.remove(); });
    /* The brand table has two outdated counts; the English one shows the real ones */
    d.querySelectorAll('.matrix_head-cell').length && d.querySelectorAll('tr').forEach(function (r) {
      var c = r.children;
      if (/serii kalandrów/.test(r.textContent)) Array.prototype.forEach.call(c, function (x) { if (/serii kalandrów/.test(x.textContent)) x.textContent = '12 series'; });
      if (/^DGI/.test(r.textContent.trim()) && c[2] && /^5\D/.test(c[2].textContent.trim())) c[2].textContent = '7 models';
    });
    var w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue.replace(/\s+/g, ' ').trim();
      if (t && Object.prototype.hasOwnProperty.call(LOOSE, t) && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) n.nodeValue = n.nodeValue.replace(/\S(?:[\s\S]*\S)?/, LOOSE[t]);
    }
  }
  var KEYS = ['aria-label', 'alt', 'data-title', 'data-meta'];
  function attrs(e) {
    KEYS.forEach(function (k) { var o = e.getAttribute(k), v = o && ATTRS[o.trim()]; if (v && v !== o) e.setAttribute(k, v); });
  }
  var UV = {
    'Noc': 'Night', 'Dzień': 'Day', 'Druk': 'Print', 'Lampa LED': 'LED lamp', 'Montaż w kasetonie': 'Fit in the lightbox',
    'Atrament płynny': 'Liquid ink', 'Lampa LED: utwardzanie': 'LED lamp: curing', 'Warstwa utwardzona': 'Cured layer'
  };
  var ATTRS = window.tccLangText || {}; /* 04-lang-text.js */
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
      if (a.textContent.trim() === 'See the back' && d.getElementById('probki')) h = '#probki', a.setAttribute('href', h);
      /* The trade show form is Polish and the show is over: English visitors get the contact form */
      if (/^\/targi\?/.test(h)) h = '/kontakt?temat=' + (t || 'wycena') + '#formularz';
      if (/^\/trade-show/.test(h) && a.textContent.trim() === 'EN') { a.remove(); return; }
      if (/^\//.test(h)) a.setAttribute('href', url(h));
    });
    d.querySelectorAll('.gallery_caption-line, .home-statement_caption').forEach(function (e) { var v = ATTRS[e.textContent.replace(/\s+/g, ' ').trim()]; if (v) e.textContent = v; });
    /* The UV page's own inline script keeps rewriting these labels in Polish while its animations run */
    d.querySelectorAll('[data-uvh-state], [data-uvq-label], [data-uvx-label]').forEach(function (e) {
      var fix = function () { var v = UV[e.textContent.trim()]; if (v) e.textContent = v; };
      fix();
      new MutationObserver(fix).observe(e, { childList: true, characterData: true, subtree: true });
    });
    loose();
    d.querySelectorAll('[aria-label], [alt], [data-title], [data-meta]').forEach(attrs);
    /* Page scripts (sample sliders) set these again in Polish */
    new MutationObserver(function (l) { l.forEach(function (m) { attrs(m.target); }); }).observe(d.body, { subtree: true, attributes: true, attributeFilter: ['aria-label', 'alt'] });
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
