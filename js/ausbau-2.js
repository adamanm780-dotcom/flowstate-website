/* Ausbau 2 (22.12.2026): Websites, Projekte, E-Commerce, Wallet. Reine Verstärkung, ohne dieses Skript ist alles sichtbar. */
(function () {
  'use strict';
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var klemm = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ruhig = false; try { ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var hatIO = 'IntersectionObserver' in window;
  var laeufe = [];   // Funktionen, die beim Scrollen Werte setzen

  /* einmal warten, bis ein Element ins Bild kommt; Sicherheitsnetz nach dem Laden für alles, was schon sichtbar ist */
  function beiSicht(el, fn, rand) {
    if (!hatIO || ruhig) { fn(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } }); }, { rootMargin: rand || '0px 0px -12% 0px' });
    io.observe(el);
  }

  /* Websites: Spalten der Wand laufen beim Scrollen gegeneinander */
  var wand = $('[data-x2-wand]');
  if (wand && !ruhig) {
    var spalten = $$('.x2-sp', wand);
    laeufe.push(function () { if (scrollY > innerHeight * 1.4) return; spalten.forEach(function (s, i) { s.style.setProperty('--x2-y', (scrollY * [-.22, .16, -.3][i]).toFixed(1)); }); });
  }

  /* Handy-Ansichten steigen in die großen Kacheln */
  if (!ruhig && hatIO) $$('.x2-tel').forEach(function (t) {
    var fig = t.closest('figure'); fig.classList.add('x2-warte');
    beiSicht(fig, function () { fig.classList.remove('x2-warte'); }, '0px 0px -30% 0px');
  });

  /* Websites: Ablauf. Fortschritt 0 bis 1: Skizze, Code und Seite, Freigabe, Rechnung */
  var ab = $('[data-x2-ablauf]');
  if (ab && !ruhig) {
    var bild = $('.x2-ab-b', ab), li = $$('.schritte li', ab), mq = matchMedia('(min-width: 1000px) and (min-height: 640px)');
    var teil = function (p, a, b) { return klemm((p - a) / (b - a), 0, 1); };
    var stelle = function () { ab.classList.toggle('x2-buehne-an', mq.matches); };
    ab.classList.add('x2-lebt'); stelle();
    if (mq.addEventListener) mq.addEventListener('change', function () { stelle(); alle(); });
    laeufe.push(function () {
      var p, r;
      if (mq.matches) { r = ab.getBoundingClientRect(); p = klemm(-r.top / Math.max(1, r.height - innerHeight), 0, 1); }
      else { r = bild.getBoundingClientRect(); p = klemm((innerHeight * .8 - r.top) / (innerHeight * .8), 0, 1); }
      var w = teil(p, .16, .62);
      var s = ab.style;
      s.setProperty('--x2-w', (w * 1.27 - .27).toFixed(4));
      s.setProperty('--x2-ok', teil(p, .64, .72).toFixed(3));
      s.setProperty('--x2-re', teil(p, .76, .9).toFixed(3));
      [teil(p, 0, .16), w, teil(p, .62, .9)].forEach(function (f, i) { li[i].style.setProperty('--f', f.toFixed(3)); li[i].style.setProperty('--a', f > 0 || i === 0 ? 1 : 0); });
    });
  }

  /* Projekte: Rhythmus je Filter, Kacheln treten versetzt auf, Handy-Ansicht bei Maus oder Fokus */
  var liste = $('.x2-pr');
  if (liste) {
    var muster = { alle: 'ghlllhglllkkkkghlllhg', soft: 'gh', shop: 'ghhg', web: 'ghlllhgghhg', wallet: 'kkkk' };
    var kacheln = $$('li', liste);
    var ordne = function (f) {
      var m = muster[f], an = kacheln.filter(function (x) { return !x.hidden && !$('[data-freigabe-aus]', x); });
      an.forEach(function (x, i) {
        var t = m && m.length === an.length ? m[i] : (x.getAttribute('data-kat') === 'wallet' ? 'k' : 'l');
        x.classList.remove('x2-g', 'x2-h', 'x2-l', 'x2-k', 'x2-m'); x.classList.add('x2-' + t);
        if (i === 0 && an.length % 2) x.classList.add('x2-m');
        var tn = $('.x2-tel-neu', x); if (tn && t !== 'l') tn.remove();
        var q = $('source', x); if (q) q.media = t === 'h' ? 'all' : '(max-width: 760px)';
      });
      return an;
    };
    $$('[data-filter] button').forEach(function (b) {
      b.addEventListener('click', function () {
        var an = ordne(b.getAttribute('data-f'));
        if (ruhig) return;
        an.forEach(function (x, i) { x.classList.remove('x2-da'); x.classList.add('x2-kommt'); x.style.setProperty('--x2-d', Math.min(i, 8) * 45 + 'ms'); });
        void liste.offsetWidth;
        an.forEach(function (x) { x.classList.add('x2-da'); x.classList.remove('x2-kommt'); });
      });
    });
    if (/[?&]nurfreigegeben/.test(location.search)) ordne('alle');
    if (!ruhig && hatIO) kacheln.forEach(function (x, i) {
      if (x.getBoundingClientRect().top < innerHeight) return;
      x.classList.add('x2-kommt', 'x2-da'); x.style.setProperty('--x2-d', (i % 3) * 80 + 'ms');
      beiSicht(x, function () { x.classList.remove('x2-kommt'); }, '0px 0px -6% 0px');
    });
    if (matchMedia('(hover: hover) and (min-width: 761px)').matches) kacheln.forEach(function (x) {
      var hin = function () {
        if (!x.classList.contains('x2-l') || $('.x2-tel', x)) return;
        var q = $('source', x), wo = $('.pr-bild', x); if (!q) return;
        var s = document.createElement('span'); s.className = 'x2-tel x2-tel-neu'; s.setAttribute('aria-hidden', 'true');
        var im = new Image(); im.alt = ''; im.width = 780; im.height = 1400; im.src = q.getAttribute('srcset'); s.appendChild(im); wo.appendChild(s); void s.offsetWidth;
      };
      x.addEventListener('pointerenter', hin); x.addEventListener('focusin', hin);
    });
  }

  /* E-Commerce: Linien der Schritte zeichnen sich, Handy schwebt etwas schneller */
  $$('[data-x2-kap]').forEach(function (k) {
    $$('.x2-weg li', k).forEach(function (l, i) { l.style.setProperty('--i', i); });
    if (ruhig) return;
    k.classList.add('x2-warte'); beiSicht($('.x2-weg', k), function () { k.classList.remove('x2-warte'); });
    var sz = $('.x2-sz', k);
    laeufe.push(function () { var r = sz.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; k.style.setProperty('--x2-k', klemm((r.top - innerHeight * .22) / (innerHeight * .78), 0, 1).toFixed(3)); });
  });

  /* Wallet: Karten sinken beim Scrollen in die Tasche */
  var reihe = $('[data-x2-reihe]');
  if (reihe && !ruhig) laeufe.push(function () { if (scrollY < innerHeight * 1.5) reihe.style.setProperty('--x2-y', (scrollY * .12).toFixed(1)); });

  /* Wallet: App-Bühne, die Liste entsteht aus den Bildunterschriften */
  var app = $('[data-x2-app]');
  if (app) {
    var reiheS = $('.screens', app), figs = $$('figure', reiheS), ul = document.createElement('ul'); ul.className = 'x2-fkt'; ul.setAttribute('role', 'list');
    var knoepfe = figs.map(function (f, i) {
      var l = document.createElement('li'), b = document.createElement('button'), c = $('figcaption', f);
      b.type = 'button'; b.innerHTML = c.innerHTML; l.appendChild(b); ul.appendChild(l);
      b.addEventListener('click', function () { zeig(i); }); f.addEventListener('click', function () { if (gross.matches) zeig(i); });
      return b;
    });
    var gross = matchMedia('(min-width: 1000px)');
    var zeig = function (n) { figs.forEach(function (f, i) { f.style.setProperty('--d', (i - n + figs.length) % figs.length); knoepfe[i].setAttribute('aria-pressed', i === n ? 'true' : 'false'); }); };
    var fokus = function () { if (gross.matches) reiheS.removeAttribute('tabindex'); else reiheS.tabIndex = 0; };
    app.insertBefore(ul, reiheS); app.classList.add('x2-an'); zeig(0); fokus();
    if (gross.addEventListener) gross.addEventListener('change', fokus);
  }

  var dran = false;
  function alle() { dran = false; laeufe.forEach(function (f) { f(); }); }
  if (laeufe.length) {
    var ruf = function () { if (!dran) { dran = true; requestAnimationFrame(alle); } };
    addEventListener('scroll', ruf, { passive: true }); addEventListener('resize', ruf); alle();
  }
})();
