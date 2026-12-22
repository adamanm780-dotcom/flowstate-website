/* Workflows als Vorführung: Schritte in Klartext, Kamerafahrt durch das echte Schaubild, daneben das Ergebnis.
   Baut auf dem SVG und den Daten im HTML auf. Ohne JS bleibt das fertige Schaubild stehen. Lädt nach main.js. */
(function () {
  'use strict';
  var EN = document.documentElement.getAttribute('data-lang') === 'en', L = function (de, en) { return EN ? en : de; };
  var ruhig = false; try { ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';

  /* Bausteine der Ergebnis-Karten. --i steuert die Reihenfolge, in der die Zeilen erscheinen. */
  var ja = '<svg class="wl-haken" viewBox="0 0 16 16"><path d="M3.5 8.4l3 3 6-6.6"/></svg>';
  var z = function (i, k, h) { return '<div class="wl-z ' + k + '" style="--i:' + i + '">' + h + '</div>'; };
  var karte = function (kopf, h) { return '<div class="wl-kopf"><b>' + kopf + '</b><span>' + L('Beispiel', 'Example') + '</span></div>' + h; };
  var paar = function (i, a, b) { return z(i, 'wl-paar', '<span>' + a + '</span><b>' + b + '</b>'); };
  var ok = function (i, t, s) { return z(i, 'wl-ok', ja + '<b>' + t + '</b>' + (s ? '<span>' + s + '</span>' : '')); };

  /* Je Schritt: Titel, Satz, Knoten, Verbindungen (Puls), Karte */
  var ABLAUF = {
    angebot: [
      [L('Anfrage kommt rein', 'An enquiry comes in'), L('Formular, E-Mail oder WhatsApp: Alles landet an einer Stelle.', 'Form, email or WhatsApp: everything lands in one place.'), 'f e w m', ['w-m'],
        karte('WhatsApp', z(0, 'wl-blase', L('Guten Tag, wir möchten unsere Terrasse neu pflastern lassen, etwa 42 m². Können Sie uns ein Angebot machen?', 'Hello, we would like to have our patio repaved, about 42 m². Could you send us a quote?')) + z(3, 'wl-fuss', L('Eingegangen um 21:14 Uhr', 'Received at 9:14 pm')))],
      [L('Kunde wird erkannt', 'The client is recognised'), L('Das CRM liefert, was Sie über den Kunden schon wissen.', 'The CRM adds what you already know about the client.'), 'm k', ['m-k'],
        karte(L('Kunde im CRM', 'Client in CRM'), z(0, 'wl-gross', L('Familie Berger', 'Berger family')) + paar(1, L('Kunde seit', 'Client since'), '2023') + paar(2, L('Letzter Auftrag', 'Last job'), L('Einfahrt', 'Driveway')) + paar(3, L('Anfrage', 'Enquiry'), L('Terrasse, 42 m²', 'Patio, 42 m²')))],
      [L('AI entwirft das Angebot', 'AI drafts the quote'), L('Nur mit Positionen aus Ihrer Preisliste. Ist etwas unklar, fragt sie nach.', 'Only with items from your price list. If something is unclear, it asks.'), 'a s1 s2 s3 s4 s5', ['k-a'],
        karte(L('Angebot, Entwurf', 'Quote, draft'), z(0, 'wl-gross', L('Terrasse Berger', 'Berger patio')) + paar(1, L('Alten Belag aufnehmen', 'Remove old paving'), '42 m²') + paar(2, L('Unterbau herstellen', 'Build base layer'), '42 m²') + paar(3, L('Naturstein verlegen', 'Lay natural stone'), '42 m²') + paar(4, L('Randsteine setzen', 'Set edging'), '26 m'))],
      [L('Ein Mensch gibt frei', 'A person approves'), L('Ohne Freigabe geht nichts raus.', 'Nothing goes out without approval.'), 'fr ok', ['a-fr', 'fr-ok'],
        karte(L('Freigabe', 'Approval'), z(0, 'wl-gross', L('Angebot Terrasse Berger prüfen', 'Check the Berger patio quote')) + z(1, 'wl-fuss', L('4 Positionen, alle aus der Preisliste', '4 items, all from the price list')) + z(2, 'wl-knoepfe', '<span class="wl-kn wl-druck">' + L('Freigeben', 'Approve') + '</span><span class="wl-kn leer">' + L('Zurück', 'Send back') + '</span>'))],
      [L('Angebot ist beim Kunden', 'The client has the quote'), L('Gesendet, im CRM abgelegt, protokolliert.', 'Sent, saved in the CRM, logged.'), 'se crm log', ['ok-se', 'se-crm'],
        karte(L('Erledigt', 'Done'), ok(0, L('Angebot gesendet', 'Quote sent'), L('per E-Mail', 'by email')) + ok(1, L('Im CRM abgelegt', 'Saved in CRM'), L('Familie Berger', 'Berger family')) + ok(2, L('Protokolliert', 'Logged'), L('Audit-Log', 'Audit log')))]
    ],
    bestellung: [
      [L('Bestellung geht ein', 'An order comes in'), L('Aus dem Shop. Die Zahlung wird sofort geprüft.', 'From the shop. The payment is checked right away.'), 'b p bz', ['b-p', 'p-bz'],
        karte(L('Shop-Bestellung', 'Shop order'), paar(0, L('Lachs-Bowl', 'Salmon bowl'), '2×') + paar(1, L('Matcha Latte', 'Matcha latte'), '1×') + paar(2, L('Abholung', 'Pick-up'), L('12:30 Uhr', '12:30 pm')) + ok(3, L('Bezahlt', 'Paid')))],
      [L('Alles in einer Liste', 'Everything in one list'), L('Neue Bestellungen und Vorbestellungen laufen zusammen.', 'New orders and pre-orders come together.'), 'z v mg', ['z-v', 'v-mg'],
        karte(L('Heute', 'Today'), paar(0, '12:00', L('Vorbestellung', 'Pre-order')) + paar(1, '12:15', L('Vorbestellung', 'Pre-order')) + z(2, 'wl-paar neu', '<span>12:30</span><b>' + L('Neu aus dem Shop', 'New from the shop') + '</b>') + paar(3, '13:00', L('Vorbestellung', 'Pre-order')))],
      [L('Zutaten werden geprüft', 'Ingredients are checked'), L('Bevor die Küche anfängt, nicht mittendrin.', 'Before the kitchen starts, not halfway through.'), 'zt da', ['mg-zt', 'zt-da'],
        karte(L('Zutaten', 'Ingredients'), ok(0, L('Lachs', 'Salmon'), L('da', 'in stock')) + ok(1, L('Reis', 'Rice'), L('da', 'in stock')) + ok(2, 'Avocado', L('da', 'in stock')) + z(3, 'wl-ok fehlt', '<i></i><b>Edamame</b><span>' + L('fehlt', 'missing') + '</span>'))],
      [L('AI schlägt Ersatz vor', 'AI suggests a substitute'), L('Gleicher Preis oder günstiger. Der Gast entscheidet.', 'Same price or lower. The guest decides.'), 'er m1 m2 gb', ['da-er', 'er-gb'],
        karte(L('Nachricht an den Gast', 'Message to the guest'), z(0, 'wl-blase', L('Edamame sind heute leider aus. Dürfen es stattdessen Gurken sein?', 'Edamame is sold out today. Would cucumber be all right instead?')) + z(2, 'wl-knoepfe', '<span class="wl-kn wl-druck">' + L('Ja, gern', 'Yes, please') + '</span><span class="wl-kn leer">' + L('Nein', 'No') + '</span>'))],
      [L('Rechtzeitig in der Küche', 'In the kitchen on time'), L('Sofort oder passend zur Abholzeit.', 'Right away or timed to the pick-up.'), 'ab ki pl', ['da-ab', 'ab-ki'],
        karte(L('Küche', 'Kitchen'), z(0, 'wl-gross', L('Abholung 12:30 Uhr', 'Pick-up 12:30 pm')) + paar(1, L('Lachs-Bowl, Gurke', 'Salmon bowl, cucumber'), '2×') + paar(2, L('Matcha Latte', 'Matcha latte'), '1×') + ok(3, L('An die Küche gesendet', 'Sent to the kitchen')))]
    ],
    analyse: [
      [L('Zahlen laufen zusammen', 'The numbers come together'), L('Jeden Morgen um 6 Uhr, ganz von selbst.', 'Every morning at 6, all by itself.'), 'z kasse shop wallet web mg', ['z-kasse', 'kasse-mg'],
        karte(L('6:00 Uhr', '6:00 am'), ok(0, L('Kasse', 'Till')) + ok(1, 'Shop') + ok(2, 'Wallet') + ok(3, 'Website'))],
      [L('AI findet das Muster', 'AI finds the pattern'), L('Verglichen mit Ihren Zielen und Kundengruppen.', 'Compared with your goals and customer groups.'), 'a s1 s2 s3', ['mg-a'],
        karte(L('Besuche am Dienstag', 'Visits on Tuesday'), z(0, 'wl-balken', [52, 78, 94, 70, 28, 24, 58, 82].map(function (h, i) { return '<i class="' + (i === 4 || i === 5 ? 'tief' : '') + '" style="--h:' + h + '%;--i:' + i + '"></i>'; }).join('')) + z(4, 'wl-gross klein', L('14 bis 16 Uhr ist schwach', '2 to 4 pm is slow')))],
      [L('Vorschlag liegt bereit', 'A suggestion is ready'), L('Ein klarer nächster Schritt, mit Zeitpunkt und Zielgruppe.', 'One clear next step, with timing and audience.'), 'br', ['a-br'],
        karte(L('Vorschlag', 'Suggestion'), z(0, 'wl-gross', L('Aktion für Stammkunden', 'Offer for regulars')) + paar(1, L('Wann', 'When'), L('Dienstag, 14 bis 16 Uhr', 'Tuesday, 2 to 4 pm')) + paar(2, L('Wo', 'Where'), L('Push auf die Wallet-Karte', 'Push to the wallet card')))],
      [L('Ein Mensch gibt frei', 'A person approves'), L('Ohne Freigabe geht nichts raus.', 'Nothing goes out without approval.'), 'fr ok', ['br-fr', 'fr-ok'],
        karte(L('Freigabe', 'Approval'), z(0, 'wl-gross', L('Aktion für Dienstag senden?', 'Send the Tuesday offer?')) + z(2, 'wl-knoepfe', '<span class="wl-kn wl-druck">' + L('Freigeben', 'Approve') + '</span><span class="wl-kn leer">' + L('Verwerfen', 'Discard') + '</span>'))],
      [L('Aktion läuft', 'The offer is live'), L('Und die Wirkung wird gleich mitgemessen.', 'And its effect is measured along the way.'), 'push log', ['ok-push', 'push-log'],
        karte(L('Push an Stammkunden', 'Push to regulars'), z(0, 'wl-blase', L('Heute von 14 bis 16 Uhr gibt es einen Stempel extra.', 'Today from 2 to 4 pm you get an extra stamp.')) + ok(2, L('Wirkung wird gemessen', 'Effect is being measured')))]
    ]
  };

  /* Zeichen je Knotenart, 16er Raster */
  var ZEICHEN = {
    mail: 'M2 4h12v8.5H2zM2.4 4.4L8 8.8l5.6-4.4', form: 'M3 2.5h10v11H3zM5.5 6h5M5.5 9h5', chat: 'M2.5 3h11v7.5H7L4 13.2v-2.7H2.5z', merge: 'M3 3v2.5L8 8.5l5-3V3M8 8.5V13.5',
    api: 'M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5', ai: 'M8 2v12M2 8h12M4 4l8 8M12 4l-8 8', wenn: 'M8 2.2L13.8 8 8 13.8 2.2 8z', db: 'M3 4.2c0-2.3 10-2.3 10 0v7.6c0 2.3-10 2.3-10 0zM3 4.2c0 2.3 10 2.3 10 0', uhr: 'M8 2.2a5.8 5.8 0 1 0 .01 0M8 5v3.2l2.2 1.4', geld: 'M2 4h12v8H2zM2 7h12', warn: 'M8 2.5l6 11H2zM8 6.8v3M8 11.6v.2'
  };
  var ART = { formTrigger: 'form', emailReadImap: 'mail', emailSend: 'mail', webhook: 'chat', merge: 'merge', httpRequest: 'api', agent: 'ai', 'if': 'wenn', 'switch': 'wenn', postgres: 'db', scheduleTrigger: 'uhr', stripe: 'geld', errorTrigger: 'warn' };

  $$('.wf-panel').forEach(function (panel) {
    var svg = panel.querySelector('.wf-quer'), pfad = svg && svg.querySelector('path[id]'), datenEl = panel.querySelector('.wf-daten');
    if (!pfad) return;
    var pre = pfad.id.split('-')[0], S = ABLAUF[pre]; if (!S) return;
    var daten = {}; try { daten = JSON.parse(datenEl.textContent); } catch (e) {}
    var kn = {}, alle = $$('[data-k]', svg);
    alle.forEach(function (g) {
      var k = g.getAttribute('data-k'), r = g.querySelector('rect'), b = { x: +r.getAttribute('x'), y: +r.getAttribute('y'), w: +r.getAttribute('width'), h: +r.getAttribute('height') };
      kn[k] = { g: g, b: b, i: 99 };
      var a = daten[k] && ART[String(daten[k].type).split('.').pop()], typ = g.querySelector('.wn-typ');
      if (a && !g.classList.contains('wn-sub') && !(typ && typ.textContent.length > 11)) {
        var p = document.createElementNS(NS, 'path'); p.setAttribute('d', ZEICHEN[a]); p.setAttribute('class', 'wl-zeichen');
        p.setAttribute('transform', 'translate(' + (b.x + b.w - (r.getAttribute('rx') > 20 ? 30 : 23)) + ' ' + (b.y + 7) + ') scale(.8)'); g.appendChild(p);
      }
    });
    S.forEach(function (s, i) { s[2].split(' ').forEach(function (k) { if (kn[k]) kn[k].i = Math.min(kn[k].i, i); }); });
    // Verbindungen: gehört zum Schritt des späteren Knotens
    var kanten = $$('path[id]', svg).map(function (p) { var t = p.id.split('-'), a = kn[t[1]], b = kn[t[2]]; return { p: p, i: a && b ? Math.max(a.i, b.i) : 99 }; });

    // Der Punktgrund reicht über das Blatt hinaus, damit die Kamera nie an eine Kante kommt
    $$('.wf-raster', svg).forEach(function (r) { r.setAttribute('x', -1496); r.setAttribute('y', -1496); r.setAttribute('width', 4600); r.setAttribute('height', 3600); r.setAttribute('rx', 0); });

    var buehne = document.createElement('div'); buehne.className = 'wl-buehne';
    var scroll = panel.querySelector('.wf-scroll'); scroll.removeAttribute('tabindex'); scroll.removeAttribute('aria-label');
    panel.insertBefore(buehne, scroll); buehne.appendChild(scroll);
    var erg = document.createElement('div'); erg.className = 'wl-karte'; erg.setAttribute('aria-hidden', 'true'); buehne.appendChild(erg);

    var seite = document.createElement('div'); seite.className = 'wl-seite';
    seite.innerHTML = '<ol class="wl-schritte">' + S.map(function (s, i) {
      return '<li><button type="button"><span class="wl-nr">' + (i + 1) + '</span><span class="wl-t"><b>' + s[0] + '</b><span class="wl-s"><span>' + s[1] + '</span></span></span><i class="wl-lauf"></i></button></li>';
    }).join('') + '</ol><p class="wl-jetzt" aria-hidden="true"></p>'
      + '<div class="wl-tasten"><button type="button" class="wl-pause"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pause"/></svg><span></span></button><button type="button" class="wl-ganz" aria-pressed="false">' + L('Ganzer Ablauf', 'Whole workflow') + '</button></div>';
    panel.insertBefore(seite, buehne);
    var li = $$('li', seite), jetzt = seite.querySelector('.wl-jetzt'), bPause = seite.querySelector('.wl-pause'), bGanz = seite.querySelector('.wl-ganz');
    panel.classList.add('wl-an');
    var tipp = panel.querySelector('.wf-tipp'); if (tipp) tipp.textContent = L('Knoten antippen: Parameter als JSON', 'Tap a node: parameters as JSON');

    var DAUER = 5600, akt = -1, laeuft = !ruhig, ganz = false, sicht = false, t0 = 0, rest = 0, raf = 0;
    var cam = null, von = null, nach = null, camT = 0, puls = [], pulsT = 0;

    /* Kamera: Rahmen der Knoten in den freien Teil der Bühne legen (rechts bzw. unten liegt die Karte) */
    var ziel = function (ks, voll) {
      var W = buehne.clientWidth || 900, H = buehne.clientHeight || 560, breit = innerWidth > 760;
      if (W < 860 && !voll && ks.length > 5 && ks.indexOf('s5') > -1) ks = ks.filter(function (k) { return k !== 's1' && k !== 's5'; });   // auf schmaler Bühne näher ran
      if (W < 480 && !voll && ks.join(' ') === 'z v mg') ks = ['v', 'mg'];
      var bs = ks.map(function (k) { return kn[k].b; });
      var x0 = Math.min.apply(0, bs.map(function (b) { return b.x; })), y0 = Math.min.apply(0, bs.map(function (b) { return b.y; }));
      var x1 = Math.max.apply(0, bs.map(function (b) { return b.x + b.w; })), y1 = Math.max.apply(0, bs.map(function (b) { return b.y + b.h; }));
      var frei = voll ? { x: 20, y: 20, w: W - 40, h: H - 40 } : breit ? { x: 34, y: 40, w: W - 34 - 356, h: H - 80 } : { x: 16, y: 20, w: W - 32, h: H - 292 };
      var m = Math.min(frei.w / (x1 - x0), frei.h / (y1 - y0), voll ? 1.3 : breit ? 1.75 : 1.3);
      var cx = frei.x + frei.w / 2, cy = frei.y + frei.h / 2;
      return { x: (x0 + x1) / 2 - cx / m, y: (y0 + y1) / 2 - cy / m, w: W / m, h: H / m };
    };
    var setze = function (c) { cam = c; svg.setAttribute('viewBox', [c.x, c.y, c.w, c.h].map(function (v) { return v.toFixed(2); }).join(' ')); };
    var fahre = function (c) { if (ruhig || !cam || !sicht) { nach = null; setze(c); return; } von = cam; nach = c; camT = performance.now(); los(); };
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

    var punkt = document.createElementNS(NS, 'circle'); punkt.setAttribute('r', 4); punkt.setAttribute('class', 'wl-punkt'); punkt.style.opacity = 0; svg.appendChild(punkt);

    var zustand = function () {
      alle.forEach(function (g) { var i = kn[g.getAttribute('data-k')].i; g.classList.toggle('wl-da', !ganz && i === akt); g.classList.toggle('wl-war', !ganz && i < akt); });
      kanten.forEach(function (k) { k.p.classList.toggle('wl-da', !ganz && k.i <= akt); });
      panel.classList.toggle('wl-alles', ganz);
      li.forEach(function (l, i) { l.classList.toggle('an', i === akt && !ganz); l.classList.toggle('war', i < akt && !ganz); var b = l.firstChild; if (i === akt && !ganz) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      bGanz.setAttribute('aria-pressed', ganz ? 'true' : 'false');
      panel.classList.toggle('wl-laeuft', laeuft && !ganz);
      bPause.querySelector('use').setAttribute('href', laeuft ? '#i-pause' : '#i-play');
      bPause.querySelector('span').textContent = laeuft ? L('Anhalten', 'Pause') : L('Abspielen', 'Play');
    };
    var zeige = function (i) {
      akt = i; ganz = false; rest = 0; t0 = performance.now();
      var s = S[i]; erg.innerHTML = '<div class="wl-blatt">' + s[4] + '</div>'; jetzt.innerHTML = '<b>' + s[0] + '</b> ' + s[1];
      // Laufbalken neu starten
      var l = li[i].querySelector('.wl-lauf'); l.style.animation = 'none'; void l.offsetWidth; l.style.animation = '';
      zustand(); fahre(ziel(s[2].split(' ')));
      puls = ruhig ? [] : s[3].map(function (id) { return svg.querySelector('[id="' + pre + '-' + id + '"]'); }).filter(Boolean); pulsT = performance.now() + 250; los();
    };
    var ueberblick = function () { ganz = true; laeuft = false; puls = []; punkt.style.opacity = 0; zustand(); fahre(ziel(Object.keys(kn), true)); };

    var bild = function (n) {
      raf = 0; if (!sicht) return;
      if (nach) { var t = Math.min(1, (n - camT) / 1100), e = ease(t), c = {}; ['x', 'y', 'w', 'h'].forEach(function (k) { c[k] = von[k] + (nach[k] - von[k]) * e; }); setze(c); if (t >= 1) nach = null; }
      if (puls.length) {
        var q = (n - pulsT) / 900, j = Math.floor(q);
        if (q >= 0 && j < puls.length) { var P = puls[j], pt = P.getPointAtLength(P.getTotalLength() * ease(q - j)); punkt.setAttribute('cx', pt.x); punkt.setAttribute('cy', pt.y); punkt.style.opacity = 1; }
        else if (q >= puls.length) { puls = []; punkt.style.opacity = 0; }
      }
      if (nach || puls.length) los();
    };
    var los = function () { if (!raf && sicht) raf = requestAnimationFrame(bild); };

    // Takt: läuft nur, wenn die Bühne zu sehen ist. Der Laufbalken in CSS hält im selben Moment an.
    var uhr = null, start = function () { stopp(); if (!laeuft || ganz || !sicht) return; t0 = performance.now(); uhr = setTimeout(function () { zeige((akt + 1) % S.length); start(); }, Math.max(200, DAUER - rest)); };
    var stopp = function () { if (uhr) { clearTimeout(uhr); uhr = null; rest += performance.now() - t0; } };
    var halt = function () { stopp(); laeuft = false; zustand(); };
    panel.style.setProperty('--wl-dauer', DAUER + 'ms');

    li.forEach(function (l, i) { l.firstChild.addEventListener('click', function () { halt(); zeige(i); }); });
    bPause.addEventListener('click', function () { if (laeuft) { halt(); return; } laeuft = true; rest = 0; if (ganz || akt === S.length - 1) zeige(ganz ? 0 : akt); zustand(); start(); });
    bGanz.addEventListener('click', function () { if (ganz) { zeige(Math.max(0, akt)); return; } stopp(); ueberblick(); });
    alle.forEach(function (g) {
      g.addEventListener('click', halt);
      g.addEventListener('focus', function () { if (!g.matches(':focus-visible')) return; halt(); if (!ganz) fahre(ziel([g.getAttribute('data-k')])); });
    });

    var pruefe = function (an) { if (an === sicht) return; sicht = an; panel.classList.toggle('wl-sicht', an); if (an) { if (akt < 0) zeige(0); start(); los(); } else { stopp(); if (nach) { setze(nach); nach = null; } } };
    setze(ziel(S[0][2].split(' '))); zustand();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { pruefe(es[es.length - 1].isIntersecting); }, { threshold: .25 }).observe(buehne); else pruefe(true);
    var breite = 0; var neu = function () { if (buehne.clientWidth === breite || !buehne.clientWidth) return; breite = buehne.clientWidth; nach = null; setze(ganz ? ziel(Object.keys(kn), true) : ziel(S[Math.max(0, akt)][2].split(' '))); };
    if ('ResizeObserver' in window) new ResizeObserver(neu).observe(buehne); else addEventListener('resize', neu);
  });
})();
