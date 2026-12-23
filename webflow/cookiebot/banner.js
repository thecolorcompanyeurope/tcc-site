function showCookieBanner() {
  var box = document.getElementById('tcc-cookies');
  if (!box) return;
  var more = document.getElementById('tcc-ck-more');
  var levels = document.getElementById('tcc-ck-levels');
  var save = document.getElementById('CybotCookiebotDialogBodyLevelButtonLevelOptinAllowallSelection');
  function expand() {
    levels.hidden = false;
    save.hidden = false;
    more.hidden = true;
    more.setAttribute('aria-expanded', 'true');
  }
  more.onclick = function () {
    expand();
    document.getElementById('CybotCookiebotDialogBodyLevelButtonPreferences').focus();
  };
  box.style.display = '';
  box.offsetHeight;
  box.classList.add('is-open');
  if (window.tccConsent && window.tccConsent.get()) {
    expand();
    box.focus();
  }
}

function hideCookieBanner() {
  var box = document.getElementById('tcc-cookies');
  if (!box) return;
  box.classList.remove('is-open');
  box.style.display = 'none';
}
