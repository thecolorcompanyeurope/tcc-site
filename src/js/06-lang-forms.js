/* 06-lang-forms.js: English for form options, placeholders and buttons, which the localization API does not cover.
   Field names and values stay Polish, so every lead reaches the inbox in the same format. Runs on English pages only. */
(function () {
  if (!window.tccLang.en) return;
  var d = document;
  var T = {
    'Polska': 'Poland', 'Niemcy': 'Germany', 'Czechy': 'Czech Republic', 'Słowacja': 'Slovakia', 'Litwa': 'Lithuania', 'Ukraina': 'Ukraine', 'Łotwa': 'Latvia', 'Estonia': 'Estonia', 'Węgry': 'Hungary',
    'Rumunia': 'Romania', 'Bułgaria': 'Bulgaria', 'Holandia': 'Netherlands', 'Belgia': 'Belgium', 'Francja': 'France', 'Włochy': 'Italy', 'Hiszpania': 'Spain', 'Turcja': 'Turkey', 'Inny kraj': 'Another country',
    'Nie wiem jeszcze': "I don't know yet", 'Sublimacja': 'Sublimation', 'Druk bezpośredni': 'Direct-to-fabric', 'Kalander lub prasa': 'Calender or heat press', 'Poliester': 'Polyester', 'Bawełna': 'Cotton',
    'Mieszanki': 'Blends', 'Jedwab, wiskoza': 'Silk, viscose', 'Inny': 'Other', 'Inna': 'Other', 'Inne': 'Other', 'Do 1 000 mb': 'Up to 1,000 m', '1 000–10 000 mb': '1,000–10,000 m', '10 000–50 000 mb': '10,000–50,000 m',
    'Powyżej 50 000 mb': 'More than 50,000 m', 'Jeszcze się rozglądam': 'Still looking around', 'W tym miesiącu': 'This month', 'W ciągu 3 miesięcy': 'Within 3 months', 'W ciągu 6 miesięcy': 'Within 6 months',
    'Wybierz…': 'Choose…', 'Wybierz': 'Choose', 'Wyszukiwarka Google': 'Google search', 'Reklama Google': 'Google ad', 'ChatGPT lub inny asystent AI': 'ChatGPT or another AI assistant', 'Polecenie': 'Recommendation',
    'Targi': 'Trade show', 'Newsletter lub e-mail od nas': 'Newsletter or an email from us', 'Jestem już klientem': "I'm already a customer",
    'Wybierz kraj': 'Choose a country', 'Wybierz markę': 'Choose a brand', 'Wybierz stan': 'Choose the condition', 'Wybierz rok': 'Choose a year', 'Najpierw wybierz markę': 'Choose a brand first', 'Wybierz model': 'Choose a model',
    'Bardzo dobry': 'Very good', 'Dobry': 'Good', 'Średni': 'Average', 'Dostateczny': 'Poor', 'W pełni sprawna': 'Fully working', 'Drobne usterki': 'Minor faults', 'Wymaga serwisu': 'Needs service', 'Przed 2010': 'Before 2010', 'Niska': 'Low', 'Średnia': 'Medium', 'Wysoka': 'High', 'Jeszcze nie wiem, doradźcie': "I don't know yet, please advise",
    'Jan Kowalski': 'Your name', 'Nazwa drukarni lub firmy': 'Your print shop or company', 'jan@firma.pl': 'you@company.com', 'Łódź, Poznań…': 'Prague, Riga…', 'np. Mimaki TS300P-1800': 'e.g. Mimaki TS300P-1800',
    'Co drukujesz dziś i co chcesz zmienić? Model, który rozważasz, szerokość druku, problem z obecną maszyną…': "What do you print now, and what do you want to change? The model you're considering, the print width, a problem with your current machine…",
    'Wysyłanie…': 'Sending…', 'Wyślij zapytanie': 'Send', 'Wyślij do wyceny': 'Send for a quote'
  };
  var CHIPS = { wycena: 'Wycena maszyny', demo: 'Demo w Łodzi', serwis: 'Serwis lub części', inzynier: 'Rozmowa z inżynierem', finansowanie: 'Leasing i finansowanie' };
  function tr(v) { v = String(v || '').replace(/\s+/g, ' ').trim(); return Object.prototype.hasOwnProperty.call(T, v) ? T[v] : ''; }
  function option(o) {
    var v = tr(o.textContent);
    if (!v) return;
    if (!o.hasAttribute('value')) o.setAttribute('value', o.textContent.trim());
    o.textContent = v;
  }
  function run() {
    /* Webflow may drop the radio button from a translated chip label: put it back with its Polish value. Runs before 40-site.js looks for the chips. */
    d.querySelectorAll('[data-contact-form] label.form_chip').forEach(function (l) {
      var id = l.getAttribute('for') || '', topic = id.replace('potrzeba-', '');
      if (l.querySelector('input') || !CHIPS[topic]) return;
      var i = d.createElement('input');
      i.type = 'radio'; i.id = id; i.name = 'Potrzeba'; i.value = CHIPS[topic];
      i.setAttribute('data-name', 'Potrzeba'); i.setAttribute('data-topic', topic);
      i.className = 'w-form-formradioinput form_chip-input w-radio-input';
      l.insertBefore(i, l.firstChild);
    });
    /* Same for the trade-in form, whose choices are checkboxes without a "for", in a fixed order */
    var need = ['Sublimacja', 'Druk-bezposredni', 'DTF', 'Szyldy-i-grafika', 'Reklama', 'Inne'];
    var trade = d.getElementById('tr-kraj') && d.getElementById('tr-kraj').form;
    if (trade) trade.querySelectorAll('.form_chips > label.form_chip').forEach(function (l, n) {
      if (l.querySelector('input') || !need[n]) return;
      l.querySelectorAll('label').forEach(function (x) { x.remove(); });
      l.insertAdjacentHTML('afterbegin', '<label class="w-checkbox form_chip-input"><input type="checkbox" id="potrzeby-' + n + '" name="Potrzeby-' + need[n] + '" data-name="Potrzeby-' + need[n] + '" class="w-checkbox-input"></label>');
    });
    d.querySelectorAll('form option').forEach(option);
    d.querySelectorAll('form [placeholder]').forEach(function (e) { var v = tr(e.placeholder); if (v) e.placeholder = v; });
    d.querySelectorAll('form input[type="submit"]').forEach(function (e) {
      var v = tr(e.value), w = tr(e.getAttribute('data-wait'));
      if (v) e.value = v;
      if (w) e.setAttribute('data-wait', w);
    });
    /* The trade-in form refills its model list in Polish */
    d.querySelectorAll('form select').forEach(function (s) {
      new MutationObserver(function () { s.querySelectorAll('option').forEach(option); }).observe(s, { childList: true });
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', run); else run();
})();
