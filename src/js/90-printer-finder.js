/* Printer finder (Dobór drukarki): a 5-step questionnaire on [data-pf-app] that ranks printers from a hidden CMS list.
   Data contract: each [data-pf-item] (the Collection Item) holds Text Blocks [data-pf="name|slug|width|technology|type|ink|media|max|
   mode-1|speed-1|mode-2|speed-2|mode-3|speed-3|fix"] bound to the Drukarki fields; [data-pf-base] (default /drukarki/) builds item links.
   Optional [data-pf="double"] shown only when Double-sided is on; otherwise "dwustronn" in Printer Type marks double-sided machines.
   ?pfdebug=1 prints how every row was parsed. Speeds are catalogue print speeds, not net throughput. */
(function () {
  var app = document.querySelector('[data-pf-app]');
  if (!app) return;

  var MAT = { cot: 'Bawełna', pol: 'Poliester', lin: 'Len', vis: 'Wiskoza', sil: 'Jedwab', mix: 'Mieszanki', ad: 'Folie i podłoża reklamowe', other: 'Inny materiał' };
  var JOB = {
    roll: ['Materiał z roli', 'Tkaniny i dzianiny przed szyciem lub konfekcją'],
    shirt: ['Gotowa odzież', 'Transfery na koszulki, bluzy i torby'],
    flag: ['Flagi i reklama tekstylna', 'Druk jednostronny na poliestrze'],
    dual: ['Dwa różne obrazy', 'Niezależny nadruk na obu stronach poliestru'],
    uv: ['Lightboxy (backlit)', 'Dwustronny druk UV do podświetlenia'],
    eco: ['Grafika reklamowa', 'Folie i bannery pod atrament ekosolwentowy'],
    review: ['Inne zastosowanie', 'Ocenimy materiał i proces indywidualnie']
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
  var STEPS = ['Materiał', 'Zastosowanie', 'Technologia', 'Parametry', 'Produkcja'];
  var FIELDS = ['mat', 'job', 'tech'];
  var CONTACT = '/kontakt?temat=inzynier';
  var MAIL = 'biuro@thecolorcompany.pl';
  var SHOW = 3;

  function routes(a) {
    if ((JOBS[a.mat] || []).indexOf(a.job) < 0) return [];
    if (a.job === 'shirt') return ['film'];
    if (a.job === 'roll') return { cot: ['pig', 'react'], lin: ['react'], vis: ['react'], pol: ['sub', 'disp', 'poly'], sil: ['acid'] }[a.mat] || [];
    return { flag: ['disp', 'poly', 'sub'], dual: ['dual'], uv: ['uv'], eco: ['eco'] }[a.job] || [];
  }

  /* ---- parsing ---- */
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function fmt(v) { return v.toLocaleString('pl-PL', { maximumFractionDigits: 1 }); }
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
    var url = slug ? (base ? base.getAttribute('data-pf-base') : '/drukarki/') + slug : '';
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
    return { n: n, ws: ws, url: url, rs: rs, ms: ms, modes: modes, unit: modes[0].unit, warn: warn, fix: read('fix') };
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
  function defaults() { return { unit: 'm2', hours: '8', pass: 'any', margin: '0', current: '', target: '', width: '', mat: '', job: '', tech: '' }; }
  var a = defaults(), step = 0, showAll = false;

  function match(a) {
    var width = num(a.width), hours = num(a.hours);
    var goal = Math.max(num(a.target), num(a.current || 0));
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
    list.sort(function (x, y) { return x.ratio - y.ratio || x.w - y.w || x.r.n.localeCompare(y.r.n); });
    return { rate: rate, area: area, goal: goal, list: list, compatible: compatible, wide: wide, known: known };
  }

  /* ---- view ---- */
  function unitLabel() { return a.unit === 'mb' ? 'mb' : 'm²'; }
  function heading(t, d) { return '<h2 class="pf_title" tabindex="-1">' + t + '</h2><p class="pf_lead">' + d + '</p>'; }
  function btn(act, label, cls) { return '<button type="button" class="' + (cls || 'pf_link') + '" data-pf-act="' + act + '">' + label + '</button>'; }
  function cta(act, label) { return '<button type="button" class="pf_button" data-pf-act="' + act + '"><span class="pf_button-fill"></span><span class="pf_button-label">' + label + '</span></button>'; }
  function options(dict, keys, field) {
    return '<div class="pf_options">' + keys.map(function (k) {
      var t = dict[k], title = typeof t === 'string' ? t : t[0], sub = typeof t === 'string' ? '' : t[1];
      return '<button type="button" class="pf_option" data-pf-key="' + k + '" aria-pressed="' + (a[field] === k) + '"><span class="pf_option-text"><span class="pf_option-title">' + title + '</span>' + (sub ? '<span class="pf_option-sub">' + sub + '</span>' : '') + '</span><span class="pf_option-dot" aria-hidden="true"></span></button>';
    }).join('') + '</div>';
  }
  function input(k, label, ph) {
    return '<label class="pf_field"><span class="pf_label">' + label + '</span><input class="pf_input" autocomplete="off" inputmode="decimal" maxlength="10" name="' + k + '" value="' + esc(a[k]) + '" placeholder="' + ph + '"></label>';
  }
  function select(k, label, opts) {
    return '<label class="pf_field"><span class="pf_label">' + label + '</span><select class="pf_input" name="' + k + '">' + Object.keys(opts).map(function (v) {
      return '<option value="' + v + '"' + (v === a[k] ? ' selected' : '') + '>' + opts[v] + '</option>';
    }).join('') + '</select></label>';
  }

  function results() {
    var res = match(a), list = res.list, review = a.tech === 'review' || a.mat === 'other';
    var why = review ? 'Potrzebujemy próbki materiału lub dokładniejszego opisu procesu.'
      : !res.compatible ? 'W ofercie nie ma potwierdzonej konfiguracji dla tego materiału i technologii.'
      : !res.wide ? 'Żaden pasujący model nie ma wymaganej szerokości druku.'
      : !res.known ? 'Dla tej szerokości nie mamy danych o wybranym trybie druku.'
      : 'Przy podanym czasie pracy żaden tryb jednej drukarki nie osiąga wymaganego tempa. Zmień liczbę godzin albo zapytaj o konfigurację z kilku maszyn.';
    var summary = [MAT[a.mat], a.job && JOB[a.job] ? JOB[a.job][0] : '', a.tech ? TECH[a.tech][0] : '',
      review ? '' : a.width + ' mm · ' + (a.pass === 'any' ? 'tryb do ustalenia' : a.pass),
      review ? '' : 'cel ' + a.target + ' ' + unitLabel() + '/dzień · ' + a.hours + ' h druku · zapas ' + a.margin + '%'].filter(Boolean).join(' · ');
    var body = 'Dzień dobry,\nproszę o weryfikację doboru drukarki.\n\n' + summary + '\n' +
      (list.length ? '\nWynik konfiguratora: ' + list.slice(0, SHOW).map(function (x) { return x.r.n + ' (' + x.best.label + ')'; }).join(', ') : '');
    var shown = showAll ? list : list.slice(0, SHOW);
    var html = heading(list.length ? 'Drukarki do porównania' : 'Skonsultuj dobór z inżynierem', esc(summary));
    if (!review) {
      html += '<div class="pf_note"><span class="pf_eyebrow">Wymagane tempo z zapasem</span><span class="pf_figure">' + fmt(res.rate) + ' ' + unitLabel() + '/h' +
        (a.unit === 'mb' ? ' <span class="pf_muted">· ' + fmt(res.area) + ' m²/h</span>' : '') + '</span><span class="pf_muted">' + fmt(res.goal) + ' ' + unitLabel() + ' ÷ ' + esc(a.hours) + ' h × ' + fmt(1 + num(a.margin) / 100) + '</span></div>';
    }
    if (list.length) {
      html += '<p class="pf_lead">' + (list.length === 1 ? 'Pasuje 1 model.' : 'Pasuje modeli: ' + list.length + '.') + ' Na początku te, które najmniej przekraczają potrzebne tempo.' +
        (a.pass === 'any' ? ' Dla każdej maszyny bierzemy najwolniejszy tryb, który wystarcza (bez trybów 1-pass).' : '') + '</p><div class="pf_results">' +
        shown.map(function (x, i) {
          var u = x.r.unit === 'mb' ? 'mb/h' : 'm²/h';
          return '<article class="pf_card' + (i === 0 ? ' is-first' : '') + '"><span class="pf_eyebrow">' + String(i + 1).padStart(2, '0') + ' · ' + esc(x.best.label) + '</span>' +
            '<h3 class="pf_card-title">' + esc(x.r.n) + '</h3>' +
            '<div class="pf_card-figure"><span class="pf_figure">' + fmt(x.best.v) + ' ' + u + '</span><span class="pf_muted">Potrzebne ' + fmt(x.needed) + ' ' + u + '</span></div>' +
            '<dl class="pf_specs"><div><dt>Szerokość druku</dt><dd>' + x.w + ' mm' + (x.r.ws.length > 1 ? ' <span class="pf_muted">(wersje ' + x.r.ws.join(' / ') + ' mm)</span>' : '') + '</dd></div>' +
            '<div><dt>Technologia</dt><dd>' + x.choices.map(function (k) { return TECH[k][0]; }).join(', ') + '</dd></div>' +
            (x.r.fix ? '<div><dt>Utrwalanie</dt><dd>' + esc(x.r.fix) + '</dd></div>' : '') + '</dl>' +
            (x.ratio > 2 ? '<p class="pf_warn">Ponad dwa razy szybsza niż potrzeba. Sprawdź, czy mniejszy model nie wystarczy.</p>' : '') +
            '<a class="pf_card-link" href="' + esc(x.r.url) + '">Specyfikacja <span aria-hidden="true">→</span></a></article>';
        }).join('') + '</div>' +
        (list.length > SHOW && !showAll ? '<div class="pf_more">' + btn('all', 'Pokaż wszystkie (' + list.length + ')') + '</div>' : '') +
        '<p class="pf_small">Prędkości katalogowe dotyczą samego druku. Jakość, tempo przy Twojej szerokości i wykończenie potwierdzimy na próbce.' +
        (a.mat === 'mix' || a.job === 'shirt' ? ' Przy mieszankach i transferach sprawdzimy też odporność na temperaturę, migrację barwnika i przyczepność.' : '') + '</p>';
    } else {
      html += '<p class="pf_lead">' + why + '</p>';
    }
    html += '<div class="pf_actions"><a class="pf_button" href="' + CONTACT + '"><span class="pf_button-fill"></span><span class="pf_button-label">Porozmawiaj z inżynierem</span></a>' +
      '<a class="pf_link" href="mailto:' + MAIL + '?subject=' + encodeURIComponent('Dobór drukarki') + '&body=' + encodeURIComponent(body) + '">Wyślij wynik e-mailem</a></div>';
    return html;
  }

  function render(focus) {
    var rs = routes(a), html = '';
    if (step === 0) html = heading('Na czym chcesz drukować?', 'Wybierz główny materiał. W pięciu krokach sprawdzimy, które drukarki pasują do Twojej produkcji.') +
      options(MAT, Object.keys(MAT).filter(function (x) { return x !== 'other'; }), 'mat');
    if (step === 1) html = heading('Co chcesz drukować?', esc(MAT[a.mat]) + '. Wybierz rodzaj produktu.') + options(JOB, JOBS[a.mat].concat('review'), 'job');
    if (step === 2) {
      html = heading('Jak chcesz drukować?', 'Wybierz proces, który możesz wdrożyć razem z utrwalaniem koloru. Jeśli nie wiesz, wybierz „Pomóż mi wybrać”.') +
        options(TECH, rs.concat(rs.length > 1 ? ['auto'] : [], ['review']), 'tech');
      if (a.mat === 'pol' && rs.indexOf('sub') > -1) html += '<p class="pf_small">Sublimacja wymaga jasnego poliestru. Przy ciemnym podłożu lub potrzebie białego poddruku wybierz konsultację.</p>';
    }
    if (step === 3) {
      var passes = { any: 'Porównaj dostępne tryby' };
      [1, 2, 3, 4, 6, 8].forEach(function (n) { passes[n + '-pass'] = n + '-pass'; });
      if (rs.some(function (x) { return ['pig', 'react', 'disp', 'acid'].indexOf(x) > -1; })) passes['single-pass'] = 'Linia przemysłowa Single Pass';
      html = heading('Szerokość i tryb druku', a.job === 'shirt' ? 'Podaj szerokość folii. Licz całą powierzchnię arkuszy wraz z odstępami.' : 'Podaj szerokość zadruku dla tego zlecenia, bez marginesów.') +
        '<div class="pf_fields">' + input('width', 'Szerokość druku (mm)', 'np. 1600') + select('unit', 'Jednostka produkcji', { m2: 'Metry kwadratowe (m²)', mb: 'Metry bieżące (mb)' }) + select('pass', 'Tryb druku', passes) + '</div>' +
        '<p class="pf_small">Przy wybranym trybie porównamy tylko modele z podaną prędkością dla tego trybu. Liczba przejść sama nie przesądza o jakości.</p>';
    }
    if (step === 4) html = heading('Ile chcesz drukować dziennie?', 'Podaj czas samego druku, po odjęciu przerw, czyszczenia i zmian materiału.') +
      '<div class="pf_fields">' + input('target', 'Cel (' + unitLabel() + '/dzień)', 'np. 500') + input('current', 'Obecnie (' + unitLabel() + '/dzień), opcjonalnie', 'np. 0') +
      input('hours', 'Godziny druku na dobę', '1–24') + select('margin', 'Zapas wydajności', { '0': 'Bez zapasu', '10': '10%', '20': '20%', '30': '30%', '50': '50%' }) + '</div><p class="pf_small" role="status" data-pf-status></p>';
    if (step === 5) html = results();
    app.innerHTML = '<div class="pf_head"><span class="pf_eyebrow">Dobór drukarki</span><span class="pf_eyebrow is-muted">' + (step < 5 ? 'Krok ' + (step + 1) + ' / 5' : 'Wynik') + '</span></div>' +
      '<ol class="pf_steps" aria-label="Postęp">' + STEPS.map(function (n, i) { return '<li class="pf_step' + (i <= step ? ' is-on' : '') + '"' + (i === step ? ' aria-current="step"' : '') + '>' + n + '</li>'; }).join('') + '</ol>' +
      '<div class="pf_body">' + html + '<p class="pf_alert" role="alert" data-pf-alert></p></div>' +
      '<div class="pf_foot">' + (step ? btn('back', '← Wstecz') : btn('other', 'Inny materiał lub zastosowanie')) + (step === 5 ? btn('reset', 'Zacznij od nowa') : cta('next', step === 4 ? 'Pokaż wyniki' : 'Dalej')) + '</div>';
    update();
    if (focus) {
      app.querySelector('.pf_title').focus({ preventScroll: true });
      var top = app.getBoundingClientRect().top;
      if (top < 0) { if (window.lenis) window.lenis.scrollTo(app, { offset: -120 }); else app.scrollIntoView({ block: 'start' }); }
    }
  }
  function valid() {
    if (step === 3) return Number.isInteger(num(a.width)) && num(a.width) > 0 && num(a.width) < 100000;
    return num(a.target) > 0 && num(a.current || 0) >= 0 && num(a.hours) > 0 && num(a.hours) <= 24;
  }
  function update() {
    var next = app.querySelector('[data-pf-act="next"]');
    if (next && step < 3) next.disabled = !a[FIELDS[step]];
    var st = app.querySelector('[data-pf-status]');
    if (st) st.textContent = valid() ? 'Wymagane tempo z zapasem: ' + fmt(match(a).rate) + ' ' + unitLabel() + '/h' : 'Jeśli podasz obie wartości, liczymy według większej.';
  }

  app.addEventListener('input', function (e) {
    var k = e.target.name;
    if (!k) return;
    if (k === 'unit' && a.unit !== e.target.value) { a.target = ''; a.current = ''; }
    a[k] = e.target.value;
    app.querySelector('[data-pf-alert]').textContent = '';
    if (k === 'unit') render(false); else update();
  });
  app.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || !app.contains(b)) return;
    e.preventDefault();
    var key = b.getAttribute('data-pf-key'), act = b.getAttribute('data-pf-act');
    if (key) {
      if (a[FIELDS[step]] !== key) {
        if (step === 0) a = defaults();
        if (step === 1) a = Object.assign(defaults(), { mat: a.mat });
        a[FIELDS[step]] = key;
      }
      app.querySelectorAll('[data-pf-key]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      update();
      return;
    }
    if (act === 'all') { showAll = true; render(false); return; }
    if (act === 'reset') { a = defaults(); step = 0; }
    if (act === 'other') { a = Object.assign(defaults(), { mat: 'other', job: 'review', tech: 'review' }); step = 5; }
    if (act === 'back') step = step === 5 && (a.tech === 'review' || a.job === 'review') ? (a.mat === 'other' ? 0 : a.job === 'review' ? 1 : 2) : step - 1;
    if (act === 'next') {
      if (step >= 3 && !valid()) {
        app.querySelector('[data-pf-alert]').textContent = step === 3 ? 'Wpisz szerokość w mm jako liczbę całkowitą.' : 'Podaj cel większy od zera i czas druku od 1 do 24 godzin.';
        return;
      }
      if (step === 1 && a.job === 'review') { a.tech = 'review'; step = 5; }
      else if (step === 2 && a.tech === 'review') step = 5;
      else step++;
    }
    showAll = false;
    render(true);
  });

  if (db.length) render(false);
  else app.innerHTML = '<p class="pf_lead">Konfigurator jest chwilowo niedostępny. <a class="pf_link" href="' + CONTACT + '">Porozmawiaj z inżynierem →</a></p>';
})();
