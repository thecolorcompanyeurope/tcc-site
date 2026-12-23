/* Printer finder (Dobór drukarki): a one-screen form of dropdowns on [data-pf-app] that ranks printers from a hidden CMS list,
   then shows the strongest candidate large and the other suitable printers as image cards.
   Data contract: each [data-pf-item] (the Collection Item) holds Text Blocks [data-pf="name|slug|width|technology|type|ink|media|max|
   mode-1|speed-1|mode-2|speed-2|mode-3|speed-3|fix"] bound to the Drukarki fields; [data-pf-base] (default /drukarki/) builds item links.
   Optional [data-pf="double"] shown only when Double-sided is on; otherwise "dwustronn" in Printer Type marks double-sided machines.
   Optional [data-pf="image"] (an Image bound to the main image); without it the render image ([data-pf-render] or .pd-render_image)
   is read from the printer's own page and cached for the session. ?pfdebug=1 prints how every row was parsed. Speeds are catalogue print speeds, not net throughput. */
(function () {
  var app = document.querySelector('[data-pf-app]');
  if (!app) return;

  var EN = window.tccLang.en, L = window.tccLang.t;
  var MAT = { cot: 'Bawełna', pol: 'Poliester', lin: 'Len', vis: 'Wiskoza', sil: 'Jedwab', mix: 'Mieszanki', ad: 'Folie i podłoża reklamowe', other: 'Inny materiał' };
  if (EN) MAT = { cot: 'Cotton', pol: 'Polyester', lin: 'Linen', vis: 'Viscose', sil: 'Silk', mix: 'Blends', ad: 'Films and signage media', other: 'Another material' };
  var JOB = {
    roll: ['Materiał z roli', 'Tkaniny i dzianiny przed szyciem lub konfekcją'],
    shirt: ['Gotowa odzież', 'Transfery na koszulki, bluzy i torby'],
    flag: ['Flagi i reklama tekstylna', 'Druk jednostronny na poliestrze'],
    dual: ['Dwa różne obrazy', 'Niezależny nadruk na obu stronach poliestru'],
    uv: ['Lightboxy (backlit)', 'Dwustronny druk UV do podświetlenia'],
    eco: ['Grafika reklamowa', 'Folie i bannery pod atrament ekosolwentowy'],
    review: ['Inne zastosowanie', 'Ocenimy materiał i proces indywidualnie']
  };
  if (EN) JOB = {
    roll: ['Fabric on the roll', 'Woven and knit fabric before cutting and sewing'],
    shirt: ['Finished garments', 'Transfers for T-shirts, sweatshirts and bags'],
    flag: ['Flags and textile signage', 'Single-sided printing on polyester'],
    dual: ['Two different images', 'A separate print on each side of the polyester'],
    uv: ['Lightboxes (backlit)', 'Double-sided UV printing for backlighting'],
    eco: ['Signage graphics', 'Films and banners for eco-solvent ink'],
    review: ['Something else', 'We look at your material and process one by one']
  };
  var JOBS = { cot: ['roll', 'shirt'], pol: ['roll', 'shirt', 'flag', 'dual'], lin: ['roll'], vis: ['roll'], sil: ['roll'], mix: ['shirt'], ad: ['uv', 'eco'], other: [] };
  var TECH = {
    sub: ['Sublimacja transferowa', 'Druk na papierze i przenoszenie w kalandrze. Jasny poliester.'],
    disp: ['Druk dyspersyjny', 'Bezpośrednio na poliestrze, z utrwalaniem.'],
    poly: ['Sublimacja bezpośrednia', 'Druk na poliestrze bez papieru, z utrwalaniem.'],
    dual: ['Druk dwustronny', 'Dwie strony poliestru w jednej maszynie.'],
    film: ['DTF', 'Druk na folii, proszek, wygrzewanie i prasa.'],
    pig: ['Pigment', 'Druk na bawełnie z utrwalaniem termicznym.'],
    react: ['Druk reaktywny', 'Przygotowanie tkaniny, parowanie i pranie.'],
    acid: ['Druk kwasowy', 'Jedwab przygotowany do druku, parowanie i pranie.'],
    uv: ['UV LED', 'Dwustronny druk na podłożach backlit.'],
    eco: ['Ekosolwent', 'Folie i bannery zgodne z atramentem ekosolwentowym.'],
    auto: ['Pomóż mi wybrać', 'Pokażemy wszystkie pasujące technologie.'],
    review: ['Potrzebuję konsultacji', 'Materiał lub wykończenie wymaga sprawdzenia.']
  };
  if (EN) TECH = {
    sub: ['Dye sublimation (transfer)', 'Print on paper, then transfer in a calender. Light polyester.'],
    disp: ['Disperse printing', 'Straight onto polyester, then fixing.'],
    poly: ['Direct sublimation', 'Print on polyester without paper, then fixing.'],
    dual: ['Double-sided printing', 'Both sides of the polyester in one machine.'],
    film: ['DTF', 'Print on film, powder, curing and a heat press.'],
    pig: ['Pigment', 'Print on cotton with heat fixing.'],
    react: ['Reactive printing', 'Fabric preparation, steaming and washing.'],
    acid: ['Acid printing', 'Silk prepared for printing, steaming and washing.'],
    uv: ['UV LED', 'Double-sided printing on backlit media.'],
    eco: ['Eco-solvent', 'Films and banners that take eco-solvent ink.'],
    auto: ['Help me choose', 'We show every technology that fits.'],
    review: ['I need advice', 'Your material or finish needs a check first.']
  };
  var CONTACT = window.tccLang.url('/kontakt?temat=inzynier');
  var MAIL = 'biuro@thecolorcompany.pl';
  var SHOW = 6; /* other suitable printers shown before "Pokaż wszystkie" */

  function routes(a) {
    if ((JOBS[a.mat] || []).indexOf(a.job) < 0) return [];
    if (a.job === 'shirt') return ['film'];
    if (a.job === 'roll') return { cot: ['pig', 'react'], lin: ['react'], vis: ['react'], pol: ['sub', 'disp', 'poly'], sil: ['acid'] }[a.mat] || [];
    return { flag: ['disp', 'poly', 'sub'], dual: ['dual'], uv: ['uv'], eco: ['eco'] }[a.job] || [];
  }

  /* ---- parsing ---- */
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function fmt(v) { return v.toLocaleString(L('pl-PL', 'en-US'), { maximumFractionDigits: 1 }); }
  function num(s) { s = String(s == null ? '' : s).trim(); return /^\d+(?:[,.]\d+)?$/.test(s) ? Number(s.replace(',', '.')) : NaN; }
  function fold(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l')
      .replace(/[‐‑–—−]/g, '-').replace(/\s+/g, ' ').trim();
  }
  /* "1620", "1 620 mm", "1620 / 2000 mm" → [1620] / [1620, 2000]; anything else → null */
  function widths(s) {
    var parts = fold(s).replace(/\s*mm$/, '').split(/\s*(?:\/|,|;|\blub\b|\bor\b)\s*/);
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].replace(/^(\d{1,2}) (\d{3})$/, '$1$2');
      if (!/^\d{3,5}$/.test(p)) return null;
      out.push(Number(p));
    }
    return out.length ? out.sort(function (x, y) { return x - y; }) : null;
  }
  /* "77 m²/h", "800 m/h", "8 m²/h (6-pass)" → {v, unit: m2|mb|'', note} */
  function speed(s) {
    var m = fold(s).replace(/m\s*(?:²|2|\^2)/g, 'm2')
      .match(/^(?:(?:do|max\.?|maks\.?|up to)\s*)?(\d+(?:[.,]\d+)?)\s*(?:(m2|mb|m)\s*\/\s*(?:h|godz\.?))?(?:\s*\(([^()]+)\))?$/);
    if (!m || !(num(m[1]) > 0 && num(m[1]) < 100000)) return null;
    return { v: num(m[1]), unit: !m[2] ? '' : m[2] === 'm2' ? 'm2' : 'mb', note: m[3] || '' };
  }
  function pass(s) {
    var t = fold(s);
    if (/single[ -]?pass/.test(t)) return 'single-pass';
    var c = t.match(/\b([1-9]\d*)[ -]?(?:pass(?:es)?|przejsc\w*)\b/g) || [];
    if (c.length > 1 || /\d\s*[/+-]\s*\d+\s*[- ]?pass/.test(t)) return 'ambiguous';
    return c.length ? parseInt(c[0], 10) + '-pass' : '';
  }
  function adapt(row) {
    function node(k) { return row.querySelector('[data-pf="' + k + '"]'); }
    function read(k) { var n = node(k); return n ? n.textContent.trim() : ''; }
    var n = read('name'), slug = read('slug');
    var base = row.closest('[data-pf-base]');
    var url = slug ? window.tccLang.url((base ? base.getAttribute('data-pf-base') : '/drukarki/') + slug) : '';
    function fail(why) { return { n: n || '(bez nazwy)', error: why }; }
    if (!n || !url) return fail('Brak nazwy lub sluga');
    var ws = widths(read('width'));
    if (!ws) return fail('Szerokość w mm nieczytelna: "' + read('width') + '"');
    var type = read('type');
    var kind = fold(read('technology') + ' ' + type), ink = fold(read('ink')), media = fold(read('media'));
    var dn = node('double');
    var both = (!!dn && !dn.closest('.w-condition-invisible')) || /dwustron|double.sided/.test(fold(type));
    var rs = [], ms = [];
    if (!ink || !kind || !media) return fail('Brak technologii, atramentu lub mediów');
    if (/presto|sweet box|zywnosc|opakowan|packaging|food printer/.test(kind + ' ' + fold(n))) return fail('Druk specjalistyczny');
    if (!/direct.to.fabric|bezposred/.test(kind) && /\bdtf\b|direct.to.film/.test(kind) && /foli|film|\bpet\b/.test(media) && /dtf|pigment/.test(ink) && !/\buv\b/.test(kind + ' ' + ink)) {
      rs = ['film']; ms = ['cot', 'pol', 'mix'];
    } else if (/\buv\b/.test(ink) && /backlit|lightbox|podswiet/.test(media) && both) { rs = ['uv']; ms = ['ad']; }
    else if (/solwent|solvent/.test(ink) && /foli|film|vinyl|winyl|banner/.test(media)) { rs = ['eco']; ms = ['ad']; }
    else if (/sublim/.test(ink + ' ' + kind) && /papier|paper/.test(media) && !/bezposred|direct.to.fabric/.test(kind) && !both) { rs = ['sub']; ms = ['pol']; }
    else if (/bezposred|direct.to.fabric|direct sublim|direct textile/.test(kind + ' ' + ink)) {
      if (/baweln|cotton/.test(media)) ms.push('cot');
      if (/\blen\b|lnian|linen/.test(media)) ms.push('lin');
      if (/wiskoz|viscose|rayon/.test(media)) ms.push('vis');
      if (/jedwab|silk/.test(media)) ms.push('sil');
      if (/poliest|polyest|\bpes\b|flagowk|lightbox/.test(media)) ms.push('pol');
      if (both && /sublim|dyspers|dispers/.test(ink) && ms.indexOf('pol') > -1) { ms = ['pol']; rs = ['dual']; }
      else if (!both) {
        if (/pigment/.test(ink) && ms.indexOf('cot') > -1) rs.push('pig');
        if (/reaktywn|reactive/.test(ink) && ms.some(function (x) { return ['cot', 'lin', 'vis'].indexOf(x) > -1; })) rs.push('react');
        if (/kwasow|acid/.test(ink) && ms.indexOf('sil') > -1) rs.push('acid');
        if (ms.indexOf('pol') > -1) { if (/dyspers|dispers/.test(ink)) rs.push('disp'); else if (/sublim/.test(ink)) rs.push('poly'); }
      }
    }
    if (!rs.length || !ms.length) return fail('Nie rozpoznano procesu (typ, materiał, atrament)');
    /* Max Speed: a ceiling only when it names no mode; "8 m²/h (6-pass)" is the speed of that mode, not a maximum. */
    var max = speed(read('max')), modes = [], warn = [];
    for (var i = 1; i <= 3; i++) {
      var label = read('mode-' + i), s = read('speed-' + i);
      if (!label && !s) continue;
      var d = speed(s), p = pass(label);
      if (!d || !label || /^(n\/a|-|brak)$/i.test(label) || p === 'ambiguous' || (d.note && pass(d.note) && pass(d.note) !== p)) { warn.push('pominięto tryb ' + i); continue; }
      var unit = d.unit || (max && max.unit);
      if (!unit) { warn.push('tryb ' + i + ' bez jednostki'); continue; }
      if (max && max.unit && max.unit !== unit) return fail('Niezgodne jednostki prędkości');
      if (max && !max.note && max.unit === unit && d.v > max.v) { warn.push('tryb ' + i + ' powyżej Max Speed'); continue; }
      modes.push({ label: label, pass: p, v: d.v, unit: unit });
    }
    if (!modes.length) return fail('Brak pary tryb + prędkość z jednostką');
    if (modes.some(function (x) { return x.unit !== modes[0].unit; })) return fail('Różne jednostki w trybach');
    var im = row.querySelector('[data-pf="image"]'), img = im ? (im.currentSrc || im.getAttribute('src') || '') : '';
    return { n: n, ws: ws, url: url, rs: rs, ms: ms, modes: modes, unit: modes[0].unit, warn: warn, fix: read('fix'), img: /placeholder/.test(img) ? '' : img };
  }

  var raw = Array.prototype.map.call(document.querySelectorAll('[data-pf-item]'), adapt);
  var db = raw.filter(function (x) { return !x.error; });

  if (new URLSearchParams(location.search).get('pfdebug') === '1') {
    var dbg = document.createElement('details');
    dbg.open = true; dbg.className = 'pf_debug';
    var sum = document.createElement('summary');
    sum.textContent = 'Printer finder · ' + db.length + ' / ' + raw.length + ' wierszy rozpoznanych';
    dbg.appendChild(sum);
    raw.forEach(function (x) {
      var r = document.createElement('div');
      r.className = x.error ? 'is-error' : '';
      r.textContent = x.n + ' · ' + (x.error || [x.rs.join(', '), x.ms.join(', '), x.ws.join(' / ') + ' mm',
        x.modes.map(function (m) { return m.label + ' = ' + m.v + ' ' + m.unit + '/h'; }).join(' | ')].concat(x.warn).join(' · '));
      dbg.appendChild(r);
    });
    app.parentNode.insertBefore(dbg, app);
  }

  /* ---- matching ---- */
  function defaults() { return { unit: 'm2', hours: '8', pass: 'any', margin: '20', target: '', width: '', mat: '', job: '', tech: '' }; }
  var a = defaults(), shown = false, showAll = false, cur = [];

  function isReview() { return a.mat === 'other' || a.job === 'review' || a.tech === 'review'; }
  function match(a) {
    var width = num(a.width), hours = num(a.hours);
    var goal = num(a.target);
    var rate = goal / hours * (1 + num(a.margin) / 100);
    var area = rate * (a.unit === 'mb' ? width / 1000 : 1);
    var rs = routes(a).filter(function (x) { return a.tech === 'auto' || x === a.tech; });
    var list = [], compatible = 0, wide = 0, known = 0;
    db.forEach(function (r) {
      var choices = rs.filter(function (t) { return r.rs.indexOf(t) > -1; });
      if (!choices.length || r.ms.indexOf(a.mat) < 0) return;
      compatible++;
      var w = r.ws.filter(function (x) { return x >= width; })[0];
      if (!w) return;
      wide++;
      /* "any" skips 1-pass and single-pass: on scanning printers those are draft speeds, single-pass lines are asked for explicitly */
      var modes = r.modes.filter(function (m) { return a.pass === 'any' ? (m.pass !== 'single-pass' && m.pass !== '1-pass') : m.pass === a.pass; });
      if (!modes.length) return;
      known++;
      var needed = r.unit === 'mb' ? area * 1000 / width : area;
      var best = modes.filter(function (m) { return m.v >= needed - 1e-9; }).sort(function (x, y) { return x.v - y.v; })[0];
      if (!best) return;
      list.push({ r: r, w: w, choices: choices, best: best, needed: needed, ratio: best.v / needed });
    });
    /* closest fit first: enough speed with the least surplus, then the narrower machine */
    list.sort(function (x, y) { return x.ratio - y.ratio || x.w - y.w || x.r.n.localeCompare(y.r.n); });
    return { rate: rate, area: area, goal: goal, list: list, compatible: compatible, wide: wide, known: known };
  }

  /* ---- images: bound [data-pf="image"] first, else the render image from the printer's own page ---- */
  var IMG_KEY = 'tcc-pf-img-v1', imgStore = {}, imgJobs = {};
  try { imgStore = JSON.parse(sessionStorage.getItem(IMG_KEY) || '{}'); } catch (e) { imgStore = {}; }
  function getImg(r) {
    if (r.img) return Promise.resolve({ src: r.img, srcset: '' });
    if (imgStore[r.url]) return Promise.resolve(imgStore[r.url]);
    if (!imgJobs[r.url]) imgJobs[r.url] = fetch(r.url, { credentials: 'same-origin' }).then(function (res) { return res.ok ? res.text() : ''; }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html');
      var im = d.querySelector('img[data-pf-render], [data-pf-render] img, img.pd-render_image');
      var out = { src: im ? im.getAttribute('src') || '' : '', srcset: im ? im.getAttribute('srcset') || '' : '' };
      if (out.src) { imgStore[r.url] = out; try { sessionStorage.setItem(IMG_KEY, JSON.stringify(imgStore)); } catch (e) {} }
      return out;
    }).catch(function () { return { src: '', srcset: '' }; });
    return imgJobs[r.url];
  }
  function fillImages(root) {
    root.querySelectorAll('[data-pf-img]').forEach(function (box) {
      var r = cur[Number(box.getAttribute('data-pf-img'))];
      if (!r) return;
      getImg(r).then(function (im) {
        if (!box.isConnected) return;
        if (!im.src) { box.classList.add('is-empty'); return; }
        var img = new Image();
        img.alt = r.n; img.decoding = 'async';
        if (im.srcset) { img.srcset = im.srcset; img.sizes = box.classList.contains('is-large') ? '(max-width: 767px) 90vw, 520px' : '(max-width: 767px) 90vw, 340px'; }
        img.src = im.src;
        img.onload = function () { box.classList.add('is-loaded'); };
        img.onerror = function () { box.classList.add('is-empty'); };
        box.appendChild(img);
      });
    });
  }

  /* ---- view ---- */
  function unitLabel() { return a.unit === 'mb' ? L('mb', 'm') : 'm²'; }
  function title(t) { return typeof t === 'string' ? t : t[0]; }
  function sub(t) { return typeof t === 'string' ? '' : t[1]; }
  function brand(n) { var m = n.match(/^(atexco|dgi|fedar|hanzer)/i); return m ? (m[1].length === 3 ? m[1].toUpperCase() : m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase()) : ''; }
  function cta(act, label, href) {
    var inner = '<span class="pf_button-fill"></span><span class="pf_button-label">' + label + '</span>';
    return href ? '<a class="pf_button" href="' + esc(href) + '">' + inner + '</a>' : '<button type="' + (act === 'go' ? 'submit' : 'button') + '" class="pf_button" data-pf-act="' + act + '">' + inner + '</button>';
  }
  function passOpts() {
    var o = { any: [L('Dobierz automatycznie', 'Choose for me'), L('Najwolniejszy tryb, który wystarcza (bez 1-pass)', 'The slowest mode that is fast enough (no 1-pass)')] };
    [1, 2, 3, 4, 6, 8].forEach(function (n) { o[n + '-pass'] = n + '-pass'; });
    if (routes(a).some(function (x) { return ['pig', 'react', 'disp', 'acid'].indexOf(x) > -1; })) o['single-pass'] = ['Single Pass', L('Linia przemysłowa', 'Industrial line')];
    return o;
  }
  function defs() {
    var rs = routes(a);
    var jobs = a.mat && a.mat !== 'other' ? JOBS[a.mat].concat('review') : [];
    var techs = a.job && a.job !== 'review' && rs.length ? rs.concat(rs.length > 1 ? ['auto'] : [], ['review']) : [];
    var po = passOpts();
    return {
      mat: { label: L('Materiał', 'Material'), ph: L('Wybierz materiał', 'Choose a material'), dict: MAT, keys: Object.keys(MAT) },
      job: { label: L('Zastosowanie', 'Application'), ph: a.mat ? L('Wybierz zastosowanie', 'Choose an application') : L('Najpierw wybierz materiał', 'Choose a material first'), dict: JOB, keys: jobs },
      tech: { label: L('Technologia', 'Technology'), ph: a.job ? L('Wybierz technologię', 'Choose a technology') : L('Najpierw wybierz zastosowanie', 'Choose an application first'), dict: TECH, keys: techs },
      pass: { label: L('Tryb druku', 'Print mode'), dict: po, keys: Object.keys(po) },
      unit: { label: L('Jednostka', 'Unit'), dict: { m2: ['m²', L('Metry kwadratowe', 'Square meters')], mb: L(['mb', 'Metry bieżące'], ['m', 'Linear meters']) }, keys: ['m2', 'mb'] },
      margin: { label: L('Zapas wydajności', 'Speed reserve'), dict: { '0': L('Bez zapasu', 'No reserve'), '10': '10%', '20': ['20%', L('Zalecane', 'Recommended')], '30': '30%', '50': '50%' }, keys: ['0', '10', '20', '30', '50'] }
    };
  }
  function label(k, n, text) { return '<span class="pf_label" id="pf-l-' + k + '"><span class="pf_num" aria-hidden="true">' + n + '</span>' + text + '</span>'; }
  function dropdown(k, f, n) {
    var val = a[k], dis = !f.keys.length, curT = val && f.dict[val] ? title(f.dict[val]) : '';
    if (k === 'job' && val === 'review' || k === 'tech' && val === 'review' && a.mat === 'other') { curT = L('Konsultacja z inżynierem', 'Advice from an engineer'); dis = true; }
    if (k === 'tech' && a.job === 'review') { curT = L('Konsultacja z inżynierem', 'Advice from an engineer'); dis = true; }
    if (k === 'job' && a.mat === 'other') { curT = L('Konsultacja z inżynierem', 'Advice from an engineer'); dis = true; }
    return '<div class="pf_field">' + label(k, n, f.label) +
      '<div class="pf_select' + (dis ? ' is-disabled' : '') + (curT ? ' is-set' : '') + '" data-pf-select="' + k + '">' +
      '<button type="button" class="pf_select-btn" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="pf-l-' + k + ' pf-v-' + k + '"' + (dis ? ' disabled' : '') + '>' +
      '<span class="pf_select-value" id="pf-v-' + k + '">' + (curT || f.ph) + '</span><span class="pf_select-chev" aria-hidden="true"></span></button>' +
      '<ul class="pf_select-list" role="listbox" aria-labelledby="pf-l-' + k + '" data-lenis-prevent>' + f.keys.map(function (x) {
        var t = f.dict[x];
        return '<li role="option" tabindex="-1" class="pf_select-option" data-pf-key="' + x + '" aria-selected="' + (x === val) + '"><span class="pf_option-title">' + title(t) + '</span>' +
          (sub(t) ? '<span class="pf_option-sub">' + sub(t) + '</span>' : '') + '</li>';
      }).join('') + '</ul></div></div>';
  }
  function input(k, n, text, ph, suffix) {
    return '<label class="pf_field">' + label(k, n, text) + '<span class="pf_input-wrap"><input class="pf_input" autocomplete="off" inputmode="decimal" maxlength="10" name="' + k + '" value="' + esc(a[k]) + '" placeholder="' + ph + '">' +
      '<span class="pf_suffix" aria-hidden="true">' + suffix + '</span></span></label>';
  }
  function group(no, head, body) {
    return '<div class="pf_group"><div class="pf_group-head"><span class="pf_eyebrow">' + no + '</span><span class="pf_group-title">' + head + '</span></div><div class="pf_grid">' + body + '</div></div>';
  }

  var form, out;
  function renderForm(focusKey) {
    var f = defs();
    var html = group('01', L('Co i na czym drukujesz', 'What you print, and on what'), dropdown('mat', f.mat, 1) + dropdown('job', f.job, 2) + dropdown('tech', f.tech, 3));
    if (isReview()) html += '<p class="pf_note">' + L('Ten wybór wymaga sprawdzenia materiału lub procesu. Wyślij zapytanie, a inżynier dobierze konfigurację na podstawie próbki.', 'We need to check your material or process first. Send us a message and an engineer will pick the setup from your sample.') + '</p>';
    else html += group('02', L('Szerokość i wydajność', 'Width and output'), input('width', 4, L('Szerokość druku', 'Print width'), L('np. 1600', 'e.g. 1600'), 'mm') + dropdown('pass', f.pass, 5) + dropdown('unit', f.unit, 6) +
      input('target', 7, L('Cel dzienny', 'Daily target'), L('np. 500', 'e.g. 500'), unitLabel() + L('/dzień', '/day')) + input('hours', 8, L('Godziny druku na dobę', 'Printing hours per day'), '1–24', 'h') + dropdown('margin', f.margin, 9));
    if (a.mat === 'pol' && a.tech === 'sub') html += '<p class="pf_small">' + L('Sublimacja wymaga jasnego poliestru. Przy ciemnym podłożu lub potrzebie białego poddruku wybierz konsultację.', 'Dye sublimation needs light polyester. For dark fabric or a white underbase, choose advice.') + '</p>';
    html += '<div class="pf_submit"><div class="pf_submit-text"><p class="pf_rate" data-pf-status aria-live="polite"></p><p class="pf_alert" role="alert" data-pf-alert></p></div>' +
      cta('go', isReview() ? L('Porozmawiaj z inżynierem', 'Talk to an engineer') : shown ? L('Przelicz wynik', 'Update the result') : L('Pokaż dopasowane drukarki', 'Show matching printers')) + '</div>';
    form.innerHTML = html;
    update();
    if (focusKey) { var b = form.querySelector('[data-pf-select="' + focusKey + '"] .pf_select-btn'); if (b) b.focus({ preventScroll: true }); }
  }

  function summary() {
    return [MAT[a.mat], a.job && JOB[a.job] ? JOB[a.job][0] : '', a.tech && TECH[a.tech] ? TECH[a.tech][0] : '',
      isReview() ? '' : a.width + ' mm · ' + (a.pass === 'any' ? L('tryb dobrany automatycznie', 'mode chosen for you') : a.pass),
      isReview() ? '' : a.target + ' ' + unitLabel() + L('/dzień w ', '/day in ') + a.hours + L(' h · zapas ', ' h · reserve ') + a.margin + '%'].filter(Boolean).join(' · ');
  }
  function mailto(list) {
    var body = L('Dzień dobry,\nproszę o weryfikację doboru drukarki.\n\n', 'Hello,\nplease check this printer match.\n\n') + summary() + '\n' +
      (list.length ? L('\nWynik konfiguratora: ', '\nPrinter finder result: ') + list.slice(0, 4).map(function (x) { return x.r.n + ' (' + x.best.label + ')'; }).join(', ') : '');
    return 'mailto:' + MAIL + '?subject=' + encodeURIComponent(L('Dobór drukarki', 'Printer finder')) + '&body=' + encodeURIComponent(body);
  }
  function media(i, r, large) {
    return '<div class="pf_img' + (large ? ' is-large' : '') + '" data-pf-img="' + i + '"><span class="pf_img-fallback" aria-hidden="true">' + esc(brand(r.n) || r.n) + '</span></div>';
  }
  function bestCard(x) {
    var u = x.r.unit === 'mb' ? L('mb/h', 'm/h') : 'm²/h', b = brand(x.r.n), extra = Math.round((x.ratio - 1) * 100);
    var fill = Math.max(8, Math.min(100, 100 / x.ratio));
    return '<article class="pf_best">' + '<a class="pf_best-media" href="' + esc(x.r.url) + '" tabindex="-1" aria-hidden="true">' + media(0, x.r, true) + '</a>' +
      '<div class="pf_best-body"><div class="pf_best-top"><span class="pf_badge">' + L('Najlepsze dopasowanie', 'Best match') + '</span>' + (b ? '<span class="pf_brand">' + esc(b) + '</span>' : '') + '</div>' +
      '<h3 class="pf_best-title">' + esc(x.r.n) + '</h3>' +
      '<p class="pf_best-why">' + L('Osiąga wymagane tempo z najmniejszym nadmiarem spośród pasujących modeli, więc nie płacisz za wydajność, której nie wykorzystasz.', 'It reaches your speed with the least to spare among the models that fit, so you don&#39;t pay for output you won&#39;t use.') + '</p>' +
      '<div class="pf_meter"><div class="pf_meter-row"><span>' + L('Twoje zapotrzebowanie', 'What you need') + '</span><strong>' + fmt(x.needed) + ' ' + u + '</strong></div>' +
      '<div class="pf_meter-bar" aria-hidden="true"><span style="width:' + fill.toFixed(1) + '%"></span></div>' +
      '<div class="pf_meter-row"><span>' + esc(x.best.label) + '</span><strong>' + fmt(x.best.v) + ' ' + u + (extra > 0 ? ' <em>+' + extra + '%</em>' : '') + '</strong></div></div>' +
      '<dl class="pf_stats"><div><dt>' + L('Szerokość druku', 'Print width') + '</dt><dd>' + x.w + ' mm</dd></div>' +
      '<div><dt>' + L('Technologia', 'Technology') + '</dt><dd>' + x.choices.map(function (k) { return TECH[k][0]; }).join(', ') + '</dd></div>' +
      (x.r.ws.length > 1 ? '<div><dt>' + L('Wersje', 'Versions') + '</dt><dd>' + x.r.ws.join(' / ') + ' mm</dd></div>' : '') +
      (x.r.fix ? '<div><dt>' + L('Utrwalanie', 'Fixing') + '</dt><dd>' + esc(x.r.fix) + '</dd></div>' : '') + '</dl>' +
      '<div class="pf_actions">' + cta('', L('Zobacz specyfikację', 'See the specs'), x.r.url) + '<a class="pf_link" href="' + CONTACT + '">' + L('Zapytaj o tę maszynę', 'Ask about this machine') + '</a></div></div></article>';
  }
  function card(x, i) {
    var u = x.r.unit === 'mb' ? L('mb/h', 'm/h') : 'm²/h', b = brand(x.r.n);
    return '<article class="pf_card">' + media(i, x.r, false) + '<div class="pf_card-body">' +
      '<span class="pf_brand">' + (b ? esc(b) + ' · ' : '') + esc(x.best.label) + '</span>' +
      '<h4 class="pf_card-title"><a class="pf_card-link" href="' + esc(x.r.url) + '">' + esc(x.r.n) + '</a></h4>' +
      '<dl class="pf_mini"><div><dt>' + L('Tempo', 'Speed') + '</dt><dd>' + fmt(x.best.v) + ' ' + u + '</dd></div><div><dt>' + L('Szerokość', 'Width') + '</dt><dd>' + x.w + ' mm</dd></div></dl>' +
      (x.ratio > 2 ? '<p class="pf_warn">' + L('Ponad 2× szybsza niż potrzeba', 'More than 2× faster than you need') + '</p>' : '') +
      '<span class="pf_card-more" aria-hidden="true">' + L('Specyfikacja', 'Specs') + ' →</span></div></article>';
  }
  function renderResults(scroll) {
    var res = match(a), list = res.list, review = isReview(), html;
    cur = list.map(function (x) { return x.r; });
    if (review || !list.length) {
      var why = review ? L('Potrzebujemy próbki materiału lub dokładniejszego opisu procesu.', 'We need a material sample or a closer description of your process.')
        : !res.compatible ? L('W ofercie nie ma potwierdzonej konfiguracji dla tego materiału i technologii.', 'We have no confirmed setup for this material and technology.')
        : !res.wide ? L('Żaden pasujący model nie ma wymaganej szerokości druku.', 'No matching model is wide enough.')
        : !res.known ? L('Dla tej szerokości nie mamy danych o wybranym trybie druku.', 'We have no data for this print mode at that width.')
        : L('Przy podanym czasie pracy żaden tryb jednej drukarki nie osiąga wymaganego tempa. Zmień liczbę godzin albo zapytaj o konfigurację z kilku maszyn.', 'No single printer reaches this speed in the hours you gave. Change the hours, or ask us about a setup with several machines.');
      html = '<div class="pf_empty"><span class="pf_eyebrow">' + L('Wynik', 'Result') + '</span><h2 class="pf_title" tabindex="-1">' + L('Skonsultuj dobór z inżynierem', 'Check this with an engineer') + '</h2><p class="pf_lead">' + why + '</p>' +
        '<p class="pf_small">' + esc(summary()) + '</p><div class="pf_actions">' + cta('', L('Porozmawiaj z inżynierem', 'Talk to an engineer'), CONTACT) + '<a class="pf_link" href="' + mailto(list) + '">' + L('Wyślij wynik e-mailem', 'Email the result') + '</a></div></div>';
    } else {
      var rest = list.slice(1), vis = showAll ? rest : rest.slice(0, SHOW);
      html = '<div class="pf_results-head"><div><span class="pf_eyebrow">' + L('Wynik', 'Result') + '</span><h2 class="pf_title" tabindex="-1">' +
        (list.length === 1 ? L('Pasuje jedna drukarka', 'One printer fits') : EN ? 'Your printer and ' + rest.length + (rest.length === 1 ? ' alternative' : ' alternatives') : 'Twoja drukarka i ' + rest.length + ' ' + (rest.length === 1 ? 'alternatywa' : rest.length % 10 >= 2 && rest.length % 10 <= 4 && (rest.length % 100 < 12 || rest.length % 100 > 14) ? 'alternatywy' : 'alternatyw')) + '</h2>' +
        '<p class="pf_lead">' + esc(summary()) + '</p></div>' +
        '<div class="pf_rate-box"><span class="pf_eyebrow is-muted">' + L('Wymagane tempo z zapasem', 'Speed you need, reserve included') + '</span><span class="pf_figure">' + fmt(res.rate) + ' ' + unitLabel() + '/h</span>' +
        (a.unit === 'mb' ? '<span class="pf_muted">' + fmt(res.area) + ' m²/h</span>' : '') + '</div></div>' +
        bestCard(list[0]);
      if (rest.length) {
        html += '<div class="pf_others"><div class="pf_others-head"><h3 class="pf_subtitle">' + L('Inne pasujące drukarki', 'Other printers that fit') + '</h3><p class="pf_muted">' + L('Od najbliższej Twojemu zapotrzebowaniu', 'Closest to your needs first') + (a.pass === 'any' ? L(', w najwolniejszym wystarczającym trybie', ', in the slowest mode that is fast enough') : '') + '.</p></div>' +
          '<div class="pf_cards">' + vis.map(function (x, i) { return card(x, i + 1); }).join('') + '</div>' +
          (rest.length > vis.length ? '<div class="pf_more"><button type="button" class="pf_link" data-pf-act="all">' + L('Pokaż wszystkie', 'Show all') + ' (' + rest.length + ')</button></div>' : '') + '</div>';
      }
      html += '<p class="pf_small">' + L('Prędkości katalogowe dotyczą samego druku. Jakość, tempo przy Twojej szerokości i wykończenie potwierdzimy na próbce.', 'Catalog speeds cover printing only. We confirm quality, speed at your width and finishing on a sample.') +
        (a.mat === 'mix' || a.job === 'shirt' ? L(' Przy mieszankach i transferach sprawdzimy też odporność na temperaturę, migrację barwnika i przyczepność.', ' For blends and transfers we also check heat resistance, dye migration and adhesion.') : '') + '</p>' +
        '<div class="pf_actions is-foot">' + cta('', L('Porozmawiaj z inżynierem', 'Talk to an engineer'), CONTACT) + '<a class="pf_link" href="' + mailto(list) + '">' + L('Wyślij wynik e-mailem', 'Email the result') + '</a>' +
        '<button type="button" class="pf_link" data-pf-act="reset">' + L('Zacznij od nowa', 'Start again') + '</button></div>';
    }
    out.innerHTML = html;
    out.hidden = false;
    fillImages(out);
    if (scroll) {
      var t = out.querySelector('.pf_title');
      t.focus({ preventScroll: true });
      if (window.lenis) window.lenis.scrollTo(out, { offset: -100 }); else out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function missing() {
    if (!a.mat) return L('Wybierz materiał.', 'Choose a material.');
    if (isReview()) return '';
    if (!a.job) return L('Wybierz zastosowanie.', 'Choose an application.');
    if (!a.tech) return L('Wybierz technologię.', 'Choose a technology.');
    if (!(Number.isInteger(num(a.width)) && num(a.width) > 0 && num(a.width) < 100000)) return L('Wpisz szerokość druku w mm jako liczbę całkowitą.', 'Enter the print width in mm as a whole number.');
    if (!(num(a.target) > 0)) return L('Podaj dzienny cel większy od zera.', 'Enter a daily target above zero.');
    if (!(num(a.hours) > 0 && num(a.hours) <= 24)) return L('Podaj czas druku od 1 do 24 godzin.', 'Enter printing hours between 1 and 24.');
    return '';
  }
  function update() {
    var st = form.querySelector('[data-pf-status]');
    if (!st) return;
    var ok = num(a.target) > 0 && num(a.hours) > 0 && num(a.hours) <= 24;
    st.innerHTML = isReview() ? '' : ok ? L('Wymagane tempo z zapasem', 'Speed you need, reserve included') + ': <strong>' + fmt(num(a.target) / num(a.hours) * (1 + num(a.margin) / 100)) + ' ' + unitLabel() + '/h</strong>' : L('Uzupełnij pola, a policzymy wymagane tempo.', 'Fill in the fields and we work out the speed you need.');
  }

  /* ---- dropdown behaviour ---- */
  function closeAll(except) {
    app.querySelectorAll('.pf_select.is-open').forEach(function (s) {
      if (s === except) return;
      s.classList.remove('is-open');
      s.querySelector('.pf_select-btn').setAttribute('aria-expanded', 'false');
    });
  }
  function open(s, focusOpt) {
    closeAll(s);
    s.classList.add('is-open');
    s.querySelector('.pf_select-btn').setAttribute('aria-expanded', 'true');
    var list = s.querySelector('.pf_select-list');
    var r = s.getBoundingClientRect();
    s.classList.toggle('is-up', window.innerHeight - r.bottom < Math.min(320, list.scrollHeight + 16) && r.top > window.innerHeight - r.bottom);
    if (focusOpt) (s.querySelector('[aria-selected="true"]') || s.querySelector('[data-pf-key]')).focus({ preventScroll: false });
  }
  function choose(k, v) {
    var was = a[k];
    a[k] = v;
    if (k === 'mat' && was !== v) { a.job = ''; a.tech = ''; if (v === 'other') { a.job = 'review'; a.tech = 'review'; } }
    if (k === 'job' && was !== v) {
      a.tech = '';
      if (v === 'review') a.tech = 'review';
      else { var rs = routes(a); if (rs.length === 1) a.tech = rs[0]; }
    }
    if (k === 'unit' && was !== v) a.target = '';
    if (!passOpts()[a.pass]) a.pass = 'any';
    var next = { mat: a.job ? '' : 'job', job: a.tech ? '' : 'tech' }[k];
    renderForm(k);
    if (next && !isReview()) { var s = form.querySelector('[data-pf-select="' + next + '"]'); if (s && !s.classList.contains('is-disabled')) { s.querySelector('.pf_select-btn').focus({ preventScroll: true }); } }
    if (shown) { if (!missing()) renderResults(false); else out.hidden = true; }
  }

  app.innerHTML = '<div class="pf_panel"><div class="pf_head"><div><span class="pf_eyebrow">' + L('Dobór drukarki', 'Printer finder') + '</span><h2 class="pf_head-title">' + L('Opisz swoją produkcję', 'Describe your production') + '</h2></div>' +
    '<span class="pf_head-meta">' + L('9 pól · około minuty', '9 fields · about a minute') + '</span></div><form class="pf_form" data-pf-form novalidate></form></div><div class="pf_out" data-pf-out aria-live="polite" hidden></div>';
  form = app.querySelector('[data-pf-form]');
  out = app.querySelector('[data-pf-out]');

  var timer;
  app.addEventListener('input', function (e) {
    var k = e.target.name;
    if (!k) return;
    a[k] = e.target.value;
    form.querySelector('[data-pf-alert]').textContent = '';
    update();
    if (shown) { clearTimeout(timer); timer = setTimeout(function () { if (!missing()) renderResults(false); }, 350); }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = missing();
    if (m) { form.querySelector('[data-pf-alert]').textContent = m; return; }
    if (isReview()) { location.href = CONTACT; return; }
    shown = true; showAll = false;
    var b = form.querySelector('.pf_button-label'); if (b) b.textContent = L('Przelicz wynik', 'Update the result');
    renderResults(true);
  });
  app.addEventListener('click', function (e) {
    var opt = e.target.closest('[data-pf-key]');
    if (opt && app.contains(opt)) { choose(opt.closest('[data-pf-select]').getAttribute('data-pf-select'), opt.getAttribute('data-pf-key')); return; }
    var sb = e.target.closest('.pf_select-btn');
    if (sb && app.contains(sb)) {
      e.preventDefault();
      var s = sb.closest('.pf_select');
      if (s.classList.contains('is-open')) closeAll(); else open(s, false);
      return;
    }
    var b = e.target.closest('button[data-pf-act]');
    if (!b || !app.contains(b)) return;
    var act = b.getAttribute('data-pf-act');
    if (act === 'go') return; /* handled by submit */
    e.preventDefault();
    if (act === 'all') { showAll = true; renderResults(false); }
    if (act === 'reset') {
      a = defaults(); shown = false; showAll = false; out.hidden = true; out.innerHTML = ''; renderForm();
      if (window.lenis) window.lenis.scrollTo(app, { offset: -100 }); else app.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.pf_select')) closeAll(); });
  app.addEventListener('keydown', function (e) {
    var s = e.target.closest && e.target.closest('.pf_select');
    if (!s) return;
    var btn = s.querySelector('.pf_select-btn'), opts = Array.prototype.slice.call(s.querySelectorAll('[data-pf-key]'));
    if (e.target === btn) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) > -1) { e.preventDefault(); open(s, true); }
      else if (e.key === 'Escape') closeAll();
      return;
    }
    var i = opts.indexOf(e.target);
    if (i < 0) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); opts[Math.min(i + 1, opts.length - 1)].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); opts[Math.max(i - 1, 0)].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); opts[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); opts[opts.length - 1].focus(); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(s.getAttribute('data-pf-select'), e.target.getAttribute('data-pf-key')); }
    else if (e.key === 'Escape') { e.preventDefault(); closeAll(); btn.focus(); }
    else if (e.key === 'Tab') closeAll();
  });

  if (db.length) renderForm();
  else app.innerHTML = '<p class="pf_lead">' + L('Konfigurator jest chwilowo niedostępny.', 'The printer finder is offline right now.') + ' <a class="pf_link" href="' + CONTACT + '">' + L('Porozmawiaj z inżynierem', 'Talk to an engineer') + ' →</a></p>';
})();
