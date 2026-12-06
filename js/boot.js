/* Setzt .js und die Sprache vor dem ersten Paint (als Datei, weil die CSP Inline-Skripte blockiert).
   Ohne JavaScript ist alles sichtbar, die Bewegungszustände greifen nur unter .js. */
document.documentElement.classList.add('js');
try {
  var _l = localStorage.getItem('fs_lang') === 'en' ? 'en' : 'de';
  document.documentElement.setAttribute('lang', _l);
  document.documentElement.setAttribute('data-lang', _l);
} catch (e) {}
