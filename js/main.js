/* FlowState Agentur · Version G „Tech", Neuaufbau G-fix (05.12.2026) · Vanilla, kein Build-Step.
   Ohne JavaScript ist alles sichtbar (Endzustände im CSS, .js-Gate in boot.js).
   Höchstens EIN <video> spielt gleichzeitig (Chrome drosselt sonst die ganze Seite auf 30 fps).
   iOS-Stromsparmodus blockiert Autoplay: dann animiertes WebP statt Video. */
(function () {
  'use strict';
  var html = document.documentElement;
  var reduced = false;
  try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var raf = window.requestAnimationFrame || function (f) { return setTimeout(f, 16); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var mobil = function () { return matchMedia('(max-width: 760px) and (orientation: portrait)').matches; };

  /* ═════════════ Sprache (DE/EN) ═════════════ */
  var LANG = 'de';
  try { LANG = localStorage.getItem('fs_lang') === 'en' ? 'en' : 'de'; } catch (e) {}
  var T = {
    de: { menuOpen: 'Menü öffnen', menuClose: 'Menü schließen', fpause: 'Film anhalten', fplay: 'Film fortsetzen', lpause: 'Laufband anhalten', lplay: 'Laufband fortsetzen', lpauseT: 'Anhalten', lplayT: 'Weiter', ansehen: 'Ansehen',
      send: 'Wird gesendet …', wait: 'Einen Moment bitte, Ihre Anfrage wird übertragen.', slow: 'Einen Moment noch, das dauert gerade etwas länger.',
      fail: 'Das hat gerade leider nicht geklappt. Ihre Angaben sind noch da, senden Sie einfach noch einmal. Oder direkt: <a href="mailto:info@flowstatehq.de">info@flowstatehq.de</a> oder <a href="tel:+491781868874">0178 1868874</a>.' },
    en: { menuOpen: 'Open menu', menuClose: 'Close menu', fpause: 'Pause film', fplay: 'Play film', lpause: 'Pause the logo band', lplay: 'Resume the logo band', lpauseT: 'Pause', lplayT: 'Play', ansehen: 'View',
      send: 'Sending …', wait: 'One moment please, your request is being sent.', slow: 'One moment more, this is taking a little longer.',
      fail: 'That did not work just now. Your details are still here, simply send again. Or directly: <a href="mailto:info@flowstatehq.de">info@flowstatehq.de</a> or <a href="tel:+491781868874">+49 178 1868874</a>.' }
  };
  var L = function (k) { return T[LANG][k] || T.de[k] || k; };
  html.setAttribute('lang', LANG); html.setAttribute('data-lang', LANG);
  if (LANG === 'en') {
    $$('[data-en]').forEach(function (el) { el.innerHTML = el.getAttribute('data-en'); });
    $$('[data-en-aria-label]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-en-aria-label')); });
    $$('[data-en-alt]').forEach(function (el) { el.setAttribute('alt', el.getAttribute('data-en-alt')); });
    $$('[data-en-placeholder]').forEach(function (el) { el.setAttribute('placeholder', el.getAttribute('data-en-placeholder')); });
    $$('[data-n-en]').forEach(function (el) { el.style.setProperty('--n', el.getAttribute('data-n-en')); });
    var te = $('meta[name="fs-title-en"]'); if (te) document.title = te.getAttribute('content');
    var de = $('meta[name="fs-desc-en"]'), md = $('meta[name="description"]'); if (de && md) md.setAttribute('content', de.getAttribute('content'));
  }
  var wechsel = function () { try { localStorage.setItem('fs_lang', LANG === 'en' ? 'de' : 'en'); } catch (e) {} location.reload(); };
  $$('#langSwitch, [data-lang-toggle]').forEach(function (b) { b.addEventListener('click', wechsel); });

  /* ?nurfreigegeben: alles ohne Freigabe ausblenden (Entscheidung des Users vor dem Go-Live) */
  if (/[?&]nurfreigegeben/.test(location.search)) $$('[data-freigabe="false"]').forEach(function (el) { el.setAttribute('data-freigabe-aus', ''); });

  /* ═════════════ Riesenzeilen füllen die Breite (gemessen, nicht geschätzt) ═════════════ */
  var fits = $$('.fit');
  function fitAlle() {
    fits.forEach(function (el) {
      var wrap = el.parentNode, cs = getComputedStyle(wrap);
      var ziel = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var inner = $('.ln > span', el) || el;
      el.style.fontSize = '100px';
      var w = inner.getBoundingClientRect().width;
      if (w > 0) el.style.fontSize = (100 * ziel / w).toFixed(2) + 'px';
      var sec = el.closest('.ph');
      if (sec) sec.style.setProperty('--giant-h', el.getBoundingClientRect().height.toFixed(1) + 'px');
    });
  }
  fitAlle();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAlle);
  var rsF = null; addEventListener('resize', function () { clearTimeout(rsF); rsF = setTimeout(fitAlle, 80); });

  /* ═════════════ Zeilen-Reveal (Maske) und weiche Auftritte, mit doppeltem Failsafe ═════════════ */
  var revs = $$('.h2, .ph, .phl, .kontakt, [data-zeilen], .makro, [data-auf], [data-auf-k]');
  var zeige = function (el) { el.classList.add('is-in'); };
  $$('[data-zeilen] .ln').forEach(function (l, i) { l.style.setProperty('--i', i % 3); });
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { zeige(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    revs.forEach(function (el) {
      if (el.matches('.h2, .ph, .phl, .kontakt')) { raf(function () { raf(function () { zeige(el); }); }); return; }
      io.observe(el);
    });
  } else revs.forEach(zeige);
  var failsafe = function () { revs.forEach(zeige); };
  addEventListener('load', function () { setTimeout(failsafe, 2600); });
  setTimeout(failsafe, 4000);

  /* ═════════════ Navigation: blendet beim Runterscrollen aus, beim Hochscrollen ein ═════════════ */
  var nav = $('#nav'), lastY = scrollY, offen = false;
  function onNav() {
    var y = scrollY;
    if (!nav) return;
    nav.classList.toggle('is-solid', y > 12);
    if (!offen) {
      if (y > lastY + 6 && y > 160) nav.classList.add('is-weg');
      else if (y < lastY - 6 || y < 160) nav.classList.remove('is-weg');
    }
    lastY = y;
  }
  addEventListener('scroll', onNav, { passive: true }); onNav();
  var burger = $('#burger'), menu = $('#menu');
  if (burger && menu) {
    var zu = function () { burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', L('menuOpen')); menu.classList.remove('open'); document.body.style.overflow = ''; offen = false; };
    burger.addEventListener('click', function () {
      if (burger.getAttribute('aria-expanded') === 'true') { zu(); return; }
      burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', L('menuClose'));
      menu.classList.add('open'); document.body.style.overflow = 'hidden'; offen = true; nav.classList.remove('is-weg'); nav.classList.add('is-solid');
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', zu); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { zu(); burger.focus(); } });
    addEventListener('resize', function () { if (innerWidth > 1120 && menu.classList.contains('open')) zu(); });
  }
  var megaBtn = $('#megaBtn'), mega = $('#mega'), veil = $('#megaVeil');
  if (megaBtn && mega) {
    var megaY = 0;
    var megaZu = function (fokus) { megaBtn.setAttribute('aria-expanded', 'false'); mega.classList.remove('open'); if (veil) veil.classList.remove('open'); offen = false; if (fokus) megaBtn.focus(); };
    var megaAuf = function () { megaY = scrollY; megaBtn.setAttribute('aria-expanded', 'true'); mega.classList.add('open'); if (veil) veil.classList.add('open'); offen = true; nav.classList.add('is-solid'); };
    megaBtn.addEventListener('click', function () { if (megaBtn.getAttribute('aria-expanded') === 'true') megaZu(); else megaAuf(); });
    if (veil) veil.addEventListener('click', function () { megaZu(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && mega.classList.contains('open')) megaZu(true); });
    document.addEventListener('focusin', function (e) { if (mega.classList.contains('open') && !mega.contains(e.target) && e.target !== megaBtn) megaZu(); });
    addEventListener('scroll', function () { if (mega.classList.contains('open') && Math.abs(scrollY - megaY) > 160) megaZu(); }, { passive: true });
  }

  /* ═════════════ Filme: genau einer spielt (größte sichtbare Fläche) ═════════════ */
  var vidOk = !!document.createElement('video').play && !reduced;
  try { var nc = navigator.connection; if (nc && (nc.saveData || /(^|-)2g|^3g/.test(nc.effectiveType || ''))) vidOk = false; } catch (e) {}
  var blocked = false;
  var filme = $$('.film[data-film]');
  var anteil = new Map(), aktiv = null, video = null, gestoppt = {};
  function quelle(f, typ) { var m = mobil(); return (m && f.getAttribute('data-' + typ + '-m')) || f.getAttribute('data-' + typ); }
  function animStatt(f) {
    if (f.__anim) return; f.__anim = true;
    var a = quelle(f, 'anim'), im = $('img', f); if (!a || !im) return;
    var src = $('source', f); if (src) src.remove();
    im.removeAttribute('srcset'); im.src = a;
  }
  function sperre() { if (blocked) return; blocked = true; if (video) { try { video.pause(); } catch (e) {} } filme.forEach(function (f) { if ((anteil.get(f) || 0) > 0) animStatt(f); }); }
  function stop() { if (!video) return; try { video.pause(); } catch (e) {} if (aktiv) aktiv.classList.remove('spielt'); }
  function starte(f) {
    if (!vidOk || blocked || gestoppt[f.__id]) return;
    if (!video) { video = document.createElement('video'); video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.setAttribute('webkit-playsinline', ''); video.setAttribute('muted', ''); video.setAttribute('aria-hidden', 'true'); video.preload = 'auto'; }
    var src = quelle(f, 'film');
    if (aktiv !== f || video.parentNode !== f) { if (aktiv) aktiv.classList.remove('spielt'); f.insertBefore(video, f.firstChild); }
    aktiv = f;
    if (video.getAttribute('src') !== src) { video.setAttribute('src', src); try { video.load(); } catch (e) {} }
    var lief = false;
    var los = function () { lief = true; video.removeEventListener('playing', los); if (aktiv === f) f.classList.add('spielt'); };
    video.addEventListener('playing', los);
    var pr = null; try { pr = video.play(); } catch (e) {}
    if (pr && pr.catch) pr.catch(function (err) { if (err && err.name === 'NotAllowedError') sperre(); });
    setTimeout(function () { if (!lief && aktiv === f && video.paused && video.readyState >= 2) sperre(); }, 1600);
  }
  function wahl() {
    var best = null, bestA = 0;
    filme.forEach(function (f) { var a = anteil.get(f) || 0; if (a > bestA) { bestA = a; best = f; } });
    if (!best || bestA < 0.04) { stop(); aktiv = null; return; }
    if (best !== aktiv || (video && video.paused && !gestoppt[best.__id])) { stop(); starte(best); }
  }
  if (filme.length && 'IntersectionObserver' in window) {
    var th = []; for (var i = 0; i <= 20; i++) th.push(i / 20);
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { anteil.set(e.target, e.intersectionRect.width * e.intersectionRect.height / (innerWidth * innerHeight)); });
      if (blocked) { filme.forEach(function (f) { if ((anteil.get(f) || 0) > 0) animStatt(f); }); return; }
      clearTimeout(vio.t); vio.t = setTimeout(wahl, 140);
    }, { threshold: th });
    filme.forEach(function (f, k) { f.__id = 'f' + k; vio.observe(f); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else wahl(); });
  }
  $$('.film-pause').forEach(function (b) {
    var f = b.closest('.film');
    b.addEventListener('click', function () {
      var an = b.getAttribute('aria-pressed') === 'true';
      if (an) { gestoppt[f.__id] = false; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', L('fpause')); wahl(); if (aktiv !== f) starte(f); }
      else { gestoppt[f.__id] = true; b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', L('fplay')); if (aktiv === f && video) { try { video.pause(); } catch (e) {} } }
    });
  });

  /* ═════════════ Grafik aus Code: Kugel aus tausenden Strichen, die einem gemeinsamen Fluss folgen ═════════════
     Canvas 2D, monochrom, kein Glühen. Fibonacci-Gitter auf der Kugel, jeder Strich liegt in der Tangentialebene und folgt
     einer Loxodrome (Spirale von Pol zu Pol), leicht gestört durch ein glattes Feld; die Strichlänge zeichnet „Kontinente".
     Läuft nur, solange die Grafik sichtbar ist. Reduzierte Bewegung: ein ruhiges Standbild. */
  function rausch(x, y, z, s) {
    return (Math.sin(x * 2.1 * s + 1.3) * Math.cos(y * 1.7 * s - .4) + Math.sin(y * 2.9 * s + z * 1.9 * s + 2.2) * .7 +
            Math.cos(z * 3.3 * s - x * 1.1 * s + .7) * .5 + Math.sin((x + y - z) * 4.7 * s) * .25) / 2.45;
  }
  var glatt = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var ORTE = [[50.08, 8.24, 'Rhein-Main', 'l'], [50.11, 8.68, ''], [49.99, 8.27, ''], [50.83, 12.92, 'Chemnitz', 'r'], [52.20, 8.80, 'Bad Oeynhausen', 'o'], [39.57, 2.42, 'Mallorca', 'r'], [25.20, 55.27, 'Dubai', 'r']]
    .map(function (o) { var la = o[0] * Math.PI / 180, lo = o[1] * Math.PI / 180; return { x: Math.cos(la) * Math.sin(lo), y: Math.sin(la), z: Math.cos(la) * Math.cos(lo), n: o[2], a: o[3] }; });
  var ERDE = null, erdeWarten = [], erdeGeladen = false;
  function erdeLaden(src) {
    if (erdeGeladen || !src) return; erdeGeladen = true;
    var im = new Image();
    im.onload = function () {
      try {
        var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
        var g = c.getContext('2d'); g.drawImage(im, 0, 0);
        var d = g.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height;
        ERDE = function (u, v) { var x = Math.min(w - 1, Math.max(0, Math.floor(u * w))), y = Math.min(h - 1, Math.max(0, Math.floor(v * h))); return d[(y * w + x) * 4] / 255; };
        erdeWarten.forEach(function (f) { f(); }); erdeWarten = [];
      } catch (e) {}
    };
    im.src = src;
  }
  function Kugel(el) {
    var cv = $('canvas', el); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), modus = el.getAttribute('data-kugel'), std = modus === 'standorte';
    var N = 0, P, D, LEN, SX0, SY0, SX1, SY1, BK, W = 0, H = 0, dpr = 1, R = 0, cx = 0, cy = 0, lw = 1, lu = .05;
    var B = 10, sicht = false, rafId = 0, start = 0, t0 = performance.now(), basis = modus === 'kuppel' ? .2 : .38;
    var sec = el.closest('.brain, .ph') || el;
    // Standorte-Modus (G-fix5): Kugel dreht sich sichtbar, läuft auf Rhein-Main zu und zoomt beim Scrollen hinein,
    // bis jeder Kundenstandort als eigener Punkt zu sehen ist. Ferne Orte zeigen sich am Rand mit Richtung und Entfernung.
    var RAD = Math.PI / 180, TAU = Math.PI * 2, ZIEL = { la: 50.078, lo: 8.462 }, rotS = -.9, zuletzt = 0, KARTE = null, karteLaedt = false, ZMAX = 200, VERS = null;
    var vek = function (la, lo) { la *= RAD; lo *= RAD; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
    var PUNKTE = std ? JSON.parse(el.getAttribute('data-orte') || '[]').map(function (o) { var v = vek(o[0], o[1]); return { la: o[0], lo: o[1], hq: !!o[2], x: v[0], y: v[1], z: v[2] }; }) : [];
    var STAEDTE = [['Wiesbaden', 50.094, 8.205, 'r'], ['Biebrich', 50.033, 8.205, 'r'], ['Mainz', 49.988, 8.272, 'l'], ['Frankfurt am Main', 50.153, 8.64, 'r']]
      .map(function (o) { var v = vek(o[1], o[2]); return { n: o[0], a: o[3], x: v[0], y: v[1], z: v[2] }; });
    var FERN = [['Chemnitz', 50.847, 12.899], ['Bad Oeynhausen', 52.205, 8.797], ['Mallorca', 39.574, 2.421], ['Dubai', 25.205, 55.271]]
      .map(function (o) {
        var a = o[1] * RAD, b = ZIEL.la * RAD, dl = (o[2] - ZIEL.lo) * RAD;
        var km = 6371 * Math.acos(Math.min(1, Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(dl)));
        return { n: o[0], km: Math.round(km / 10) * 10, dx: (o[2] - ZIEL.lo) * Math.cos(b), dy: o[1] - ZIEL.la };
      });
    function karteLaden() {
      if (karteLaedt || !el.getAttribute('data-karte') || !window.fetch) return; karteLaedt = true;
      fetch(el.getAttribute('data-karte')).then(function (r) { return r.json(); }).then(function (d) {
        var umw = function (liste) { return (liste || []).map(function (z) { var o = new Float32Array(z.length / 2 * 3); for (var i = 0, j = 0; i < z.length; i += 2, j += 3) { var v = vek(z[i + 1], z[i]); o[j] = v[0]; o[j + 1] = v[1]; o[j + 2] = v[2]; } return o; }); };
        KARTE = { wasser: umw(d.wasser), autobahn: umw(d.autobahn), grenze: umw(d.grenze) }; einmal();
      }).catch(function () {});
    }
    function fortschritt() {
      if (el.closest('.brain-fig-m')) { var e = el.getBoundingClientRect(), a = innerHeight * .6; return clamp((a - e.top) / a, 0, 1); }
      var f = el.closest('.brain-fig') || sec, r = f.getBoundingClientRect(), a = innerHeight * .35; return clamp((a - r.top) / Math.max(1, a + r.height - innerHeight - 40), 0, 1);
    }
    erdeLaden(el.getAttribute('data-erde'));
    erdeWarten.push(function () { N = 0; if (groesse()) einmal(); });
    function bauen(n) {
      N = n; P = new Float32Array(N * 3); D = new Float32Array(N * 3); LEN = new Float32Array(N);
      SX0 = new Float32Array(N); SY0 = new Float32Array(N); SX1 = new Float32Array(N); SY1 = new Float32Array(N); BK = new Int8Array(N);
      var ga = Math.PI * (3 - Math.sqrt(5));
      for (var i = 0; i < N; i++) {
        var y = 1 - (i + .5) / N * 2, r = Math.sqrt(1 - y * y), th = ga * i, x = Math.cos(th) * r, z = Math.sin(th) * r;
        P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
        var ex = z, ez = -x, en = Math.sqrt(ex * ex + ez * ez) || 1; ex /= en; ez /= en;
        var nx = y * ez, ny = z * ex - x * ez, nz = -y * ex;
        var a = 1.05 + .6 * rausch(x, y, z, 1.35), ca = Math.cos(a), sa = Math.sin(a);
        D[i * 3] = ca * nx + sa * ex; D[i * 3 + 1] = ca * ny; D[i * 3 + 2] = ca * nz + sa * ez;
        if (ERDE) {
          var land = ERDE(Math.atan2(x, z) / (2 * Math.PI) + .5, .5 - Math.asin(y) / Math.PI);
          LEN[i] = land > .5 ? .6 + .4 * glatt(-.5, .6, rausch(z, x, y, 3.2)) : .12;
        } else LEN[i] = .16 + .84 * glatt(-.1, .34, rausch(z, x, y, 1.85));
      }
      lu = Math.sqrt(4 * Math.PI / N) * 1.05;
    }
    function groesse() {
      var r = cv.getBoundingClientRect(); if (!r.width || !r.height) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.width = Math.round(r.width * dpr); H = cv.height = Math.round(r.height * dpr);
      if (modus === 'kuppel') { R = Math.min(W * .5, H * 1.5); cx = W / 2; cy = R + H * .04; basis = H > W * .8 ? .32 : .2; }
      else { R = Math.min(W, H) * .47; cx = W / 2; cy = H / 2; }
      var rc = R / dpr, n = Math.round(clamp(rc * rc * .066, 2600, 11000));
      if (n !== N) bauen(n);
      lw = clamp(rc / 290, 1.15, 2.1) * dpr;
      // Zoom so, dass Wiesbaden bis Frankfurt (gut 0,6 Längengrade) die Breite füllen
      ZMAX = (Math.min(W, H) * .9) / (Math.cos(ZIEL.la * RAD) * (W / dpr < 520 ? .8 : .62) * RAD) / R; VERS = null;
      return true;
    }
    function neigung() {
      if (modus === 'pol') {
        var r = sec.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (r.height + innerHeight), 0, 1);
        return .28 + p * 1.0;
      }
      return modus === 'kuppel' ? .3 : .42;
    }
    // Punkte, die sich bei vollem Zoom berühren würden, leicht auseinanderschieben (Stadtteilebene, wenige hundert Meter)
    function versatz(cr, sr, ct, st) {
      var Rz = R * ZMAX, pos = PUNKTE.map(function (q) { var x1 = q.x * cr + q.z * sr, z1 = -q.x * sr + q.z * cr; return [Rz * x1, -Rz * (q.y * ct - z1 * st)]; });
      var o = pos.map(function (p) { return [p[0], p[1]]; }), min = 11 * dpr;
      for (var it = 0; it < 80; it++) {
        for (var i = 0; i < o.length; i++) for (var j = i + 1; j < o.length; j++) {
          var dx = o[j][0] - o[i][0], dy = o[j][1] - o[i][1], d = Math.sqrt(dx * dx + dy * dy) || .01;
          if (d < min) { var k = (min - d) / 2 / d; o[i][0] -= dx * k; o[i][1] -= dy * k; o[j][0] += dx * k; o[j][1] += dy * k; }
        }
      }
      VERS = o.map(function (p, i) { return [p[0] - pos[i][0], p[1] - pos[i][1]]; });
    }
    function zeichne(now) {
      if (!W) return;
      var t = (now - t0) / 1000, ie = reduced ? 1 : 1 - Math.pow(1 - clamp((now - start) / 1900, 0, 1), 3);
      var dt = zuletzt ? Math.min(.05, (now - zuletzt) / 1000) : 0; zuletzt = now;
      var rot, tl, Z = 1, e2 = 0, e1 = 0;
      if (std) {
        var p = fortschritt(); e1 = reduced ? 1 : glatt(0, .42, p); e2 = reduced ? 1 : glatt(.46, .96, p);
        if (reduced) rotS = -ZIEL.lo * RAD;
        else {
          rotS += .34 * (1 - e1) * dt;   // sichtbare Eigendrehung, wird zum Ziel hin langsamer
          var d = (((-ZIEL.lo * RAD - rotS) % TAU) + TAU * 1.5) % TAU - Math.PI;
          rotS += d * Math.min(1, dt * 2.8 * e1);
        }
        rot = rotS; tl = .42 + (ZIEL.la * RAD - .42) * e1;
        Z = Math.exp(Math.log(ZMAX) * e2);
        if (e2 > .02) karteLaden();
      } else { rot = -.2 + (reduced ? 0 : t * .04) + scrollY * .00045; tl = neigung(); }
      var Rz = R * Z, gA = std ? 1 - glatt(.05, .38, e2) : 1;
      var cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tl), st = Math.sin(tl);
      var lx = -.3, ly = .56, lz = .77, half = lu * .5 * ie, unten = H + 20 * dpr;
      ctx.clearRect(0, 0, W, H);
      if (gA > .01) {
        for (var i = 0; i < N; i++) {
          var k = i * 3, x = P[k], y = P[k + 1], z = P[k + 2];
          var x1 = x * cr + z * sr, z1 = -x * sr + z * cr;
          var y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
          BK[i] = -1;
          if (z2 < .015) continue;
          var sy = cy - Rz * y2, sx = cx + Rz * x1;
          if (sy > unten || sy < -40 * dpr || sx < -40 * dpr || sx > W + 40 * dpr) continue;
          var dx = D[k], dy = D[k + 1], dz = D[k + 2];
          var dx1 = dx * cr + dz * sr, dz1 = -dx * sr + dz * cr, dy2 = dy * ct - dz1 * st;
          var h = half * LEN[i];
          SX0[i] = sx - Rz * dx1 * h; SY0[i] = sy + Rz * dy2 * h; SX1[i] = sx + Rz * dx1 * h; SY1[i] = sy - Rz * dy2 * h;
          var licht = x1 * lx + y2 * ly + z2 * lz; licht = licht < 0 ? 0 : licht;
          var a = (basis + (1 - basis) * licht) * glatt(0, .3, z2) * (.45 + .55 * LEN[i]) * ie * gA;
          BK[i] = Math.min(B - 1, Math.floor(a * B));
        }
        ctx.lineWidth = lw; ctx.lineCap = 'butt';
        for (var b = 0; b < B; b++) {
          ctx.beginPath(); var any = false;
          for (var j = 0; j < N; j++) { if (BK[j] !== b) continue; ctx.moveTo(SX0[j], SY0[j]); ctx.lineTo(SX1[j], SY1[j]); any = true; }
          if (any) { ctx.strokeStyle = 'rgba(236,239,237,' + ((b + .6) / B * .96).toFixed(3) + ')'; ctx.stroke(); }
        }
      }
      ctx.font = (12 * dpr) + 'px "Fragment Mono", monospace'; ctx.textBaseline = 'middle';
      if (!std) { orteZeichnen(t, cr, sr, ct, st, ie); return; }
      // Karte Rhein-Main (eigene Geometrie aus OpenStreetMap-Daten), blendet beim Zoom ein
      var mA = glatt(.3, .72, e2);
      var pr = function (v, j) { var x1 = v[j] * cr + v[j + 2] * sr, z1 = -v[j] * sr + v[j + 2] * cr; return [cx + Rz * x1, cy - Rz * (v[j + 1] * ct - z1 * st)]; };
      var pfad = function (liste, zu) { ctx.beginPath(); liste.forEach(function (v) { for (var j = 0; j < v.length; j += 3) { var q = pr(v, j); if (j) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); } if (zu) ctx.closePath(); }); };
      if (KARTE && mA > .01) {
        ctx.globalAlpha = mA;
        pfad(KARTE.autobahn, true); ctx.fillStyle = 'rgba(242,244,243,.07)'; ctx.fill();
        pfad(KARTE.wasser, true); ctx.fillStyle = 'rgba(160,178,184,.34)'; ctx.fill();
        pfad(KARTE.grenze, false); ctx.setLineDash([3 * dpr, 5 * dpr]); ctx.strokeStyle = 'rgba(242,244,243,.22)'; ctx.lineWidth = dpr; ctx.stroke(); ctx.setLineDash([]);
        // Maßstab und Kopfzeile in Mono
        var km10 = Rz * 10 / 6371, bx = 22 * dpr, by = H - 26 * dpr;
        ctx.strokeStyle = 'rgba(242,244,243,.6)'; ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(bx, by - 4 * dpr); ctx.lineTo(bx, by); ctx.lineTo(bx + km10, by); ctx.lineTo(bx + km10, by - 4 * dpr); ctx.stroke();
        ctx.fillStyle = 'rgba(242,244,243,.7)'; ctx.textAlign = 'left'; ctx.fillText('10 km', bx + km10 + 8 * dpr, by - 2 * dpr);
        ctx.fillText('RHEIN-MAIN  50,08° N  8,46° O', 22 * dpr, 22 * dpr);
        ctx.globalAlpha = 1;
      }
      // Jeder Standort ein eigener Punkt
      if (!VERS) versatz(Math.cos(-ZIEL.lo * RAD), Math.sin(-ZIEL.lo * RAD), Math.cos(ZIEL.la * RAD), Math.sin(ZIEL.la * RAD));
      var s = Math.min(1.5, Math.max(.85, R / dpr / 300)) * dpr, vf = e2 * e2;
      for (var o = 0; o < PUNKTE.length; o++) {
        var q = PUNKTE[o], qx = q.x * cr + q.z * sr, qz1 = -q.x * sr + q.z * cr, qy = q.y * ct - qz1 * st, qz = q.y * st + qz1 * ct;
        if (qz < .05) continue;
        var px = cx + Rz * qx + VERS[o][0] * vf, py = cy - Rz * qy + VERS[o][1] * vf;
        if (px < -10 || py < -10 || px > W + 10 || py > H + 10) continue;
        var puls = reduced ? 1 : .85 + .15 * Math.sin(t * 2.1 + o * 1.3), rr = (2.4 + 1.5 * e2) * s * puls;
        ctx.globalAlpha = Math.min(1, qz * 4) * ie;
        if (q.hq) { ctx.strokeStyle = '#F2F4F3'; ctx.lineWidth = 1.4 * dpr; ctx.beginPath(); ctx.arc(px, py, rr + 2.6 * dpr, 0, TAU); ctx.stroke(); }
        ctx.fillStyle = q.hq ? '#F2F4F3' : '#39D064'; ctx.beginPath(); ctx.arc(px, py, rr, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Beschriftung: auf der Kugel die fernen Orte, in der Karte die Städte
      if (gA > .2) { ctx.globalAlpha = gA; orteZeichnen(t, cr, sr, ct, st, ie, true); ctx.globalAlpha = 1; }
      var lA = glatt(.78, .97, e2);
      if (lA > .02) {
        ctx.globalAlpha = lA; ctx.fillStyle = 'rgba(242,244,243,.84)';
        // Etiketten ohne Überlappung: jedes wird in der Höhe verschoben, bis es frei ist, und bleibt im Bild
        var belegt = [], schild = function (txt, x, y, links) {
          var w = ctx.measureText(txt).width, h = 14 * dpr, x0 = links ? x : x - w;
          x0 = clamp(x0, 6 * dpr, W - w - 6 * dpr);
          var wege = [0, -16, 16, -32, 32, -48], y0 = y;
          for (var i = 0; i < wege.length; i++) {
            y0 = clamp(y + wege[i] * dpr, h, H - h);
            var frei = belegt.every(function (b) { return x0 + w < b[0] || x0 > b[2] || y0 + h / 2 < b[1] || y0 - h / 2 > b[3]; });
            if (frei) break;
          }
          belegt.push([x0 - 4 * dpr, y0 - h / 2, x0 + w + 4 * dpr, y0 + h / 2]); ctx.textAlign = 'left'; ctx.fillText(txt, x0, y0);
        };
        STAEDTE.forEach(function (c) {
          var x1 = c.x * cr + c.z * sr, z1 = -c.x * sr + c.z * cr, px = cx + Rz * x1, py = cy - Rz * (c.y * ct - z1 * st);
          schild(c.n.toUpperCase(), px, py, c.a === 'l');
        });
        // Ferne Standorte am Rand: Richtung und Entfernung
        var m = 26 * dpr;
        FERN.forEach(function (f) {
          var l = Math.sqrt(f.dx * f.dx + f.dy * f.dy) || 1, ux = f.dx / l, uy = -f.dy / l;
          var kx = ux > 0 ? (W - m - cx) / ux : (m - cx) / ux, ky = uy > 0 ? (H - m - cy) / uy : (m - cy) / uy, kk = Math.min(Math.abs(kx), Math.abs(ky));
          var ex = cx + ux * kk, ey = cy + uy * kk;
          ctx.fillStyle = '#39D064'; ctx.beginPath(); ctx.arc(ex, ey, 3.2 * dpr, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(242,244,243,.78)';
          var seite = ex > W - m * 1.5 || ex < m * 1.5, tx = ex + (seite ? 0 : ex > W / 2 ? -10 : 10) * dpr, ty = ey + (seite ? -16 : ey > H - m * 1.5 ? -14 : ey < m * 1.5 ? 14 : 0) * dpr;
          schild(f.n + ', ' + f.km.toLocaleString('de-DE') + ' km', tx, ty, ex <= W / 2);
        });
        ctx.globalAlpha = 1; ctx.textAlign = 'left';
      }
    }
    // Bisherige Punkte mit Etiketten (Kugel ohne Zoom); nurFern: im Standorte-Modus nur die Etiketten
    function orteZeichnen(t, cr, sr, ct, st, ie, nurFern) {
      var gross = modus !== 'kuppel' && R / dpr > 160, s = Math.min(1.5, Math.max(.85, R / dpr / 300)) * dpr;
      for (var o = 0; o < ORTE.length; o++) {
        var q = ORTE[o], qx = q.x * cr + q.z * sr, qz1 = -q.x * sr + q.z * cr, qy = q.y * ct - qz1 * st, qz = q.y * st + qz1 * ct;
        if (qz < .08) continue;
        var px = cx + R * qx, py = cy - R * qy; if (py > H + 10) continue;
        var a0 = ctx.globalAlpha;
        if (!nurFern) {
          var puls = reduced ? 1 : .82 + .18 * Math.sin(t * 2.1 + o * 1.3), rr = 3 * s * puls;
          ctx.globalAlpha = Math.min(1, qz * 4) * ie;
          ctx.fillStyle = '#39D064'; ctx.beginPath(); ctx.arc(px, py, rr, 0, Math.PI * 2); ctx.fill();
        }
        if (gross && q.n) {
          ctx.fillStyle = 'rgba(242,244,243,.86)';
          if (q.a === 'l') { ctx.textAlign = 'right'; ctx.fillText(q.n, px - 9 * dpr, py + 6 * dpr); }
          else if (q.a === 'o') { ctx.textAlign = 'center'; ctx.fillText(q.n, px, py - 13 * dpr); }
          else { ctx.textAlign = 'left'; ctx.fillText(q.n, px + 9 * dpr, py); }
          ctx.textAlign = 'left';
        }
        ctx.globalAlpha = a0;
      }
    }
    function schleife(now) { rafId = 0; zeichne(now); if (sicht && !reduced && !document.hidden) rafId = raf(schleife); }
    function los() { if (!rafId && sicht && !reduced) rafId = raf(schleife); }
    function einmal() { raf(function (n) { zeichne(n); }); }
    var bereit = false;
    function init() { if (groesse()) { bereit = true; start = performance.now(); einmal(); los(); } }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        sicht = es[0].isIntersecting;
        if (sicht && !bereit) init(); else if (sicht) { los(); if (reduced) einmal(); }
      }, { rootMargin: '120px 0px' }).observe(el);
    } else { sicht = true; init(); }
    if (std && reduced) karteLaden();
    var rz = null;
    addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (groesse()) einmal(); }, 120); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) los(); });
    if (reduced) addEventListener('scroll', function () { if (sicht && (modus === 'pol' || std)) einmal(); }, { passive: true });
  }
  $$('[data-kugel]').forEach(Kugel);

  /* ═════════════ Produkt (Linear): Dashboard kippt beim Hereinscrollen in die Ebene ═════════════ */
  var kipp = $$('[data-kipp]'), tick = false;
  function rahmen() {
    tick = false;
    kipp.forEach(function (el) {
      var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var k = clamp((r.top - innerHeight * .12) / (innerHeight * .78), 0, 1);
      el.style.setProperty('--k', k.toFixed(4));
    });
  }
  if (!reduced && kipp.length) { addEventListener('scroll', function () { if (!tick) { tick = true; raf(rahmen); } }, { passive: true }); rahmen(); }

  /* ═════════════ Wischleisten (App-Screens, Arbeiten): Zähler und Pfeile ═════════════ */
  $$('[data-rail-ctl]').forEach(function (c) {
    var r = document.getElementById(c.getAttribute('data-rail-ctl')); if (!r) return;
    var vor = $('[data-rail-vor]', c), zur = $('[data-rail-zurueck]', c), zahl = $('.rail-zahl b', c), ges = $('.rail-zahl span', c);
    var items = function () { return [].filter.call(r.children, function (x) { return x.offsetParent !== null && !x.hasAttribute('data-freigabe-aus'); }); };
    var links = function () { return r.getBoundingClientRect().left + parseFloat(getComputedStyle(r).paddingLeft || 0); };
    function idx() { var it = items(), x0 = links(), best = 0, bd = 1e9; it.forEach(function (el, i) { var d = Math.abs(el.getBoundingClientRect().left - x0); if (d < bd) { bd = d; best = i; } }); return best; }
    function upd() {
      var it = items(), i = idx(), ende = r.scrollLeft + r.clientWidth >= r.scrollWidth - 6;
      if (ende) i = it.length - 1;
      if (zahl) zahl.textContent = String(i + 1).padStart(2, '0');
      if (ges) ges.textContent = String(it.length).padStart(2, '0');
      if (zur) zur.disabled = r.scrollLeft < 6;
      if (vor) vor.disabled = ende;
    }
    function geh(d) { var it = items(); if (!it.length) return; var i = clamp(idx() + d, 0, it.length - 1); r.scrollBy({ left: it[i].getBoundingClientRect().left - links(), behavior: reduced ? 'auto' : 'smooth' }); }
    if (vor) vor.addEventListener('click', function () { geh(1); });
    if (zur) zur.addEventListener('click', function () { geh(-1); });
    var rt = false; r.addEventListener('scroll', function () { if (!rt) { rt = true; raf(function () { rt = false; upd(); }); } }, { passive: true });
    addEventListener('resize', upd); upd(); setTimeout(upd, 400);
  });

  /* ═════════════ Workflows: Reiter (ohne JS stehen alle drei untereinander) ═════════════ */
  $$('[data-tabs]').forEach(function (tl) {
    var tabs = $$('[role="tab"]', tl);
    var zeige = function (k, fokus) {
      tabs.forEach(function (b, i) {
        var an = i === k; b.setAttribute('aria-selected', an ? 'true' : 'false'); b.tabIndex = an ? 0 : -1;
        var pn = document.getElementById(b.getAttribute('aria-controls')); if (pn) pn.hidden = !an;
      });
      if (fokus) tabs[k].focus();
    };
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { zeige(i); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); zeige((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); zeige((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
    zeige(0);
  });

  /* ═════════════ Workflows: jeder Knoten zeigt seine n8n-Parameter als JSON (Hover, Antippen, Tastatur) ═════════════ */
  $$('.wf-panel').forEach(function (panel) {
    var datenEl = $('.wf-daten', panel), daten; if (!datenEl) return;
    try { daten = JSON.parse(datenEl.textContent); } catch (e) { return; }
    var pop = document.createElement('div'); pop.className = 'wf-pop'; pop.hidden = true; pop.setAttribute('role', 'dialog');
    panel.appendChild(pop);
    var fest = null, aktiv = null;
    var esc = function (t) { return String(t).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
    var farbe = function (j) {
      return esc(j).replace(/("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\b\d+(?:\.\d+)?\b/g, function (m, s, k, b) {
        if (s) return k ? '<i class="j-k">' + s + '</i>' + k : '<i class="j-s">' + s + '</i>';
        return '<i class="' + (b ? 'j-b' : 'j-n') + '">' + m + '</i>';
      });
    };
    var lage = function (g) {
      var p = panel.getBoundingClientRect(), r = g.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, m = 8, x, y;
      if (g.closest('.wf-v')) { x = Math.max(m, (p.width - w) / 2); y = r.bottom - p.top + 8; if (y + h > p.height - m) y = r.top - p.top - h - 8; }
      else {
        // Querfassung: die Lage wählen, die am wenigsten andere Knoten verdeckt
        var kn = $$('[data-k]', g.ownerSVGElement).filter(function (x) { return x !== g; }).map(function (x) { return x.getBoundingClientRect(); });
        var lagen = [[r.right + 14, r.top - 8], [r.left - w - 14, r.top - 8], [r.left, r.bottom + 12], [r.left, r.top - h - 12], [r.right - w, r.bottom + 12]];
        var best = null;
        lagen.forEach(function (l) {
          var lx = clamp(l[0] - p.left, m, p.width - w - m), ly = clamp(l[1] - p.top, m, Math.max(m, p.height - h - m)), f = 0;
          kn.forEach(function (k) { var ox = Math.min(lx + w, k.right - p.left) - Math.max(lx, k.left - p.left), oy = Math.min(ly + h, k.bottom - p.top) - Math.max(ly, k.top - p.top); if (ox > 0 && oy > 0) f += ox * oy; });
          var gx = Math.min(lx + w, r.right - p.left) - Math.max(lx, r.left - p.left), gy = Math.min(ly + h, r.bottom - p.top) - Math.max(ly, r.top - p.top); if (gx > 0 && gy > 0) f += gx * gy * 4;
          if (!best || f < best[2]) best = [lx, ly, f];
        });
        x = best[0]; y = best[1];
      }
      pop.style.left = Math.round(x) + 'px'; pop.style.top = Math.round(clamp(y, m, Math.max(m, p.height - h - m))) + 'px';
    };
    var zu = function () { pop.hidden = true; if (aktiv) aktiv.classList.remove('wahl'); aktiv = null; fest = null; };
    var zeige = function (g, pin) {
      var d = daten[g.getAttribute('data-k')]; if (!d) return;
      if (aktiv) aktiv.classList.remove('wahl'); aktiv = g; g.classList.add('wahl'); fest = pin ? g : null;
      pop.setAttribute('aria-label', d.name + ': n8n-Parameter');
      pop.innerHTML = '<div class="wf-pop-kopf"><span>n8n</span><b>' + esc(d.name) + '</b><button type="button" class="wf-pop-zu" aria-label="' + (document.documentElement.getAttribute('data-lang') === 'en' ? 'Close' : 'Schließen') + '">×</button></div>'
        + '<pre>' + farbe(JSON.stringify({ type: d.type, typeVersion: d.typeVersion, parameters: d.parameters }, null, 2)) + '</pre>';
      pop.hidden = false; lage(g);
    };
    $$('[data-k]', panel).forEach(function (g) {
      g.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !fest) zeige(g, false); });
      g.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !fest) zu(); });
      g.addEventListener('click', function (e) { e.stopPropagation(); if (fest === g) zu(); else zeige(g, true); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zeige(g, true); } else if (e.key === 'Escape') zu(); });
    });
    pop.addEventListener('click', function (e) { e.stopPropagation(); if (e.target.closest('.wf-pop-zu')) { var a = aktiv; zu(); if (a) a.focus(); } });
    document.addEventListener('click', function () { if (fest) zu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) zu(); });
    addEventListener('resize', zu);
    // Am PC zeigt der AI-Agent seine Parameter einmal von selbst, sobald der Workflow im Bild ist
    if ('IntersectionObserver' in window && matchMedia('(hover: hover) and (min-width: 1200px)').matches) {
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting || panel.hidden) return;
        var ag = $('.wf-quer .wn-agent[data-k]', panel); if (ag && pop.hidden) zeige(ag, false); io.disconnect();
      }, { threshold: .6 });
      io.observe(panel);
    }
  });

  /* ═════════════ Schaubild: Ebenen fächern sich beim Hereinscrollen auf, Liste hebt die Ebene hervor ═════════════ */
  $$('[data-stapel]').forEach(function (st) {
    var sec = st.closest('.es-sys, section'), ebenen = $$('.eb', st), items = $$('[data-ebene]', sec).filter(function (x) { return x.tagName === 'LI'; });
    // Ebene k hervorheben; alle Ebenen darüber werden durchsichtig, damit der Code der Ebene k ganz zu sehen ist (G-fix4)
    var markiere = function (k) {
      ebenen.forEach(function (e, i) { e.classList.toggle('on', i === k); e.classList.toggle('ueber', k > 0 && i < k); });
      items.forEach(function (e, i) { e.classList.toggle('on', i === k); });
    };
    var hand = 0, zk = 0, zt = null, sichtbar = false, zyklus = st.hasAttribute('data-zyklus') && !reduced;
    var weiter = function () { if (!zyklus || !sichtbar || Date.now() < hand) return; markiere(zk); zk = (zk + 1) % ebenen.length; };
    items.forEach(function (li, i) {
      li.addEventListener('mouseenter', function () { hand = Date.now() + 6000; markiere(i); });
      li.addEventListener('mouseleave', function () { hand = Date.now() + 1500; markiere(-1); zk = i + 1 < ebenen.length ? i + 1 : 0; });
      li.addEventListener('click', function () { hand = Date.now() + 8000; markiere(i); zk = (i + 1) % ebenen.length; });
    });
    if (reduced) return;
    // Codezeilen erscheinen ruhig, sobald der Stapel aufgefächert ist
    var codeDa = false; if ($('.zl', st)) st.classList.add('code-warte');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (en) { sichtbar = en.isIntersecting; }); if (sichtbar && zyklus && !zt) zt = setInterval(weiter, 2800); if (!sichtbar && zt) { clearInterval(zt); zt = null; } }, { threshold: .35 }).observe(st.parentNode);
    }
    var ab = (st.getAttribute('data-abst') || '44,30').split(',');   // Ebenenabstand PC, Handy
    var basis = function () { var v = innerWidth <= 900 ? ab[1] : ab[0]; return /w$/.test(v) ? parseFloat(v) * st.offsetWidth : +v; }; var bereich = st.closest('section') || sec;
    var lauf = false;
    var rahmenS = function () {
      lauf = false; var r = bereich.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var pr = clamp((innerHeight - r.top) / (innerHeight * .9), 0, 1), e = 1 - Math.pow(1 - pr, 3);
      st.style.setProperty('--abst', (8 + (basis() - 8) * e).toFixed(1) + 'px');
      if (!codeDa && e > .72) { codeDa = true; st.classList.add('code-an'); st.classList.remove('code-warte'); }
    };
    addEventListener('scroll', function () { if (!lauf) { lauf = true; raf(rahmenS); } }, { passive: true }); rahmenS();
  });

  /* ═════════════ Projekte: Filter nach Art ═════════════ */
  $$('[data-filter]').forEach(function (fg) {
    var knoepfe = $$('button', fg), liste = $$('.pr-raster > li');
    knoepfe.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        knoepfe.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        liste.forEach(function (li) { li.hidden = !(f === 'alle' || li.getAttribute('data-kat') === f); });
      });
    });
  });

  /* ═════════════ Kreis „Ansehen\" (Exo Ape) auf Projektkacheln, nur mit Maus ═════════════ */
  var kreisZiele = $$('[data-kreis]');
  if (kreisZiele.length && matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
    var kreis = document.createElement('div'); kreis.className = 'kreis'; kreis.setAttribute('aria-hidden', 'true'); kreis.textContent = L('ansehen'); document.body.appendChild(kreis);
    var kx = 0, ky = 0, mx = 0, my = 0, kl = false;
    function folge() { kx += (mx - kx) * .22; ky += (my - ky) * .22; kreis.style.left = kx + 'px'; kreis.style.top = ky + 'px'; if (kl) raf(folge); }
    kreisZiele.forEach(function (z) {
      z.addEventListener('pointerenter', function (e) { mx = kx = e.clientX; my = ky = e.clientY; kreis.classList.add('on'); if (!kl) { kl = true; raf(folge); } });
      z.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; });
      z.addEventListener('pointerleave', function () { kreis.classList.remove('on'); kl = false; });
    });
  }

  /* ═════════════ Partner-Band anhalten ═════════════ */
  var lp = $('#laufPause'), lauf = $('#lauf');
  if (lp && lauf) lp.addEventListener('click', function () {
    var an = lp.getAttribute('aria-pressed') === 'true';
    lp.setAttribute('aria-pressed', an ? 'false' : 'true'); lauf.classList.toggle('steht', !an);
    lp.setAttribute('aria-label', an ? L('lpause') : L('lplay')); var sp = $('span', lp); if (sp) sp.textContent = an ? L('lpauseT') : L('lplayT');
  });

  /* ═════════════ Kontaktformular (Logik aus flowstate-agentur-v2: FormSubmit-AJAX, genau ein Versuch, keepalive) ═════════════ */
  (function () {
    var form = document.getElementById('kontaktformular'); if (!form) return;
    var startF = form.querySelector('[name="formStart"]'); if (startF) startF.value = String(Date.now());
    var btn = form.querySelector('[type="submit"]'), status = document.getElementById('form-status'), label = btn ? btn.textContent : '';
    var ajaxUrl = form.getAttribute('action').replace('formsubmit.co/', 'formsubmit.co/ajax/'), busy = false;
    function say(h, isError) { if (!status) return; status.hidden = false; status.classList.toggle('is-error', !!isError); status.innerHTML = h; }
    form.addEventListener('submit', function (e) {
      var hp = form.querySelector('[name="company"]');
      if (hp && hp.value) { e.preventDefault(); return; }
      if (startF) { var el = Date.now() - parseInt(startF.value || '0', 10); if (el < 2500) { e.preventDefault(); return; } }
      if (!window.fetch || !window.FormData) return;
      e.preventDefault();
      if (busy) return; busy = true;
      var data = {};
      new FormData(form).forEach(function (v, k) { if (k !== 'company' && k !== 'formStart' && k !== '_next') data[k] = v; });
      var bodyTxt = JSON.stringify(data);
      if (btn) { btn.disabled = true; btn.textContent = L('send'); }
      say(L('wait'));
      var done = false;
      var slow = setTimeout(function () { say(L('slow')); }, 6000);
      var patience = setTimeout(finish, 20000);
      function finish() { if (done) return; done = true; clearTimeout(slow); clearTimeout(patience); window.location.href = 'danke.html'; }
      function fail() {
        if (done) return; done = true; clearTimeout(slow); clearTimeout(patience); busy = false;
        if (btn) { btn.disabled = false; btn.textContent = label; }
        say(L('fail'), true);
      }
      fetch(ajaxUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: bodyTxt, keepalive: bodyTxt.length < 60000 })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (r.ok && (j.success === true || j.success === 'true')) finish(); else fail(); }); }, fail);
    });
  })();
})();
