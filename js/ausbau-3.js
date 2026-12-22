/* Ausbau 3: Auftritte der gezeichneten Bilder auf den Unterseiten, Freigabe zum Anklicken, Themenwahl im Formular.
   Alles hat ohne dieses Skript seinen fertigen Zustand. */
(function () {
  'use strict';
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = 'IntersectionObserver' in window;

  /* Auftritt einmalig, sobald das Bild zu gut einem Viertel sichtbar ist */
  if (!ruhig && io) {
    var auf = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('x3-an'); auf.unobserve(e.target); } });
    }, { threshold: .25, rootMargin: '0px 0px -8% 0px' });
    $$('.x3-fig, .x3-art, .x3-abl, .x3-wand').forEach(function (el) { el.classList.add('x3-js'); auf.observe(el); });
    /* Anfragen laufen nur, solange die Wand im Bild ist */
    var lauf = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('x3-lauf', e.isIntersecting); }); });
    $$('.x3-wand').forEach(function (w) {
      var mass = function () { var l = w.querySelector('li'); if (l) w.style.setProperty('--w', (l.clientWidth - 34) + 'px'); };
      mass(); addEventListener('resize', mass); lauf.observe(w);
    });
  }

  /* Altlasten ordnen sich beim Scrollen (--s: 1 verstreut, 0 geordnet) */
  var abl = document.querySelector('.x3-abl'), stat = document.querySelector('[data-x3-stat]'), wartet = false;
  var reihen = stat ? $$('.l-row', stat) : [], schiene = stat && stat.querySelector('.x3-schiene');
  function masse() {
    if (!schiene || !reihen.length) return;
    var a = reihen[0].offsetTop + 20, z = reihen[reihen.length - 1].offsetTop + 20;
    schiene.style.setProperty('--rt', a + 'px'); schiene.style.setProperty('--rh', (z - a) + 'px');
  }
  function zug() {
    wartet = false;
    var h = innerHeight;
    if (abl && !ruhig) {
      var r = abl.getBoundingClientRect(), s = (r.top - h * .12) / (h * .6);
      abl.style.setProperty('--s', Math.max(0, Math.min(1, s)).toFixed(3));
    }
    if (schiene) {
      var b = schiene.getBoundingClientRect(), y = h * .62;
      schiene.style.setProperty('--f', ruhig ? 1 : Math.max(0, Math.min(1, (y - b.top) / b.height)).toFixed(4));
      reihen.forEach(function (el) { el.classList.toggle('x3-da', ruhig || el.getBoundingClientRect().top + 20 <= y); });
    }
  }
  function bald() { if (!wartet) { wartet = true; requestAnimationFrame(zug); } }
  if (abl || stat) {
    masse(); zug();
    addEventListener('scroll', bald, { passive: true });
    addEventListener('resize', function () { masse(); bald(); });
    addEventListener('load', function () { masse(); bald(); });
    if (stat && 'ResizeObserver' in window) new ResizeObserver(function () { masse(); bald(); }).observe(stat);
  }

  /* Freigabe: erst der Klick eines Menschen sendet */
  $$('[data-x3-frei]').forEach(function (f) {
    var k = f.querySelector('.x3-frei-btn'); if (!k) return;
    f.classList.add('x3-offen');
    k.addEventListener('click', function () { f.classList.remove('x3-offen'); var p = f.querySelector('.x3-prot'); if (p) { p.setAttribute('tabindex', '-1'); p.focus({ preventScroll: true }); } });
  });

  /* Thema: alle Möglichkeiten auf einen Blick. Das Auswahlfeld bleibt die Quelle für den Versand. */
  var th = document.getElementById('thema');
  if (th && th.closest('.x3-kontakt')) {
    var feld = th.closest('.feld'), lab = feld.querySelector('label'), box = document.createElement('div');
    lab.id = 'x3-thema-l';
    box.className = 'x3-chips'; box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-labelledby', lab.id);
    $$('option', th).forEach(function (o, i) {
      if (!o.value && !o.dataset.t) return;
      var l = document.createElement('label'), r = document.createElement('input'), t = document.createElement('span');
      r.type = 'radio'; r.name = 'x3-thema'; r.checked = o.selected; r.setAttribute('form', 'x3-ohne'); t.textContent = o.textContent;
      r.addEventListener('change', function () { th.selectedIndex = i; });
      l.appendChild(r); l.appendChild(t); box.appendChild(l);
    });
    th.hidden = true; lab.removeAttribute('for'); feld.appendChild(box);
  }
})();
