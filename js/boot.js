/* Setzt .js und die Sprache vor dem ersten Paint (als Datei, weil die CSP Inline-Skripte blockiert).
   Ohne JavaScript ist alles sichtbar, die Bewegungszustände greifen nur unter .js. */
document.documentElement.classList.add('js');
try {
  var _l = localStorage.getItem('fs_lang') === 'en' ? 'en' : 'de';
  document.documentElement.setAttribute('lang', _l);
  document.documentElement.setAttribute('data-lang', _l);
} catch (e) {}

/* Feste Bildschirmhöhe --vu (1 % der Fensterhöhe in px).
   iOS-Safari rechnet vh/svh neu, sobald die Adressleiste beim Scrollen ein- und ausfährt;
   Abschnitte mit Bildschirmhöhe würden dann springen. Darum einmal messen und nur neu messen,
   wenn sich die Breite ändert (Drehen) – am Desktop bei jeder Größenänderung. */
(function () {
  var root = document.documentElement, breite = 0;
  var touch = false;
  try { touch = matchMedia('(hover: none), (pointer: coarse)').matches; } catch (e) {}
  function setze() {
    var h = window.innerHeight;
    if (h > 200) root.style.setProperty('--vu', (h / 100) + 'px');
    breite = root.clientWidth;
  }
  setze();
  var t;
  window.addEventListener('resize', function () {
    if (touch && root.clientWidth === breite) return;
    clearTimeout(t); t = setTimeout(setze, 60);
  });
  window.addEventListener('orientationchange', function () { setTimeout(setze, 250); });
})();
