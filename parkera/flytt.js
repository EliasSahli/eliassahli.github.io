// flytt.js – flyttar förarna från gamla adresser till appens nuvarande.
//
// Tom NY_ADRESS = ingenting händer. När den nya adressen fungerar: skriv in den här, t.ex. 'https://framme.akseon.se'.
// Då skickar de gamla adresserna vidare hit, och tar med licensen, kunderna och loggen från telefonen.
// Byter appen adress igen: lägg den tidigare sist i GAMLA (med / på slutet), byt NY_ADRESS och låt den tidigare vara kvar i drift.
// Det sparade skickas efter "#" i länken: den delen stannar i webbläsaren och når aldrig någon server.
//
// Vanligt skript (inte modul) som laddas först på varje sida, så att det hinner köras innan appen läser det sparade.
(function () {
  var NY_ADRESS = 'https://framme.akseon.se';
  var GAMLA = ['https://eliassahli.github.io/parkera/'];
  // Det som följer med. licenseOk tas inte med: licensen ska kontrolleras på nytt på den nya adressen.
  var NYCKLAR = ['license', 'demoStart', 'favs', 'log', 'trip', 'parked', 'recent', 'introSeen', 'navApp', 'payApp2', 'payReminder',
    'radius', 'theme', 'dur', 'sort', 'maxDist', 'needCharge', 'onlyFits', 'jobsTab'];
  var MARKE = '#flytt=';

  function samla() {
    var ut = {};
    NYCKLAR.forEach(function (k) {
      try { var v = localStorage.getItem('parkera.' + k); if (v !== null) ut[k] = v; } catch (e) { /* privat läge */ }
    });
    return Object.keys(ut).length ? MARKE + encodeURIComponent(JSON.stringify(ut)) : '';
  }

  function taEmot() {
    var kod = location.hash.slice(MARKE.length);
    history.replaceState(null, '', location.pathname + location.search); // syns inte i adressfältet eller historiken
    try {
      // Skriv aldrig över den som redan använder den nya adressen
      if (['license', 'favs', 'log'].some(function (k) { return localStorage.getItem('parkera.' + k) !== null; })) return;
      var in_ = JSON.parse(decodeURIComponent(kod));
      NYCKLAR.forEach(function (k) {
        if (typeof in_[k] !== 'string') return;
        JSON.parse(in_[k]); // trasigt värde: avbryt
        localStorage.setItem('parkera.' + k, in_[k]);
      });
    } catch (e) { /* trasig länk: appen startar som vanligt */ }
  }

  function visaFlyttad(adress) {
    document.addEventListener('DOMContentLoaded', function () {
      document.body.innerHTML = '<main style="max-width:26rem;margin:0 auto;padding:18vh 24px;font:17px/1.5 Figtree,system-ui,sans-serif">'
        + '<h1 style="font-size:28px;line-height:1.2;margin:0 0 12px">Framme har flyttat</h1>'
        + '<p>Öppna den nya adressen och lägg till Framme på hemskärmen igen. Ta sedan bort den här ikonen.</p>'
        + '<p>Frågar Framme efter din länk, klistra in den du fick från ditt företag.</p>'
        + '<p><a id="flyttLank" style="display:block;text-align:center;padding:15px;border-radius:14px;background:#1f1f1f;color:#fff;text-decoration:none;font-weight:600">Öppna nya Framme</a></p></main>';
      document.getElementById('flyttLank').href = adress;
      document.documentElement.style.visibility = '';
    });
  }

  if (location.hash.indexOf(MARKE) === 0) { taEmot(); return; }
  var har = location.origin + location.pathname;
  var gammal = GAMLA.filter(function (a) { return har.indexOf(a) === 0; })[0];
  if (!NY_ADRESS || !gammal || location.origin === NY_ADRESS) return;
  if (navigator.onLine === false) return; // utan nät går den nya inte att öppna: kör den gamla som vanligt
  var adress = NY_ADRESS + '/' + har.slice(gammal.length) + location.search + (samla() || location.hash);
  document.documentElement.style.visibility = 'hidden'; // annars blinkar den gamla sidan till
  window.frammeFlyttad = true;
  var hemskarm = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  if (hemskarm) visaFlyttad(adress);
  else location.replace(adress);
}());
