# CLAUDE.md – TPB-Schlagwerk-Disposition (öffentlich, GitHub Pages)

Instrumentenübersicht / Schlagwerk-Planer unter https://thephilharmonicbrass.github.io/TPB-Schlagwerk-Disposition/ (ab dem Umzug C1 in die Organisation; bis dahin https://leouli23.github.io/TPB-Schlagwerk-Disposition/, danach dort nur noch eine Weiterleitung; früher „Untertitel-Studio“), eine Seite (`index.html`, Skript `schlagwerk.js`, Gestaltung `schlagwerk.css`), in der TPB-App als Werkzeug eingebettet. Speichert nur im Gerät (localStorage `tpb_instrumente_v1`), kein Login, keine Datenbank. Sicherheitsregeln: `SICHERHEIT.md` – vor jeder Änderung lesen.

## Prüfung

Bei jedem Pull Request läuft „Release Prüfung“: Gitleaks (`.gitleaks.toml`), Schutzkopf (`.github/pruefung/schutzkopf.js`) und Browser-Prüfung (`.github/pruefung/schlagwerk-test.js`, 35 Prüfungen: alle Bedienelemente ohne Verstoß gegen den Schutzkopf, eingeschleuster Code läuft nicht, PDF, 320 bis 390 px ohne seitliches Scrollen, F-013). Von Hand: `node .github/pruefung/schlagwerk-test.js` (Playwright 1.56.1).

## Regeln

- Änderungen nur nach Leos Go als Pull Request auf eigenem Branch; Leo mergt, Claude mergt nie.
- Keine Geheimwerte, keine personenbezogenen Daten in diesem öffentlichen Repository.
- Schutzkopf (Content Security Policy als `<meta http-equiv>`, Härtungsplan B2): Skript und Gestaltung nur als eigene Dateien; kein Inline-Skript, kein `<style>`, keine `style=`- oder `on…=`-Attribute, auch nicht in HTML-Bausteinen im Skript (Bedienung über `data-a`/`data-k` und einen Zuhörer je Liste, Farben über Klassen).
- Schriften (Inter, Space Grotesk) aus `schrift/`, jsPDF aus `bibliothek/`, jeweils mit Lizenzdatei; nie von Google Fonts oder CDNs laden (wie F-032). Die Prüfung schlägt fehl, wenn index.html eine fremde Adresse lädt.
- Gedächtnis-Dokumente schreibt nur der App-Chat (siehe CLAUDE.md der TPB-App).
