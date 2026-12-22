/* Bildabgleich: nimmt die Startseite eines Kunden auf und tauscht unsere Bilder, sobald sie deutlich anders aussieht.
   Im Zweifel bleibt das alte Bild: Sperrseite, Fehler, Wartung, fehlende Bilder oder leere Aufnahme werden nie übernommen.
   Aufruf: node scripts/kundenbilder.cjs [--nur-pruefen]   (braucht playwright und sharp)
   Neuen Kunden aufnehmen: Eintrag in KUNDEN; die Bilder heißen dann assets/web/<name>-auto-… und werden so in den Seiten verlinkt. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { chromium } = require('playwright'), sharp = require('sharp');

const KUNDEN = [{ name: 'benjamin', url: 'https://juwelier-benjaminshop-wiesbaden.de/' }];
const SCHWELLE = 0.05;
const WURZEL = path.join(__dirname, '..'), WEB = path.join(WURZEL, 'assets/web');
const nurPruefen = process.argv.includes('--nur-pruefen');
const ANSICHTEN = {
  pc: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.25 },
  m: { viewport: { width: 390, height: 700 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const FORMATE = { pc: [['pc-1800', 1800, 1125], ['pc-1200', 1200, 750], ['pc-640', 640, 400], ['pc-560', 560, 350]], m: [['m-780', 780, 1400]] };

async function aufnahme(browser, url, art) {
  const ctx = await browser.newContext({ ...ANSICHTEN[art], locale: 'de-DE', reducedMotion: 'reduce' });
  const s = await ctx.newPage();
  try {
    const a = await s.goto(url, { waitUntil: 'load', timeout: 30000 });
    if (!a || a.status() !== 200) throw new Error('Antwort ' + (a && a.status()));
    if (new URL(s.url()).hostname.replace(/^www\./, '') !== new URL(url).hostname.replace(/^www\./, '')) throw new Error('Weiterleitung auf andere Adresse');
    await s.waitForTimeout(3000);
    await s.getByRole('button', { name: /^(alle )?(ablehnen|nur notwendige.*|nur erforderliche.*|nur essenzielle.*)$/i }).first().click({ timeout: 1500 }).catch(() => {});
    await s.waitForTimeout(3500);
    const z = await s.evaluate(() => {
      const da = (e) => { const r = e.getBoundingClientRect(); return r.width > 8 && r.height > 8 && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0; };
      return {
        titel: document.title, text: document.body.innerText.trim(),
        kaputt: [...document.images].filter((i) => da(i) && (!i.complete || !i.naturalWidth)).length,
        css: [...document.styleSheets].length + document.querySelectorAll('style').length,
      };
    });
    if (/security checkpoint|just a moment|access denied/i.test(z.titel)) throw new Error('Sperrseite');
    if (/wartungsarbeiten|wartungsmodus|maintenance|coming soon|demnächst verfügbar|bald verfügbar|under construction/i.test(z.titel + ' ' + z.text.slice(0, 600))) throw new Error('Wartungsseite');
    if (z.text.length < 200) throw new Error('fast leere Seite');
    if (z.kaputt) throw new Error(z.kaputt + ' sichtbare Bilder nicht geladen');
    if (!z.css) throw new Error('ohne Gestaltung geladen');
    const bild = await s.screenshot({ type: 'png' });
    const { channels } = await sharp(bild).greyscale().stats();
    if (channels[0].stdev < 12) throw new Error('fast einfarbige Aufnahme');
    return bild;
  } finally { await ctx.close(); }
}

const klein = (b) => sharp(b).removeAlpha().greyscale().resize(48, 48, { fit: 'fill' }).raw().toBuffer();
async function abstand(a, b) {
  const [x, y] = await Promise.all([klein(a), klein(b)]);
  let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i]);
  return s / x.length / 255;
}

async function kunde(browser, k) {
  const neu = {};
  for (const art of ['pc', 'm']) neu[art] = await aufnahme(browser, k.url, art);
  const da = fs.readdirSync(WEB), alt = (f) => da.find((n) => new RegExp(`^${k.name}-auto-${f}-[0-9a-f]{8}\\.webp$`).test(n));
  let groesst = 0;
  for (const [art, f] of [['pc', 'pc-1800'], ['m', 'm-780']]) groesst = Math.max(groesst, alt(f) ? await abstand(neu[art], path.join(WEB, alt(f))) : 1);
  console.log(`${k.name}: Unterschied ${(groesst * 100).toFixed(1)} %`);
  if (groesst < SCHWELLE) return false;
  if (nurPruefen) {
    fs.mkdirSync(path.join(WURZEL, 'aufnahmen'), { recursive: true });
    for (const art of ['pc', 'm']) fs.writeFileSync(path.join(WURZEL, 'aufnahmen', `${k.name}-${art}.png`), neu[art]);
    console.log(`${k.name}: würde jetzt getauscht`); return false; }
  const tausch = [], weg = [];
  for (const art of ['pc', 'm']) for (const [f, w, h] of FORMATE[art]) {
    const d = await sharp(neu[art]).resize(w, h, { fit: 'cover', position: 'top' }).webp({ quality: 82 }).toBuffer();
    // neuer Dateiname, weil Bilder ein Jahr im Browser gespeichert bleiben
    const n = `${k.name}-auto-${f}-${crypto.createHash('sha1').update(d).digest('hex').slice(0, 8)}.webp`;
    fs.writeFileSync(path.join(WEB, n), d);
    tausch.push([new RegExp(`${k.name}-auto-${f}-[0-9a-f]{8}\\.webp`, 'g'), n]);
    if (alt(f) && alt(f) !== n) weg.push(alt(f));
  }
  for (const h of fs.readdirSync(WURZEL).filter((n) => n.endsWith('.html'))) {
    const p = path.join(WURZEL, h), t = fs.readFileSync(p, 'utf8'), u = tausch.reduce((x, [r, n]) => x.replace(r, n), t);
    if (u !== t) fs.writeFileSync(p, u);
  }
  weg.forEach((n) => fs.unlinkSync(path.join(WEB, n)));
  console.log(`${k.name}: Bilder getauscht`);
  return true;
}

(async () => {
  const browser = await chromium.launch();
  let fehler = 0;
  for (const k of KUNDEN) {
    try { await kunde(browser, k); }
    catch (e) { fehler++; console.log(`::warning::${k.name}: altes Bild bleibt (${String(e.message).split('\n')[0]})`); }
  }
  await browser.close();
  process.exitCode = fehler ? 3 : 0;
})();
