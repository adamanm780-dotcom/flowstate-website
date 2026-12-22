/* Ausbau 1, nur Startseite: Auftritte, Tiefe beim Scrollen, Shop-Bühne, lebende Partnerwand.
   Ohne diese Datei darf nichts fehlen: .x1-an wird im Zweifel per Failsafe gesetzt. */
(function () {
  'use strict';
  var $$ = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, io = 'IntersectionObserver' in window;

  /* Auftritte einmalig, Endlosbewegung nur im Bild */
  var rein = $$('[data-x1-in]');
  if (!io || ruhig) rein.forEach(function (e) { e.classList.add('x1-an'); });
  else {
    var o1 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('x1-an'); e.target.classList.toggle('x1-lauf', e.isIntersecting); });
    }, { threshold: .2 });
    rein.forEach(function (e) { o1.observe(e); });
  }

  /* Tiefe: --p läuft von 0 (unten im Fenster) bis 1 (oben hinaus) */
  var tief = $$('[data-x1-tief]').map(function (e) { return { e: e, an: false }; });
  if (io && !ruhig && tief.length) {
    var wartet = false;
    var setze = function () {
      wartet = false;
      tief.forEach(function (t) {
        if (!t.an) return;
        var r = t.e.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight + r.height);
        p = Math.max(0, Math.min(1, p));
        t.e.style.setProperty('--p', (t.e.classList.contains('x1-feder') || t.e.classList.contains('x1-fluss') ? p : Math.max(0, 1 - p * 1.8)).toFixed(3));
      });
    };
    var ruf = function () { if (!wartet) { wartet = true; requestAnimationFrame(setze); } };
    var o2 = new IntersectionObserver(function (es) {
      es.forEach(function (x) { tief.forEach(function (t) { if (t.e === x.target) t.an = x.isIntersecting; }); }); ruf();
    }, { rootMargin: '10% 0px' });
    tief.forEach(function (t) { o2.observe(t.e); });
    addEventListener('scroll', ruf, { passive: true }); addEventListener('resize', ruf);
  }

  /* Shop-Bühne: ein Laden vorn, die anderen daneben */
  $$('[data-x1-buehne]').forEach(function (b) {
    var laeden = $$('.x1-shop', b), reiter = $$('.x1-reiter button', b);
    var vor = function (i) {
      laeden.forEach(function (l, k) { l.setAttribute('data-pos', k === i ? 'm' : (k - i + laeden.length) % laeden.length === 1 ? 'r' : 'l'); });
      reiter.forEach(function (r, k) { r.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    };
    reiter.forEach(function (r, i) { r.addEventListener('click', function () { vor(i); }); });
    laeden.forEach(function (l, i) { l.addEventListener('click', function () { if (l.getAttribute('data-pos') !== 'm') vor(i); }); });
  });

  /* Partnerwand: höchstens drei Felder zeigen gleichzeitig die Arbeit hinter dem Logo; hält an bei Maus, Fokus und außer Sicht */
  $$('[data-x1-wand]').forEach(function (w) {
    var f = $$('.x1-vor', w).map(function (i) { return i.closest('li'); });
    if (!io || ruhig || f.length < 6) return;
    var n = 0, takt = null, offen = [], halt = false, folge = f.map(function (_, i) { return f[(i * 7 + 1) % f.length]; });
    var schritt = function () {
      if (halt || document.hidden) return;
      var li = folge[n++ % folge.length], bild = li.querySelector('.x1-vor');
      if (offen.length > 2) offen.shift().classList.remove('x1-zeigt');
      if (li.offsetParent === null || !bild.complete || !bild.naturalWidth || offen.indexOf(li) > -1) return;
      li.classList.add('x1-zeigt'); offen.push(li);
    };
    var leer = function () { offen.forEach(function (l) { l.classList.remove('x1-zeigt'); }); offen = []; };
    w.addEventListener('mouseenter', function () { halt = true; leer(); });
    w.addEventListener('mouseleave', function () { halt = false; });
    w.addEventListener('focusin', function () { halt = true; leer(); });
    w.addEventListener('focusout', function () { halt = false; });
    new IntersectionObserver(function (es) {
      var da = es[0].isIntersecting;
      if (da && !takt) { takt = setInterval(schritt, 1500); setTimeout(schritt, 400); setTimeout(schritt, 900); }
      if (!da && takt) { clearInterval(takt); takt = null; leer(); }
    }, { threshold: .15 }).observe(w);
  });
})();
