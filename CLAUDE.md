# Finanzapp: Briefing für Claude Code

## Ziel
Private Finanz-App für eine einzige Person. Einnahmen und Ausgaben werden
manuell erfasst (keine Bankanbindung). Funktionen: mehrere Konten, Budgets,
Prognose bis 2050. Läuft als PWA auf Windows-PC und Android-Handy.
Oberfläche auf Deutsch, Währung Euro, deutsches Datums- und Zahlenformat.

## Aktueller Stand
- Alle Grundfunktionen sind fertig und online (GitHub Pages); seitdem Verbesserungsrunden auf Wunsch.
- Letzte Entscheidung: D294, Cache-Version in sw.js: finanzapp-v186, Datenmodell-Version 36.
- Hausfinanzierung (D265) in 6 Schritten: Schritt 1 (Annuitätendarlehen), 2 (Bauspardarlehen, Klammer „Haus“, D269) und 3+4 (Bausparvertrag Ansparphase, Zwischenfinanzierung, D270) fertig, dazu vorzeitige Ablösung des Bauspardarlehens (D271); jeden weiteren Schritt vorher mit dem Nutzer besprechen.
- Tests mit `npm test`, alle grün. `tests/wegweiser.test.js` prüft, ob diese Zeile, der Wegweiser in DECISIONS.md und sw.js zum Code passen.
- Vom Nutzer am echten Handy geprüft (30.12.2026): Monatswechsel per Wischen (D200), Zurück-Taste (D176), Tempo mit vielen Daten, Auslagen/Aufrunden/Ausgleich auch zwischen zwei Geräten (D214–D216).

## Arbeitsweise (wichtig)
- Nur umsetzen, was der Nutzer verlangt; nichts ungefragt vorbauen.
- Der Nutzer hat wenig Programmiererfahrung. Erkläre Entscheidungen kurz in
  einfachen Worten und sage, wie man das Ergebnis testet.
- Verwende ausschließlich erfundene Testdaten. Keine echten Kontodaten, keine
  Zugangsdaten im Code oder im Repository.
- Nach jeder Änderung: kurze Zusammenfassung, was funktioniert, was nicht.
- Bei Unklarheit nachfragen, nicht raten.
- Details zu Datenmodell, Oberfläche und Rechenlogik stehen in SPEC.md – nur bei Bedarf lesen.
- DECISIONS.md nur lesen, wenn eine konkrete D-Nummer gebraucht wird (gezielt suchen, nicht ganz lesen).
  Der Abschnitt „Was gilt aktuell“ (erste ~60 Zeilen) fasst zusammen, was spätere Einträge aufgehoben haben.
- Sparsam lesen: erst die Dateiliste unten nutzen, dann mit Grep gezielt suchen. Dateien über 25 KB
  (style.css; views: annahmen, finanzierung, stammdaten, uebersicht, buchung-dialog, energie, vertraege, auswertung-analyse;
  js: finanzierung, prognose, auswertung, sync/abgleich, annahmen, buchungen, testdaten) nur ausschnittweise lesen. README.md ist eine Anleitung für den Nutzer, nicht lesen.
- Bei jeder neuen D-Nummer: Eintrag in DECISIONS.md, dort „Was gilt aktuell“ (Stand-Zeile, ggf. Liste) und die Zeile oben mitpflegen.

## Technik-Rahmen
- PWA, installierbar auf Android, läuft auch im Browser unter Windows
- Statisches Hosting (GitHub Pages): nur Programmcode, keine Finanzdaten
- Daten: eine JSON-Datendatei im Google Drive des Nutzers; Belege als Dateien in einem Drive-Ordner
- Die App arbeitet lokal (IndexedDB) und gleicht beim Start und beim Speichern mit Drive ab.
- Das Datenmodell hat eine Versionsnummer; ältere Stände werden beim Laden automatisch migriert.

## Unverletzliche Regeln
- Bei Konflikten (beide Geräte geändert) MUSS die App nachfragen und darf nie still überschreiben.
- Die App schlägt nur vor (Budgethinweise, Erkennung, Preisänderung …); geändert wird erst nach einem Klick.
- Umbuchungen zählen in Auswertungen NIE als Einnahme oder Ausgabe; offene Auslagen und Rückzahlungen auch nicht (D214, `zaehltCent`).
- Nur absolute Werte: keine Prozentsteigerungen, keine Inflation. Einzige Ausnahme: Zinssätze aus Verträgen (Sollzins, Guthabenzins; D265, D270).
- Zukunftsmonate werden bei jedem Öffnen berechnet, nie gespeichert.
- Geplante Einmalbuchungen werden bei Eingang der echten Buchung erledigt, nie doppelt gezählt.
- Gelöschte Buchungen kommen zuerst in den Papierkorb.
- Budgets gelten je Hauptkategorie und Konto; Projektausgaben zählen nicht gegen Budgets.

## Wo liegt was
- `index.html`, `css/style.css` (Design Dark/Hell), `manifest.webmanifest`, `sw.js` (Offline-Cache: bei jeder Änderung CACHE hochzählen, neue Dateien eintragen)
- `server.js` (lokaler Server, `npm start`), `tools/` (fake-drive für Abgleich-Tests, Icons erzeugen), `tests/` (Tests der reinen Funktionen)
- **Start und Grundlagen** (`js/`): `app.js` Start, Tabs · `theme.js` Hell/Dunkel vor dem Zeichnen · `db.js` IndexedDB mit Zwischenspeicher ·
  `migrationen.js` Datenmodell-Version und Migrationen · `startdaten.js` Start-Kategorien · `testdaten.js` erfundene Testdaten (nur localhost) ·
  `dom.js` `h()`-Helfer · `ui.js` Dialoge, Rückfragen, Meldungen, Umschalter, Wischgeste · `format.js` Euro/Datum deutsch · `farben.js` Kategorie- und Kontofarben
- **Rechnen** (`js/`): `rechnen.js` Kontostände, Monatsübersicht, `zaehltCent` · `prognose.js` Monatsprognose, Budgethinweise, Zeitleiste bis 2050 ·
  `termine.js` Datums-Helfer, Termine wiederkehrender Buchungen · `budgets.js` Budgets je Kategorie/Konto, Vorschlag · `jahresbudget.js` Jahresbudget-Tranchen (D90) ·
  `annahmen.js` Budgets, wiederkehrende/geplante Buchungen, Projekte bauen, Einstellungen · `auswertung.js` Filtern, Sortieren, Summen für Auswertungen ·
  `dashboard.js` Zahlen fürs Dashboard (D287) · `rueckblick.js` Rückblick 6 Monate/Jahr · `finanzierung.js` Kredite, Bausparvertrag, Zwischenfinanzierung, Belastung (D265–D283)
- **Buchungen und Daten** (`js/`): `buchungen.js` Buchungen, Umbuchungen, Papierkorb, Aufrunden (D215), Ausgleich (D216), mehrere ändern ·
  `auslagen.js` Auslagen/Rückzahlungen (D214) · `konten.js` Kontoreihenfolge · `kategorien.js` Unterkategorien verschieben/zusammenführen ·
  `empfaenger.js` Empfänger vereinheitlichen · `relevant.js` Relevante Ausgaben · `vertraege.js` Verträge, Laufzeit, Kündigung · `energie.js` Abschlagsrechner Strom/Gas ·
  `monatsnotizen.js` Monatsnotiz · `suche.js` Lupe (Suche über alles) · `belegliste.js` Belege-Übersicht · `archiv.js` alte Jahre archivieren ·
  `export.js` CSV · `datensicherung.js` Backup-Vorschau · `verschluesselung.js` Sicherungsdatei mit Passwort
- **Hinweise ohne KI** (`js/`): `erkennung.js` wiederkehrende Zahlungen, „↑ hoch“, Kategorie aus Notiz, Preisänderung · `abstimmhilfe.js` ·
  `abschluss.js` Monatsabschluss · `jahreswechsel.js` Jahreswechsel-Check · `checkliste.js` Punkte abhaken, erledigt, wieder öffnen (D294)
- **Login**: `login.js` Passwort-Regeln · `sperre.js` Passwort/Passkey · `views/sperre-ui.js` Anmeldebildschirm
- **Drive** (`js/sync/`): `abgleich.js` Abgleich mit Konfliktabfrage, Backups, Archiv · `drive.js` Drive-Zugriff · `zusammenfuehren.js` zwei Stände zusammenführen
- **Ansichten** (`js/views/`):
  - Übersicht: `uebersicht.js` (Konten, Monatsansicht) · `kennzahlen.js` (Gesamtstand, „Zu erledigen“, „Noch erwartet“, D288) · `erkennung.js` (Hinweise oben) ·
    `zeitleiste.js` · `posten-dialog.js` (Zukunftsposten ändern) · `verlauf-grafik.js` (Kontokopf) · `monatsnotiz.js`
  - Auswertungen: `alle-buchungen.js` (Umschalter, Liste) · `dashboard.js` (D287) · `auswertung-zustand.js` · `auswertung-filter.js` · `auswertung-analyse.js` · `rueckblick.js` ·
    `auswahl-aendern.js` (mehrere ändern) · `belege.js` (Belege an Buchungen und Übersicht)
  - Projekte: `projekte.js` · `relevant.js` · `auslagen.js` · `finanzierung.js` (Kredite, D265)
  - Annahmen: `annahmen.js` (Budgets, Wiederkehrende, Geplante) · `vertraege.js` · `energie.js`
  - Stammdaten: `stammdaten.js` · `empfaenger.js` · `drive-bereich.js` (Drive, Export, Archiv)
  - Übergreifend: `buchung-dialog.js` (Erfassen/Bearbeiten) · `teile-anzeige.js` (aufgeteilte Buchungen, D263) · `wisch-buchung.js` ·
    `suche.js` (Lupe) · `sync-dialoge.js` (Rückfragen beim Abgleich, Wolke)
- `SPEC.md` – fachliche Details; `DECISIONS.md` – alle Entscheidungen (D-Nummern); `README.md` – Anleitung für den Nutzer

## Komfort und Sicherheit
- Schnellerfassung: Betrag, Kategorie, fertig. Datum Standard heute, Konto zuletzt benutzt.
- Hinweise aus eigenen Buchungen, ohne KI (Erkennung, Ausreißer, Abstimmhilfe, Monatsabschluss, Jahreswechsel)
- Belege per Kamera oder „Teilen“, Bilder beim Hochladen verkleinern
- Backup bei jedem Speichern (letzte 30 Stände), Export CSV, Sicherungsdatei wahlweise mit Passwort
- App-Login: Pflicht-Passwort für alle Geräte (über Drive abgeglichen), je Gerät Passkey möglich
- Dark- und Hell-Modus, Schriftgröße je Gerät; schlichtes, modernes Design

## Nicht im Umfang (nicht von selbst einbauen)
Mehrbenutzer, andere Währungen, Bankimport, KI-Funktionen,
Inflation/Prozentsteigerungen.
