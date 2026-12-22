# yourflowstate.de

**Stand 06.12.2026: Relaunch Version G (Tech).** Die Seiten werden in `C:\Users\maykt\flowstate-agentur-v7\` gebaut (`py -I _tools/build.py`). Für ein Update die fertigen Dateien von dort hierher kopieren (`*.html`, `assets/`, `css/`, `js/`, `favicon.ico`, `robots.txt`, `sitemap.xml`), in allen HTML-Dateien den Versionsstempel `?v=` hochzählen (IONOS cached CSS/JS ein Jahr), committen und auf `main` pushen. Die GitHub Action spiegelt per SFTP auf IONOS. Rückweg zur alten Seite: Commit `5e2c5ec`. `api/` und `vercel.json` gehören zum getrennten Vercel-Projekt der alten Chat-API.

**19.12.2026: Alle-Geräte-Fixes direkt hier im Repo gemacht** (nicht im Build-Ordner `flowstate-agentur-v7`). Vor dem nächsten Kopieren aus dem Build-Ordner diese Änderungen dorthin übernehmen, sonst werden sie überschrieben: Block „Geräte-Feinschliff“ am Ende von `css/styles.css`, `vh`/`svh` → `calc(var(--vu, 1svh) * N)` und Hover-Regeln in `@media (hover: hover)` in `css/styles.css`, `--vu`-Messung in `js/boot.js`, Safe-Area/Querformat im Banner-CSS von `js/consent.js`. Asset-Version `v=20261219a`.

**22.12.2026: Direkt hier im Repo geändert** (vor dem nächsten Build in den Build-Ordner übernehmen, sonst wird es überschrieben). Asset-Version `v=20261222a`.
- Partnerwand (`index.html`): Eis Kunst, IOKI FU, Pilavci samt `assets/logos/eis-kunst-g2.webp`, `iokifu-g2.webp`, `pilavci-g2.webp`
- Globus: sieben neue Punkte (Eis Kunst 2×, IOKI FU, Pilavci, MorBERRY Mainz, Bad Homburg, Mannheim), Zahlen im `aria-label`, Ortsnamen in `js/main.js`. Bad Homburg liegt auf dem Laden in der Louisenstraße (OpenStreetMap), Mannheim grob in der Innenstadt, bis die Adresse feststeht.
- Strukturierte Firmendaten (JSON-LD) im `<head>` von `index.html`
- Barrierefreiheit: `--on-3` heller, Tabelle in `arbeitsweise.html` mit Zeilen (`.vgl-z`), Bildleisten `.screens` per Tastatur bedienbar
- Ungenutzter Globus-Modus „standorte“ aus `js/main.js` entfernt

**22.12.2026, Feinschliff (Asset-Version `v=20261222c`), ebenfalls nur hier im Repo.** Betrifft fast alle Seiten. Vor dem nächsten Build komplett in den Build-Ordner übernehmen, am sichersten alle Dateien aus dem Repo dorthin kopieren.
- `css/styles.css`: Block „Feinschliff 22.12.2026“ am Ende, dazu einzelne Regeln weiter oben
- `js/main.js`: Formular meldet ehrlich, wenn keine Bestätigung kommt; Thema per `?thema=`; Menüs per Tastatur; Schaubilder und Diagramme auf Englisch
- `.htaccess`: Adressen mit Schrägstrich am Ende leiten weiter. Nach dem Livegang `/projekte` und `/projekte/` auf IONOS prüfen

**22.12.2026, neue Gestaltung (Asset-Version `v=20261222f`), ebenfalls nur hier im Repo.** Vor dem nächsten Build alle Dateien aus dem Repo in den Build-Ordner übernehmen.
- Workflows als Vorführung in fünf Schritten: `js/workflows.js` (Startseite, AI-Lösungen), CSS-Block „Workflows als Vorführung“
- Startseite: `js/ausbau-1.js`, `assets/x1/`, CSS-Block „Ausbau 1“
- Websites, Projekte, E-Commerce, Wallet: `js/ausbau-2.js`, `assets/web/*-pc-640-g2.webp`, CSS-Block „Ausbau 2“
- AI-Lösungen, Individualsoftware, Arbeitsweise, Sicherheit, Kontakt: `js/ausbau-3.js`, CSS-Block „Ausbau 3“
- Keine Preise mehr auf der Seite
- Partnerwand: Pizzeria 592 (`assets/logos/pizzeria-592-g2.webp`). Wand hat jetzt 29 Logos plus „Alle Projekte“, also 30 Felder
- Wallet-Seite: oben wieder der Kartenfächer

---

# Flow State Website

Premium-Webdesign + AI-Lösungen — Single-Page-Site mit kinetic Editorial Hero, Word-Morph-Section, Tilted Laptop-Showcase, Bento-Metrics mit animiertem Trading-Chart, Sticky-pinned Process-Walk und Tilted Phone-Showcase.

**Stack:** Vanilla HTML / CSS / JavaScript. Kein Build-Step. Kein Framework. Direkt deploybar auf Vercel, Netlify oder jeden statischen Host.

---

## Lokal entwickeln

Einfach `index.html` im Browser öffnen reicht für die meisten Sektionen.

Wenn du `file://` Probleme bekommst (Frame-Sequenzen laden nicht):

```bash
# Mit Python (3.x):
python -m http.server 8766

# Mit Node:
npx serve -p 8766

# Oder das mitgelieferte Mini-Server-Script:
node .qa-serve.js
```

Dann im Browser: `http://localhost:8766`

> Hinweis: `.qa-serve.js` ist im `.gitignore` und wird nicht mit gepusht — falls du es brauchst, kopier es manuell oder benutze `npx serve`.

---

## Datei-Struktur

```
flowstate-zeta/
├── index.html              # Markup, alle Sektionen inline
├── style.css               # Komplettes Design-System + alle Sektionen-Styles
├── script.js               # Animationen, Scroll-3D, Preloader, Cursor-Light, Marquee
├── README.md
├── .gitignore
└── assets/
    ├── logo.webp           # Brand-Mark
    ├── btn1.png            # Button-Background (legacy, wird nicht mehr genutzt)
    ├── btn2.png
    ├── showcase-laptop.jpg # Customer-Site für Tilted-Laptop-Showcase
    ├── showcase-laptop-2.jpg
    ├── showcase-laptop-3.jpg
    ├── hero-frames/        # 71 WebP-Frames für ältere Hero-Animation (deaktiviert in v4)
    │   └── frame-001.webp ... frame-071.webp
    └── card-frames/        # 43 WebP-Frames für Services-Stage scroll-driven canvas
        └── frame-001.webp ... frame-043.webp
```

---

## Sektionen (in Scroll-Reihenfolge)

1. **Preloader** — Loading-Bar mit Shimmer, fadet aus nach 1.7s, triggert Hero-Cascade
2. **Hero v4** — USP-first: „Erst überzeugen. Dann bezahlen." mit Aurora-Background, Cursor-Light, Trust-Marquee
3. **Word-Morph** — Sticky-pinned 400vh, „Wir bauen [Webseiten/AI/Auto/Brand] die wirklich funktionieren." mit Icon-Glyph swap
4. **Risk-Free** — Sticky-pinned 200vh, 3-Step-USP mit scroll-tied Step-Emphasis
5. **Showcase** — Tilted Laptop-Mockup mit echtem Kunden-Build + scroll-tied 3D-Unfold
6. **Metrics-Bento** — 5 Cards: Performance, AI-Chat, Auffindbarkeit-Chart, Time-to-Launch, Reviews
7. **Process** — Sticky-pinned 360vh 4-Phasen 3D-Phase-Walk
8. **Phone-Showcase** — Tilted iPhone-Mockup mit scroll-tied straighten + Mobile-First-Pitch
9. **Team** — 2 Founder & Owner Cards (Benet + Adrian)
10. **Kontakt** — Contact-Card mit gradient Border-Pulse + Email/Tel-Items + Mailto-CTA
11. **Footer** — Logo + Nav + Legal

---

## Deploy

### Vercel (empfohlen)

```bash
npx vercel --prod
```

Oder via Vercel-Dashboard: GitHub-Repo verbinden → Auto-Deploy bei jedem Push.

### Netlify

```bash
npx netlify deploy --prod --dir=.
```

### Generisch (ohne Build)

Einfach den ganzen Ordner auf einen statischen Host hochladen. Keine Build-Befehle nötig.

---

## Tech-Notes

- **Animationen:** Pure CSS (transitions + keyframes) für die meisten; einzelne rAF-Loops im JS für scroll-driven 3D-Effekte. Kein GSAP, kein Framer-Motion.
- **3D-Scroll-Engine:** Single rAF in `script.js` (Sektion „SCROLL-3D ENGINE") steuert via CSS-Variablen Laptop-Unfold, Phone-Tilt, Bento-Cards-Entrance, Hero-F-Logo-Y-Rotation und Background-Parallax. Viewport-aware — pausiert wenn Section nicht sichtbar.
- **Performance:** WebP-Frames preloaded für scroll-driven Canvas (Services-Stage). `prefers-reduced-motion` wird global respektiert.
- **A11y:** Skip-Link, semantisches HTML, `aria-label` auf interaktiven Elementen, `prefers-reduced-motion` killt Animations + Marquee.

---

## Branding

- **Brand-Name:** Flow State
- **Founder & Owner:** Benet Tilinski + Adrian Pötzinger
- **Lead Developer:** Damian Braun
- **Email:** info@flowstatehq.de
- **Telefon:** +49 178 1868874
- **Standort:** Deutschland

---

## License

Privat — © Flow State. All rights reserved.

## Automatischer Bildabgleich

`.github/workflows/kundenbilder.yml` nimmt jede Nacht die Startseite der Kunden aus `scripts/kundenbilder.cjs` auf (zurzeit Juwelier Benjamin). Sieht sie deutlich anders aus, werden die Bilder `assets/web/<name>-auto-*` getauscht und die Seite neu veröffentlicht. Bei Sperrseite, Wartung oder fehlenden Bildern bleibt das alte Bild.
