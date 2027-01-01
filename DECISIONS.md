# Technische Entscheidungen

Hier steht jede wichtige technische Entscheidung mit Begründung, damit spätere
Etappen darauf aufbauen und nichts neu erfunden wird. Neue Einträge unten anhängen.
Wird eine Entscheidung geändert, den alten Eintrag nicht löschen, sondern als
„ersetzt durch Dxx“ markieren.

---

## Was gilt aktuell

Kurzer Wegweiser, weil viele spätere Einträge frühere aufheben. Maßgeblich bleibt der jeweils letzte Eintrag.
Bei jeder neuen D-Nummer hier mitpflegen; der Test `tests/wegweiser.test.js` prüft die Stand-Zeile (D236).

**Stand:** D295 · Datenmodell 37 · DB-Struktur 14 · Cache finanzapp-v187

**Wieder ausgebaut – nicht mehr im Code:**
- Szenarien „Was wäre wenn“ → ersetzt durch Projekte (D51)
- Kategorie-Kacheln und Kacheln „Einnahmen/Ausgaben des Monats“ in der Übersicht (D75, D78, D115)
- Sparziele (D157 → D158)
- „Frei verfügbar“ und „Kann ich mir das leisten?“ (D163 → D169)
- Steuer-Paket mit Steuerthema, Liste und Belege-ZIP (D167 → D169)
- Vorlagen für häufige Buchungen (D104 → D172)
- Klappbereiche in den Stammdaten (D154 → D160), „Alles löschen und neu beginnen“ ist ausgeblendet (D140)
- Abstimm-Erinnerung nach 10 Tagen (D145 → D236), dafür gibt es den Monatsabschluss (D206)
- Notfall-Mappe (D168 → D236) und Preisentwicklung im Vertrag (D166 → D236)
- Logos (Bank, Empfänger) dauerhaft nicht – Konten haben stattdessen Farben (D228, D236)
- Bereich „Einnahmen und Ausgaben“ in der Analyse (D237 → D240); als Diagramm steht das jetzt im Dashboard (D287)
- Eigener Hinweis „Zählerstände ablesen“ (D233 → D238) und Archiv-Erinnerung (D185 → D239)

**Aufbau der Oberfläche:**
- Menü: am PC (ab 1024 px) links an der Seite, am Handy unten mit „+“ in der Mitte, Stammdaten oben rechts; kein schwebender Plus-Knopf mehr (D289)
- Seitenüberschriften gibt es nicht im Inhalt (D160); am Handy steht der Name des Tabs in der Kopfzeile (D289, ersetzt D164)
- Übersicht: Gesamtstand groß mit tiefstem Stand der nächsten 12 Monate, alle Hinweise in „Zu erledigen“, am PC zwei Spalten (D288)
- Haupt-Tab **Auswertungen** (bis D240 „Alle Buchungen“, intern weiter `buchungen`): Dashboard · Liste · Analyse · Rückblick · Belege (D179, D191, D240, D287); Analyse mit „Drucken / PDF“ (D237); Rückblick wieder wie D156, jetzt als Umschalter statt Dialog (D240), mit 6 Monate · Jahr (D241, „Monat“ mit D244 ausgebaut) und Spalten untereinander (D241), Ø der 6 Vormonate mit Pfeil und Buchungen per Antippen (D242), diese drucken oder als CSV (D243)
- Auswertungen: Umschalter ganz oben, Filter eingeklappt hinter einem Knopf und nur bei Liste und Analyse; Dashboard mit eigenem Monat und Konto (D287)
- Projekte: Umschalter Finanzierung · Projekte · Relevante Ausgaben · Auslagen (D153, D161, D191, D214, D265)
- Annahmen: Umschalter Budgets · Wiederkehrende · Verträge · Energie · Geplante (D160, D191, D193, D233)
- Die Untertabs (Projekte, Annahmen, Stammdaten) bleiben beim Scrollen oben fixiert (D193)
- Bei jedem neuen Einstieg in einen Tab ist der erste Umschalter offen (Übersicht: „Alle Konten“, Auswertungen: Dashboard, D287); die Wahl gilt nur, solange man im Tab bleibt (D266)
- Stammdaten: Umschalter Konten · Kategorien · Empfänger · Daten & Sicherheit · Papierkorb · Einstellungen (D180, D205, D236)
- Übersicht: Monat per Wischen wechseln (D200); Wolke oben zeigt den letzten Drive-Abgleich (D202); Google-Anmeldung direkt nach dem App-Login (D290) mit gemerktem Konto (D291)
- Buchungen wischen: rechts = Papierkorb, links = Kopie (D211, am Handy bestätigt); Sicherungsdatei wahlweise mit Passwort (D212)
- Auslagen mit Rückzahlung (D214); automatisches Aufrunden auf volle Euro aufs Sparkonto (D215); PayPal-Ausgaben automatisch vom Girokonto ausgleichen (D216)
- Verträge: Laufzeit als Mindestlaufzeit oder Enddatum, Vertrag aus wiederkehrender Buchung anlegen (D219–D226); gekoppelte wiederkehrende Umbuchung (D227)
- Konto-Farben: Kontoname als farbiges Etikett (D228–D232)
- Abschlagsrechner Strom/Gas mit Zählerständen, Zählerwechsel und Trendpfeil (D233–D235)
- Scrollbare Leisten behalten ihre Position (D171); „+“-Knöpfe überall im blauen Stil (D161)
- Auswertungen → Liste → „Auswählen“: Kategorie, Konto oder Papierkorb für mehrere Buchungen auf einmal (D260)
- Sonderausgaben: Häkchen an der Buchung; Dashboard, Liste, Analyse und Rückblick mit, ohne oder nur Sonderausgaben (D295)
- Lupe versteht Betragsvergleiche „> 100“, „< 20“, „50-100“ (D261)
- Wiederkehrende Ausgaben: Schalter „Zählt gegen Budget“ (D262)
- Ausgaben auf mehrere Kategorien aufteilen: eine Zeile mit ✂ zum Aufklappen, intern ein Datensatz je Teil (D263)
- Hausfinanzierung, Schritt 1: Annuitätendarlehen mit Tilgungsplan unter Projekte → Finanzierung; Sollzins aus dem Vertrag ist die einzige erlaubte Prozentzahl (D265); ein Stand gilt genau an seinem Datum (D267); Restschuld heute tagesgenau (D268)
- Hausfinanzierung, Schritt 2: Bauspardarlehen (bis abbezahlt, Jahresentgelt, Zulage), Klammer „Finanzierung“ wie „Haus“ mit Gesamtsummen, Vorschlag „Ende der Rate eintragen“ (D269)
- Hausfinanzierung, Schritt 3+4: Bausparvertrag (Ansparphase mit Guthabenzins → Bauspardarlehen) und Zwischenfinanzierung (Betrag = Restschuld des Kredits, nur Zinsen, Differenz bei Ablösung automatisch als geplante Ausgabe); Vertragszinsen inkl. Guthabenzins sind die erlaubten Prozentzahlen (D270)
- Vorzeitige Ablösung des Bauspardarlehens (Bausparvertrag): nach der Rate des Monats die Restschuld als berechnete Einmalzahlung in der Prognose, Konto/Kategorie wählbar; Rate endet per Vorschlag (D271)
- Kein Vorschlag „Sparrate endet mit der Zuteilung“, wenn dieselbe wiederkehrende Buchung danach als Darlehensrate weiterläuft (D272)
- Hinweis beim Kredit, wenn im letzten Monat der Laufzeit keine Rate mehr kommt; Vorschlag „Ende der Rate“ sucht bis Ende des letzten Monats (D273)
- Aufgeklappte Bausteine zeigen nur die Kennzahlen (Darlehen: Restschuld heute, Abbezahlt bzw. Restschuld am Laufzeitende; Bausparvertrag: Guthaben heute/bei Zuteilung, Bauspardarlehen, Ablösung, Abbezahlt) plus Hinweise und Vorschläge (D274)
- Kopfzeile der Bausteine nur mit Name und aktuellem Stand (auch Zwischenfinanzierung, vor Beginn 0 €); Abstand nach dem Aufklappen (D275)
- Zinsen der Zwischenfinanzierung berechnet die App (Betrag × Sollzins ÷ 12) und trägt sie am Monatsletzten in die Prognose ein; keine wiederkehrende Zinszahlung mehr (D276)
- Zwischenfinanzierung: Sondertilgungen (wiederkehrende Buchungen) senken Restschuld, Zinsen und Differenz; Angaben nur Betrag, Zeitraum, Ablösung, Differenz, darunter die Monatstabelle (D277)
- Wiederkehrende Zahlungen im Baustein-Dialog per Suchfeld wählen; gewählte stehen darüber mit × (D278)
- Reihenfolge der Bausteine per ▲/▼ (innerhalb der Finanzierung); Umschalter „Bausteine · Belastung“ mit monatlicher Belastung aller Bausteine (D279)
- Pflicht-Kürzel je Baustein (≤ 6 Zeichen, eindeutig) als Spaltenkopf der Belastung; Belastung im Gruppenkopf = Belastungsliste; ▲/▼ ganz rechts, Gruppenkopf rechtsbündig (D280)
- Kürzel bis 10 Zeichen; Gruppenkopf ohne Anzahl; ▲/▼ vor den Beträgen (gleich ausgerichtet), Beträge ganz rechts (D281)
- Restschuld und Belastung mit Minus in Ausgabenfarbe wie negative Kontostände; Guthaben positiv (D282); im Tilgungsplan auch Rate, Zins und Restschuld mit Minus (D283)

**Schlaue Hinweise ohne KI:** erkannte wiederkehrende Zahlungen, „↑ hoch“-Marke, Kategorie aus Notiz (D182–D184); Preisänderung, Abstimmhilfe, Monatsabschluss (D203, D204, D206); „↑ hoch“ per Antippen bestätigen (D186); Kategoriefarbe als schmaler Balken (D187); Zählerstände als Punkt im Monatsabschluss, der schon am Monatsletzten erscheint (D238); Jahreswechsel-Check 15.12.–31.01. (D239); in beiden Listen Punkte einzeln abhaken (D294) und nach „erledigt“ wieder öffnen (D293). KI bleibt außen vor.

**Datenstand:** Alte Schubladen (werden geleert): szenarien, sparziele, vorlagen.
Sammlungen: konten, kategorien, buchungen, abstimmungen, budgets, wiederkehrend, hinweise, einstellungen, geplant,
projekte, archive, relevant, vertraege, monatsnotizen, zaehler, finanzierungen.

**Code-Aufteilung (D258):** Termine/Datums-Helfer in `termine.js`, Budgets in `budgets.js` (beide über `prognose.js` weitergereicht);
Tab Auswertungen in `alle-buchungen.js` (Liste) + `auswertung-zustand.js`, `auswertung-filter.js`, `auswertung-analyse.js`.
Der Drive-Abgleich wird mit nachgebautem Drive getestet (`tests/abgleich-konflikte.test.js`, D259).

---

## D01 – Reines HTML/CSS/JavaScript, kein Framework, kein Build-Schritt
*Etappe 1*

- Die App besteht aus normalen Dateien, die der Browser direkt ausführt
  (JavaScript-Module mit `import`/`export`).
- **Warum:** Der Nutzer hat wenig Programmiererfahrung. Ohne Build-Schritt gibt es
  keine Übersetzung, die kaputtgehen kann, und keine Paketabhängigkeiten, die veralten.
  Was im Ordner liegt, ist genau das, was läuft. Für eine Einzelperson-App mit
  vier Tabs reicht das.
- **Folge:** Keine npm-Pakete für die App selbst. Falls später doch eine Bibliothek
  nötig ist (z. B. für Excel-Export), wird sie als einzelne Datei in `js/lib/`
  abgelegt und hier dokumentiert.

## D02 – Node.js nur als Werkzeug (lokaler Server, Tests, Icons)
*Etappe 1*

- `npm start` startet `server.js`, einen kleinen Webserver ohne Zusatzpakete,
  erreichbar nur auf diesem PC (`127.0.0.1:8080`).
- `npm test` führt die automatischen Tests aus (eingebauter Node-Testrunner).
- `npm run icons` erzeugt die PNG-App-Symbole neu.
- **Warum:** Eine PWA (Service Worker, IndexedDB) läuft nur über `http://localhost`
  oder `https://`, nicht per Doppelklick auf die Datei. Der Nutzer hat sich für
  Node.js entschieden.

## D03 – Geldbeträge in Cent als ganze Zahl
*Etappe 1*

- Intern: `123456` = 1.234,56 €. Felder heißen `…Cent` (z. B. `anfangssaldoCent`).
- **Warum:** Kommazahlen rechnen im Computer ungenau (0,1 + 0,2 ≠ 0,3).
  Ganze Cent-Beträge sind exakt.
- Umrechnung nur an der Oberfläche: `parseEuro()` (Eingabe → Cent) und
  `formatEuro()` (Cent → „1.234,56 €“) in `js/format.js`.
- `parseEuro` versteht „1.234,56“, „1234,56“, „-50“, „12,5“, „1234.56“, „1.234“ (= 1234 €).
  Ein Punkt gefolgt von genau drei Ziffern gilt als Tausenderpunkt.

## D04 – Datum intern als Text „JJJJ-MM-TT“
*Etappe 1*

- Gespeichert wird z. B. `"2026-03-01"`, angezeigt wird „01.03.2026“.
- **Warum:** Ohne Uhrzeit und Zeitzone gibt es keine Verschiebungen um einen Tag.
  Texte in diesem Format lassen sich direkt sortieren und vergleichen.
- Eingabe über `<input type="date">`, das der Browser in deutscher Schreibweise zeigt.
- Zeitstempel (`erstelltAm`, `geaendertAm`) sind ISO-Zeitpunkte mit Uhrzeit (UTC).
  Sie dienen später dem Sync.

## D05 – IDs sind zufällige UUIDs
*Etappe 1*

- `crypto.randomUUID()`, z. B. `"3f2a…"`.
- **Warum:** Zwei Geräte können offline Datensätze anlegen, ohne dass IDs kollidieren.
  Das ist wichtig für den späteren Drive-Sync.

## D06 – Zwei Versionsnummern: DB-Struktur und Datenmodell
*Etappe 1*

- `DB_STRUKTUR_VERSION` (`js/db.js`) legt fest, welche IndexedDB-„Schubladen“
  (Object Stores) es gibt. Sie wird erhöht, wenn eine neue Schublade dazukommt, z. B. `buchungen`
  in Etappe 2. `onupgradeneeded` legt fehlende Schubladen an und löscht nie etwas.
- `DATENMODELL_VERSION` (`js/migrationen.js`) legt fest, wie die Datensätze aufgebaut sind.
  Sie wird im Store `meta` unter `datenVersion` gespeichert und später auch in der Drive-JSON-Datei.
- **Warum getrennt:** Die Drive-Datei kennt keine IndexedDB-Schubladen, braucht aber eine
  Datenversion.

## D07 – Migrationen als reine Funktionen auf einem Datenstand-Objekt
*Etappe 1*

- Ein Datenstand ist ein einfaches Objekt: `{ version, konten: [...], kategorien: [...] }`.
- Jede Migration ist ein Schritt `{ nach: N, beschreibung, migriere(daten) }`.
  `migriereDaten()` führt alle fehlenden Schritte der Reihe nach aus (1→2→3 …).
- Beim Start: Ist die gespeicherte Version älter, wird der ganze Datenstand gelesen, migriert
  und in **einer** Transaktion zurückgeschrieben (alles oder nichts).
- Ist die gespeicherte Version **neuer** als die App, bricht die App mit einer Meldung ab
  und verändert nichts.
- **Warum:** Dieselbe Funktion kann später auch die JSON-Datei aus Google Drive migrieren.
  Reine Funktionen lassen sich mit `npm test` prüfen.
- **Anleitung für neue Etappen:** `DATENMODELL_VERSION` um 1 erhöhen, einen Schritt in
  `MIGRATIONEN` ergänzen, in `tests/daten.test.js` einen Test dazu schreiben. Neue
  Sammlungen zusätzlich in `SAMMLUNGEN` (db.js) eintragen und `DB_STRUKTUR_VERSION` erhöhen.

## D08 – Datenmodell Konto (Datenversion 1)
*Etappe 1*

```js
{
  id, name,
  anfangssaldoCent,      // Pflicht, darf negativ sein (z. B. Kreditkarte, Dispo)
  stichtag,              // "JJJJ-MM-TT", Anfangssaldo gilt an diesem Tag
  mindestsaldoCent,      // optional (null = keine Warnung), darf negativ sein
  archiviert,            // true = ausgeblendet, wiederherstellbar
  erstelltAm, geaendertAm,
  testdaten?             // nur bei Testdaten: true
}
```
- Kontonamen sind eindeutig, Groß-/Kleinschreibung zählt dabei nicht.

## D09 – Datenmodell Kategorie (Datenversion 1)
*Etappe 1*

```js
{
  id, name,
  elternId,      // null = Hauptkategorie, sonst ID der Hauptkategorie
  art,           // nur Hauptkategorie: 'einnahme' | 'ausgabe'; Unterkategorie: null
  archiviert, erstelltAm, geaendertAm, testdaten?
}
```
- Haupt- und Unterkategorien liegen zusammen in **einer** Sammlung, verknüpft über `elternId`.
  Es gibt genau zwei Ebenen.
- **Art nur an der Hauptkategorie** (Entscheidung des Nutzers). Unterkategorien erben sie,
  so kann es keine widersprüchlichen Angaben geben.
- Eine Unterkategorie kann in eine andere Hauptkategorie verschoben werden (Bearbeiten-Dialog).
- Namen: Hauptkategorien sind untereinander eindeutig, Unterkategorien innerhalb ihrer
  Hauptkategorie.
- Gebucht wird (ab Etappe 2) immer auf eine Unterkategorie, Budgets gelten je
  Hauptkategorie (siehe CLAUDE.md). Hat eine Hauptkategorie keine Unterkategorie, zeigt die
  App einen Hinweis.
- Der Startsatz steht in `js/startdaten.js` und wird nur beim allerersten Start angelegt.

## D10 – Archivieren und Löschen
*Etappe 1*

- **Archivieren** blendet aus und lässt sich rückgängig machen. Das ist der empfohlene Weg.
- **Löschen** entfernt endgültig, aber nur nach einer Rückfrage. Beim Löschen einer
  Hauptkategorie werden ihre Unterkategorien mitgelöscht.
- **In Etappe 2 umgesetzt (D22):** Löschen eines Kontos oder einer Kategorie sperren, sobald
  Buchungen daran hängen (dann nur Archivieren). Entscheidung des Nutzers.
- Der Papierkorb aus CLAUDE.md gilt für **Buchungen** (Etappe 2), nicht für Stammdaten.

## D11 – Testdaten über eine Markierung
*Etappe 1*

- Testdatensätze tragen `testdaten: true` und „(Test)“ im Namen.
- „Testdaten löschen“ entfernt genau diese Datensätze sowie Unterkategorien unter einer
  Test-Hauptkategorie. Eigene Einträge bleiben erhalten.
- Alle Testwerte sind frei erfunden.

## D12 – Hell/Dunkel-Modus
*Etappe 1*

- Alle Farben sind CSS-Variablen in `css/style.css`. `data-theme="hell" | "dunkel"`
  am `<html>`-Element schaltet um.
- Die Wahl wird in `localStorage` (`finanzapp-theme`) gespeichert, nicht in IndexedDB.
  **Warum:** Das ist eine Geräte-Einstellung und keine Finanzdaten. Sie muss *vor* dem
  Zeichnen der Seite synchron lesbar sein (`js/theme.js` im `<head>`), sonst blitzt
  kurz das falsche Design auf. Sie wird bewusst nicht mit Drive synchronisiert.
- Ohne gespeicherte Wahl gilt die Systemeinstellung.

## D13 – Navigation per Adress-Anker (#)
*Etappe 1*

- Die Tabs sind `#uebersicht`, `#buchungen`, `#annahmen`, `#stammdaten`.
- **Warum:** Das funktioniert ohne Server-Konfiguration auf GitHub/Cloudflare Pages.
  Die Zurück-Taste des Browsers und Lesezeichen funktionieren ebenfalls.
- Handy (< 768 px Breite): Tab-Leiste unten. PC: Tabs oben in der Kopfzeile.
- Achtung: `backdrop-filter` an der Kopfzeile ist auf dem Handy abgeschaltet, weil die
  feste Tab-Leiste sonst an der Kopfzeile statt am Bildschirmrand klebt.

## D14 – Service Worker „Netz zuerst“
*Etappe 1*

- `sw.js` holt jede Programmdatei zuerst aus dem Netz und nur ohne Netz aus dem Cache.
- **Warum:** Neue Programmversionen kommen sofort an, ohne Cache-Ärger beim Entwickeln.
  Offline läuft die App trotzdem.
- Der Cache enthält **nur Programmdateien, nie Finanzdaten**.
- **Pflege:** Neue JS/CSS-Dateien in `APP_DATEIEN` (sw.js) eintragen. Bei größeren Updates
  `CACHE` umbenennen (z. B. `finanzapp-v2`), dann werden alte Caches gelöscht.

## D15 – Oberfläche ohne innerHTML
*Etappe 1*

- Elemente werden mit dem Helfer `h()` (`js/dom.js`) gebaut. Texte werden immer als Text
  eingefügt.
- **Warum:** Ein Kontoname wie `<script>` kann so keinen Schaden anrichten.

## D16 – Installierbarkeit
*Etappe 1*

- `manifest.webmanifest` mit PNG-Icons 192/512 und einem „maskable“-Icon für Android.
  Die Icons erzeugt `tools/icons-erzeugen.js`.
- Auf Android installierbar ist die App erst, wenn sie über **https** im Netz liegt
  (GitHub/Cloudflare Pages). Am PC unter `localhost` ist sie schon jetzt installierbar.

---

# Etappe 2

## D17 – Datenmodell Version 2: Buchungen und Abstimmungen
*Etappe 2*

- Neue Sammlungen `buchungen` und `abstimmungen`. Dafür `DB_STRUKTUR_VERSION` = 2 und
  `DATENMODELL_VERSION` = 2. Die Migration 1 → 2 ergänzt nur leere Listen.
  Sie wurde im Browser mit einem echten Datenstand aus Etappe 1 geprüft.
- Datensatz Buchung (Details in `js/buchungen.js`):
  ```js
  { id, datum, betragCent /* immer > 0 */, art /* 'einnahme'|'ausgabe'|'umbuchung' */,
    kontoId, kategorieId /* Unterkategorie, bei Umbuchung null */,
    notiz, status /* 'gebucht'|'vorgemerkt' */, belege: [],
    umbuchungId, richtung /* 'ab'|'zu' */, gegenkontoId,   // nur Umbuchung
    geloeschtAm /* null = aktiv */, erstelltAm, geaendertAm, testdaten? }
  ```
- **Betrag immer positiv, die Art bestimmt die Richtung.** Ein Minus wird bei der Eingabe
  abgelehnt. Das verhindert doppelte Vorzeichen-Verwirrung.
- Die Art steht an der Buchung selbst, nicht nur an der Kategorie. Wird eine Kategorie später
  umgestellt, bleiben alte Buchungen dadurch richtig.
- `belege` ist ein leeres Feld als Vorbereitung. Anhängen ist erst mit Drive möglich
  (Etappe 6, Entscheidung des Nutzers).

## D18 – Status: „gebucht“ / „vorgemerkt“
*Etappe 2 – Entscheidung des Nutzers*

- Das ist wie bei der Bank: „vorgemerkt“ heißt noch nicht abgebucht (z. B. Kartenzahlung).
  Standard ist „gebucht“.
- Vorgemerkte Buchungen **zählen** zum Kontostand. In der Übersicht und bei der
  Abstimmung wird ihre Summe extra ausgewiesen.

## D19 – Stichtag-Regel
*Etappe 2 – Entscheidung des Nutzers*

- Der Anfangssaldo ist der Stand **zu Beginn** des Stichtags. Buchungen ab dem Stichtag
  (einschließlich) verändern ihn.
- Buchungen vor dem Stichtag werden mit einer Meldung abgelehnt. Bei Umbuchungen gilt das
  für beide Konten.
- Den Stichtag eines Kontos kann man nicht hinter die früheste Buchung verschieben.

## D20 – Umbuchung = zwei verknüpfte Datensätze
*Etappe 2*

- Eine Hälfte „ab“ (Von-Konto) und eine Hälfte „zu“ (Auf-Konto) mit gemeinsamer `umbuchungId`.
  Jede Hälfte zeigt über `gegenkontoId` auf das andere Konto.
- Bearbeiten, Papierkorb, Wiederherstellen und endgültiges Löschen betreffen **immer beide
  Hälften** (`gruppeVon()`).
- In Monatssummen erscheinen Umbuchungen in einer eigenen Zeile „Umbuchungen (saldiert)“,
  nie bei Einnahmen oder Ausgaben.
- Beim Bearbeiten lässt sich eine Umbuchung nicht in eine normale Buchung umwandeln und
  umgekehrt auch nicht. Dafür löscht man sie und legt sie neu an. Das hält die Logik einfach.

## D21 – Papierkorb über das Feld `geloeschtAm`
*Etappe 2*

- „Löschen“ setzt nur `geloeschtAm` (Zeitpunkt). Die Buchung zählt dann nirgends mehr mit.
- Wiederherstellen und endgültig löschen gehen unter **Stammdaten → Papierkorb**.
  Der Papierkorb leert sich nie automatisch.
- **Warum ein Feld statt einer eigenen Sammlung:** Das Verschieben zwischen zwei Sammlungen
  wäre fehleranfälliger. Für den späteren Sync ist eine Änderung an einem Feld ebenfalls einfacher.

## D22 – Löschsperre für Konten und Kategorien
*Etappe 2 (siehe D10)*

- Hängt mindestens eine Buchung daran, ist Löschen gesperrt. Gezählt werden auch Buchungen
  im Papierkorb, sonst gäbe es beim Wiederherstellen Buchungen ohne Konto.
- Die App erklärt das und bietet direkt „Stattdessen archivieren“ an.

## D23 – Monatsansicht
*Etappe 2 – Entscheidung des Nutzers: Konten umschaltbar*

- Oben stehen Kontoknöpfe. Das gewählte Konto merkt sich das Gerät (`localStorage`, wie D12).
- Man blättert monatsweise mit ‹ ›. Der früheste Monat ist der Monat des Stichtags, der
  späteste der aktuelle Monat oder der Monat der spätesten erfassten Buchung.
  Zukunftsprognosen kommen in Etappe 5.
- Zwischensummen: Stand am Monatsanfang (oder Anfangssaldo am Stichtag), Einnahmen,
  Ausgaben, Umbuchungen, Stand am Monatsende.
- Buchungen nach Tagen, **neueste zuerst** (Tage absteigend, innerhalb eines Tages die zuletzt
  erfasste oben; Wunsch des Nutzers). Je Tag steht der Kontostand am Ende dieses Tages.
  Ein Klick auf eine Buchung öffnet sie zum Bearbeiten.
- Die Rechenlogik steht in `js/rechnen.js` (reine Funktionen, getestet).
- Archivierte Konten erscheinen nicht in der Übersicht.

## D24 – Erfassen
*Etappe 2*

- Ein runder „+“-Knopf ist auf jedem Tab sichtbar.
- Reihenfolge im Dialog: Art, **Betrag**, **Kategorie**, Konto, Datum, Status, Notiz.
  Datum ist standardmäßig heute. Als Konto wird das zuletzt benutzte vorgeschlagen
  (`localStorage`, nur Komfort).
- Die Kategorieauswahl zeigt nur Unterkategorien passend zur Art, gruppiert nach
  Hauptkategorie. Archivierte Kategorien erscheinen nicht, außer beim Bearbeiten
  die bisher gewählte.
- Vorlagen für häufige Buchungen gibt es noch nicht (siehe CLAUDE.md „Komfort“, noch keiner
  Etappe zugeordnet).

## D25 – Kontoabstimmung
*Etappe 2*

- Man gibt den Bankstand und das Datum ein. Die App vergleicht ihn mit ihrem Stand am Ende
  dieses Tages und zeigt die Differenz. Gibt es vorgemerkte Buchungen, zeigt sie zusätzlich
  die Differenz ohne diese.
- Jede Abstimmung wird gespeichert (`abstimmungen`: kontoId, datum, bankstandCent,
  berechnetCent, erstelltAm).
- Die Differenz der letzten Abstimmung wird in der Übersicht **immer neu berechnet**. Trägt man
  die fehlende Buchung nach, springt sie auf „stimmt ✓“.
- Die App legt **keine** automatische Korrekturbuchung an, denn sie ändert nie selbst etwas.

## D26 – Daten-Änderungs-Signal
*Etappe 2*

- Nach jedem Speichern ruft man `datenGeaendert()` (ui.js) auf. `app.js` zeichnet dann den
  aktuellen Tab neu, ohne nach oben zu springen. So bleiben Ansichten aktuell, egal wo der
  Dialog geöffnet wurde.

---

# Etappe 3

## D27 – Filter- und Auswertungslogik in `js/auswertung.js`
*Etappe 3*

- Reine Funktionen (`filtere`, `sortiere`, `summen`, `verlaufJeMonat`,
  `summenJeKategorie`, `zeitraumFuer` …), mit `tests/auswertung.test.js` geprüft.
- Am Datenmodell ändert sich nichts, deshalb gibt es keine Migration. Die Datenversion bleibt 2.
- Der Filterzustand gilt nur, solange die App offen ist. Nach dem Neuladen ist wieder
  „Dieser Monat“ eingestellt (Entscheidung des Nutzers).

## D28 – Filter
*Etappe 3*

- Zeitraum mit Schnellwahl: dieser Monat, Vormonat, dieses Jahr, Vorjahr, alles oder
  eigener Zeitraum (von/bis einzeln möglich).
- Weitere Filter: Konto, Art, Kategorie (eine Hauptkategorie umfasst alle ihre
  Unterkategorien), Status, Betrag von/bis (immer der positive Betrag), Suche.
- Die Suche ignoriert Groß- und Kleinschreibung. Sie durchsucht Notiz, Unter- und
  Hauptkategorie sowie die Namen von Konto und Gegenkonto.
- Der Filter „ohne Beleg“ ist eingebaut (`belege` ist leer). Bis Etappe 6 trifft er auf alle
  Buchungen zu, ein Hinweis erklärt das (Entscheidung des Nutzers).
- Buchungen im Papierkorb erscheinen nie.

## D29 – Umbuchungen in Liste und Summen
*Etappe 3 – Entscheidung des Nutzers: eine Zeile pro Umbuchung*

- Ohne Kontofilter: eine Zeile „Umbuchung A → B“ mit neutralem Betrag (ohne Vorzeichen,
  Wirkung 0).
- Mit Kontofilter: die Hälfte dieses Kontos, mit + oder − aus dessen Sicht. Die Summe der
  Umbuchungen erscheint dann als eigene Kachel.
- Umbuchungen zählen nie zu Einnahmen, Ausgaben, Saldo oder in den Analysen.
- Sortieren nach Betrag nutzt den positiven Betrag. Bei Gleichstand wird immer nach
  Datum und dann nach Erfassungszeit sortiert, in derselben Richtung.
- Die Liste zeigt 200 Zeilen auf einmal, darunter steht „Weitere anzeigen“.

## D30 – Analyse und Diagrammfarben
*Etappe 3 – Entscheidung des Nutzers: alle drei Auswertungen*

- **Verlauf je Monat:** Balkendiagramm mit Einnahmen und Ausgaben je Monat, einer Legende
  und einem Tooltip beim Überfahren oder Antippen (inkl. Saldo). Eine Tabellenansicht ist
  umschaltbar. Leere Monate werden mit 0 gezeigt. Welche Monate erscheinen, regelt
  `monateDerAuswertung` (siehe Ø unten).
- **Nach Kategorien:** Ausgaben oder Einnahmen je Hauptkategorie mit Balken, Betrag und
  Anteil, aufklappbar auf Unterkategorien.
- **Durchschnitt pro Monat (Ø):** Summe geteilt durch die Zahl der **erfassten** Monate
  im Zeitraum (Wunsch des Nutzers):
  - Der Beginn ist der Anfang des Zeitraums, aber nie vor dem ersten Monat mit erfassten
    Buchungen (`ersterErfassterTag`: früheste nicht gelöschte Buchung, bei einem Kontofilter
    nur dieses Kontos). Beispiel: „Dieses Jahr“ mit Daten ab September ergibt September bis
    heute, nicht Januar bis Dezember. Über 12 Monate wird also erst gemittelt, wenn
    12 Monate erfasst sind.
  - Das Ende ist das Ende des Zeitraums, aber nie nach dem aktuellen Monat, außer es gibt
    schon spätere Buchungen.
  - Kategorie- und Suchfilter verschieben den Beginn **nicht**. Eine seltene Kategorie wie
    Urlaub wird über alle erfassten Monate gemittelt, nicht erst ab ihrer ersten Buchung.
  - **Der laufende Monat zählt beim Ø nicht mit** (Wunsch des Nutzers), weil er noch nicht
    vorbei ist und den Schnitt nach unten ziehen würde. Spätere Monate (Buchungen mit
    Zukunftsdatum) zählen ebenfalls nicht. Summe und Anteil enthalten weiterhin alle Monate,
    der Ø nutzt nur Buchungen aus abgeschlossenen Monaten (`abgeschlosseneMonate`).
  - Der Ø wird nur gezeigt, wenn der Zeitraum mehr als einen Monat umfasst und mindestens
    ein Monat abgeschlossen ist. Der Hinweis darunter nennt Anzahl und Spanne der
    abgeschlossenen Monate. Der Monatsverlauf zeigt den laufenden Monat weiterhin an.
- **Farben:** Blau = Einnahmen, Orange = Ausgaben (hell `#2a78d6`/`#eb6834`, dunkel
  `#3987e5`/`#d95926`, CSS-Variablen `--serie-einnahme`/`--serie-ausgabe`).
  **Warum nicht Grün/Rot:** Das Paar ist für Menschen mit Rot-Grün-Sehschwäche kaum
  unterscheidbar (mit einem Prüfskript getestet: durchgefallen). Blau/Orange besteht alle
  Prüfungen im hellen und dunklen Modus. Beträge als Text bleiben wie bisher grün/rot,
  dort steht immer auch ein Vorzeichen.
- Diagramme bestehen aus reinem HTML/CSS, ohne Bibliothek (D01). Es gibt nur eine
  Y-Achse mit einer „runden“ Obergrenze (`schoeneObergrenze`).

## D31 – Kleinkorrektur Euro-Format
*Etappe 3*

- `formatEuro(-0)` zeigte „-0,00 €“. Das ist behoben, jetzt erscheint immer „0,00 €“.

## D32 – Bargeldabhebungen (geändert durch D56)
*Etappe 3 – Entscheidung des Nutzers*

- Eine Bargeldabhebung wird als **Ausgabe** gebucht, mit der Unterkategorie
  „Sonstiges › Bargeldabhebung“. Sie ist im Startsatz enthalten (`js/startdaten.js`).
- Folge: Wofür das Bargeld später ausgegeben wird, erfasst die App nicht. Die bewusst
  verworfene Alternative wäre ein Konto „Bargeld“ mit Umbuchungen. Sie ginge technisch
  weiterhin, ohne Programmänderung.
- In bereits bestehenden Datenständen wird der Startsatz nicht nachträglich ergänzt. Dort legt
  der Nutzer die Unterkategorie selbst an.

---

# Etappe 4

## D33 – Datenmodell Version 3
*Etappe 4*

- Neue Sammlungen: `budgets`, `wiederkehrend`, `hinweise` (Entscheidungen zu Budgethinweisen)
  und `einstellungen` (Schwellen, ein Datensatz `{ id: 'hinweise', monate: 3, prozent: 10 }`).
  Einstellungen sind Nutzerdaten und werden später mit Drive abgeglichen, deshalb stehen sie
  nicht in `localStorage`.
- Buchungen bekommen `wiederkehrendId` und `faelligAm`, die Verknüpfung mit einem Termin.
- `DB_STRUKTUR_VERSION` = 3, `DATENMODELL_VERSION` = 3. Die Migration 2 → 3 ergänzt leere
  Sammlungen, die Standard-Einstellungen und die neuen Buchungsfelder (`null`). Das wurde im
  Browser mit einem echten Stand der Version 2 geprüft.
- Feldbeschreibungen: `js/annahmen.js` (Budget, wiederkehrende Buchung) und `js/buchungen.js`.

## D34 – Budgets
*Etappe 4*

- Budgets gibt es nur für **Ausgaben-Hauptkategorien**. Alle Buchungen der
  Unterkategorien verbrauchen sie, ein Rest verfällt am Monatsende (CLAUDE.md).
- **Wiederkehrend:** gilt ab einem Startmonat, optional bis zu einem Endmonat. Spätere
  Betragsänderungen werden als „Stufen“ `{ ab: 'JJJJ-MM', betragCent }` gespeichert. Pro
  Hauptkategorie gibt es höchstens **ein** wiederkehrendes Budget, Änderungen laufen über
  Stufen.
- **Einmalig:** gilt für genau einen Monat und kommt zum wiederkehrenden Budget hinzu
  (Zusatzbudget, z. B. Weihnachten).
- **Belastetes Konto** (Entscheidung des Nutzers): Jedes Budget hat ein Konto. Der offene
  Budgetrest wird in der Prognose von diesem Konto abgezogen. Vorbelegt ist das Konto, auf
  dem die Kategorie am häufigsten gebucht wird. Bei mehreren Budgets im Monat zählt das Konto
  des wiederkehrenden.
- Monatsfelder nutzen `<input type="month">` (Chrome/Edge/Android). Firefox zeigt dort nur
  ein Textfeld. Laut CLAUDE.md sind Windows-Browser und Android vorgesehen.

## D35 – Prognose für den laufenden Monat
*Etappe 4 – Entscheidung des Nutzers: „Budget umfasst alles“*

- Je Ausgaben-Hauptkategorie gilt:
  `Prognose = mit Budget: max(Budget, Ist + offene wiederkehrende) · ohne Budget: Ist + offene`.
  Das erfüllt die CLAUDE.md-Regel „echte Buchungen + offener Budgetrest, mindestens die echten
  Buchungen“. Auch Fixkosten wie die Miete verbrauchen das Budget ihrer Kategorie, und es wird
  nichts doppelt gezählt.
- `Rest = max(0, Budget − Ist − offene wiederkehrende)`.
- Je Konto: `Stand Monatsende aus echten Buchungen + offene Termine (Wirkung auf dieses Konto,
  inkl. überfälliger aus dem Vormonat) − Budgetreste, die dieses Konto belasten`.
- Gesamt = Summe der aktiven (nicht archivierten) Konten.
- Prognosewerte sind **kursiv** und mit „Annahme“ markiert (CLAUDE.md: Zukunftswerte klar
  als Annahme kennzeichnen).
- Die Rechenlogik steht in `js/prognose.js` (reine Funktionen, `tests/prognose.test.js`).

## D36 – Wiederkehrende Buchungen und Fällig-Liste
*Etappe 4 – Entscheidung des Nutzers: Fällig-Liste mit Ein-Klick-Buchen*

- Arten: Einnahme, Ausgabe oder Umbuchung. Intervall monatlich, vierteljährlich oder
  jährlich. Der Tag des ersten Termins gilt für alle Termine. Gibt es den Tag in einem Monat
  nicht (z. B. den 31.), gilt der Monatsletzte.
- Wertänderungen sind Stufen `{ ab: 'JJJJ-MM-TT', betragCent }`. Ausnahmen pro Termin:
  `ueberspringen` oder `verschieben` (mit `neuesDatum`). Ein Termin wird über sein
  **reguläres** Datum erkannt (`termin`), auch wenn er verschoben wurde.
- **Es entsteht nie automatisch eine Buchung.** Offene Termine erscheinen in der Übersicht
  unter „Fällige wiederkehrende Buchungen“, bis 7 Tage im Voraus. Es gibt drei Knöpfe:
  - **Buchen** öffnet den vorausgefüllten Buchungsdialog. Die gespeicherte Buchung trägt
    `wiederkehrendId` und `faelligAm`, damit ist der Termin erledigt.
  - **Verschieben** verschiebt nur diesen Termin.
  - **Überspringen** ist auch für den Fall gedacht, dass man schon von Hand gebucht hat.
    Rückgängig machen kann man das im Bearbeiten-Dialog unter Annahmen („Zurücknehmen“).
- Beobachtet wird ab dem Anfang des Vormonats, aber nie vor dem Monat, in dem die
  wiederkehrende Buchung angelegt wurde, und nie vor dem Stichtag der Konten. Wer eine
  wiederkehrende Buchung mit Start in der Vergangenheit anlegt, bekommt also keine Flut alter
  „fälliger“ Termine.
- Wird eine verknüpfte Buchung gelöscht (Papierkorb), ist der Termin wieder offen.

## D37 – Verwaltung im Tab „Annahmen“
*Etappe 4 – Entscheidung des Nutzers*

- Budgets und wiederkehrende Buchungen werden schon jetzt im Tab „Annahmen“ verwaltet.
  Etappe 5 ergänzt dort die Zeitleiste bis 2050, geplante Einmalbuchungen und den
  Szenario-Schalter.
- Löschen ist nach einer Rückfrage endgültig. Das sind Annahmen, keine Buchungen, deshalb
  gibt es keinen Papierkorb. Bereits gebuchte Buchungen bleiben beim Löschen einer
  wiederkehrenden Buchung erhalten.
- Die Löschsperre (D22) zählt jetzt auch Budgets und wiederkehrende Buchungen, die an einem
  Konto oder einer Kategorie hängen.

## D38 – Budgethinweise
*Etappe 4*

- Betrachtet werden die letzten N **abgeschlossenen** Monate (Standard 3). Ein Hinweis
  entsteht, wenn die Kategorie in **jedem** dieser Monate ein Budget hatte und jedes Mal
  darüber (oder jedes Mal darunter) lag, und wenn die durchschnittliche relative Abweichung
  größer als P % ist (Standard 10 %). N und P sind unter Stammdaten einstellbar (2–12 Monate,
  1–100 %).
- Ausgewertet wird erst, wenn für das ganze Zeitfenster Buchungen erfasst sind.
- **Vorschlag:** Durchschnitt der Ist-Ausgaben im Fenster, auf 10 € gerundet (mindestens 10 €).
- Die Karten sind ruhig (kein Pop-up), es erscheinen höchstens 2, die mit der stärksten
  Abweichung zuerst. Sie stehen in der Übersicht unter den Kennzahlen.
- Knöpfe:
  - **Übernehmen ab** (nächster, dieser oder übernächster Monat): Beim wiederkehrenden
    Budget kommt eine Stufe dazu. Gibt es keins, entsteht eins.
  - **Ablehnen.**
  - **Später erinnern** (in 7 Tagen).
  Jede Entscheidung wird in `hinweise` gespeichert. Die App ändert nie selbst ein Budget.
- **Unterdrückung:** Nach „Übernehmen“ oder „Ablehnen“ erscheint für diese Kategorie erst
  wieder ein Hinweis, wenn das neue Fenster sich nicht mehr mit dem entschiedenen
  überschneidet (also nach N neuen Monaten). Sonst käme derselbe Hinweis jeden Monat wieder,
  weil die alten Monate weiter im Fenster liegen.

## D39 – Kennzahlen in der Übersicht
*Etappe 4*

- Ganz oben stehen folgende Kennzahlen:
  - Gesamtstand heute und die Prognose zum Monatsende über alle aktiven Konten
  - Einnahmen, Ausgaben und Saldo des Monats (ohne Umbuchungen)
  - die größte Ausgabenkategorie
  - Budgetauslastung der bis zu 4 größten Budgets, mit Balken. Ist ein Budget überschritten,
    wird das mit Warnfarbe **und** dem Text „überschritten um …“ gezeigt.
- **Mindestsaldo-Warnung** je Konto: Sie erscheint, wenn der Stand heute oder die Prognose zum
  Monatsende unter dem Mindestsaldo liegt. Den „ersten betroffenen Zukunftsmonat“ nennt sie
  erst ab Etappe 5, wenn die Zeitleiste bis 2050 kommt.
- Der Kontokopf zeigt zusätzlich die Prognose zum Monatsende für das gewählte Konto.

## D40 – Testdaten Etappe 4
*Etappe 4*

- Die Testdaten umfassen drei abgeschlossene Monate und den laufenden Monat. Der Stichtag ist
  der Anfang des drittletzten Monats.
- Neun wiederkehrende Buchungen: Gehalt, Sparrate, Miete (mit Erhöhung ab Januar), Strom,
  Internet, Streaming, Ausgleich Kreditkarte, Rundfunkbeitrag (vierteljährlich) und
  Kfz-Versicherung (jährlich). Die passenden Testbuchungen sind mit ihnen verknüpft.
  „Internet & Telefon“ ist im laufenden Monat absichtlich **nicht** gebucht und erscheint
  deshalb als fällig.
- Budgets: Lebensmittel 150 € (deutlich über), Freizeit 100 € (deutlich unter), Mobilität
  60 € und Wohnen 1.100 € (knapp, daher kein Hinweis). Dazu ein einmaliges Budget Sonstiges
  im nächsten Monat. So erscheinen genau zwei Budgethinweise.
- „Testdaten löschen“ entfernt auch Test-Budgets, wiederkehrende Testbuchungen und
  Hinweis-Entscheidungen zu deren Kategorien.

## D41 – Übersicht umgebaut: Budgets und wiederkehrende Buchungen je Konto, kompakteres Design
*Etappe 4 – Wunsch des Nutzers nach dem ersten Test (ersetzt Teile von D36 und D39)*

- **Oben** steht nur noch eine kompakte Kennzahlen-Leiste: alle Konten heute, Prognose zum
  Monatsende (Annahme), Einnahmen und Ausgaben des Monats und die größte
  Ausgabenkategorie. Darunter folgen die Mindestsaldo-Warnung und die Budgethinweise (kompakt,
  ohne Tabelle). Budgetbalken und die Fällig-Liste stehen nicht mehr oben.
- **Je Konto**, nur im laufenden Monat:
  - **Zwischensummen** mit Aufschlüsselung der Prognose: Stand nach erfassten Buchungen,
    noch offene wiederkehrende Buchungen, noch offener Budgetrest und daraus die Prognose
    zum Monatsende. Die Annahmen stehen kursiv.
  - **„Noch erwartet bis Monatsende“** listet die offenen Termine dieses Kontos (inkl.
    überfälliger). Ein Klick öffnet einen kleinen Dialog mit Buchen, Verschieben und
    Überspringen. Darunter stehen die Budgets, die dieses Konto belasten (D34), mit Balken
    und ihrem Rest in der Prognose.
- Eine Umbuchung erscheint bei beiden Konten, jeweils mit ihrer Wirkung (− bzw. +).
- Die Kontoknöpfe zeigen die Zahl der fälligen Termine (bis 7 Tage im Voraus). So geht auf
  anderen Konten nichts verloren.
- `monatsprognose().jeKonto` liefert dafür je Konto: `endeEcht`, `offenWirkung`, `rest`,
  `termine`, `budgets`.
- **Kompakteres Design:** Grundschrift 15 statt 16 px (`html { font-size: 93.75% }`, alle
  rem-Werte schrumpfen mit), dazu kleinere Abstände in Karten, Listen, Knöpfen und
  Eingabefeldern. Eingabefelder sind 40 px hoch, Knöpfe 36 px. Das ist auf dem Handy weiterhin
  gut zu treffen.

## D42 – Feinschliff Übersicht und Monatsletzter
*Etappe 4 – Wünsche des Nutzers nach dem zweiten Test (ergänzt D36, D41)*

- **Drei frei wählbare Kategorien** statt „größte Ausgabenkategorie“: In der Kennzahlen-Leiste
  stehen drei Auswahllisten (alle aktiven Hauptkategorien, Einnahmen und Ausgaben) mit dem
  Betrag des laufenden Monats und, falls vorhanden, dem Budget. Die Wahl wird in
  `einstellungen` gespeichert (`{ id: 'uebersicht', kategorien: [id, id, id] }`), damit sie
  später über Drive auf allen Geräten gleich ist. Ohne gespeicherte Wahl oder bei
  archivierten Kategorien werden die Plätze mit den größten Ausgaben-Hauptkategorien des
  Monats gefüllt (`kennzahlKategorien` in `js/prognose.js`).
- Die Marke „Annahme“ unter „Prognose Monatsende“ ist entfernt. Die Prognose bleibt kursiv.
- Der Bereich „Noch erwartet bis Monatsende“ steht jetzt **unter** den Buchungen des Kontos.
- **Fehler behoben:** Zwischen „Übersicht“ und „Konten“ stand das Wort „null“, wenn kein
  Budgethinweis vorlag. `replaceChildren` schreibt `null` als Text, deshalb werden leere
  Bereiche jetzt vorher herausgefiltert.
- **Monatsletzter als Standard:** Wiederkehrende Buchungen haben das neue Feld
  `monatsletzter` (fehlt = `false`, deshalb ist keine Migration nötig). Ist es `true`,
  liegt **jeder** Termin am letzten Tag seines Monats (30.11., 31.12., 28.02. …), und der Start
  wird auf den Monatsletzten gesetzt.
  - Im Dialog ist „Immer am Monatsletzten“ bei neuen Einträgen vorausgewählt, und der erste
    Termin steht auf dem Monatsende des aktuellen Monats.
  - Wählt man bewusst ein anderes Datum, wird das Häkchen automatisch entfernt.
  - Bestehende Einträge (auch die Testdaten mit festen Tagen wie Gehalt am 1.) bleiben
    unverändert.

## D43 – Monatsansicht zeigt standardmäßig die letzten 10 Buchungen
*Etappe 4 – Wunsch des Nutzers*

- Je Konto und Monat erscheinen zunächst nur die **letzten 10 Buchungen** (neueste zuerst,
  Tagesköpfe mit Kontostand bleiben). Darüber steht „Letzte 10 von N Buchungen“.
- Der Knopf „Alle N Buchungen von <Monat> anzeigen“ zeigt den ganzen Monat, „Nur die letzten
  10 anzeigen“ klappt wieder zu. Die Zwischensummen gelten immer für den ganzen Monat.
- Die Einstellung gilt nur für das gerade gezeigte Konto und den gezeigten Monat. Beim
  Wechsel von Konto oder Monat sind es wieder 10. Die Zahl steht als `MAX_BUCHUNGEN` in
  `js/views/uebersicht.js`.

---

# Etappe 5

## D44 – Datenmodell Version 4
*Etappe 5*

- Neue Sammlungen: `geplant` (geplante Einmalbuchungen) und `szenarien`.
- Budgets und wiederkehrende Buchungen bekommen `aktiv` (Ein/Aus-Schalter, Standard `true`)
  und `szenarioId` (oder `null`). Wiederkehrende Buchungen bekommen außerdem das Feld
  `monatsletzter` (D42) jetzt verbindlich mit `false`, falls es fehlt.
- Buchungen bekommen `geplantId`, die Verknüpfung zur erledigten geplanten Einmalbuchung.
- `DB_STRUKTUR_VERSION` = 4, `DATENMODELL_VERSION` = 4. Die Migration 3 → 4 ist im Browser
  mit einem echten Stand der Version 3 geprüft.

## D45 – Geplante Einmalbuchungen und Soll/Ist-Abgleich
*Etappe 5 – Entscheidung des Nutzers: wie bei wiederkehrenden Buchungen*

- Datensatz: `bezeichnung, art, kontoId, gegenkontoId, kategorieId, datum, betragCent,
  erledigtAm, aktiv, szenarioId` (Details in `js/annahmen.js`).
- **Erledigt** ist sie, wenn eine nicht gelöschte Buchung mit `geplantId` auf sie zeigt
  („Buchen“) oder `erledigtAm` gesetzt ist („Schon gebucht“). Erst dann zählt sie nicht mehr.
  Weicht der echte Betrag ab, ist das kein Problem, denn es zählt die echte Buchung.
  Wird die verknüpfte Buchung gelöscht, ist die Planung wieder offen.
- Offene geplante Buchungen erscheinen beim Konto unter „Noch erwartet“ (Marke „einmalig“),
  sobald sie im laufenden Monat liegen oder überfällig sind. Sie verschwinden **nie** still,
  auch nicht, wenn das Datum lange vorbei ist. Knöpfe: Buchen, Verschieben (ändert das
  Datum) und Schon gebucht. Im Annahmen-Tab lässt sich das über „Wieder als offen markieren“
  rückgängig machen.
- Sie verbrauchen das Budget ihrer Kategorie wie jede Buchung („Budget umfasst alles“).
- Im Annahmen-Tab stehen erledigte unter „Erledigte anzeigen“ (zugeklappt).

## D46 – Szenarien „Was wäre wenn“ (ersetzt durch D51)
*Etappe 5 – Entscheidung des Nutzers: benannte Gruppen + Einzelschalter. Nach dem Test wieder entfernt, siehe D51.*

- Ein Szenario ist eine benannte Gruppe `{ id, name, aktiv }`. Budgets, wiederkehrende und
  geplante Buchungen können einem Szenario zugeordnet werden (Feld „Szenario“ im Dialog).
  Neue Szenarien sind ausgeschaltet.
- **Zählt ein Posten?** (`wirksam()` in `js/prognose.js`) Ist sein eigener Schalter aus, zählt
  er nicht. Ohne Szenario zählt er immer. Mit Szenario zählt er nur, wenn das Szenario
  eingeschaltet ist.
- Die Übersicht rechnet überall (Kennzahlen, Monatsprognose, Hinweise, Zeitleiste) nur mit
  wirksamen Posten (`nurWirksam()`).
- **Vergleich:** Ist mindestens ein Szenario mit Posten eingeschaltet, rechnet die App die
  Zeitleiste zusätzlich ohne Szenarien. Sie zeigt dann den Unterschied am Ende 2050 und je
  Jahres- oder Monatszeile („Szenario −10.250 €“).
- Ein Posten mit eigenem Schalter „aus“ zählt auch in der Basis nicht. Der Schalter wirkt
  also immer, nicht nur im Szenario. So lässt sich auch „ohne Gehalt“ durchspielen.
- Beim Löschen eines Szenarios bleiben seine Posten erhalten und gelten danach ohne Szenario.

## D47 – Zeitleiste bis 2050
*Etappe 5 – Entscheidung des Nutzers: je Konto + „Alle Konten“, kursiv + getönt*

- `zeitleiste()` in `js/prognose.js` berechnet jeden Monat nach dem laufenden bis
  **Dezember 2050** (`LETZTER_MONAT`). Startwert ist die Prognose zum Monatsende des
  laufenden Monats (D35).
- Je Monat zählen:
  - echte Buchungen mit Zukunftsdatum
  - Termine der wiederkehrenden Buchungen
  - offene geplante Einmalbuchungen
  - der **Budgetrest** je Hauptkategorie: `max(0, Budget − Ausgaben der Kategorie im Monat)`,
    abgezogen vom Budgetkonto
  Es gibt keine Prozent-Steigerungen und keine Inflation (CLAUDE.md).
- Alle Termine werden einmal für den ganzen Zeitraum erzeugt und nach Monat einsortiert.
  So bleibt die Rechnung über 289 Monate schnell.
- **Darstellung** (unter dem aktuellen Monat des Kontos, nach „Noch erwartet“):
  - Der Rest des laufenden Jahres steht als einzelne Monatszeilen da, jede aufklappbar.
  - Die Folgejahre bis 2050 stehen je in einer Zeile. Aufgeklappt zeigen sie ihre 12
    Monate, und jeder Monat zeigt aufgeklappt seine Posten (Datum, Text, Herkunft, Betrag).
  - Spalten: Zeitraum, Veränderung, Stand am Ende. Einnahmen, Ausgaben und Umbuchungen
    stehen im aufgeklappten Monat.
  - Die Werte stehen kursiv auf dezent getöntem Hintergrund (`--zukunft`).
  - Was aufgeklappt ist, merkt sich die App, solange sie offen ist.
- **„Alle Konten“** ist ein eigener Knopf vor den Konten. Er zeigt den Gesamtstand heute,
  die Prognose zum Monatsende und die Zeitleiste über alle aktiven Konten. Umbuchungen
  zwischen eigenen Konten heben sich dort auf.
- Die Monatsnavigation ‹ › reicht inzwischen bis Dezember 2050 (siehe D55).

## D48 – Mindestsaldo mit erstem betroffenem Monat
*Etappe 5 (ergänzt D39)*

- `mindestsaldoWarnungen()` prüft je Konto in dieser Reihenfolge: heute, Monatsende, dann den
  **ersten Zukunftsmonat**, dessen Endstand unter dem Mindestsaldo liegt. Die Meldung lautet
  dann zum Beispiel: „fällt voraussichtlich erstmals im März 2027 unter den Mindestsaldo“.
- Geprüft wird der Stand am Monatsende, nicht ein Tiefpunkt innerhalb des Monats.
  *Für den laufenden Monat seit D110: der niedrigste erwartete Stand (ohne offene Einnahmen).*

## D49 – Ein/Aus-Schalter in der Annahmen-Liste
*Etappe 5*

- Jede Zeile im Annahmen-Tab hat links ein Häkchen. Ein Klick speichert sofort, ausgeschaltete
  Zeilen erscheinen blass. (Die Szenarien hatten bis D51 ebenfalls so einen Schalter.)
- Die Löschsperre (D22/D37) zählt jetzt auch geplante Einmalbuchungen mit.

## D50 – Testdaten Etappe 5
*Etappe 5*

- Geplant:
  - „Zahnarzt-Rechnung“ in zwei Tagen (erscheint unter „Noch erwartet“)
  - „Autoreparatur“ in zwei Monaten
  - „Steuererstattung“ in fünf Monaten
- (bis D51) Szenario **„Neues Auto (Test)“** (ausgeschaltet) mit „Anzahlung Auto“ (8.000 € in vier
  Monaten) und „Autokredit“ (48 × 250 € zum Monatsletzten). Eingeschaltet senkt es den
  Stand Ende 2050 um genau 20.000 €.
- „Testdaten löschen“ entfernt auch Test-Szenarien und geplante Testbuchungen. Eigene Posten
  eines Test-Szenarios gelten danach ohne Szenario.

## D51 – Projekte statt Szenarien (Datenmodell Version 5)
*Etappe 5 – Wunsch des Nutzers nach dem Test: statt „Was wäre wenn“ ein Tab „Projekte“*

- Die Szenarien (D46) entfallen ganz: kein Szenario-Bereich, kein Feld „Szenario“, kein
  Vergleich „ohne Szenarien“ in der Zeitleiste. **Abweichung von CLAUDE.md** (dort steht noch
  „Szenario-Schalter“) – auf ausdrücklichen Wunsch des Nutzers.
- Die **Ein/Aus-Häkchen** je Posten bleiben (Entscheidung des Nutzers). `wirksam()` prüft nur
  noch `aktiv !== false`.
- Neuer Tab **„Projekte“** zwischen „Alle Buchungen“ und „Annahmen“. Ein Projekt ist
  `{ id, name, rahmenCent (optional), notiz, abgeschlossen }` in der neuen Sammlung `projekte`.
- Zugeordnet werden **echte Buchungen** (`buchung.projektId`, Feld „Projekt“ im
  Buchungsdialog) und **geplante Einmalbuchungen** (`geplant.projektId`). Umbuchungen nie.
  Wiederkehrende Buchungen und Budgets nicht – Projekte sind für Einmalausgaben gedacht.
- **Migration 4 → 5:** Sammlung `projekte` kommt dazu, Buchungen und geplante bekommen
  `projektId: null`. Posten eines *ausgeschalteten* Szenarios werden selbst ausgeschaltet,
  damit sich an der Prognose nichts ändert. Dann werden `szenarioId` und die Szenarien
  gelöscht. Dafür liest die Migration die alte Schublade `szenarien` noch einmal und leert sie
  (`ALTE_SAMMLUNGEN` in `js/db.js`); die leere Schublade bleibt bestehen und stört nicht.
- DB-Struktur Version 5 (neue Schublade `projekte`).

## D52 – Projektausgaben zählen nicht gegen das Monatsbudget
*Entscheidung des Nutzers*

- Buchungen und geplante Einmalbuchungen mit Projekt verbrauchen **kein** Monatsbudget ihrer
  Hauptkategorie – im laufenden Monat (`ausgabenJeHauptkategorie`, Monatsprognose), in der
  Zeitleiste und bei den Budgethinweisen. Sonst würde z. B. der Urlaub das Freizeit-Budget
  sprengen und falsche Hinweise auslösen.
- Die drei frei wählbaren Kategorie-Kacheln oben zeigen die Kategorie ebenfalls **ohne**
  Projektbuchungen, damit der Vergleich mit dem Budget stimmt.
- Kontostand, „Ausgaben des Monats“, Prognose und Zeitleiste enthalten Projektausgaben
  natürlich – das Geld geht ja vom Konto ab.
- Ausnahme zu „Budget umfasst alles“ (D35/D45).

## D53 – Vergangene geplante Einmalbuchungen ausblenden
*Entscheidung des Nutzers: „nur aus den Listen“*

- Im Annahmen-Tab sind nur geplante Einmalbuchungen ab heute sichtbar. Alles mit Datum vor
  heute und alles Erledigte steht zugeklappt unter „Vergangene und erledigte anzeigen“.
- Im Projekte-Tab ebenso: vergangene, noch nicht gebuchte stehen unter „Vergangene, noch nicht
  gebuchte anzeigen“ und sind in der Kachel „Noch geplant“ als „davon … überfällig“ genannt.
- Noch nicht gebuchte vergangene zählen **weiter** in Prognose und Projektsumme und stehen beim
  Konto unter „Noch erwartet“ als überfällig. So verschwindet nichts still.

## D54 – Projekt-Zahlen und Buchen aus der Planung
- `projektZahlen()` in `js/annahmen.js`:
  - **Gebucht (Ist):** alle nicht gelöschten Buchungen des Projekts, auch vorgemerkte.
    Kosten = Ausgaben − Einnahmen (ein Zuschuss mindert die Kosten).
  - **Noch geplant:** eingeschaltete, noch nicht erledigte geplante Einmalbuchungen.
  - **Gesamt** = Ist + noch geplant. **Rest vom Rahmen** = Rahmen − Gesamt (rot, wenn darüber).
- Wird eine Planung gebucht, ersetzt die echte Buchung die Planung (Soll/Ist-Abgleich wie
  D45). Weicht der Betrag ab, steht bei der Buchung „geplant waren …“.
- Neu im Dialog einer offenen geplanten Einmalbuchung: **„Jetzt buchen …“**. Das öffnet den
  vorausgefüllten Buchungsdialog (Datum = geplantes Datum, bei Zukunftsdatum heute). Betrag und
  Datum lassen sich anpassen; das Projekt wird übernommen. So lässt sich auch eine Rechnung
  buchen, die früher kommt als geplant.
- „Schon gebucht“ (unter „Noch erwartet“) verknüpft keine Buchung. Die von Hand erfasste
  Buchung muss man dann selbst dem Projekt zuordnen; der Dialog weist darauf hin.
- Abgeschlossene Projekte stehen zugeklappt unten und sind bei neuen Buchungen nicht mehr
  wählbar. Beim Löschen eines Projekts bleiben seine Buchungen und Planungen erhalten (ohne
  Projekt, sie zählen dann wieder gegen das Budget).
- Mit 5 Tabs: auf dem Handy darf „Alle Buchungen“ zweizeilig werden, zwischen 768 und 1023 px
  Breite zeigt die Kopfzeile die Tabs ohne Symbole.
- **Testdaten:** Projekt „Umbau Bad (Test)“ (Rahmen 12.000 €; „Planung Badumbau“ geplant 800 €,
  gebucht 950 €; „Fliesen“ überfällig; „Handwerker Rechnung“ und „Dusche & Waschtisch“
  geplant) und „Sommerurlaub (Test)“ (Rahmen 3.500 €; „Flüge“ gebucht, Ferienwohnung und
  Mietwagen geplant). Das Szenario „Neues Auto“ mit Anzahlung und Autokredit entfällt.

## D55 – Monatsnavigation im Konto bis Dezember 2050
*Wunsch des Nutzers*

- Mit › kann man sich im Konto in jeden Folgemonat bis Dezember 2050 klicken (vorher nur bis
  zur letzten erfassten Buchung).
- Ein Zukunftsmonat zeigt statt des Monatsabschlusses eine **Prognose** (kursiv, getönt,
  Marke „Annahme“): erwarteter Stand am Monatsanfang, Einnahmen, Ausgaben, Umbuchungen,
  erwarteter Stand am Monatsende und ggf. den Hinweis „unter dem Mindestsaldo“. Darunter die
  erwarteten Posten (wiederkehrend, geplant, Budget) mit Datum und Betrag.
- Die Zahlen kommen aus derselben Rechnung wie die Zeitleiste (D47), Anfang = Stand Ende des
  Vormonats bzw. die Prognose zum Monatsende des laufenden Monats.
- Schon erfasste Buchungen mit Datum in diesem Monat stehen darunter in der normalen,
  anklickbaren Buchungsliste (und nicht doppelt bei den Posten).
- Geändert werden die Posten wie bisher in „Annahmen“ bzw. „Projekte“. „Heute“ springt zurück.

## D56 – Hauptkategorien „Investitionen“ und „Bargeldabhebung“ (Datenmodell Version 6)
*Wunsch des Nutzers*

- Neue Hauptkategorien, beide Art **Ausgabe** (das Geld verlässt das Konto):
  - **Investitionen:** ETF & Fonds, Aktien, Edelmetalle, Altersvorsorge, Sonstige Investitionen
  - **Bargeldabhebung:** Geldautomat
  Die Unterkategorien lassen sich unter Stammdaten anpassen.
- Startsatz (`js/startdaten.js`) ergänzt; „Sonstiges“ hat keine Unterkategorie
  „Bargeldabhebung“ mehr.
- **Migration 5 → 6** ergänzt bestehende Datenstände (anders als in D32, weil der Nutzer es
  ausdrücklich wünscht):
  - Fehlt eine Hauptkategorie „Investitionen“, wird sie mit Unterkategorien angelegt.
  - Fehlt eine Hauptkategorie „Bargeldabhebung“ (oder „Bargeld“), wird sie angelegt. Gibt es
    die alte Unterkategorie „Sonstiges › Bargeldabhebung“, wird sie umgehängt und in
    „Geldautomat“ umbenannt. Ihre ID bleibt, also wandern alle Bargeld-Buchungen mit.
  - Folge: Bargeld zählt nicht mehr gegen ein Budget „Sonstiges“.
- Namen werden ohne Groß-/Kleinschreibung verglichen. Gibt es schon eine gleichnamige
  Hauptkategorie, bleibt alles, wie es ist.

## D57 – Drei Kategorien in der Übersicht bleiben gemerkt
*Wunsch des Nutzers*

- Die Wahl wurde schon gespeichert (Einstellung `uebersicht` in der Datenbank), aber nur nach
  einer Änderung. Bis dahin füllte die App die Plätze mit den größten Ausgaben des Monats, und
  die wechseln mit jeder Buchung.
- Jetzt speichert die App die angezeigten drei Kategorien sofort, auch die automatisch
  vorgeschlagenen. Danach bleiben sie fest, bis der Nutzer sie ändert. Nur eine gelöschte oder
  archivierte Kategorie wird ersetzt.
- Gespeichert wird je Gerät und Browser. PC und Handy gleichen sich erst mit dem Drive-Sync in
  Etappe 6 ab.

## D58 – Posten der Zukunft direkt ändern (Datenmodell Version 7)
*Wunsch des Nutzers*

- In einem Folgemonat der Monatsansicht und in der Zeitleiste lassen sich die Posten antippen:
  - **Termin einer wiederkehrenden Buchung:** Betrag und Datum nur für diesen einen Termin,
    „Überspringen“ oder „Zurücksetzen“. Gespeichert als Ausnahme
    `{ termin, aktion: 'aendern', neuesDatum, betragCent }` (neben 'ueberspringen' und
    'verschieben'). Entspricht die Eingabe der Regel, wird die Ausnahme entfernt; nur ein
    anderes Datum wird als 'verschieben' gespeichert. Die Serie selbst bleibt unverändert,
    die Liste „Einzeln geänderte Termine“ im Annahmen-Dialog zeigt alle Abweichungen.
  - **Geplante Einmalbuchung:** öffnet ihren normalen Dialog.
  - **Budget:** Monatsbetrag nur für diesen Monat (0 = kein Budget). Gespeichert am
    wiederkehrenden Budget als `ausnahmen: [{ monat, betragCent }]`; `budgetFuerMonat()` nimmt
    für diesen Monat den Ausnahme-Betrag statt der Stufe. Gibt es im Monat nur ein einmaliges
    Budget, wird dessen Betrag direkt geändert.
- Geänderte Posten tragen die Marke „nur dieser Termin/Monat geändert“.
- Die Rechnung bekommt die Quelle jedes Postens als `ref` mit (siehe `zeitleiste()`).
- **Migration 6 → 7:** wiederkehrende Budgets bekommen `ausnahmen: []`. Das Bearbeiten eines
  Budgets unter „Annahmen“ behält die Ausnahmen.
- Echte Buchungen mit Zukunftsdatum stehen weiter in der normalen Buchungsliste und werden dort
  bearbeitet.

## D59 – Empfänger/Absender je Buchung (Datenmodell Version 8)
*Wunsch des Nutzers; Entscheidungen: „An“/„Von“, optional, Freitext mit Vorschlägen, auch in Annahmen*

- Neues Feld `partner` (Text, höchstens 80 Zeichen, '' = keine Angabe) bei Buchungen,
  wiederkehrenden und geplanten Buchungen. Umbuchungen haben keins (das Gegenüber ist ein
  eigenes Konto).
- **Eingabe:** Im Dialog heißt das Feld bei Ausgaben „An (Empfänger)“, bei Einnahmen
  „Von (Absender)“. Es ist optional, damit die Schnellerfassung schnell bleibt. Die App schlägt
  alle bisher verwendeten Namen vor (häufigste zuerst). Wird bei einer neuen Buchung ein
  bekannter Name gewählt und ist noch keine Kategorie gesetzt, schlägt die App die Kategorie
  der letzten Buchung mit diesem Namen vor.
- **Gleicher Name:** Groß-/Kleinschreibung und Leerzeichen am Rand spielen keine Rolle
  („REWE“ = „rewe “). Angezeigt wird die zuletzt verwendete Schreibweise. Eine Pflegeliste in
  den Stammdaten gibt es bewusst nicht (Entscheidung des Nutzers).
- **Anzeige:** Überall steht der Name **vor** der Kategorie, z. B. „Supermarkt Muster ·
  Supermarkt“ (Monatsansicht, Alle Buchungen, Projekte, Noch erwartet, Annahmen). In der
  Zeitleiste steht er bei schon erfassten Zukunftsbuchungen vor dem Text.
- **Wiederkehrende und geplante Buchungen** geben den Namen beim Buchen an die echte Buchung
  weiter („Buchen“ unter „Noch erwartet“, „Jetzt buchen …“).
- **Alle Buchungen:**
  - Filter „Empfänger/Absender“ mit allen Namen (mit Anzahl) und „Ohne Angabe“ (zum
    Nachtragen). Bei diesem Filter fallen Umbuchungen weg.
  - Die Suche findet auch den Namen; Sortieren nach Empfänger/Absender (ohne Angabe am Ende).
  - Analyse: Umschalter „Nach Kategorien“ / „Nach Empfänger/Absender“. Je Name Summe, Anzahl,
    Anteil und Ø pro Monat (nur abgeschlossene Monate, wie D30). Die 25 größten einzeln, der
    Rest als „Weitere“. Eine Zeile antippen filtert die Liste nach diesem Namen.
- **Migration 7 → 8:** alle Buchungen, wiederkehrenden und geplanten bekommen `partner: ''`.
  Vorhandene Notizen werden nicht automatisch übernommen (die App kann nicht wissen, ob eine
  Notiz ein Name ist).
- **Testdaten:** erfundene Namen wie „Supermarkt Muster“, „Discounter Beispiel“,
  „Vermietung Beispiel“, „Muster GmbH“; ein Supermarkt-Einkauf je Monat bleibt ohne Angabe.

---

# Etappe 6

## D60 – Abgleich mit Google Drive: Drei-Wege-Zusammenführung
*Entscheidung des Nutzers: zusammenführen, nur bei Widerspruch fragen*

- **Ablage:** In Drive ein Ordner `Finanzapp` mit `finanzapp-daten.json` (der komplette
  Datenstand mit Versionsnummer), `Belege/` und `Backups/`. Die App markiert ihre Dateien mit
  `appProperties` und findet sie so wieder.
- **Lokal zuerst:** Die App arbeitet immer mit IndexedDB und funktioniert offline. Abgeglichen
  wird nach der Anmeldung, 4 Sekunden nach jeder Änderung (Signal `db-geaendert` aus
  `db.speichere`/`db.loesche`), wenn das Gerät wieder online ist und wenn die App wieder in den
  Vordergrund kommt (höchstens einmal pro Minute).
- **Basis:** Nach jedem erfolgreichen Abgleich merkt sich das Gerät den abgeglichenen Stand und
  die Drive-Dateiversion (meta `syncBasis`). Ist die Drive-Datei seitdem unverändert, wird nur
  hochgeladen, falls hier etwas geändert wurde.
- **Zusammenführen** (`js/sync/zusammenfuehren.js`, reine Funktionen mit Tests): je Datensatz
  Basis/Gerät/Drive vergleichen. Nur auf einer Seite geändert (auch gelöscht) → diese Seite.
  Auf beiden Seiten verschieden geändert → **Konflikt**: Die App zeigt beide Fassungen
  (verständlich beschrieben, mit Änderungszeit) und der Nutzer wählt je Eintrag oder „überall“.
  „Später“ lässt den Abgleich offen (Wolken-Knopf zeigt „Entscheiden“). Nie wird still
  überschrieben (CLAUDE.md).
- **Kein Verlust:** Hatte das Gerät noch nicht abgeglichene Änderungen und wird sein Stand
  ersetzt oder verändert, legt die App vorher ein Backup `…-geraet.json` an. Die Drive-Fassung
  liegt ohnehin in den Backups des anderen Geräts.
- **Erstes Verbinden** eines Geräts (noch keine Basis): Ist der Gerätestand „frisch“ (nur
  unveränderter Startsatz), wird der Drive-Stand ohne Rückfrage übernommen – sonst gäbe es die
  Start-Kategorien doppelt (andere IDs). Liegen auf beiden Seiten eigene Daten, fragt die App:
  „Drive-Stand übernehmen“ (empfohlen) oder „Zusammenführen“.
- **Gleichzeitiges Hochladen:** Kurz vor dem Hochladen prüft die App die Drive-Version. Hat ein
  anderes Gerät inzwischen hochgeladen, führt sie zuerst dessen Stand zusammen. Ändert der
  Nutzer während des Abgleichs etwas, beginnt der Abgleich von vorn.
- **Versionen:** Der Drive-Stand wird beim Laden migriert. Stammt er aus einer neueren
  App-Version, bricht der Abgleich mit einer Meldung ab (nichts wird überschrieben).
- Auch die Einstellungen (Hinweis-Schwellen, die drei Übersichts-Kategorien) werden abgeglichen.
- Die Client-ID, „verbunden“ und der Zeitpunkt des letzten Abgleichs liegen nur auf dem Gerät
  (localStorage).

## D61 – Anmeldung und Berechtigung
- Google Identity Services im **Token-Verfahren** (reine Web-App, kein Server, kein
  Client-Geheimnis). Die Bibliothek wird erst geladen, wenn Drive genutzt wird.
- Berechtigung **`drive.file`**: Die App sieht nur Dateien, die sie selbst angelegt hat – nicht
  den Rest des Drives. Diese Berechtigung gilt bei Google als unkritisch.
- Das Zugangs-Token gilt ca. 1 Stunde und liegt **nur im Arbeitsspeicher**. Nach einem Neustart
  zeigt der Wolken-Knopf oben „Anmelden“; ein Antippen genügt (Browser erlauben das
  Google-Fenster nur nach einem Klick).
- Die Client-ID trägt der Nutzer in den Stammdaten ein – sie steht nicht im Code (CLAUDE.md:
  keine Zugangsdaten im Repository).
- Wolken-Knopf oben rechts: ☁ Anmelden · ⟳ läuft · ✓ abgeglichen · ⚡ offline · ? Entscheiden ·
  ! Fehler. Ohne eingerichtetes Drive ist er ausgeblendet.

## D62 – Backups
*Entscheidung des Nutzers: letzte 30 + je Tag*

- Nach jedem Hochladen entsteht in `Backups/` eine Kopie (`backup-JJJJ-MM-TTTHH-MM-SS.json`).
- Behalten werden die **30 neuesten** und **je Kalendertag der letzten 30 Tage das neueste**;
  die übrigen kommen in den Drive-Papierkorb (dort von Google nach 30 Tagen gelöscht).
- Stammdaten → Google Drive → „Backups in Drive anzeigen“ → **Wiederherstellen**: ersetzt den
  Stand auf dem Gerät und in Drive. Der bisherige Stand wird vorher als
  `…-vor-wiederherstellung.json` gesichert.

## D63 – Belege
- An Einnahmen und Ausgaben (nicht an Umbuchungen) lassen sich mehrere Fotos/PDFs hängen:
  „📷 Foto aufnehmen“ (Kamera am Handy) oder „+ Datei wählen“.
- Bilder werden vor dem Speichern verkleinert (längste Seite 1600 px, JPEG 80 %); PDFs bleiben
  unverändert. Höchstens 15 MB je Datei.
- Neue Belege liegen zuerst nur auf dem Gerät (Schublade `belegDateien`, wird nicht
  abgeglichen) und werden beim nächsten Abgleich in `Belege/` hochgeladen
  (Name: Datum + Empfänger/Absender bzw. Kategorie). An der Buchung steht
  `belege: [{ id, name, mime, groesse, driveId, hinzugefuegtAm }]`.
- Ansehen: Bilder in einem Dialog, PDFs in einem neuen Fenster. Auf einem anderen Gerät lädt die
  App die Datei bei Bedarf aus Drive und speichert sie zwischen.
- Entfernte Belege und Belege endgültig gelöschter Buchungen kommen in den **Drive-Papierkorb**
  (vorgemerkt, falls gerade offline).
- Der Filter „ohne Beleg“ (Etappe 3) wirkt jetzt.
- DB-Struktur Version 6 (Schublade `belegDateien`). Das Datenmodell bleibt Version 8 (das Feld
  `belege` gab es schon).

## D64 – Export
*Entscheidung des Nutzers: CSV für Excel*

- CSV mit Semikolon, Dezimalkomma, Datum TT.MM.JJJJ, UTF-8 mit BOM und CRLF – so öffnet Excel
  (deutsch) die Datei per Doppelklick richtig, ohne Zusatzprogramm und offline.
- Spalten: Datum, Konto, Art, Empfänger/Absender, Hauptkategorie, Unterkategorie, Betrag (€,
  Ausgaben negativ), Status, Notiz, Projekt, Gegenkonto, Belege (Anzahl). Umbuchungen einmal
  (vom Abgangskonto), Papierkorb nicht.
- Texte, die mit `=`, `+`, `-` oder `@` beginnen, bekommen ein `'` davor, damit Excel sie nicht als
  Formel ausführt.
- Stammdaten → Export: alle Buchungen als CSV und der komplette Datenstand als JSON.
  Alle Buchungen → Liste: „Als CSV (Excel)“ exportiert die gefilterte Liste.

## D65 – Veröffentlichung mit GitHub Pages
*Entscheidung des Nutzers*

- Statisches Hosting des Codes unter `https://NAME.github.io/FinanzApp/` (öffentliches
  Repository, weil GitHub Pages für kostenlose Konten nur so geht). Im Repository liegen nur
  Code, Dokumentation und erfundene Testdaten – keine Finanzdaten, keine Zugangsdaten.
- Alle Pfade sind relativ, Service Worker und Manifest funktionieren daher auch im
  Unterordner `/FinanzApp/`. `.nojekyll` sorgt dafür, dass GitHub die Dateien unverändert
  ausliefert.
- Die Pages-Adresse muss beim Google-Client als „Autorisierte JavaScript-Quelle“ eingetragen
  werden.

---

# Nach Etappe 6: sauberer Start, App-Sperre, Archiv

## D66 – Alles löschen und neu beginnen
*Wunsch des Nutzers: vor dem Start mit echten Daten wirklich alles löschen; Startsatz frisch*

- Stammdaten → „Alles löschen und neu beginnen“, mit doppelter Rückfrage (zweites Mal
  „LÖSCHEN“ eintippen).
- Auf dem Gerät: alle abgeglichenen Sammlungen werden geleert, danach gibt es nur den frischen
  Kategorie-Startsatz und die Standard-Einstellungen (`leererStand()` in `js/db.js`). Auch die
  zwischengespeicherten Belege und Archive werden gelöscht.
- In Google Drive (wenn verbunden): Belege, Backups und Archive werden **endgültig** gelöscht
  (nicht in den Papierkorb). Die Datendatei wird mit dem leeren Stand überschrieben.
- **Neustart-Kennung:** Die Datendatei bekommt eine neue `neustartId`. Jedes Gerät merkt sich
  die Kennung beim Abgleich. Ein anderes Gerät erkennt beim nächsten Abgleich die neue Kennung,
  fragt „Hier auch löschen?“ und übernimmt dann den leeren Stand – es lädt seine alten Daten
  also nicht wieder hoch. Auch ein Gerät, das zum ersten Mal verbindet, übernimmt einen bewusst
  geleerten Drive-Stand nicht stillschweigend mit seinen eigenen Daten, sondern fragt.
- Bleiben: Client-ID und Drive-Verbindung, App-Sperre.
- Die Testdaten-Knöpfe erscheinen nur noch beim Entwickeln am PC (`localhost`), nicht in der
  veröffentlichten App.

## D67 – App-Sperre
*Entscheidungen des Nutzers: PIN + Fingerabdruck; beim Öffnen und nach 5 Minuten im Hintergrund*

- PIN mit 4–8 Ziffern. Gespeichert wird nur ein Hash (PBKDF2-SHA-256, 150.000 Runden, Salz),
  nie die PIN selbst.
- Zusätzlich Fingerabdruck/Gesicht bzw. Windows Hello über WebAuthn (eingebauter
  „Plattform-Authentifikator“, Nutzerprüfung erforderlich). Ohne Server wird das Ergebnis nur
  lokal ausgewertet – das reicht für einen Sichtschutz.
- Sperrt beim Öffnen und, wenn die App mindestens die eingestellte Zeit (sofort, 1, 5, 15,
  30 Minuten; Standard 5) im Hintergrund war. Beim Sperren werden offene Dialoge geschlossen
  (ungespeicherte Eingaben gehen verloren) und der Inhalt verborgen.
- Nach 5 falschen PINs Wartezeit von 30 Sekunden, danach jeweils doppelt so lang.
- **PIN vergessen:** Die komplette Datenbank dieses Geräts wird gelöscht (auch die PIN). Die
  Daten kommen nach dem Verbinden aus Google Drive zurück; nicht abgeglichene Änderungen gehen
  verloren.
- Die Einstellungen gelten nur auf diesem Gerät (meta `sperre`, nicht abgeglichen).
- **Grenze:** Die Sperre ist ein Sichtschutz, keine Verschlüsselung. Wer technisch versiert
  ist und das entsperrte Gerät hat, kommt über die Entwicklerwerkzeuge des Browsers an die
  Daten.

## D68 – Archivierung alter Jahre (Datenmodell Version 9)
*Entscheidung des Nutzers: archivierte Jahre bleiben lesend ansehbar*

- Archiviert wird immer das **älteste** Jahr mit Buchungen, und nur Jahre vor dem laufenden.
  Liegen Buchungen dieses Jahres im Papierkorb, muss er erst geleert werden.
- Beim Archivieren (`js/archiv.js`, reine Funktionen mit Tests):
  - Buchungen (beide Hälften von Umbuchungen) und Kontoabstimmungen des Jahres kommen in die
    Drive-Datei `finanzapp-archiv-JJJJ.json` (mit Kopie der Konten, Kategorien und Projekte für
    die Namen) und werden aus dem Datenstand entfernt.
  - Jedes Konto, das vorher begann, startet am 01.01. des Folgejahres mit dem Kontostand vom
    31.12. als Anfangssaldo – alle Kontostände bleiben gleich.
  - Geplante Einmalbuchungen, die durch eine archivierte Buchung erledigt sind, werden als
    erledigt markiert.
  - Projektkosten des Jahres werden im Archiv-Eintrag gemerkt und zählen weiter in der
    Projektsumme („davon … archiviert“).
  - Ein Eintrag in der neuen, abgeglichenen Sammlung `archive` hält fest, was zum Zurückholen
    nötig ist (alte Anfangssalden/Stichtage, Markierungen).
- Archivieren und Zurückholen gehen nur mit verbundenem, abgeglichenem Google Drive.
- **Ansehen:** siehe D69 – archivierte Jahre sind in „Alle Buchungen“ immer mit enthalten.
- **Zurückholen:** nur das zuletzt archivierte Jahr. Buchungen, Abstimmungen, Anfangssalden und
  Markierungen werden wiederhergestellt, die Archivdatei kommt in den Drive-Papierkorb.
- Hinweis: Die Budgethinweise der Übersicht rechnen nur mit nicht archivierten Buchungen –
  deshalb der Tipp, erst im Frühjahr zu archivieren.
- Migration 8 → 9: `archive: []`. DB-Struktur 7 (Schubladen `archive` und lokal
  `archivDateien`).
- `tools/fake-drive.js` ersetzt beim Testen im Browser Google-Anmeldung und Drive durch eine
  Attrappe; die App selbst lädt die Datei nie.

## D69 – Archiv nur von Hand, Auswertungen über alle Jahre
*Wunsch des Nutzers*

- Archivieren und Zurückholen passieren **ausschließlich** über die Knöpfe in den Stammdaten,
  jeweils mit Rückfrage. Es gibt keine Automatik (kein Zeitplan, kein Archivieren beim Start
  oder Abgleich).
- „Alle Buchungen“ zeigt immer **alle Jahre von Beginn an**: Die Buchungen archivierter Jahre
  werden (aus dem Zwischenspeicher oder aus Drive) dazugeladen und zählen in Liste, Filtern,
  Sortierung, Analyse, Durchschnitten, Empfänger-Auswertung und CSV-Export ganz normal mit.
  Sie tragen die Marke „Archiv“ und lassen sich nicht bearbeiten (Hinweis: Jahr zurückholen).
- Das frühere Auswahlfeld „Datenbestand“ entfällt. „Ansehen“ in den Stammdaten stellt den
  Filter auf das archivierte Jahr.
- Ist ein Archiv auf einem Gerät noch nicht geladen (anderes Gerät, nicht bei Google
  angemeldet), steht oben ein Hinweis mit „Aus Google Drive laden“ – so fehlt nie still ein Jahr.
- Projektsummen enthalten archivierte Kosten weiterhin (D68).

## D70 – Hinweis auf nicht Hochgeladenes, Anmeldung automatisch erneuern
*Wunsch des Nutzers: Hinweis + automatisch erneuern*

- **Grenze:** Google gibt reinen Web-Apps ohne eigenen Server nur ein Zugangs-Token für etwa
  eine Stunde. Eine dauerhafte Anmeldung (Refresh-Token) bräuchte einen Server mit
  Client-Geheimnis – das widerspricht dem Rahmen (nur statisches Hosting).
- **Hinweis:** Die App zählt, wie viele Einträge sich seit dem letzten Abgleich geändert haben
  (`anzahlUnterschiede` gegenüber der Basis). Sind es mehr als null und ist gerade kein
  Abgleich möglich (nicht angemeldet, offline, Fehler, Rückfrage offen), zeigt der Wolken-Knopf
  gut sichtbar „⬆ N nicht hochgeladen“.
- **Automatisch erneuern:** Ist die Anmeldung abgelaufen oder läuft sie in den nächsten
  10 Minuten ab, erneuert die App sie beim nächsten Antippen irgendwo in der App und gleicht
  danach ab (auch um Änderungen der anderen Geräte zu holen). Weil die Zustimmung schon
  erteilt ist, blitzt das Google-Fenster nur kurz auf. Browser erlauben das Fenster nur direkt
  nach einem Antippen – deshalb nicht völlig im Hintergrund.
- Bricht der Nutzer das Fenster ab oder schlägt es fehl, versucht die App es erst wieder, wenn
  sie erneut in den Vordergrund kommt (kein ständiges Aufpoppen). Über dem Sperrbildschirm wird
  nie erneuert.
- Die Google-Anmeldung wird beim Start schon geladen, damit sie nach dem Antippen sofort bereit ist.

## D71 – Buchung kopieren und als wiederkehrend übernehmen
*Wunsch des Nutzers*

- Im Dialog einer bestehenden Buchung stehen oben zwei Knöpfe:
  - **„⧉ Kopieren“** öffnet eine neue Buchung mit denselben Werten (Art, Betrag,
    Empfänger/Absender, Kategorie, Konto bzw. Von/Auf, Notiz, Projekt) und dem **heutigen Datum**,
    das sich ändern lässt. Belege werden nicht mitkopiert, Status ist „gebucht“.
  - **„↻ Als wiederkehrend anlegen“** öffnet den Dialog „Neue wiederkehrende Buchung“, vorbelegt
    mit diesen Werten. Bezeichnung = Empfänger/Absender, sonst Notiz, sonst Kategorie.
    Intervall monatlich. Erster Termin = einen Monat nach dieser Buchung (am selben Tag; lag sie
    am Monatsletzten, dann „Immer am Monatsletzten“). So zählt die schon gebuchte Buchung nicht
    doppelt. Alles lässt sich vor dem Speichern anpassen.
- Beide nehmen die Werte, die gerade im Dialog stehen. Die ursprüngliche Buchung bleibt
  unverändert (ungespeicherte Änderungen an ihr werden verworfen).

## D72 – Mehrfachauswahl in den Filtern, Zukunft ohne eigene Hintergrundfarbe
*Wunsch des Nutzers*

- **Filter „Alle Buchungen“:** Konto, Art, Kategorie, Empfänger/Absender und Status sind
  Aufklapplisten mit Häkchen. Nichts angehakt = alle. Innerhalb eines Filters gilt „oder“
  (z. B. Giro oder Tagesgeld), zwischen den Filtern „und“. „Auswahl aufheben“ setzt einen
  Filter zurück; ein Tipp daneben schließt die Liste.
- **Kategorie:** Eine angehakte Hauptkategorie umfasst alle ihre Unterkategorien (diese
  erscheinen dann angehakt und gesperrt). Haupt- und einzelne Unterkategorien anderer
  Gruppen lassen sich mischen.
- **Mehrere Konten:** Eine Umbuchung zwischen zwei gewählten Konten erscheint einmal und
  ohne Wirkung (Geld bleibt in der Auswahl). Eine Umbuchung zu einem nicht gewählten Konto
  zählt mit + / − aus Sicht des gewählten Kontos.
- Antippen einer Zeile in der Analyse „Nach Empfänger/Absender“ wählt genau diesen einen aus.
- **Zukunft bis 2050 und Zukunftsmonate:** gleiche Kartenfarbe wie alle anderen Bereiche
  (ersetzt den getönten Hintergrund aus Etappe 5). Als Annahme gekennzeichnet bleiben die
  Werte durch Kursivschrift.

## D73 – „Alle Buchungen“ als Tabelle mit Sortierung per Spaltenkopf
*Wunsch des Nutzers: mehrstufig, Standardspalten, am Handy kompakt*

- **Am PC (ab 768 px):** Tabelle mit den Spalten Datum · Empfänger/Absender · Kategorie
  (Haupt › Unter) · Konto · Notiz · Betrag. Die Kopfzeile bleibt beim Scrollen oben stehen.
  Zeilen leicht gestreift, Antippen öffnet wie bisher die Buchung. „vorgemerkt“ und „Archiv“
  bleiben als Marke beim Empfänger/Absender.
- *Seit D103 nur noch eine Sortierstufe – der folgende Absatz gilt nicht mehr.*
- **Sortieren:** Klick auf einen Spaltenkopf macht diese Spalte zur ersten Sortierstufe. Die
  vorher angeklickten Spalten bleiben als 2. und 3. Stufe erhalten (höchstens 3). Ein erneuter
  Klick auf die erste Spalte dreht die Richtung um. Ziffern im Kopf zeigen die Reihenfolge,
  über der Tabelle steht sie als Text („Sortiert nach Betrag ↓, dann Kategorie ↑ …“).
  „Sortierung zurücksetzen“ führt zurück zu Datum, neueste zuerst.
- Erste Richtung: Datum und Betrag absteigend, Texte A–Z. Leere Texte stehen am Ende.
  Bei vollständigem Gleichstand entscheidet das Datum (Richtung der ersten Stufe).
- **Betrag mit Vorzeichen:** absteigend = größte Einnahmen zuerst, aufsteigend = größte
  Ausgaben zuerst. Umbuchungen ohne Kontofilter zählen als 0 und stehen untereinander nach Höhe.
- **Am Handy:** zweizeilige Zeilen wie bisher (oben Empfänger/Absender, darunter Datum ·
  Kategorie · Konto · Notiz, rechts der Betrag). Darüber Sortierknöpfe Datum, An/Von,
  Kategorie, Betrag mit derselben Logik. Ohne Empfänger/Absender steht oben die Kategorie.
- Die Sortierung bleibt erhalten, solange die App offen ist (wie die Filter).

## D74 – Relevante Ausgaben (Block unten im Tab „Projekte“)
*Wunsch des Nutzers: allgemeine Sammlung, eine Liste mit Gruppen, Erfassung wie eine Buchung,
Belege unbedingt (eigener Drive-Ordner), Anzeige nach Jahren mit Summen*

- **Zweck:** eine Sammelliste wichtiger Ausgaben, z. B. für Garantie, Steuer oder als Nachweis –
  auch aus früheren Jahren (Datum ab 1990 möglich, gedacht ab 2010).
- **Zwei Quellen:**
  1. **Eigene Einträge** (neue Sammlung `relevant`, Datenversion 10): Betrag, Empfänger,
     Kategorie (optional, Ausgaben-Kategorien), Datum, Gruppe, Notiz, Belege. Sie gehören zu
     keinem Konto und zählen **nirgends** mit – nicht im Kontostand, nicht im Budget, nicht in
     der Prognose, nicht unter „Alle Buchungen“.
  2. **Echte Ausgaben mit Häkchen** „Relevante Ausgabe“ im Buchungsdialog (Felder `relevant`,
     `relevantGruppe` an der Buchung). Sie erscheinen automatisch in der Liste; es wird nichts
     kopiert. Ändert man die Buchung, ändert sich die Zeile mit. Nur bei Ausgaben.
     Markierte Buchungen aus archivierten Jahren erscheinen (nur lesen), wenn das Archiv auf
     dem Gerät geladen ist.
- **Gruppe:** freier Text mit Vorschlägen (z. B. „Haus“, „Garantie“), Groß/klein egal. Über der
  Liste kann man nach Gruppe filtern (auch „Ohne Gruppe“).
- **Anzeige:** Gesamtsumme, darunter je Jahr ein aufklappbarer Block (neuestes Jahr offen) mit
  Anzahl und Jahressumme; darin eine Tabelle wie unter „Alle Buchungen“ (Datum · Empfänger ·
  Kategorie · Gruppe · Notiz · Betrag). Markierte Buchungen tragen ihr Konto als Marke, 📎 zeigt
  Belege. Antippen öffnet den Eintrag bzw. die Buchung. Am Handy zweizeilig.
- **Belege in Google Drive:** neuer Ordner `Finanzapp/Relevante Ausgaben`.
  - Belege eigener Einträge werden direkt dort abgelegt.
  - Belege markierter Buchungen liegen wie immer unter `Belege`; zusätzlich legt der Abgleich
    eine **Kopie** in `Relevante Ausgaben` an (`beleg.relevantDriveId`). Wird das Häkchen
    entfernt oder die Buchung in den Papierkorb gelegt, kommt die Kopie in den Drive-Papierkorb
    (das Original bleibt). Wird ein Beleg entfernt oder die Buchung endgültig gelöscht, gehen
    Original und Kopie in den Drive-Papierkorb.
- **Löschen:** eigene Einträge kommen zuerst in den Papierkorb (Stammdaten → Papierkorb,
  eigener Abschnitt „Relevante Ausgaben“), von dort wiederherstellen oder endgültig löschen.
- Testdaten (nur localhost): drei erfundene Einträge (2012, 2018, 2021) und die Test-Buchung
  „Architekturbüro Muster“ mit Häkchen.

## D75 – Schlankere Übersicht am Handy
*Wunsch des Nutzers – gilt nur am Handy (Bildschirm schmaler als 768 px), am PC bleibt alles gleich*

- **Kennzahlen oben:** Die drei wählbaren Kategorien (Auswahlliste + Betrag + Budget) entfallen.
  Ihre Auswahl bleibt gespeichert und erscheint am PC weiter.
- **Buchungen eines Kontos (Monatsansicht):** ohne Kategorie. Oben steht der Empfänger/Absender,
  ohne Angabe die Notiz, ohne beides ausnahmsweise die Unterkategorie. Darunter nur noch die
  Notiz (wenn es einen Empfänger/Absender gibt). Die Tageszeilen mit Datum und Tagesstand
  bleiben (Wunsch des Nutzers), die Reihenfolge bleibt chronologisch nach Buchungsdatum.
- **Noch erwartet bis Monatsende:** ohne Datum und Kategorie; darunter nur Empfänger/Absender
  bzw. bei Umbuchungen das Zielkonto. Die Reihenfolge bleibt nach Fälligkeitsdatum.
- **Zukunft bis 2050:** sichtbar sind der Rest des laufenden Jahres und die nächsten drei Jahre.
  Die späteren Jahre bis 2050 blendet der Knopf „Weitere Jahre bis 2050 anzeigen“ ein (und
  wieder aus); die Wahl bleibt erhalten, solange die App offen ist.

## D76 – Übersicht am Handy: einzeilige Buchungen, Umbuchungen ausblendbar
*Wunsch des Nutzers – ergänzt D75, gilt nur am Handy (unter 768 px), am PC bleibt alles gleich*

- **Buchungen eines Kontos:** genau eine Zeile – Empfänger/Absender und Betrag. Ohne Angabe
  steht die Notiz dort, ohne beides „Ausgabe“ bzw. „Einnahme“. Keine Kategorie, keine
  Unterkategorie, keine zweite Zeile. Zu lange Namen werden mit „…“ abgeschnitten (der volle
  Name steht im Tooltip und im Buchungsdialog). Die Marke „vorgemerkt“ bleibt.
- **Noch erwartet bis Monatsende:** ebenfalls eine Zeile – Empfänger/Absender, ohne Angabe die
  Bezeichnung; Marken „einmalig“/„überfällig“ bleiben.
- **Umbuchungen:** in beiden Listen standardmäßig ausgeblendet; ein Tag, an dem nur Umbuchungen
  stehen, verschwindet samt Tageszeile. Der Knopf „Umbuchungen einblenden (n)“ blendet sie ein
  (und wieder aus); die Wahl gilt für alle Listen der Übersicht, bis die App geschlossen wird.
  Summen, Tagesstände und Prognose rechnen unverändert mit den Umbuchungen.
- Bewusst unverändert (Wunsch des Nutzers): Budgethinweise, die Budget-Zeilen unter „Noch
  erwartet“ und die Posten in „Zukunft bis 2050“.

## D77 – Umbuchungen auch unter „Alle Buchungen“ am Handy ausblendbar
*Wunsch des Nutzers – nur am Handy (unter 768 px), am PC unverändert*

- Wie in der Übersicht (D76) sind Umbuchungen in der Liste „Alle Buchungen“ am Handy zunächst
  ausgeblendet. Der Knopf „Umbuchungen einblenden (n)“ über der Liste blendet sie ein und wieder
  aus. Es ist derselbe Schalter wie in der Übersicht – die Wahl gilt für beide Listen, bis die
  App geschlossen wird.
- Ausnahme: Ist im Filter „Art“ ausdrücklich „Umbuchungen“ angehakt, werden sie sofort gezeigt
  (ohne Knopf) – sonst wäre die gefilterte Liste leer.
- Summen, Zähler, Analyse und CSV-Export bleiben unverändert (sie enthalten die Umbuchungen wie
  bisher; Umbuchungen zählen ohnehin nicht als Einnahme oder Ausgabe).

## D78 – Übersicht am PC als Tabelle, Umbuchungen überall ausblendbar, ohne drei Kategorien
*Wunsch des Nutzers: Tabelle mit Stand-Spalte, ohne Sortieren per Klick, Umbuchungen zunächst aus*

- **Buchungen eines Kontos am PC (ab 768 px):** Tabelle wie unter „Alle Buchungen“ mit den
  Spalten Datum · Empfänger/Absender · Kategorie (Haupt › Unter) · Notiz · Betrag · **Stand**.
  „Stand“ ist der Kontostand nach dieser Buchung. Keine Tageszeilen mehr, neueste Buchung oben,
  immer nach Datum (kein Sortieren per Spaltenkopf – sonst passte der Stand nicht zur
  Reihenfolge). Antippen öffnet die Buchung. Am Handy bleibt die Ansicht aus D75/D76.
- **Umbuchungen:** jetzt auch am PC in der Übersicht (Buchungen und „Noch erwartet“) und unter
  „Alle Buchungen“ zunächst ausgeblendet, mit dem Knopf „Umbuchungen einblenden (n)“. Ersetzt
  „am PC unverändert“ aus D76/D77. Der Stand rechnet die ausgeblendeten Umbuchungen mit; Summen,
  Analyse und CSV-Export bleiben unverändert.
- **Kennzahlen oben:** Die drei wählbaren Kategorien entfallen auch am PC (ersetzt die in
  CLAUDE.md genannte „Budgetauslastung der wichtigsten Kategorien“ in der Kennzahlen-Leiste;
  Budgets sieht man weiter unter „Noch erwartet“ und in den Budgethinweisen). Die früher
  gespeicherte Auswahl (Einstellung „uebersicht“) bleibt unbenutzt liegen und stört nicht.

## D79 – Übersicht: 10er-Grenze ohne Umbuchungen, Tageszeilen am PC, Zukunft auch am PC eingeklappt
*Wunsch des Nutzers*

- **„Letzte 10 Buchungen“:** Umbuchungen zählen nicht mit. Gezeigt werden die letzten zehn echten
  Buchungen (Einnahmen/Ausgaben); Umbuchungen dazwischen erscheinen nur, wenn sie eingeblendet
  sind. Auch die Anzahl in der Kopfzeile („Letzte 10 von N Buchungen“) und „Alle N Buchungen
  anzeigen“ zählen ohne Umbuchungen. Gilt am Handy und am PC.
- **PC-Tabelle:** Die Tageszeilen mit Datum und Tagesstand stehen wieder als Zwischenzeilen in
  der Tabelle (ergänzt D78). Ein Tag mit nur Umbuchungen verschwindet samt Tageszeile, solange
  Umbuchungen ausgeblendet sind. Die Spalte „Stand“ je Buchung bleibt.
- **Zukunft bis 2050:** auch am PC nur Rest des laufenden Jahres plus die nächsten drei Jahre;
  die übrigen Jahre bis 2050 per Knopf „Weitere Jahre bis 2050 anzeigen“ (wie D75 am Handy).

## D80 – PC-Tabelle der Übersicht ohne Spalte „Stand“
*Wunsch des Nutzers – mehr Platz für die übrigen Spalten*

- Die Spalte „Stand“ je Buchung (D78) entfällt. Der Kontostand am Ende des Tages steht in der
  Tageszeile rechtsbündig unter der Spalte „Betrag“ (D79). Spalten jetzt: Datum ·
  Empfänger/Absender · Kategorie · Notiz · Betrag.

## D81 – Updates sofort sichtbar: Service Worker umgeht den Browser-Zwischenspeicher
*Anlass: Nach dem Hochladen zeigte der PC noch die alte Spalte „Stand“*

- **Ursache:** GitHub Pages erlaubt Browsern, jede Datei bis zu 10 Minuten aufzuheben
  (`Cache-Control: max-age=600`). Der Service Worker holte Dateien „Netz zuerst“, aber über diesen
  Browser-Zwischenspeicher – und füllte bei einem Update sogar seinen Offline-Speicher damit. So
  konnte kurz nach dem Hochladen noch die alte Version erscheinen.
- **Lösung:** Der Service Worker fragt jetzt bei jeder Datei mit `cache: 'no-cache'` beim Server
  nach (ist nichts geändert, antwortet der Server nur kurz „unverändert“), und beim Installieren
  einer neuen Version lädt er alle Dateien mit `cache: 'reload'` frisch. Offline bleibt alles wie
  bisher (gespeicherte Kopie).
- Geräte mit der alten Version bekommen diese Verbesserung beim nächsten Update automatisch; bis
  dahin hilft Strg+F5 bzw. App schließen und nach einigen Minuten neu öffnen.

## D82 – Tageszeilen in der PC-Tabelle farblich abgehoben
*Wunsch des Nutzers*

- Die Tageszeile mit Datum und Tagesstand (D79/D80) hat in der PC-Tabelle der Übersicht einen
  leicht getönten Hintergrund (Farbe `--flaeche-2`, im hellen und dunklen Modus passend), runde
  Ecken, etwas Abstand nach oben und kräftigere Schrift. So trennt sie die Tage sichtbar von den
  Buchungen. Am Handy unverändert.

## D83 – App-Login: ein Passwort für alle Geräte, Passkey je Gerät (ersetzt die PIN aus D67)
*Wunsch des Nutzers: Passwort mind. 8 Zeichen, immer Pflicht, „vergessen“ über Google-Anmeldung,
Sperrzeit wie bisher wählbar (Standard 5 Minuten)*

- **Passwort für alle Geräte:** Gespeichert wird nur ein Prüfwert (PBKDF2-SHA-256, 210.000 Runden,
  zufälliges Salz) als Eintrag `login` in der Sammlung `einstellungen`. Damit wird er wie alle Daten
  mit Google Drive abgeglichen und gilt auf allen Geräten. Das Passwort selbst wird nie gespeichert.
  Keine neue Datenversion nötig (neuer Eintrag in einer bestehenden Sammlung).
- **Pflicht:** Ohne Passwort ist die App nicht nutzbar. Gibt es noch keins (erster Start nach dem
  Update, neues Gerät), erscheint „Passwort festlegen“; ausschalten lässt sich der Login nicht.
  Die alte PIN je Gerät entfällt.
- **Weiteres Gerät:** „Von Google Drive holen“ meldet sich bei Google an, liest das Passwort aus der
  Datendatei (nur lesen, kein Abgleich) und zeigt dann die Anmeldung. Legt man auf einem neuen Gerät
  ohne Abgleich ein eigenes Passwort fest, übernimmt der erste Abgleich das Passwort aus Drive
  (das neue Gerät hat sonst keine Daten); hatten beide Geräte schon eigene Daten, fragt der Abgleich
  wie bei jedem Widerspruch nach.
- **Passkey:** je Gerät einzurichten (Stammdaten → App-Login, mit Passwort bestätigt); gespeichert
  wird nur die Kennung auf diesem Gerät (meta `sperre`). Das Gerät prüft Fingerabdruck/Gesicht bzw.
  Windows Hello (userVerification „required“). Das Passwort funktioniert immer zusätzlich.
- **Passwort vergessen:** Anmeldung mit dem Google-Konto; nur wenn darin der Finanzen-Datenstand
  liegt, darf ein neues Passwort festgelegt werden (gilt nach dem Abgleich überall). Fehlt auf dem
  Gerät die Client-ID, wird sie abgefragt. Keine Daten gehen verloren.
- **Sperrzeit:** je Gerät wählbar (sofort, 1, 5, 15, 30 Minuten im Hintergrund), Standard 5 Minuten.
  Nach 5 falschen Passwörtern wartet die App 30 s, danach jeweils doppelt so lange.
- **Kein Abgleich hinter dem Anmeldebildschirm:** Solange gesperrt ist, gleicht die App nicht ab
  (Rückfragen würden sonst Buchungsdaten zeigen); nach dem Anmelden wird nachgeholt.
- „Alles löschen und neu beginnen“ behält das Passwort.
- **Grenze (bewusst, Möglichkeit A):** Der Login schützt den Zugang zur Oberfläche, verschlüsselt die
  Daten im Browser aber nicht (Möglichkeit B „echte Verschlüsselung“ wurde besprochen und verworfen).

## D84 – Eigene Reihenfolge der Konten (▲/▼)
*Wunsch des Nutzers: Pfeilknöpfe statt Ziehen*

- Konten tragen das Feld `reihenfolge` (Datenversion 11). Die Migration startet mit der bisherigen
  Ordnung: alphabetisch, archivierte zuletzt. Neue Konten kommen ans Ende.
- **Stammdaten → Konten:** Jedes aktive Konto hat ▲ und ▼; ein Tipp tauscht es mit dem Nachbarn.
  Oben bzw. unten sind die Pfeile ausgegraut. Archivierte Konten haben keine Pfeile und stehen
  immer hinter den aktiven.
- Die Reihenfolge gilt überall gleich: Kontoknöpfe in der Übersicht, Kontoauswahl beim Buchen,
  bei wiederkehrenden und geplanten Buchungen und Budgets, Filter unter „Alle Buchungen“.
- Sie wird wie alle Daten über Google Drive abgeglichen (gilt also auf PC und Handy). Ändert man
  sie gleichzeitig auf zwei Geräten, fragt der Abgleich wie bei jedem Widerspruch nach.

## D85 – Budgets gelten je Konto
*Wunsch des Nutzers; ersetzt in D34 „Belastetes Konto“ die Regel, dass alle Konten das Budget verbrauchen*

- Ein Budget gilt für **eine Hauptkategorie auf einem Konto** und einen Monat. Verbraucht wird es
  nur von Ausgaben auf diesem Konto: echte Buchungen, offene wiederkehrende Buchungen und (in der
  Zukunft) geplante Einmalbuchungen. Projektausgaben zählen weiter nicht (D52).
- **Konto ohne eigenes Budget** (Vorschlag angenommen): Eine Ausgabe dort zählt gegen kein Budget –
  sie ist eine normale Ausgabe im Kontostand und in der Prognose. Wer auch dieses Konto im Blick
  haben will, legt dort ein eigenes Budget an.
- Pro Hauptkategorie ist jetzt **je Konto** ein wiederkehrendes Budget erlaubt
  (z. B. Lebensmittel: Giro 400 €, Kreditkarte 100 €). Doppelt auf demselben Konto bleibt gesperrt.
- **Budgethinweise je Konto:** Die Prüfung „N Monate in Folge über/unter Budget“ läuft je Konto und
  Kategorie; die Karte nennt das Konto („Lebensmittel (Giro)“). „Übernehmen“ ändert das Budget
  genau dieses Kontos. Entscheidungen (übernommen/abgelehnt/später) speichern das Konto mit; ältere
  Entscheidungen ohne Konto gelten für alle Konten der Kategorie, bis sie auslaufen.
- In der Zeitleiste trägt ein Budgetposten das Konto im Namen, wenn die Kategorie auf mehreren
  Konten ein Budget hat. „Nur diesen Monat ändern“ trifft das Budget des richtigen Kontos.
- Keine neue Datenversion nötig: Jedes Budget hatte schon ein Konto (D34).

## D86 – Budgets im Annahmen-Tab nach Konten gruppiert
*Wunsch des Nutzers*

- Die Budgetliste ist nach Konten gruppiert, in der eigenen Konten-Reihenfolge (D84). Innerhalb
  eines Kontos alphabetisch nach Kategorie, wiederkehrende vor einmaligen Budgets.
- Unter jeder Gruppe steht eine **Zwischensumme** des Kontos für den laufenden Monat
  (wiederkehrende Beträge dieses Monats + einmalige Budgets dieses Monats). Darunter wie bisher die
  Gesamtsumme aller Budgets des Monats.
- Das Konto steht nicht mehr in jeder Zeile, weil es die Gruppenüberschrift nennt.

## D87 – Budgetsummen im Annahmen-Tab für den Folgemonat
*Wunsch des Nutzers; ändert D86*

- Die Zwischensummen je Konto und die Gesamtsumme der Budgets beziehen sich immer auf den
  **Folgemonat** (z. B. im November auf Dezember), damit sie zur Planung des nächsten Monats passen.
- Gezählt wird, was in diesem Monat gilt: wiederkehrende Budgets mit ihrer dann gültigen Stufe bzw.
  Monatsausnahme und einmalige Budgets genau dieses Monats.
- Die Beträge in den einzelnen Zeilen bleiben unverändert (wiederkehrend: der Betrag, der jetzt gilt;
  künftige Änderungen stehen darunter).

## D88 – „Zukunft bis 2050“ unter jedem Monat
*Wunsch des Nutzers*

- In der Übersicht (einzelnes Konto) steht der Bereich „Zukunft bis 2050“ jetzt unter **jedem**
  Monat – auch beim Blättern in vergangene oder künftige Monate. Bisher stand er nur unter dem
  aktuellen Monat, sonst ein Hinweis „steht unter dem aktuellen Monat“.
- Inhalt und Startpunkt bleiben gleich: Die Zeitleiste beginnt immer mit dem Monat nach heute,
  unabhängig vom angezeigten Monat. Aufgeklappte Jahre/Monate bleiben beim Blättern aufgeklappt.

## D89 – „Zukunft bis 2050“ am Handy einzeilig
*Wunsch des Nutzers: wie die Buchungen*

- Nur am Handy (bis 767 px) steht in „Zukunft bis 2050“ jede Zeile einzeilig:
  - Monatszeilen mit kurzem Monatsnamen („Dez. 2026“), Veränderung und Stand.
  - Monatssumme beim Aufklappen kurz: „Ein. … · Aus. … · Umb. …“.
  - Posten: Datum, Text, Betrag; die Marken „wiederkehrend/geplant/Budget/gebucht“ und
    „nur dieser Monat geändert“ entfallen (Wahl des Nutzers). Zu lange Texte enden mit „…“.
- Gilt ebenso für die Posten, wenn man in einen Zukunftsmonat blättert (gleiche Liste).
- Am PC bleibt alles wie bisher, mit Marken und ausgeschriebenen Monaten.

## D90 – Jahresbudgets in Tranchen
*Wunsch des Nutzers; Antworten auf die Rückfragen in Klammern*

- Neben monatlichen und einmaligen Budgets gibt es **jährliche** (typ `jaehrlich`, Datenversion 12).
  Sie gelten je Hauptkategorie und Konto, wiederholen sich jedes Jahr ab einem Startjahr, optional
  bis zu einem Endjahr. Einen anderen Betrag ab einem Jahr erreicht man mit einem zweiten
  Jahresbudget, das nach dem Endjahr des ersten beginnt.
- **Verteilung im Jahr:**
  - *Zu einem Zeitpunkt:* ganzer Betrag zum Ende eines gewählten Monats (Monat statt Datum).
  - *Hälftig:* je die Hälfte zum 30.06. und 31.12.
  - *Je Quartalsende:* eigene Beträge in Euro je Quartal (Euro statt Prozent); das Jahresbudget ist die Summe.
- **Verbrauch:** Eine Tranche wird von den Ausgaben dieser Kategorie auf diesem Konto seit der vorigen
  Tranche verbraucht (die erste seit 1.1.). Echte, wiederkehrende und geplante Ausgaben zählen,
  Projektausgaben nicht (D52).
- **Rest und Überziehung:** Ist der Monat einer Tranche vorbei, wandert ihr Rest ins **Restbudget zum
  31.12.** Eine Überziehung verringert dieses Restbudget – das Jahr zählt als Ganzes (Wahl: „Ja“).
  Was am 31.12. übrig ist, verfällt; kein Übertrag ins neue Jahr.
- **Prognose:** Eine Tranche, die noch vor uns liegt, wirkt in ihrem Monat wie eine erwartete Ausgabe
  (nur ihr noch offener Rest). Im laufenden Monat steht sie unter „Noch erwartet“ als
  „Budget … (Jahresbudget)“ bzw. „(Restbudget Jahr)“, in „Zukunft bis 2050“ als „Budget … (Jahr)“ bzw.
  „Restbudget … (Jahr)“. Diese Posten lassen sich nicht einzeln für einen Monat ändern.
- **Entweder oder** (Wahl): Pro Kategorie und Konto gilt im selben Zeitraum entweder ein Monatsbudget
  (mit einmaligen) oder ein Jahresbudget; Überschneidungen lehnt die App beim Speichern ab.
- Jahresbudgets erzeugen keine Budgethinweise (die Regel „N Monate in Folge“ passt nicht zu Tranchen).
- Annahmen-Tab: Zeile „Jährlich · … · ab JJJJ“, Betrag „… / Jahr“, bei Quartalen die Aufteilung.
  Die Zwischensumme des Folgemonats (D87) zählt eine dort fällige Tranche mit (ohne Übertrag).
- Testdaten: Jahresbudget Kleidung auf der Kreditkarte, hälftig, 600 € pro Jahr.

## D91 – Budgets je Konto nach Art gruppiert
*Wunsch des Nutzers; ergänzt D86*

- Im Annahmen-Tab bleibt die Gruppierung nach Konten (D86). Innerhalb eines Kontos stehen die Budgets
  jetzt in Untergruppen **Monatlich – Jährlich – Einmalig** (nur Gruppen, die es gibt), darin
  alphabetisch nach Kategorie.
- Zwischensumme je Konto (Folgemonat, D87) und Gesamtsumme bleiben unverändert.

## D92 – Monatsbudgets: feste Abweichungen je Kalendermonat
*Wunsch des Nutzers: „Freizeit monatlich 100 €, immer im Juli 200 € und im Dezember 200 €“*

- Monatliche Budgets haben das Feld `kalenderMonate: [{ monat 1..12, betragCent }]` (Datenversion 13).
  Im Budget-Dialog unter „Abweichende Monate (jedes Jahr)“: Monat wählen, Betrag eintragen.
- **Fester Betrag** (Wahl des Nutzers): Im Juli gelten immer genau 200 €, auch wenn sich der normale
  Monatsbetrag später ändert („Betrag ändern ab …“). 0 € = in diesem Monat kein Budget.
- **Vorrang:** Einzel-Ausnahme für genau einen Monat (Zeitleiste, „nur diesen Monat ändern“) vor
  Kalendermonat-Abweichung vor der geltenden Stufe. Das Zurücksetzen einer Einzel-Ausnahme führt auf
  den Kalendermonat-Betrag zurück.
- Gilt überall, wo Monatsbudgets rechnen: laufender Monat, Zeitleiste bis 2050, Budgethinweise
  (Vergleich mit dem Budget des jeweiligen Monats) und die Zwischensummen im Annahmen-Tab.
- Anzeige im Annahmen-Tab: „jeden Juli: 200,00 € · jeden Dezember: 200,00 €“ unter dem Budget.
- Datenversion 13 sorgt dafür, dass ältere App-Versionen zum Aktualisieren auffordern (sonst würden
  sie die Abweichungen beim Bearbeiten verlieren).

## D93 – Unterkategorien verschieben
*Wunsch des Nutzers*

- Jede Unterkategorie hat in den Stammdaten einen Knopf **„Verschieben“**. Der Dialog zeigt die bisherige
  Hauptkategorie, die möglichen Ziele und wie viele Buchungen und wiederkehrende/geplante Buchungen
  betroffen sind.
- **Nur zwischen Hauptkategorien gleicher Art** (Ausgabe ↔ Ausgabe, Einnahme ↔ Einnahme), nicht in
  archivierte. Grund: Unterkategorien erben die Art von der Hauptkategorie; eine Ausgaben-Buchung unter
  einer Einnahmen-Kategorie wäre widersprüchlich. Das gilt auch für das Feld „Gehört zu Hauptkategorie“
  im Bearbeiten-Dialog (vorher waren dort alle Hauptkategorien wählbar).
- Gibt es im Ziel schon eine Unterkategorie mit gleichem Namen, lehnt die App ab (vorher umbenennen).
- Buchungen, Vorlagen und Annahmen verweisen auf die Unterkategorie und zählen danach automatisch zur
  neuen Hauptkategorie – **auch rückwirkend** (Alle Buchungen, Budgets, Budgethinweise). Die Buchungen
  selbst werden nicht verändert. Bereits archivierte Jahre behalten ihre damalige Zuordnung.
- Nebenbei behoben: Die Zählung der Annahmen für eine Kategorie (Löschsperre) zählte fälschlich fast
  alle wiederkehrenden und geplanten Buchungen mit, weil `gegenkontoId === null` als Treffer galt.
- Am Handy brechen die vier Knöpfe einer Unterkategorie jetzt um.

## D94 – Wiederkehrende Buchungen: feste Abweichungen je Kalendermonat
*Wunsch des Nutzers: wie D92 bei Budgets, z. B. Gehalt mit Weihnachtsgeld im November*

- Wiederkehrende Buchungen haben das Feld `kalenderMonate: [{ monat 1..12, betragCent }]`
  (Datenversion 14). Im Dialog unter dem Betrag: „Abweichende Monate (jedes Jahr)“.
- Gilt für alle Arten (Einnahme, Ausgabe, Umbuchung) – der Dialog ist derselbe, und es schadet nicht.
- Ein Termin, der in diesen Kalendermonat fällt (maßgeblich ist der ursprüngliche Termin, nicht ein
  verschobenes Datum), bekommt jedes Jahr den **festen Betrag** – unabhängig von „Betrag ändern ab …“.
  Bei vierteljährlichen/jährlichen Buchungen wirkt es nur, wenn ein Termin in diesen Monat fällt.
- Vorrang: Änderung eines einzelnen Termins (Übersicht/Zeitleiste) vor Kalendermonat vor Stufe.
- Betrag muss größer 0 sein (eine Buchung über 0 € lässt sich nicht buchen); einzelne Termine
  weglassen geht weiter mit „Überspringen“.
- Wirkt überall, wo Termine rechnen: fällige Termine und „Buchen“, Monatsprognose, Zeitleiste,
  Jahresbudgets (erwartete Ausgaben). Anzeige in der Liste: „jeden November: 4.800,00 €“.

## D95 – Zukunftsmonat: erwartete Posten in zwei Blöcken
*Wunsch des Nutzers*

- Blättert man in der Übersicht in einen Folgemonat, stehen die erwarteten Posten jetzt getrennt:
  **„Wiederkehrende und geplante Buchungen“** und darunter **„Budgets“**, jeweils mit Summe –
  wie unter „Noch erwartet“ im laufenden Monat. Leere Blöcke entfallen.
- Am PC und am Handy gleich; Posten bleiben antippbar zum Ändern für diesen Monat.

## D96 – Wiederkehrende Buchungen: optionale Notiz statt Pflicht-Bezeichnung
*Wunsch des Nutzers: „analog dem Buchungsdialog“*

- Das Pflichtfeld **Bezeichnung** entfällt bei wiederkehrenden Buchungen. Dafür gibt es wie im
  Buchungsdialog eine optionale **Notiz** (Datenversion 15). Kein eindeutiger Mehrwert der Bezeichnung:
  Empfänger/Absender und Kategorie beschreiben eine Buchung bereits.
- **Titel** in Listen, „Noch erwartet“, Zeitleiste und Dialogen: „Empfänger/Absender · Notiz“; ist beides
  leer, die Unterkategorie bzw. „Umbuchung“ (`annahmeTitel`). Steht der Empfänger schon im Titel,
  wird er in der Zeile darunter nicht wiederholt.
- **Buchen** eines Termins übernimmt die Notiz in die echte Buchung (vorher die Bezeichnung).
- **Migration 15:** Die bisherige Bezeichnung wird zur Notiz (nichts geht verloren), das Feld
  `bezeichnung` entfällt. „Als wiederkehrend anlegen“ aus einer Buchung übernimmt deren Notiz.
- **Geplante Einmalbuchungen** behalten ihre Bezeichnung (nicht Teil des Wunsches).

## D97 – Wiederkehrende Buchungen nach Konto und Zeithorizont gruppiert
*Wunsch des Nutzers: „ähnlich wie die Budgets“ (D86/D91)*

- Im Annahmen-Tab stehen die wiederkehrenden Buchungen nach **Konto** gruppiert (eigene
  Konten-Reihenfolge, D84), darin in Untergruppen **Monatlich – Vierteljährlich – Jährlich**
  (nur vorhandene). Innerhalb einer Gruppe: Einnahmen, Ausgaben, Umbuchungen, jeweils alphabetisch.
- Eine Umbuchung steht beim abgebenden Konto, mit „→ Zielkonto“ in der Zeile.
- Konto und Intervall stehen in den Überschriften und werden in der Zeile nicht wiederholt
  („zum Monatsletzten“ bleibt sichtbar).
- Keine Zwischensummen (anders als bei Budgets) – nicht gewünscht.

## D98 – Umbuchungen optional einem Budget zuordnen
*Wunsch des Nutzers: Urlaubsbudget liegt auf dem Girokonto, bezahlt wird per PayPal*

- Problem ohne Zuordnung: Die Umbuchung Giro → PayPal senkt den Giro-Stand, das Budget gilt aber weiter als
  unverbraucht – die Prognose plant das Geld doppelt ein.
- Umbuchungen (echte, wiederkehrende und geplante) haben das optionale Feld **„Zählt gegen Budget“**
  (`budgetKategorieId`, eine Ausgaben-Hauptkategorie; Datenversion 16). Bei echten Umbuchungen steht es an
  beiden Hälften, verbraucht wird nur auf der **abgebenden** Seite.
- Die Umbuchung verbraucht dann das Monats- bzw. Jahresbudget dieser Kategorie auf dem abgebenden Konto:
  im laufenden Monat (echte + offene Termine), in der Zeitleiste, bei Jahresbudgets und in den
  Budgethinweisen. Gibt es dort kein Budget, passiert nichts.
- Sie bleibt eine **Umbuchung**: keine Ausgabe in Kennzahlen, „Alle Buchungen“-Auswertungen und Kontoständen.
  Die eigentliche Ausgabe wird auf dem Zielkonto (PayPal) gebucht.
- Anzeige: „… → PayPal · Budget Freizeit“ in „Alle Buchungen“ und in der Übersicht am PC. „Buchen“ eines
  wiederkehrenden oder geplanten Termins übernimmt die Zuordnung.
- Grenze: Hat auch das Zielkonto ein Budget dieser Kategorie, verbrauchen Umbuchung und spätere Ausgabe beide
  ihr jeweiliges Budget. Kein automatischer Hinweis (bewusst einfach gehalten).
- Die Löschsperre einer Hauptkategorie zählt solche Zuordnungen mit.

## D99 – Monatsbudget auch im laufenden Monat nur für diesen Monat ändern
*Wunsch des Nutzers; ergänzt D58 (bisher nur Zukunftsmonate)*

- In der Übersicht unter „Noch erwartet → Budgets“ lässt sich ein **Monatsbudget antippen**. Es öffnet sich
  derselbe Dialog wie bei Zukunftsmonaten: Betrag nur für den laufenden Monat (Einzel-Ausnahme),
  „Zurücksetzen“ führt auf den regulären Betrag zurück.
- **Abgeschlossene Monate** lassen sich nicht ändern (sie zeigen keine Budgets mehr).
- **Jahresbudgets** (D90) sind dort nicht antippbar – sie werden unter „Annahmen“ geändert.
- Kleiner Hinweis unter den Budgets: „Budget antippen, um es nur für diesen Monat zu ändern.“

## D100 – Vorgemerkte Buchungen dezenter
*Wunsch des Nutzers*

- Die Marke „vorgemerkt“ (Übersicht PC/Handy, Alle Buchungen, Projekte) hat einen eigenen, ruhigen Stil:
  grau, transparenter Hintergrund, feiner Rahmen (`.marke-vorgemerkt`) – statt der orangefarbenen
  Warnfarbe.
- Echte Hinweise wie „überfällig“, „heute fällig“ oder „einmalig“ behalten die Warnfarbe.


## D101 – Relevante Ausgaben: Spalte „Beleg“ statt „Gruppe“
*Wunsch des Nutzers; ändert die Tabelle aus D74*

- Die Tabellenspalte **„Gruppe“ entfällt**. Gruppen bleiben erhalten: Filter-Knöpfe über der Liste und
  das Feld „Gruppe“ im Dialog funktionieren wie bisher.
- Neue Spalte **„Beleg“ ganz rechts**: ohne Beleg ein grauer Strich; mit Beleg ein 📎-Knopf, der den
  Beleg **direkt öffnet** (Bild im Fenster, PDF in neuem Tab), ohne den Eintrag zu öffnen. Bei mehreren
  Belegen zeigt der Knopf die Anzahl und öffnet erst eine kleine Auswahlliste.
- Die bisherige 📎-Marke neben dem Empfänger entfällt dort (steht jetzt in der eigenen Spalte).
- Am Handy sitzt der Beleg-Knopf rechts neben dem Betrag.

## D102 – Sortierung in „Alle Buchungen“ korrigiert
*Fehlermeldung des Nutzers; ergänzt D73*

- **Fehler:** Nach „Betrag“ und dann „Datum“ stand Datum zwar an erster Stelle, wurde beim Vergleich aber
  übersprungen. Es entschied weiter der Betrag, und das Umschalten ↓/↑ beim Datum wirkte kaum.
- **Jetzt:** Jede Stufe vergleicht wirklich, also auch das Datum. Die zuletzt angeklickte Spalte entscheidet,
  die früheren gelten nur bei Gleichstand (z. B. am selben Tag nach Betrag).
- Bleibt danach noch Gleichstand: Datum, Erfassungszeit, interne ID, und zwar in der Richtung der
  Datums-Stufe, ohne Datums-Stufe „neueste zuerst“. Die Reihenfolge ist damit immer eindeutig und springt
  beim Neuzeichnen nicht.
- Unverändert: Eine neu angeklickte Spalte beginnt bei Datum und Betrag absteigend, bei Texten A–Z.
  Erneutes Antippen dreht die Richtung um. „Sortierung zurücksetzen“ führt auf Datum ↓.


## D103 – Sortierung in „Alle Buchungen“ nur nach einer Spalte
*Vereinfachung, vom Nutzer bestätigt; ersetzt die Mehrstufigkeit aus D73*

- Ein Klick auf einen Spaltenkopf sortiert **nur** nach dieser Spalte. Ein erneuter Klick dreht die
  Richtung um. Die erste Richtung ist bei Datum und Betrag absteigend, bei Texten A–Z.
- Bei Gleichstand steht immer die neueste Buchung oben. Bei Sortierung nach Datum gilt dessen
  Richtung, danach die Erfassungszeit.
- Grund: Die Stufen („Betrag, dann Kategorie, dann Datum“) waren schwer zu durchschauen und die
  Ursache des Fehlers aus D102. Die Funktion `sortiere()` kann intern weiterhin mehrere Stufen, die
  Oberfläche setzt aber nur eine.

## D104 – Vorlagen für häufige Buchungen
*Aus CLAUDE.md „Komfort“, vom Nutzer bestätigt: selbst anlegen, Betrag optional*

- Neue Sammlung `vorlagen` (Datenversion 17, DB-Struktur 9), wird mit Drive abgeglichen.
  Datensatz: Name, Art, Konto, bei Umbuchung Zielkonto und optional Budget, sonst optional
  Unterkategorie, Empfänger/Absender, Notiz, optional Betrag, Reihenfolge.
- **Anlegen:** im Buchungsdialog unten „☆ Als Vorlage speichern“. Es nimmt die gerade eingetragenen
  Werte, der Name wird aus dem Empfänger bzw. der Kategorie vorgeschlagen. „Betrag mitspeichern“
  ist ein Häkchen.
- **Benutzen:** Im Dialog „Neue Buchung“ stehen oben die Vorlagen als Knöpfe. Ein Tipp füllt die
  Felder und setzt den Cursor ins Betragsfeld. Beim Buchen eines fälligen Termins erscheint die
  Leiste nicht.
- **Verwalten:** Stammdaten → Vorlagen: ▲/▼ (wie bei Konten), Bearbeiten (Name, Konto, Kategorie,
  Empfänger, Notiz, Betrag), Löschen. Buchungen bleiben dabei unverändert.
- Archivierte oder gelöschte Konten/Kategorien einer Vorlage werden beim Anwenden weggelassen,
  dann gilt der normale Vorschlag.

## D105 – Kurzbefehle am App-Symbol
*Vom Nutzer bestätigt*

- Im Manifest stehen drei `shortcuts`: „Neue Ausgabe“ (`?neu=ausgabe`), „Neue Einnahme“
  (`?neu=einnahme`) und „Belegfoto“ (`?neu=beleg`). Unter Android erscheinen sie bei langem Druck auf
  das App-Symbol, unter Windows per Rechtsklick auf das Symbol der installierten App.
- Die App öffnet den Dialog erst **nach dem Anmelden** und entfernt den Zusatz danach aus der Adresse.
  Ein Neuladen öffnet ihn deshalb nicht noch einmal.
- „Belegfoto“ öffnet eine neue Ausgabe mit dem Belegfeld ganz oben. Die Kamera selbst darf der Browser
  erst nach einem Tipp öffnen, deshalb ist „📷 Foto aufnehmen“ ein Tipp entfernt.

## D106 – Belege per „Teilen“ an die App schicken (Android)
*Vom Nutzer bestätigt*

- Das Manifest meldet die App als Teilen-Ziel (`share_target`, POST an `./teilen`) für Bilder und PDF.
- Der Service Worker nimmt die Dateien an und legt sie kurz in einen eigenen Zwischenspeicher
  (`finanzapp-geteilt`, nur auf diesem Gerät, keine Finanzdaten außer der Belegdatei selbst). Dann
  öffnet er die App mit `?geteilt=1`.
- Nach dem Anmelden holt die App die Dateien, löscht den Zwischenspeicher und öffnet „Neue Buchung mit
  Beleg“ (Ausgabe) mit den angehängten Dateien. Sie werden verkleinert wie bei „Datei wählen“.
- Funktioniert nur, wenn die App auf dem Handy **installiert** ist („Zum Startbildschirm hinzufügen“).
  Nach dem Update muss sie einmal neu geöffnet werden, damit Android das neue Teilen-Ziel kennt.

## D107 – Verlauf: Vorjahresvergleich und Sparquote
*Seit D126 zeigt der Verlauf nur Ausgaben; die Sparquote entfällt dort.*
*Vom Nutzer bestätigt: im bestehenden „Verlauf je Monat“*

- Knopf „Vorjahr zeigen“: Neben jedem Monat stehen blasse Balken für denselben Monat ein Jahr früher,
  mit denselben Filtern außer dem Zeitraum. Monate vor der ersten erfassten Buchung zählen als „noch
  nicht erfasst“, nicht als 0 €. Der Knopf erscheint nur, wenn es Vorjahresdaten gibt.
- **Sparquote** = (Einnahmen − Ausgaben) / Einnahmen. Sie steht über dem Diagramm für den ganzen
  Zeitraum, je Monat im Tooltip und in der Tabellenansicht (dort auch eine Summenzeile). Ohne
  Einnahmen in der Auswahl gibt es keine Quote (z. B. bei Filter auf eine Ausgabenkategorie).
- Der Tooltip zeigt mit Vorjahr auch die Veränderung in Prozent.
- Am Handy beginnt das seitlich scrollbare Diagramm bei den neuesten Monaten.

## D108 – Vorschau vor dem Wiederherstellen eines Backups
*„Notfallprobe Datensicherung“, vom Nutzer bestätigt: Vorschau*

- „Wiederherstellen“ bei einem Drive-Backup ersetzt nicht mehr sofort. Die App lädt das Backup zuerst
  und zeigt jetzigen Stand und Backup nebeneinander: Anzahl Buchungen, letzte Buchung, Papierkorb,
  wiederkehrende, Budgets, geplante, Projekte, Vorlagen und den Kontostand je Konto bis heute.
  Unterschiede sind hervorgehoben.
- Erst der Knopf „Wiederherstellen“ im Dialog ersetzt die Daten. Wie bisher wird der jetzige Stand
  vorher als Backup gesichert. Das Backup wird dafür nur einmal heruntergeladen.

## D109 – Lange Erklärtexte hinter „ⓘ“
*Vereinfachung, vom Nutzer bestätigt*

- Lange, rein erklärende Absätze (Klasse `erklaerung`) sind eingeklappt. Ein kleines „ⓘ“ an der
  zugehörigen Überschrift blendet sie ein und aus. Was aufgeklappt ist, bleibt so, solange die App
  offen ist.
- Sichtbar bleiben kurze Hinweise, Statuszeilen und Warnungen (z. B. bei „Alles löschen“).
- Umgesetzt zentral in `ui.js` (`richteErklaerungenEin`). Ein Beobachter erledigt das auch für
  Bereiche, die sich später neu zeichnen.

## D110 – Niedrigster erwarteter Stand je Konto; offene Posten nach Einnahmen und Ausgaben
*Wunsch des Nutzers (Umbuchungen: geändert durch D111)*

- **Niedrigster erwarteter Stand** (laufender Monat, je Konto) = Kontostand heute
  − schon erfasste Belastungen mit späterem Datum im Monat
  − offene Ausgaben-Termine (wiederkehrend und geplant, auch überfällige) und abgehende Umbuchungen
  − offener Budgetrest.
  **Noch ausstehende Einnahmen und eingehende Umbuchungen zählen nicht mit.** Das ist der ungünstigste
  Fall, wenn Geld erst nach den Abbuchungen kommt.
- Er steht im Kontokopf dezent unter „Prognose Monatsende“, mit „– unter Mindestsaldo“, falls zutreffend.
  Der Tooltip erklärt die Berechnung. Bezeichnung: „Niedrigster erwarteter Stand“ (Wunsch des Nutzers:
  „zu erwartender niedrigster Saldo“).
- Die **Mindestsaldo-Warnung** für den laufenden Monat prüft diesen Wert statt der Prognose zum
  Monatsende („… kann bis zum Monatsende unter den Mindestsaldo fallen“). „Heute“ und die Zukunftsmonate
  (erster betroffener Monat, D48) bleiben wie bisher.
- In der Zwischensummen-Karte des laufenden Monats steht statt „Noch offene wiederkehrende Buchungen“
  jetzt getrennt: **„Noch offene Einnahmen“**, dann **„Noch offene Ausgaben“**, dann wie bisher
  „Noch offener Budgetrest“. Umbuchungen zählen je nach Richtung zu Einnahmen bzw. Ausgaben dieses
  Kontos. Zeilen mit 0 € entfallen.

## D111 – Niedrigster Stand mit Umbuchungen; ruhigere Farben in der Übersicht
*Wunsch des Nutzers (ändert D110)*

- Beim **niedrigsten erwarteten Stand** zählen Umbuchungen jetzt in **beide** Richtungen mit, also auch
  eingehende. Erfasste und offene gleichermaßen. Ausgelassen werden nur noch ausstehende **echte
  Einnahmen**: Stand heute + alle bis Monatsende erwarteten Bewegungen außer Einnahmen − offener Budgetrest.
- Kennzahlen oben in der Übersicht: Der Wert „Einnahmen“ steht in normaler Schrift, nicht mehr grün.
- Zwischensummen-Karte (Monatsblock): Die Beschriftungen „Einnahmen“ und „Noch offene Einnahmen“ haben
  dieselbe Schriftfarbe wie „Ausgaben“. Die Beträge bleiben farbig (Einnahmen grün, Ausgaben rot).

## D112 – Übersicht: Blöcke eingeklappt, feste Monatspfeile, Abstimmung rechts
*Wunsch des Nutzers*

- Die **Monatsübersicht** (Zwischensummen unter der Monatsauswahl) ist standardmäßig eingeklappt. Im Kopf
  steht das Ergebnis: im laufenden Monat „Prognose Monatsende“, in vergangenen Monaten „Stand Monatsende“.
  Der Block „Prognose“ in Zukunftsmonaten verhält sich genauso.
- **„Noch erwartet bis Monatsende“** ist ebenfalls standardmäßig eingeklappt. Im Kopf steht die Summe aus
  offenen Buchungen und Budgetrest. Die Summenzeilen „Wiederkehrende und geplante Buchungen“ und „Budgets“
  sind fett und etwas größer. Eine dünne Linie trennt die beiden Teile.
- Aufgeklappt bleibt aufgeklappt, solange die App offen ist (auch beim Blättern). Nach dem Neustart ist
  wieder alles zu. Baustein: `klappBereich()` in `ui.js`.
- Der **Monatsname** hat eine feste Breite, damit die Pfeile ‹ › beim Blättern nicht springen.
- **„Zuletzt abgestimmt …“** steht rechtsbündig in derselben Zeile wie „Niedrigster erwarteter Stand“.
  Am Handy rutscht es bei Platzmangel in die nächste Zeile, bleibt aber rechtsbündig.

## D113 – Übersicht nachgeschärft (Kontokopf, Klappköpfe, Handy)
*Rückmeldung des Nutzers zu D112, geprüft in Pixel-9-Pro-Breite (427 px), 800 px und 1280/1600 px*

- **Kontokopf als Raster:** oben links die Stände, oben rechts „Abstimmen“. Die letzte Zeile reicht über
  die volle Breite: links „Niedrigster erwarteter Stand“, **ganz rechts** (bündig mit dem Knopf)
  „Zuletzt abgestimmt …“. Am Handy rutscht der Abstimm-Text bei Platzmangel in eine eigene Zeile,
  bleibt aber rechtsbündig.
- **Köpfe der Klappblöcke immer einzeilig:** Der Titel kürzt sich notfalls mit „…“, der Betrag bricht nie um.
  Am Handy steht kürzer „Prognose 5.663,44 €“ bzw. „Monatsende …“. Die Marke „Annahme“ entfällt dort,
  die kursive Schrift kennzeichnet die Annahme.
- „Noch erwartet“ am Handy: Summenzeile „Wiederkehrend und geplant“ (statt der langen Fassung).
  Die Unterzeile eines Budgets bricht um, statt abgeschnitten zu werden.
- „Noch erwartet bis Monatsende“ erscheint wie bisher nur im **laufenden** Monat, nicht in
  abgeschlossenen Monaten und nicht unter „Alle Konten“.

## D114 – Übersicht: Feinschliff „Noch erwartet“, Kontoauswahl, Handy-Kopf
*Rückmeldung des Nutzers zu D113*

- „Noch erwartet bis Monatsende“: Die Budgetnamen sind jetzt kursiv wie die erwarteten Buchungen
  (Kennzeichen für Annahmen). Die Linien zwischen den einzelnen Budgets entfallen. Die Trennlinie
  zwischen „Wiederkehrend/geplant“ und „Budgets“ ist doppelt so dick (2 px). Die Summenzeilen haben
  mindestens die Schriftgröße der Einträge.
- **Kontoauswahl:** bleibt eine seitlich scrollbare Leiste. Der graue Strich darunter am Handy ist ihr
  Scrollbalken und zeigt, dass man wischen kann. Ein kurzer Umbau auf „umbrechen“ wurde auf Wunsch des
  Nutzers wieder zurückgenommen.
- **Kontokopf am Handy:** „Zuletzt abgestimmt …“ steht wieder in einer eigenen Zeile unter „Niedrigster
  erwarteter Stand“, linksbündig. Am PC bleibt es rechtsbündig in derselben Zeile (D113).

## D115 – Übersicht: Kacheln Einnahmen/Ausgaben entfallen, Budgettext kürzer
*Wunsch des Nutzers*

- Oben in der Übersicht stehen nur noch „Alle Konten heute“ und „Prognose Monatsende“. Die Kacheln
  „Einnahmen/Ausgaben des Monats“ entfallen. Die Monatswerte je Konto stehen in der Monatsübersicht,
  über alle Konten unter „Alle Buchungen“.
- „Noch erwartet“ → Budgets: Die Unterzeile endet mit „Rest x €“ (ohne „in der Prognose“).
- Die Trennlinie zwischen „Wiederkehrend/geplant“ und „Budgets“ ist 3 px dick.

## D116 – Kennzahl „Prognose Jahresende“
*Wunsch des Nutzers*

- Oben in der Übersicht steht neben „Alle Konten heute“ und „Prognose Monatsende“ jetzt
  **„Prognose Jahresende JJJJ“**: der erwartete Stand aller Konten am 31.12. des laufenden Jahres. Er kommt
  aus derselben Zeitleiste wie „Zukunft bis 2050“ (Dezember-Zeile unter „Alle Konten“), im Dezember
  selbst ist es die Prognose zum Monatsende. Kursiv, weil Annahme.
- **PC:** drei gleich breite Spalten. **Handy:** „Alle Konten heute“ etwas größer über die ganze Breite,
  darunter die beiden Prognosen nebeneinander.
- Funktion `prognoseJahresende(zl, heute)` in `prognose.js`, mit Test.

## D117 – Budgethinweise einklappbar
*Wunsch des Nutzers*

- Die Budgethinweise oben in der Übersicht stehen in einem gemeinsamen Klappblock mit Akzentstreifen.
  Eingeklappt zeigt er nur eine Zeile, zum Beispiel „2 Budgethinweise · Lebensmittel, Freizeit“.
- Standardmäßig ist er eingeklappt. Aufgeklappt bleibt er, solange die App offen ist (auch nach
  „Übernehmen/Ablehnen/Später“).
- Aufgeklappt sehen die Hinweise aus wie bisher: am PC nebeneinander, am Handy untereinander mit einer
  feinen Linie dazwischen.
- Grund: Am Handy füllten zwei Hinweise fast den ganzen ersten Bildschirm, die Konten kamen erst nach
  dem Wischen.

## D118 – „Alle Konten“: Aufstellung je Konto
*Wunsch des Nutzers*

- Bei „Alle Konten“ wiederholte der Block unter der Kontoauswahl nur die Werte aus dem Kopf. Er ist
  ersetzt durch eine **Aufstellung je Konto**: Stand heute, Prognose Monatsende und Prognose Jahresende,
  darunter die Summe „Alle Konten“. Das sind dieselben Werte wie oben im Kopf.
- Prognosen kursiv (Annahme). Werte unter dem Mindestsaldo des Kontos in Warnfarbe, mit Tooltip.
- Eine Zeile antippen öffnet das Konto.
- Am PC eine Tabelle mit vier Spalten. Am Handy steht der Kontoname über den drei Werten.
- Der Kopf (Kennzahlen oben) und „Zukunft bis 2050“ (alle Konten) bleiben unverändert.
- `prognoseJahresende(zl, heute, kontoId)` liefert den Wert auch je Konto, mit Test (Konten zusammen =
  Gesamtwert).

## D119 – „Alle Konten“ am Handy einzeilig ohne Jahresende
*Wunsch des Nutzers (ergänzt D118)*

- Am Handy zeigt die Aufstellung je Konto nur **Stand heute** und **Prognose Monatsende**, zusammen mit dem
  Kontonamen in **einer Zeile**. Lange Namen werden mit „…“ gekürzt.
- Am PC bleibt die Spalte „Jahresende“. Die Kennzahl „Prognose Jahresende“ oben im Kopf bleibt auf beiden
  Geräten (D116).

## D120 – „Alle Buchungen“: Summe, Anzahl, Ø; nur gebuchte; Kategorien aufklappbar
*Wunsch des Nutzers*

- **Summenblock** über „Liste/Analyse“: Einnahmen, Ausgaben, **Summe** (Einnahmen − Ausgaben, früher
  „Saldo“), **Anzahl** und **Ø je Buchung** (Summe ÷ Anzahl). Alles bezieht sich auf die gefilterten
  Einnahmen und Ausgaben. Umbuchungen zählen nicht mit, ihre Zahl steht als Hinweis daneben
  („1 Umbuchung nicht mitgezählt“).
- **Umbuchungen** sind in der Liste wie bisher ausgeblendet und per Knopf „Umbuchungen einblenden“
  sichtbar (D77/D78). Bisher wurden sie aber in „x Buchungen“ mitgezählt, jetzt nicht mehr.
- **Nur gebuchte:** Der Standardfilter zeigt nur Buchungen mit Status „gebucht“. Vorgemerkte holt man
  bei Bedarf über „Weitere Filter → Status“ dazu. „Filter zurücksetzen“ führt wieder auf „gebucht“.
  Geplante Einmalbuchungen und wiederkehrende Termine sind Annahmen und standen ohnehin nie in der Liste.
  Die Analyse folgt demselben Filter.
- **Kategorienfilter:** Zunächst stehen nur die Hauptkategorien da, jeweils mit „+“. Ein Tipp klappt
  ihre Unterkategorien auf, „−“ wieder zu. Ist schon eine Unterkategorie gewählt, ist ihre Gruppe
  offen. Die Beschriftung lautet jetzt „Lebensmittel (Ausgabe)“ statt „Lebensmittel – alle (Ausgabe)“.

## D121 – „Alle Buchungen“: nur bis heute; Kopf nur Summe, Anzahl, Ø
*Wunsch des Nutzers (ergänzt D120)*

- Liste und Analyse zeigen nur Buchungen **bis zum heutigen Datum**. Schon erfasste Buchungen mit späterem
  Datum (z. B. eine Lastschrift für den 20.) erscheinen erst an ihrem Tag. In der Übersicht und in der
  Prognose zählen sie wie bisher. Der Zeitraum im Summenblock endet entsprechend höchstens heute
  („01.11.2026 – 09.11.2026“).
- Der Summenblock zeigt nur noch **Summe, Anzahl und Ø je Buchung**. Die Kacheln „Einnahmen“ und
  „Ausgaben“ entfallen.

## D122 – „Alle Buchungen“: Zeitraum-Kacheln neu, Standard „Alles“
*Wunsch des Nutzers*

- Reihenfolge der Zeitraum-Kacheln: **Alles** (Standard) · **Dieses Jahr** · **Dieser Monat** ·
  **Letzte 3 Monate** · Eigener Zeitraum. „Vormonat“ und „Vorjahr“ entfallen als Kacheln.
- „Letzte 3 Monate“ sind die drei zuletzt **abgeschlossenen** Monate. Am 09.11.2026 sind das
  01.08.–31.10.2026, auch über den Jahreswechsel richtig.
- „Eigener Zeitraum“ bleibt, auch weil „Ansehen“ eines archivierten Jahres (Stammdaten) ihn nutzt.
- Bei „Alles“ steht im Summenblock „Alles bis TT.MM.JJJJ“ (nur Buchungen bis heute, D121).

## D123 – „Alle Buchungen“: Suche und Betrag oben, Status und „ohne Beleg“ entfallen
*Wunsch des Nutzers*

- **Suche, Betrag ab und Betrag bis** stehen ganz oben im Filterbereich, über den Zeitraum-Kacheln und den
  Auswahllisten. Am PC in einer Zeile, am Handy die Suche über den beiden Beträgen.
- Der Filter **Status** entfällt. Es werden ohnehin nur gebuchte Buchungen gezeigt (D120).
- **„Nur Buchungen ohne Beleg“** entfällt vorerst (CLAUDE.md angepasst). Die Filterlogik
  (`filter.ohneBeleg`) bleibt im Code, falls er wiederkommen soll.
- Damit gibt es keinen aufklappbaren Bereich „Weitere Filter“ mehr.

## D124 – „Alle Buchungen“: zunächst 20 Buchungen
*Wunsch des Nutzers*

- Die Liste zeigt zunächst die ersten **20 Buchungen** in der gewählten Sortierung. Darunter blendet der Knopf
  „Alle weiteren anzeigen (x Buchungen)“ den Rest auf einmal ein (bisher je 200).
- Ausgeblendete Umbuchungen zählen bei den 20 nicht mit (wie D79 in der Übersicht). Filtert man ausdrücklich
  nach Umbuchungen, zählen sie.
- Ein neuer Zeitraum, eine Filteränderung oder „Filter zurücksetzen“ beginnt wieder mit 20. Beim Sortieren
  und nach dem Bearbeiten einer Buchung bleibt die aufgeklappte Liste offen.
- Summenblock, Analyse und CSV-Export beziehen sich weiterhin auf **alle** gefilterten Buchungen.

## D125 – Analyse: Trend, Vorperiode, Ist vs. Budget, größte Buchungen, Filtern per Tipp
*Vorschläge, vom Nutzer bestätigt*

- **Kategorie antippen = filtern:** Eine Hauptkategorie antippen klappt wie bisher ihre Unterkategorien auf.
  Darunter steht „Alle Buchungen ‚X‘ anzeigen“. Eine Unterkategorie antippen wechselt direkt zur Liste,
  gefiltert auf diese Kategorie.
- **Trend je Kategorie:** Statt des Anteilsbalkens hat jede Hauptkategorie einen Mini-Verlauf der letzten
  12 Monate bis zum Ende des gezeigten Zeitraums (Tooltip: Monat und Betrag). Er folgt allen Filtern
  außer dem Zeitraum.
- **Vergleich zur Vorperiode** (Zusatzzeile je Hauptkategorie und bei „Gesamt“):
  - Dieses Jahr → Vorjahr bis zum gleichen Tag
  - Dieser Monat → Vormonat bis zum gleichen Tag
  - Letzte 3 Monate → die 3 Monate davor
  - Eigener Zeitraum → gleich viele Tage davor
  - „Alles“ hat keine Vorperiode.

  Liegt die Vorperiode vor der ersten erfassten Buchung, entfällt der Vergleich, weil „0 €“ dort
  irreführend wäre. Eine Abweichung über 10 % in die ungünstige Richtung steht in Warnfarbe.
- **Ist vs. Budget** (nur Ausgaben, nur mit abgeschlossenen Monaten): „Budget Ø x €/Monat · Ist ±y %“.
  Grundlage sind die Monatsbudgets in denselben Monaten wie der Ø, summiert über die gefilterten Konten
  (ohne Kontofilter: alle). Jahresbudgets zählen mit einem Zwölftel je Monat, ausgeschaltete Budgets
  nicht. Über dem Budget: Warnfarbe.
- **Größte Ausgaben/Einnahmen:** Neuer Block mit den 10 größten Einzelbuchungen der gewählten Art im
  Zeitraum. Antippen öffnet die Buchung.
- **Aufgeräumt:** Der Verlauf je Monat erscheint erst ab zwei Monaten. Die Kategorientabelle hat am PC
  Spaltenköpfe. Die Erklärung (inkl. Ø und Budget) liegt hinter „ⓘ“. Am Handy stehen Trend und Zusatzzeile
  unter dem Namen.
- Reine Rechenfunktionen in `auswertung.js` (`vorperiode`, `monatsSummenJeKategorie`, `letzteZwoelfMonate`,
  `budgetSchnitt`, `groessteBuchungen`, `veraenderungProzent`), mit Tests in `tests/analyse.test.js`.

## D126 – Analyse: Ausgaben-Verlauf mit Prognose, Art-Standard „Ausgaben“, farbige Filter
*Wunsch des Nutzers*

- **Art-Filter:** Standard ist jetzt „Ausgaben“. Ist genau eine Art gefiltert, entfällt in der Analyse der
  Umschalter Ausgaben/Einnahmen, die Analyse folgt dann der gefilterten Art.
- **Aktive Filter farbig:** Eine Auswahlliste mit Auswahl sowie ausgefüllte Felder (Suche, Betrag ab/bis)
  haben Akzent-Rahmen und -Hintergrund. Das gilt auch für den Standard „Ausgaben“, weil das ein echter
  Filter ist.
- **„Ausgaben je Monat“** (ersetzt „Verlauf je Monat“) zeigt nur Ausgaben, immer die **letzten 12 und die
  nächsten 12 Monate**, unabhängig vom gewählten Zeitraum. Die übrigen Filter gelten, die Art ist immer
  „Ausgabe“.
  - Vergangene Monate: gebuchte Ausgaben (kräftig).
  - Laufender Monat: gebucht (kräftig) und darauf gestapelt **heller** die noch erwarteten: vorgemerkte und
    später datierte erfasste Ausgaben, offene Ausgaben-Termine (wiederkehrend/geplant, auch überfällige)
    und der offene Budgetrest.
  - Folgemonate: nur die erwarteten Auszahlungen aus der Zeitleiste (Budgets, wiederkehrende, geplante,
    schon erfasste), im selben hellen Ton. Umbuchungen zählen nicht.
  - Erwartete Werte berücksichtigen Konto- und Kategoriefilter. Bei Filtern auf Empfänger, Suche oder
    Betrag lassen sie sich nicht zuordnen und entfallen (Hinweis im Diagramm).
  - „Vorjahr zeigen“ bleibt (blasse Balken). Die Sparquote entfällt, weil sie Einnahmen braucht. Die
    Tabellenansicht zeigt Gebucht, Erwartet und Zusammen. Am Handy rückt der laufende Monat in die Mitte.
- Rechenfunktion `ausgabenVerlauf()` in `auswertung.js` mit Test. Die Zeitleisten-Posten tragen dafür
  jetzt `hauptId`/`unterId`.

## D127 – Ausgaben je Monat: 6 zurück, 6 voraus; leere Monate weg; Monatsnamen lesbar
*Wunsch des Nutzers (ändert D126)*

- Das Diagramm zeigt die letzten **6 abgeschlossenen Monate**, den laufenden Monat und die **nächsten
  6 Monate** (statt 12/12).
- Vergangene Monate **vor der ersten erfassten Buchung** entfallen, weil es dort noch keine Werte gibt.
  Vorjahresbalken erscheinen nur, wo es im Vorjahr Ausgaben gibt. Der Knopf „Vorjahr zeigen“ erscheint
  wie bisher nur, wenn es überhaupt Vorjahreswerte gibt.
- **Monatsnamen:** Jeder Monat ist beschriftet, mit mehr Platz in der Höhe und etwas breiteren Spalten.
  Am PC wurden die Namen bisher unten teilweise abgeschnitten bzw. überlappten.

## D128 – Ausgaben je Monat ↔ Kategorien verknüpft; Diagramm nachgeschärft
*Wunsch des Nutzers (ändert D125)*

- **Diagramm:**
  - Mehr Abstand zur Legende, damit die oberste Gitterlinie mit ihrem Betrag frei steht.
  - Die Gitterlinien reichen über die ganze Breite, auch über die Zukunftsmonate und beim seitlichen
    Wischen am Handy.
  - Der **laufende Monat** hat einen leichten Rahmen.
- **Monatsbalken antippen** (nur Monate mit gebuchten Ausgaben): Alles darunter zeigt nur diesen Monat,
  also Summenblock, Kategorien/Empfänger, größte Ausgaben und auf Wunsch die Liste. Technisch ist das
  der Zeitraum „Eigener Zeitraum“ für diesen Monat. Der Balken ist hervorgehoben. Erneut antippen stellt
  den vorherigen Zeitraum wieder her, ebenso eine Zeitraum-Kachel oder „Filter zurücksetzen“. Das
  Diagramm selbst zeigt weiter seine 6+6 Monate.
- **Kategorie oder Empfänger antippen:** setzt den Filter und springt zur Einzelpostenliste. Das gilt
  jetzt auch für **Hauptkategorien**. Weil das Diagramm allen Filtern folgt, zeigt „Ausgaben je Monat“
  danach den Verlauf genau dieser Kategorie bzw. dieses Empfängers.
- **Hauptkategorien** haben wieder den Anteilsbalken, der Mini-Trend aus D125 entfällt, weil der Verlauf
  im Diagramm steht. Ein **„+“** links klappt die Unterkategorien auf, „−“ wieder zu. Der Knopf
  „Alle Buchungen ‚X‘ anzeigen“ entfällt, weil die Zeile selbst das jetzt tut.

## D129 – Analyse: Auswahl ohne Seitenwechsel, Anteile je Hauptkategorie, mehr Gitterlinien
*Wunsch des Nutzers (ändert D128)*

- **In der Analyse bleiben:** Kategorie (Haupt/Unter) oder Empfänger antippen setzt den Filter. Man bleibt
  auf der Analyse-Seite, Diagramm und Summen folgen sofort. Die Liste („Liste“) ist ebenfalls gefiltert.
  Die gewählte Zeile ist hervorgehoben. **Erneut antippen hebt den Filter auf.**
- **Unterkategorie gefiltert:** Die Kategorientabelle zeigt ihre Hauptkategorie trotzdem vollständig, also
  mit Gesamtsumme und allen Unterkategorien, aufgeklappt. Die gewählte Unterkategorie ist hervorgehoben.
  Liste, Summenblock und Diagramm bleiben auf die Unterkategorie gefiltert.
- **Anteil der Unterkategorien** bezieht sich immer auf ihre Hauptkategorie, zusammen 100 %. Die
  Hauptkategorien zeigen weiter ihren Anteil am Gesamtwert.
- **Gitterlinien** im Diagramm verdoppelt (9 statt 5 Linien, jeweils beschriftet).

## D130 – Analyse ruhiger: neutrale Balken, Art als Einfachauswahl, Diagramm nur bei Ausgaben
*Wunsch des Nutzers*

- **Alle Balken** in der Analyse (Diagramm, Kategorien, Empfänger) sind neutral grau-blau statt
  Orange/Blau. Gebucht ist kräftig, erwartet und Vorjahr sind heller (Deckkraft). Ersetzt die Farbwahl
  aus D30 für die Analyse.
- **Summenblock** über Liste/Analyse: Positive Werte (Einnahmen überwiegen) erscheinen im bisherigen
  Grün, negative weiter rot.
- **Art** ist eine **Einfachauswahl** (runde Punkte): Ausgaben, Einnahmen oder Umbuchungen.
  „Auswahl aufheben“ bedeutet alle Arten. Die Liste schließt sich nach der Wahl.
- Ist bei Art nur **Einnahmen oder Umbuchungen** gewählt, entfällt das Diagramm „Ausgaben je Monat“. Bei
  „Ausgaben“ oder allen Arten ist es da.
- **Laufender Monat** im Diagramm: kein Rahmen mehr, die Beschriftung ist fett und unterstrichen
  (ändert D128).

## D131 – Ausgaben je Monat nur als Diagramm
*Wunsch des Nutzers*

- Der Knopf „Als Tabelle“ und die Tabellenansicht von „Ausgaben je Monat“ entfallen. Das Diagramm reicht,
  die Einzelwerte zeigt der Tooltip beim Antippen bzw. Überfahren eines Balkens.

## D132 – Filter einzeilig, nur mögliche Optionen, keine Top-10 bei Empfänger-Filter
*Wunsch des Nutzers*

- **Einzeilig:** Die Anzeige eines Filters (z. B. „Gesundheit & Pflege, Versicherungen“), die Optionen in
  den Aufklapplisten und die Feldbeschriftungen bleiben einzeilig. Zu lange Texte werden mit „…“
  abgeschnitten, der volle Text steht im Tooltip.
- **Nur mögliche Optionen:** Beim Öffnen einer Auswahlliste (Konto, Art, Kategorie, Empfänger/Absender)
  stehen nur Werte zur Wahl, die zusammen mit allen **übrigen** Filtern noch Buchungen ergeben. Beispiel:
  Konto „Kreditkarte“ → bei Kategorie nur noch die Kategorien mit Kreditkarten-Buchungen. Schon Gewähltes
  bleibt immer sichtbar, damit man es abwählen kann. Gibt es nichts, steht ein kurzer Hinweis da.
- **Empfänger/Absender gefiltert:** Der Block „Größte Ausgaben/Einnahmen“ entfällt, weil er dann nur die
  Liste wiederholt.

## D133 – „Größte Ausgaben“ nur in der Ansicht „Nach Kategorien“
*Wunsch des Nutzers (ergänzt D132)*

- Der Block „Größte Ausgaben/Einnahmen“ erscheint nur, wenn die Analyse „Nach Kategorien“ zeigt. In der
  Ansicht „Nach Empfänger/Absender“ entfällt er, ebenso weiterhin bei einem Empfänger-Filter.

## D134 – Summenblock: drei Werte bündig ausgerichtet
*Wunsch des Nutzers*

- Über „Liste/Analyse“ stehen Summe, Anzahl und Ø je Buchung in drei gleich breiten Spalten:
  **Summe linksbündig, Anzahl mittig, Ø rechtsbündig**. Die Zeile schließt damit links und rechts mit dem
  Kasten ab. Bisher waren alle drei linksbündig, sodass „Ø je Buchung“ am Handy zu weit links wirkte.

## D135 – Anzahl: Zahl unter dem „A“, am Handy ohne „Buchungen“
*Wunsch des Nutzers (ergänzt D134)*

- Die Kachel „Anzahl“ steht als Block in der Mitte, Beschriftung und Zahl sind darin linksbündig. Die Zahl
  beginnt also genau unter dem „A“ von „Anzahl“.
- Am Handy steht nur die Zahl (z. B. „43“), am PC weiterhin „43 Buchungen“.

## D136 – Anzahl am Handy mittig
*Wunsch des Nutzers (ändert D135 nur fürs Handy)*

- Am Handy steht die Zahl unter „Anzahl“ wieder **mittig** (weiterhin ohne „Buchungen“). Am PC bleibt sie
  unter dem „A“, mit „Buchungen“.

## D137 – Umbuchungen innerhalb eines Tages am Ende
*Wunsch des Nutzers*

- In der Übersicht (Monatsliste je Konto, PC und Handy) und in „Alle Buchungen“ (Sortierung nach Datum,
  in beide Richtungen) stehen Umbuchungen innerhalb eines Tages immer **nach** den Einnahmen und Ausgaben.
- Der Stand je Zeile in der Übersicht folgt dieser Reihenfolge. Der Tagesstand am Abend ändert sich nicht.

## D138 – Annahmen: Zeilen einzeilig
*Wunsch des Nutzers*

- **Budgets** (PC und Handy) stehen in einer Zeile. Am PC: Kategorie · Rhythmus · Abweichungen (notfalls
  mit „…“ gekürzt), Betrag rechts. Am Handy nur Kategorie und Betrag.
- **Wiederkehrende Buchungen** (PC und Handy) stehen in einer Zeile. Am PC: Titel · nächster Termin ·
  Kategorie · Abweichungen. Am Handy der Empfänger/Absender (sonst der Titel, bei Umbuchungen das
  Zielkonto), notfalls gekürzt.
- **Geplante Einmalbuchungen**: Am Handy eine Zeile (Bezeichnung und Betrag), am PC wie bisher mit Datum
  und Zuordnung darunter.
- Der vollständige Text steht jeweils im Tooltip, Antippen öffnet wie bisher den Dialog.

## D139 – Annahmen: keine Budget-Summen, geplante Einmalbuchungen einzeilig
*Wunsch des Nutzers (ändert D86/D87, ergänzt D138)*

- Bei den Budgets entfallen die Zwischensummen je Konto und die Gesamtsumme für den Folgemonat.
- **Geplante Einmalbuchungen** stehen jetzt auch am PC in einer Zeile: Bezeichnung (mit Marken wie
  „überfällig“ oder Projekt) · Datum · Konto/Kategorie, Betrag rechts. Am Handy nur Bezeichnung und Betrag
  (die Projekt-Marke entfällt dort, „überfällig“ bleibt als Warnung).

## D140 – „Alles löschen und neu beginnen“ ausgeblendet
*Wunsch des Nutzers*

- Der Bereich erscheint in den Stammdaten nicht mehr. Die Funktion bleibt im Code (`neuBeginnenBereich`
  in `drive-bereich.js`). Zum Wiedereinblenden genügt `ZEIGE_NEU_BEGINNEN = true` in `stammdaten.js`.

## D141 – Umbuchungen ganz grau, Spalte „v“ für vorgemerkte Buchungen
*Wunsch des Nutzers (ändert D100 für die PC-Tabelle der Übersicht)*

- **Umbuchungen** erscheinen in den Tabellen (Übersicht am PC, „Alle Buchungen“) in der **ganzen Zeile** im
  leichten Grau, also Datum, Empfänger, Kategorie, Konto, Notiz und Betrag.
- **Übersicht am PC:** Zwischen Datum und Empfänger steht eine schmale Spalte. Bei vorgemerkten Buchungen
  steht dort ein kleines „v“ (Tooltip „vorgemerkt“) statt der Marke „vorgemerkt“ hinter dem Empfänger.
- Am Handy (einzeilige Liste) bleibt die Marke „vorgemerkt“, weil es dort keine Spalten gibt.
- In „Alle Buchungen“ gibt es keine v-Spalte, weil dort nur gebuchte Buchungen erscheinen (D120) und sie
  immer leer wäre.

## D142 – Relevante Ausgaben: Notiz ist Pflicht und benennt den Beleg
*Wunsch des Nutzers*

- Bei **relevanten Ausgaben** ist die **Notiz Pflicht**. Das gilt für eigene Einträge unter Projekte →
  Relevante Ausgaben und für Buchungen mit dem Häkchen „Relevante Ausgabe“. Ohne Notiz erscheint beim
  Speichern ein Hinweis, der Dialog bleibt offen.
- Die Beschriftung des Feldes zeigt das an: „Notiz (Pflicht – benennt den Beleg)“. Ohne Häkchen bleibt sie
  „Notiz (optional)“.
- **Belegname:** „JJJJ-MM-TT Notiz“, also Datum der Ausgabe und Notiz. Weitere Belege derselben Ausgabe
  bekommen „ (2)“, „ (3)“ usw. Die Dateiendung bleibt erhalten. Zeichen, die in Dateinamen nicht erlaubt
  sind (z. B. `/`), werden zu „-“.
- Die Namen werden **beim Speichern** gesetzt. Ändert man Datum oder Notiz später, werden die Namen der
  noch nicht hochgeladenen Belege angepasst. Belege, die schon in Google Drive liegen, behalten ihren
  Namen.
- Auch eine bestehende relevante Buchung ohne Notiz lässt sich erst wieder speichern, wenn eine Notiz
  eingetragen ist.

## D143 – Belegnamen bei allen Buchungen erst beim Speichern
*Wunsch des Nutzers (Verbesserungen 12.11.2026, Punkt 1)*

- Auch bei normalen Buchungen wird der Belegname beim **Speichern** nach dem dann gültigen Stand gesetzt:
  „JJJJ-MM-TT Empfänger“, ohne Empfänger „JJJJ-MM-TT Unterkategorie“, sonst „JJJJ-MM-TT Beleg“
  (relevante Ausgaben: „JJJJ-MM-TT Notiz“, D142). Ändert man Empfänger oder Datum nachträglich, passt der
  Name also immer.
- Nur noch nicht hochgeladene Belege werden umbenannt; Belege in Google Drive behalten ihren Namen.

## D144 – Liste der relevanten Ausgaben (Jahr oder gesamt)
*Wunsch des Nutzers (Punkt 3)*

- Neuer Knopf **„Liste“** im Block „Relevante Ausgaben“ (Tab Projekte). Wahl: ein Jahr oder
  „Alle Jahre (Gesamtliste)“, Format **Druckansicht / PDF** oder **CSV (Excel)**. Ein oben gewählter
  Gruppenfilter gilt mit.
- **Druckansicht:** je Jahr eine Tabelle (Datum, Empfänger, Kategorie, Notiz, Herkunft, Belegnamen, Betrag)
  mit Jahressumme, bei der Gesamtliste zusätzlich die Gesamtsumme; älteste Jahre zuerst. Als PDF über
  das Druckfenster („Als PDF speichern“). Die Druckansicht ist ein eigener Bereich, der nur beim Drucken
  sichtbar ist; der Rest der App wird dabei ausgeblendet.
- **CSV:** wie der bisherige Export (Semikolon, Dezimalkomma, UTF-8 mit BOM), am Ende eine Summenzeile.

## D145 – Erinnerung an die Kontoabstimmung nach 10 Tagen
*Wunsch des Nutzers (Punkt 4)*

- Ist ein Konto länger als **10 Tage** nicht abgestimmt (maßgeblich ist das Datum des abgestimmten
  Bankstands) oder noch nie, erscheint „Zuletzt abgestimmt …“ bzw. „Noch nicht abgestimmt.“ farbig
  (Warnfarbe) mit „· vor N Tagen“. Gilt für alle Konten, nur beim Konto selbst, kein Hinweis oben.

## D146 – Suche über alles (Lupe oben)
*Wunsch des Nutzers (Punkt 6)*

- Lupe in der Kopfzeile (am PC auch Strg+K oder „/“). Durchsucht Buchungen, eigene relevante
  Ausgaben, Projekte, wiederkehrende und geplante Buchungen – in Empfänger, Notiz, Bezeichnung,
  Kategorie, Konto, Projekt, Gruppe, Belegnamen, Datum (TT.MM.JJJJ) und Betrag („85“, „85,00“, „1.200“).
- Mehrere Wörter: alle müssen vorkommen; Groß/klein egal. Treffer nach Bereichen, je Bereich höchstens
  30 (Buchungen neueste zuerst). Papierkorb und archivierte Jahre werden nicht durchsucht.
- Antippen öffnet den passenden Dialog zum Ansehen/Bearbeiten.

## D147 – Vorgemerkte Buchungen gesammelt buchen
*Wunsch des Nutzers (Punkt 8 der Runde vom 09.11.)*

- Im Kontokopf der Übersicht steht unter „davon vorgemerkt“ der Link **„Vorgemerkte buchen (n) …“**,
  sobald es auf dem Konto vorgemerkte Buchungen gibt.
- Er öffnet eine Liste aller vorgemerkten Buchungen des Kontos (älteste zuerst) mit Häkchen, anfangs
  alle angehakt. „Als gebucht markieren“ setzt die angehakten auf „gebucht“. Bei Umbuchungen werden
  beide Hälften geändert.

## D148 – Verträge als Klammer um Zahlungen
*Wunsch des Nutzers (12.11.2026, im Detail besprochen)*

- **Neue Sammlung „vertraege“** (Datenversion 18, DB-Struktur 10). Ein Vertrag hat Name (Pflicht), Anbieter,
  Vertragsnummer (nur zur Zuordnung, keine Zugangsdaten), Beginn, Mindestlaufzeit (Monate), Verlängerung
  (Monate; 0 = endet von selbst), Kündigungsfrist (Tage/Wochen/Monate), Erinnerung (Tage vorher,
  Standard 28), „Gekündigt zum“, Notiz und Unterlagen (Dateien, in Drive im Ordner „Verträge“, Name
  „Vertrag Name Anbieter“). Ein Vertrag kann auch ganz ohne Buchungen angelegt werden.
- **Zuordnung:** Buchungen und wiederkehrende Buchungen haben das Feld „Vertrag (optional)“ (Auswahlliste
  aller laufenden Verträge). **Rückwirkend:** Buchungen, die aus einer zugeordneten wiederkehrenden Buchung
  entstanden sind, gehören automatisch dazu (eigene Zuordnung einer Buchung hat Vorrang). Zusätzlich im
  Vertrag „Buchungen zuordnen …“: Suche in Empfänger/Notiz (vorbelegt mit dem Anbieter), per Häkchen
  auswählen (Umbuchungen mit beiden Hälften).
- **Laufzeit:** Ende = Beginn + Mindestlaufzeit − 1 Tag; ist die Kündigungsfrist dafür verpasst, verlängert
  sich der Vertrag um die Verlängerung (beliebig oft). Ohne Mindestlaufzeit „jederzeit kündbar“ (keine
  Erinnerung). Monatsrechnung kürzt auf den Monatsletzten (31.01. + 1 Monat = 28./29.02.).
- **Zahlen:** Kosten je Vertrag pro Monat und Jahr aus den zugeordneten wiederkehrenden Buchungen
  (eingeschaltet, nicht beendet, aktueller Betrag; Einnahmen mindern). Feste Abweichungen einzelner
  Kalendermonate (D94) bleiben dabei außen vor. Oben im Bereich die Summe aller laufenden Verträge.
- **Bereich „Verträge“** im Tab Projekte zwischen den Projekten und den relevanten Ausgaben: je Vertrag eine
  aufklappbare Zeile (Name · Anbieter, Stand wie „kündbar bis …“, Kosten/Monat) mit Angaben, Unterlagen,
  wiederkehrenden Buchungen und Buchungen (neueste 6, ältere einklappbar). Beendete Verträge eingeklappt.
- **Erinnerung:** Liegt der letzte Kündigungstag innerhalb des Vorlaufs, erscheint oben in der Übersicht ein
  einklappbarer Hinweis (wie die Budgethinweise, D117) mit „Gekündigt …“ (öffnet den Vertrag mit vorbelegtem
  Enddatum), „Behalten“ (Hinweis bis zum nächsten Kündigungstermin aus) und „Zum Vertrag“.
- **Kündigung:** Wird „Gekündigt zum“ neu eingetragen, fragt die App, ob die zugeordneten wiederkehrenden
  Buchungen zu diesem Tag enden sollen. Nur bei „Ja“ wird das Ende gesetzt – die App ändert nie still etwas.
- Die Suche (D146) findet auch Verträge (Name, Anbieter, Vertragsnummer, Notiz, Unterlagen).

## D149 – „Zuletzt abgestimmt“ in Grau, nur der Betrag farbig
*Wunsch des Nutzers (ändert die Darstellung aus D145)*

- Die Zeile „Zuletzt abgestimmt für …“ ist grau wie „Niedrigster erwarteter Stand“.
- Farbig (Warnfarbe) bleiben nur der Differenzbetrag sowie die Erinnerung „· vor N Tagen“ bzw.
  „Noch nicht abgestimmt.“ (D145).

## D150 – Vertrag: „An (Empfänger)“ statt „Anbieter“, Pflichtfeld
*Wunsch des Nutzers (ändert D148)*

- Anbieter und Empfänger sind dasselbe. Im Vertragsdialog heißt das Feld deshalb wie in der Buchungsmaske
  **„An (Empfänger)“**, mit denselben Vorschlägen aus den bisherigen Buchungen, und ist **Pflicht**.
- Intern heißt das Feld weiter `anbieter` (keine Datenumstellung nötig). Ältere Verträge ohne Empfänger
  lassen sich erst wieder speichern, wenn einer eingetragen ist.

## D151 – Vertrag auch beim Übernehmen als wiederkehrende Buchung und beim Kopieren
*Lücke aus D148, auf Wunsch geschlossen*

- „↻ Als wiederkehrend anlegen“ im Buchungsdialog zeigt jetzt ebenfalls das Feld „Vertrag (optional)“,
  vorbelegt mit dem Vertrag der Buchung. „⧉ Kopieren“ übernimmt den Vertrag ebenso.

## D152 – Buchungsdialog: seltene Felder unter „Weitere Angaben“
*Wunsch des Nutzers (Verbesserungen 12.11.2026, Runde 3, Punkt 7)*

- Projekt, Vertrag und „Relevante Ausgabe“ stehen eingeklappt unter **„Weitere Angaben ▸“**; die Klappzeile
  nennt, was darin steckt. Ist eines davon ausgefüllt, ist der Bereich beim Öffnen aufgeklappt.
- Status (gebucht/vorgemerkt) bleibt sichtbar.

## D153 – Tab Projekte mit Umschaltern
*Punkt 8*

- Oben vier Umschalter **Projekte · Verträge · Relevante Ausgaben · Sparziele** (wie die Konto-Wahl in der
  Übersicht); das Gerät merkt sich die Wahl. Bei nahenden Kündigungsfristen trägt „Verträge“ eine Zahl.
- „Zum Vertrag“ im Kündigungs-Hinweis (D148) öffnet direkt die Verträge.

## D154 – Stammdaten einklappbar
*Punkt 9*

- Jeder Bereich der Stammdaten ist einklappbar (Überschrift = Klappzeile). Standard: Konten und Kategorien
  offen (beim Entwickeln auch Testdaten), alles andere zu. Das Gerät merkt sich den Zustand je Bereich.
- Ein „ⓘ“ in einem eingeklappten Bereich klappt ihn beim Antippen auf, damit die Erklärung zu sehen ist.

## D155 – Kategorie-Farben
*Punkt 6*

- Jede Hauptkategorie hat eine Farbe aus einer ruhigen Palette (12 Farben). **Automatisch**: der Reihe nach
  (älteste Kategorie zuerst, damit sich nichts verschiebt, wenn neue dazukommen) die am wenigsten benutzte
  Farbe. **Änderbar** im Dialog der Hauptkategorie („A“ = automatisch). Unterkategorien erben die Farbe.
- Neues optionales Feld `farbe` an der Hauptkategorie (fehlt/null = automatisch, keine Datenumstellung).
- Ein kleiner Farbpunkt erscheint in der Übersicht (PC-Tabelle in der Spalte Kategorie, Liste vor dem
  Titel), in „Alle Buchungen“ (Spalte Kategorie), in den Stammdaten und im Rückblick.

## D156 – Monats- und Jahresrückblick
*Punkt 2*

- Knopf **„Rückblick“** oben in „Alle Buchungen“. Umschalter Monat/Jahr und Auswahl des Zeitraums
  (Standard: Vormonat bzw. Vorjahr).
- **Monat:** Einnahmen, Ausgaben, Saldo und Sparquote für den Monat und die **beiden Vormonate**, mit
  Veränderung zum Vormonat; Ausgaben je Hauptkategorie (drei Monate + Δ); die 5 größten Ausgaben.
- **Jahr:** dasselbe gegen das **Vorjahr** (im laufenden Jahr nur bis zum gleichen Tag), dazu alle Monate
  des Jahres einzeln und die 10 größten Ausgaben.
- Gezählt werden echte Buchungen (gebucht und vorgemerkt) bis heute, ohne Papierkorb und ohne Umbuchungen.
  Archivierte Jahre zählen mit, soweit sie auf dem Gerät geladen sind.
- „Drucken / PDF“ nutzt die Druckansicht wie D144.

## D157 – Sparziele
*Punkt 3*

- Neue Sammlung „sparziele“ (Datenversion 19, DB-Struktur 11): Name, Konto, Zielbetrag, „Erreichen bis“
  (optional), Notiz, abgeschlossen. Gemessen wird der **Kontostand** des gewählten Kontos.
- Anzeige im Tab Projekte unter „Sparziele“: Fortschrittsbalken (Stand heute von Ziel, Prozent) und Prognose
  aus der Zeitleiste: „Voraussichtlich erreicht: Monat Jahr“, „rechtzeitig ✓“ oder – wenn das Zieldatum nicht
  reicht – der voraussichtliche Fehlbetrag und wie viel dafür zusätzlich je Monat zurückzulegen wäre
  (auf volle Euro aufgerundet). Abgeschlossene Ziele eingeklappt.
- Die Suche (D146) findet auch Sparziele.

## D158 – Sparziele wieder ausgebaut; 36 abgestimmte Kategorie-Farben, Einnahmen ohne Farbe
*Wunsch des Nutzers (ändert D153, D155 und D157)*

- **Sparziele entfallen** („so wie gedacht bringt es mir doch nichts“). Datenversion 20 entfernt die Sammlung
  „sparziele“ wieder; die lokale Schublade gilt als alte Schublade und wird beim nächsten Speichern geleert.
  Der Tab Projekte hat wieder drei Umschalter (Projekte · Verträge · Relevante Ausgaben). D157 ist damit hinfällig.
- **36 Farben:** 12 Farbtöne im Farbkreis (Rot, Orange, Bernstein, Gelb, Limette, Grün, Türkis, Petrol, Blau,
  Indigo, Violett, Magenta) in je drei Stufen hell / mittel / dunkel mit gleicher Sättigung und Helligkeit je
  Stufe – dadurch wirken sie aufeinander abgestimmt. Die Auswahl im Dialog ist ein Raster: Spalten = Farbton,
  Zeilen = hell / mittel / dunkel; darüber „A“ = automatisch (mit Angabe, welche Farbe das gerade ist).
- **Automatische Vergabe:** zuerst die mittleren Töne, im Farbkreis verteilt (Blau, Grün, Orange, Violett, Türkis,
  Rot, Indigo, Limette, Magenta, Petrol, Bernstein, Gelb), dann die dunklen, dann die hellen. Schon gewählte
  Farben der ersten Palette (D155) werden auf den passenden neuen Ton abgebildet.
- **Einnahme-Kategorien haben keine Farbe** (und keinen Punkt); Einnahmen sind am grünen Betrag erkennbar.
- Hauptkategorien in den Stammdaten mit etwas kleinerer Schrift (0,92 rem).

## D159 – 80 Farben mit Weiß/Grau/Schwarz, automatische Farbe passend zum Namen, kleinere Stammdaten-Überschriften
*Wunsch des Nutzers (ändert D154, D155 und D158)*

- **Stammdaten:** die Überschriften der Klappbereiche (Konten, Kategorien, Vorlagen …) deutlich kleiner (0,95 rem).
- **80 Farben:** eine Grauleiste (Weiß, 6 Grautöne, Schwarz) und 12 Farbtöne (Rot, Orange, Bernstein, Gelb,
  Limette, Grün, Türkis, Petrol, Blau, Indigo, Violett, Magenta) in je 6 Helligkeitsstufen (1 sehr hell …
  6 sehr dunkel), je Stufe gleiche Sättigung/Helligkeit. Auswahl: Grauleiste oben, darunter das Raster
  (Spalten = Farbton, Zeilen = Stufe). Farbpunkte haben einen feinen Rand, damit Weiß und Schwarz auf jedem
  Hintergrund sichtbar bleiben.
- **Automatisch passend zum Namen:** Stichworte im Namen der Hauptkategorie bestimmen die Wunschfarbe, z. B.
  Wohnen → Bernstein, Lebensmittel → Grün, Mobilität → Blau, Versicherungen → Indigo, Freizeit/Urlaub → Orange,
  Gesundheit → Türkis, Kleidung → Magenta, Kinder/Bildung → Gelb, Haustier → Limette, Investitionen/Sparen →
  Petrol dunkel, Kredit → Rot dunkel, Geschenke/Spenden → Rot, Steuern/Gebühren → Violett, Abos/Telefon →
  Violett hell, Bargeld → Grau, Sonstiges → Grau. Ist die Wunschfarbe schon vergeben, nimmt die App denselben
  Farbton in einer Nachbarstufe. Ohne passendes Stichwort: freie mittlere Farbe, im Farbkreis verteilt.
- Selbst gewählte Farben haben immer Vorrang; Schlüssel der früheren Paletten (D155, D158) werden auf die
  passende neue Farbe abgebildet.

## D160 – Umschalter auch bei Annahmen und Stammdaten, Seitenüberschriften nur noch in der Übersicht
*Wunsch des Nutzers (ändert D153 und ersetzt die Klappbereiche aus D154 sowie D159 zur Überschriftgröße)*

- **Annahmen:** Umschalter Budgets · Wiederkehrende Buchungen · Geplante Einmalbuchungen (am Handy kurz:
  Wiederkehrend, Geplant). **Stammdaten:** Umschalter Konten · Kategorien · Vorlagen · Budgethinweise ·
  Google Drive · App-Login · Export · Papierkorb (mit Anzahl) · Archiv · Info (beim Entwickeln auch Testdaten).
  Es ist immer nur der gewählte Bereich zu sehen; das Gerät merkt sich die Wahl je Tab.
- **Keine sichtbare Seitenüberschrift** mehr in Projekte, Alle Buchungen, Annahmen und Stammdaten (für
  Bildschirmleser bleibt sie unsichtbar erhalten); nur die Übersicht behält „Übersicht“.
  - Projekte: „+ Projekt“ steht rechts in der Umschalter-Zeile, die Seiten-Erklärung hängt am „ⓘ“ daneben.
  - Annahmen: die Seiten-Erklärung hängt am „ⓘ“ rechts in der Umschalter-Zeile.
  - Alle Buchungen: „Rückblick“ steht rechts neben Liste/Analyse.
- **Überschriften der Blöcke** überall wie bei Annahmen (1,15 rem, fett); die verkleinerten Klapp-Überschriften
  der Stammdaten (D159) entfallen mit den Klappbereichen.
- Gemeinsamer Baustein `bereichsWahl` in ui.js (auch für Projekte).

## D161 – Projekte wie Verträge aufgebaut, einheitliche „+“-Knöpfe
*Wunsch des Nutzers*

- Unter Projekte → Projekte steht jetzt ein Block wie bei Verträgen und relevanten Ausgaben: Überschrift
  „Projekte“ mit ⓘ und Knopf „+ Projekt“, darunter Anzahl und Gesamtsumme der laufenden Projekte und je Projekt
  eine aufklappbare Zeile (Name, Rahmen-Rest bzw. Anzahl gebucht/geplant, Gesamtkosten). Aufgeklappt wie bisher:
  Kacheln, Rahmenbalken, geplante und gebuchte Buchungen, Knöpfe Bearbeiten, + Buchung, + Geplant.
  Abgeschlossene Projekte eingeklappt darunter.
- Die Knöpfe zum Anlegen („+ Projekt“, „+ Vertrag“, „+ Ausgabe“) sehen in allen Tabs gleich aus wie bei Annahmen
  und Stammdaten (blauer Hintergrund, gleiche Größe); „Liste“ bei den relevanten Ausgaben hat dieselbe Höhe.

## D162 – Kopfzeile der Blöcke am Handy: Knöpfe nebeneinander
*Wunsch des Nutzers*

- In der Kopfzeile eines Blocks (Überschrift + Knöpfe) bleiben die Knöpfe immer nebeneinander, z. B. „Liste“ und
  „+ Ausgabe“ bei den relevanten Ausgaben. Am Handy sind sie dafür etwas schmaler; eine lange Überschrift bricht
  notfalls selbst um, statt die Knöpfe untereinander zu schieben.

## D163 – „Frei verfügbar“ und „Kann ich mir das leisten?“
*Wunsch des Nutzers (Runde 4, Punkte 1 und 5)*

- **Frei verfügbar** = Prognose Monatsende − Mindestsaldo (ohne Mindestsaldo − 0). Alles Erwartete ist darin
  schon abgezogen, auch offene Budgetreste (gelten als verplant). Dazu „≈ … pro Tag“ (verbleibende Tage
  einschließlich heute). Oben in der Übersicht für alle Konten mit dem neuen Häkchen „Zählt zu Frei verfügbar“
  (Konto-Dialog in den Stammdaten; z. B. Tagesgeld aus), zusätzlich im Kontokopf je Konto.
- **Kann ich mir das leisten?** (Link unter „Frei verfügbar“): Betrag, Datum, Konto eingeben – die App rechnet die
  Ausgabe probeweise ein und speichert nichts. Geprüft werden der Kaufmonat und die 12 Monate danach gegen den
  Mindestsaldo (ohne: 0 €). Bewertet werden nur Monate, die ohne den Kauf über der Grenze lägen; fällt das Konto
  ohnehin irgendwann darunter, steht das als Hinweis darunter. Urteil: „Ja“, „Knapp“ (weniger als 10 % des
  Betrags bzw. 50 € Luft) oder „Lieber nicht“. Knopf „Als geplante Buchung anlegen“ übernimmt Betrag, Konto, Datum.

## D164 – Übersicht: Überschrift im Kasten, „Konten“ entfällt
*Wunsch des Nutzers*

- „Übersicht“ steht jetzt oben im Kasten mit den Kennzahlen (wie die Überschriften bei Projekte/Relevante);
  die Seitenüberschrift ist nur noch für Bildschirmleser da. Die Zwischenüberschrift „Konten“ entfällt, der
  Abstand zu den Konto-Umschaltern bleibt gleich.

## D165 – Monatsnotiz
*Punkt 8*

- Neue Sammlung „monatsnotizen“ (Datenversion 21, DB-Struktur 12): ein Satz je Monat für alle Konten.
  Schreiben über „✎“ neben dem Monatsnamen in der Übersicht oder im Rückblick (Monat); leer = löschen.
- Anzeige: in der Übersicht unter der Monatsnavigation, im Rückblick (Monat: die drei Monate, Jahr: alle Monate)
  und in „Alle Buchungen → Analyse“ unter dem Ausgaben-Verlauf.

## D166 – Preisentwicklung im Vertrag
*Punkt 3*

- Beim aufgeklappten Vertrag: je Kalenderjahr der Durchschnitt je Zahlung aus den echten zugeordneten Buchungen
  und die Veränderung zum Vorjahr in Prozent (nur Rückblick, keine Prognose; Einnahmen zählen nicht). Mit erst
  einem Jahr Daten steht „Vergleich ab dem nächsten Jahr“.

## D167 – Steuer-Paket
*Punkt 6*

- **Steuerthemen:** Handwerkerleistungen, Haushaltsnahe Dienstleistungen, Werbungskosten/Arbeitsmittel,
  Kinderbetreuung, Krankheitskosten, Versicherungen & Vorsorge, Spenden, Sonstiges.
- Markierung je **Unterkategorie** (Stammdaten → Unterkategorie bearbeiten → „Steuerthema“, sichtbar als „§ …“)
  und abweichend je **Buchung** (Buchungsdialog → Weitere Angaben → „Steuer“: wie Kategorie / nicht steuerlich /
  anderes Thema). Gezählt werden nur Ausgaben, ohne Papierkorb.
- **„Steuer“** in „Alle Buchungen“ (neben „Rückblick“): Jahr wählen, Summen je Thema und die Buchungen;
  „Drucken / PDF“, „CSV“ und **„Belege als ZIP“** (je Thema ein Ordner; nicht abrufbare Belege stehen in
  „Fehlende Belege.txt“). Der ZIP-Ersteller ist eigener Code ohne Fremdbibliothek (unkomprimiert, UTF-8-Namen).
  Hinweis „keine Steuerberatung“.

## D168 – Notfall-Mappe
*Punkt 4*

- Stammdaten → „Notfall-Mappe“: eigene Hinweise (Freitext, gespeichert in „einstellungen“, id „notfall“) und
  „Drucken / PDF“ mit: Hinweisen, Konten (Stand heute, zuletzt abgestimmt), laufenden Verträgen (Empfänger,
  Vertragsnummer, Kosten/Monat, Kündigungsfrist, Laufzeit), laufenden Zahlungen (wiederkehrende Buchungen) und
  wo die Daten liegen (Google-Drive-Ordner). Bewusst ohne Zugangsdaten, Passwörter oder PINs.

## D169 – „Frei verfügbar“ und Steuer-Paket wieder ausgebaut
*Wunsch des Nutzers (macht D163 und D167 rückgängig)*

- **Entfällt:** „Frei verfügbar“ (Kasten oben und Kontokopf), „Kann ich mir das leisten?“ und das Konto-Häkchen
  „Zählt zu Frei verfügbar“; außerdem das komplette Steuer-Paket (Steuerthema an Unterkategorie und Buchung,
  Knopf „Steuer“ mit Liste, CSV und Belege-ZIP).
- Datenversion 22 entfernt die Felder `freiVerfuegbar` (Konto) und `steuerthema` (Kategorie, Buchung).
- Bleibt: Übersicht-Kasten (D164), Monatsnotiz (D165), Preisentwicklung (D166), Notfall-Mappe (D168).

## D170 – Budgetbalken zeigt die noch ausstehenden wiederkehrenden Ausgaben
*Wunsch des Nutzers*

- Unter „Noch erwartet“ hat der Balken eines Budgets zwei Abschnitte: verbraucht (voll) und direkt dahinter
  schraffiert die noch ausstehenden wiederkehrenden Ausgaben dieses Monats (Annahme). Übersteigen beide zusammen
  das Budget, ist der schraffierte Teil in der Warnfarbe.

## D171 – Scrollbare Leisten behalten ihre Position
*Wunsch des Nutzers*

- Am Handy springen seitlich scrollbare Leisten (Umschalter in Projekte/Annahmen/Stammdaten, Konto-Wahl in der
  Übersicht, Zeitraum in „Alle Buchungen“, Gruppen bei den relevanten Ausgaben) nach dem Antippen eines Eintrags
  nicht mehr nach ganz links, sondern bleiben dort, wo sie hingeschoben wurden (solange die App offen ist).
  Beim ersten Öffnen wird ein weiter rechts gemerkter Eintrag sichtbar gemacht.

## D172 – Vorlagen ausgebaut, Papierkorb vor „Info“
*Wunsch des Nutzers (macht D104 rückgängig)*

- **Vorlagen entfallen komplett:** keine Vorlagen-Leiste und kein „☆ Als Vorlage speichern“ mehr im
  Buchungsdialog, kein Bereich „Vorlagen“ in den Stammdaten, kein Eintrag im Backup-Vergleich.
  Datenversion 23 entfernt die Sammlung „vorlagen“; die lokale Schublade gilt als alte Schublade und wird
  beim nächsten Speichern geleert.
- Stammdaten: der Umschalter „Papierkorb“ steht jetzt direkt vor „Info“.

## D173 – Stammdaten: Archiv vor dem Papierkorb
*Wunsch des Nutzers*

- Reihenfolge der Umschalter: Konten · Kategorien · Budgethinweise · Google Drive · App-Login · Export ·
  Notfall-Mappe · Archiv · Papierkorb · Info.

## D174 – Zeitraum „Vormonat“ in „Alle Buchungen“
*Wunsch des Nutzers*

- Neue Zeitraum-Schnellwahl **„Vormonat“** hinter „Dieser Monat“: der ganze letzte Monat (heute im November →
  01.10.–31.10.).
- Vergleich in der Analyse: **der Monat davor** (ganzer Monat, z. B. September), mit denselben Filtern.
- Erklärtext der Analyse sprachlich korrigiert: „Vergleichszeitraum „…“: von – bis, mit denselben Filtern.“
  (vorher z. B. „Vergleich mit die 3 Monate davor“).

## D175 – Schnellere Erfassung: Serienerfassung, Rechnen im Betragsfeld, häufige Kategorien
*Wunsch des Nutzers (Runde 5, Punkte 1, 2, 5)*

- **„Erfassen & weitere“** im Dialog „Neue Buchung“: speichert und öffnet sofort den nächsten Dialog; Art, Konto und
  Datum bleiben stehen. Nicht beim Buchen eines fälligen Termins oder eines geteilten Belegs.
- **Rechnen im Betragsfeld:** „12,50+3,20“, „89,90-10“, „3*2,49“ (auch „x“); Punkt vor Strich, keine Klammern. Beim
  Verlassen des Feldes steht das Ergebnis da; eine unverständliche Rechnung meldet der Dialog beim Speichern.
- **Häufige Kategorien:** In der Kategorie-Auswahl des Buchungsdialogs steht oben die Gruppe „Häufig“ mit den bis zu
  5 meistgebuchten Unterkategorien der gewählten Art (ab 2 Buchungen; bei Gleichstand die zuletzt benutzte zuerst).

## D176 – „Rückgängig“ nach dem Löschen, Zurück-Taste schließt Dialoge
*Punkte 3 und 4*

- Nach „In den Papierkorb“ (Buchung, relevante Ausgabe) zeigt die Meldung 7 Sekunden lang den Knopf „Rückgängig“.
- Jeder Dialog legt einen Eintrag in den Browser-Verlauf; die Zurück-Taste (Android) schließt den obersten Dialog,
  statt die App zu verlassen. Beim normalen Schließen nimmt die App den Eintrag selbst wieder heraus.
  Der Sperrbildschirm (App-Login) ist davon ausgenommen.

## D177 – Schriftgröße einstellbar, Budgetbalken in Kategorie-Farbe
*Punkte 6 und 7*

- Stammdaten → Einstellungen → „Darstellung“: Schriftgröße Klein / Normal / Groß, je Gerät gespeichert
  (localStorage „finanzapp-schrift“, wird wie Hell/Dunkel schon vor dem ersten Zeichnen gesetzt).
- Die Budgetbalken unter „Noch erwartet“ haben die Farbe ihrer Hauptkategorie (voll = verbraucht, schraffiert =
  eingeplant, D170); über Budget bleibt die Warnfarbe. Vor dem Namen steht der Farbpunkt.

## D178 – Sicherung als Datei wiederherstellen
*Punkt 8*

- Stammdaten → Daten & Sicherheit → Export: neben „Kompletter Datenstand (JSON)“ gibt es „Aus Datei
  wiederherstellen …“. Die Datei wird geprüft, auf die aktuelle Datenversion gebracht und mit dem jetzigen Stand
  verglichen (Vorschau wie D108); erst „Wiederherstellen“ ersetzt etwas.
- Mit eingerichtetem Drive ersetzt das den Stand auf dem Gerät und in Drive (vorher Backup in Drive); ohne Drive
  nur auf dem Gerät. Belegdateien stecken nicht in der Datei, nur ihre Namen.

## D179 – Belege-Übersicht
*Punkt 9*

- Tab Projekte, vierter Umschalter „Belege“: alle Belege aus Buchungen, relevanten Ausgaben und Verträgen
  (Unterlagen), neueste zuerst, mit Suche in Name, Titel und Datum. Antippen öffnet den Beleg, der Knopf rechts
  den zugehörigen Eintrag. Papierkorb zählt nicht; höchstens 100 Einträge werden gezeigt.

## D180 – Stammdaten mit sechs Umschaltern
*Punkt 10 (ändert D160/D173)*

- Konten · Kategorien · **Daten & Sicherheit** (Google Drive, App-Login, Export, Archiv untereinander; am Handy
  „Daten“) · Notfall-Mappe · Papierkorb · **Einstellungen** (Darstellung, Schwellen für Budgethinweise, Über die
  Daten). Beim Entwickeln zusätzlich „Testdaten“.

## D181 – Hausputz
*Punkt 11*

- 26 Stil-Regeln für nicht mehr benutzte Klassen entfernt (u. a. Kategorie-Kacheln, alte Filter-Klappe,
  Seitenkopf, Zwischentitel) und vier nicht mehr benutzte Funktionen samt Test
  (kennzahlKategorien, summenJeHauptkategorie, FARBTOENE, istAenderbar).
- Oben in dieser Datei steht jetzt „Was gilt aktuell“ als Wegweiser.

## D182 – Wiederkehrende Zahlungen erkennen
*Wunsch des Nutzers (ohne KI, nur Regeln aus den eigenen Buchungen)*

- Gleicher Empfänger/Absender und gleiche Art in mindestens 3 aufeinanderfolgenden Monaten bis zum Vormonat oder
  laufenden Monat, je Monat genau eine Buchung, jeweils um denselben Tag (höchstens 3 Tage Abstand; 29.–31. zählen
  als Monatsende), Beträge höchstens 10 % vom Median entfernt. Buchungen, die schon zu einer wiederkehrenden
  Buchung gehören, und Empfänger mit einer eingeschalteten wiederkehrenden Buchung zählen nicht.
- Oben in der Übersicht als einklappbarer Hinweis (wie die Budgethinweise): „Anlegen …“ öffnet den vorausgefüllten
  Dialog (erster Termin: Folgemonat am gleichen Tag); „Nicht wiederkehrend“ blendet den Empfänger dauerhaft aus
  (einstellungen, id „erkennung“, über Drive abgeglichen). Die App legt nie selbst etwas an.

## D183 – Ungewöhnlich hohe Ausgaben markieren
- Eine Ausgabe gilt als ungewöhnlich hoch, wenn es an denselben Empfänger mindestens 3 frühere Ausgaben gibt und
  der Betrag mehr als das 1,5-Fache des Durchschnitts der letzten (bis zu 12) und mindestens 20 € darüber liegt.
- Marke „↑ hoch“ (mit „sonst Ø …“ als Tooltip) in der Übersicht (PC-Tabelle und Handy-Liste) und in „Alle
  Buchungen“; im Buchungsdialog ein Hinweis unter dem Betrag („Betrag prüfen?“), z. B. gegen Tippfehler.

## D184 – Kategorie-Vorschlag aus der Notiz
- Bei neuen Buchungen mit noch leerer Kategorie: Wörter der Notiz (ab 3 Buchstaben, ohne Füllwörter) werden mit
  früheren Buchungen derselben Art verglichen; jedes gemeinsame Wort ist eine Stimme für deren Kategorie.
  Vorschlag ab 2 Stimmen und mit klarem Vorsprung (1,5-fach vor der nächsten). Ergänzt den Vorschlag über den
  Empfänger.

## D185 – Archiv-Erinnerung
- Gibt es ein abgeschlossenes Jahr, das archiviert werden kann (wie unter Stammdaten → Archiv), steht oben in der
  Übersicht „Archiv · JJJJ ist abgeschlossen“ mit „Zum Archiv“ und „In 30 Tagen erinnern“ (je Gerät gemerkt).
  Ein Hindernis (z. B. Buchungen dieses Jahres im Papierkorb) steht als Hinweis dabei.

## D186 – „↑ hoch“ per Antippen bestätigen
- Die Marke „↑ hoch“ (D183) lässt sich antippen: Rückfrage „Betrag bestätigen“ mit „Betrag stimmt“. Danach
  verschwindet die Marke in allen Listen, und der Hinweis im Buchungsdialog entfällt.
- Gemerkt wird der bestätigte Betrag an der Buchung (Feld `hochOkCent`, über Drive abgeglichen). Wird der Betrag
  später geändert, erscheint die Marke wieder. Antippen der Marke öffnet nicht den Buchungsdialog.
- Kein neues Datenmodell nötig: Das Feld ist optional und bleibt beim Bearbeiten erhalten.

## D187 – Kategoriefarbe als schmaler Balken
- Die Kategoriefarbe (D155) steht nicht mehr als runder Punkt, sondern als schmaler senkrechter Balken
  (4 px breit, eine Zeile hoch) vor dem Namen – überall, wo bisher der Punkt war (Buchungslisten, Budgetbalken,
  Rückblick, Stammdaten → Kategorien). Die Farbwahl im Kategorie-Dialog bleibt bei runden Feldern.

## D188 – Texte „fällig“ und „eingeplant“ ohne „wiederkehrend“
- Die Zahl an den Kontoknöpfen und der schraffierte Teil im Budgetbalken zählen offene Termine aus
  wiederkehrenden Buchungen UND geplanten Einmalbuchungen. Die Texte hießen fälschlich „fällige wiederkehrende
  Buchung“ bzw. „… wiederkehrend eingeplant“; jetzt „fällige Buchung“ bzw. „… noch eingeplant“. Rechnung unverändert.

## D189 – Zahl am Kontoknopf: nur Belastungen, 3 Tage im Voraus
- Die Zahl (und der Text „x fällige Buchungen“) am Kontoknopf zählt nur noch offene Belastungen: Ausgaben und
  abgehende Umbuchungen aus wiederkehrenden Buchungen und geplanten Einmalbuchungen. Einnahmen zählen nicht.
- Vorlauf 3 statt 7 Tage (`FAELLIG_TAGE`); überfällige zählen weiter mit.
- „Noch erwartet bis Monatsende“ zeigt unverändert alle offenen Termine des Monats.

## D190 – Fehler behoben: „Buchen“ bei fälligen Terminen öffnete keinen Dialog
- Seit D175 („Erfassen & weitere“) bekam der Buchungsdialog ohne Serienerfassung `zusatz: false`. `dialog()`
  prüfte nur auf null/undefined und stürzte ab. Betroffen: „Buchen“ bei wiederkehrenden Terminen und geplanten
  Einmalbuchungen sowie per „Teilen“ geschickte Belege.
- Behoben an beiden Stellen: `dialog()` akzeptiert jeden falschen Wert, der Buchungsdialog übergibt null.

## D191 – Verträge nach Annahmen, Belege nach Alle Buchungen
*Wunsch des Nutzers (13.11.2026)*
- **Verträge** sind der letzte Umschalter unter **Annahmen** (Budgets · Wiederkehrende · Geplante · Verträge), mit der
  Zahl anstehender Kündigungsfristen am Umschalter. Die allgemeine Annahmen-Erklärung entfällt dort (Verträge haben
  eine eigene). „Zum Vertrag“ im Kündigungshinweis der Übersicht springt jetzt dorthin.
- **Belege** sind die dritte Schaltfläche neben **Liste · Analyse** in **Alle Buchungen**. Sie zeigt wie bisher alle
  Belege (Buchungen inkl. geladener Archivjahre, relevante Ausgaben, Verträge) mit eigener Suche; die Filter oben
  gelten dort nicht (steht in der Erklärung). Archivierte Buchungen lassen sich nur ansehen.
- Der Tab **Projekte** hat damit noch Projekte · Relevante Ausgaben.

## D192 – Vertrag: Kosten je Jahr in der Zeile, Kündigung zum Monats- oder Quartalsende
*Wunsch des Nutzers (13.11.2026)*
- In jeder Vertragszeile steht unter „… / Monat“ jetzt klein „… / Jahr“.
- Neues Feld **„Kündbar zum“** (`kuendigungZum`): *Ende der Laufzeit* (bisheriges Verhalten; fehlt das Feld, gilt das),
  *Monatsende* oder *Quartalsende*. Neue Verträge sind auf Monatsende vorbelegt; bestehende bleiben unverändert,
  bis man es im Vertrag umstellt. Kein neues Datenmodell nötig (optionales Feld).
- Monats-/Quartalsende: Jedes mögliche Vertragsende (Ende der Mindestlaufzeit, jede Verlängerung) wird auf das
  nächste Monats- bzw. Quartalsende geschoben; ohne Mindestlaufzeit ist es das erste Monats-/Quartalsende, für das
  die Frist heute noch reicht („bei Kündigung heute: … (kündigen bis …)“).
- Fristrechnung in Monaten vom Monatsletzten aus endet am Monatsletzten davor (31.12. − 1 Monat = 30.11.,
  30.11. − 1 Monat = 31.10.). Gilt für alle Verträge (vorher 30.10. – einen Tag zu früh).
- Übliche Beispiele stehen als Hilfe im Dialog: Fitnessstudio 4 Wochen zum Monatsende, Miete 3 Monate zum
  Monatsende, Versicherung zum Ende des Versicherungsjahres (= Ende der Laufzeit), 6 Wochen zum Quartalsende.
  Handy/Internet nach der Mindestlaufzeit: 1 Monat Frist, jederzeit (Ende der Laufzeit, Verlängerung 1).

## D193 – Untertabs oben fixiert, Verträge vor Geplant
*Wunsch des Nutzers (13.11.2026)*
- Die Umschalter-Leiste (Untertabs) in Projekte, Annahmen und Stammdaten bleibt beim Scrollen direkt unter der
  Kopfzeile stehen (`position: sticky`), mit Seitenhintergrund über die ganze Breite.
- Die Kopfzeilen-Höhe wird beim Start gemessen (`--kopf-hoehe`, passt sich z. B. der Schriftgröße an); davon
  profitiert auch der Tabellenkopf der Buchungstabelle am PC.
- Annahmen: Reihenfolge jetzt Budgets · Wiederkehrende · Verträge · Geplante.

## D194 – Verträge mit Kategorie, nach Kategorie gruppiert
*Wunsch des Nutzers (13.11.2026): Hauptkategorie wählen, Zwischenüberschriften*
- Neues Feld **„Kategorie (optional)“** im Vertrag (`kategorieId`): Auswahl der vorhandenen Hauptkategorien
  (Ausgaben zuerst, Einnahmen mit Zusatz). Vorbelegt mit der Hauptkategorie der zugeordneten wiederkehrenden
  Buchung; ohne eigene Wahl gilt diese auch weiterhin automatisch. Kein neues Datenmodell (optionales Feld).
- Die laufenden Verträge stehen nach Hauptkategorie gruppiert, je Gruppe eine Zwischenüberschrift mit Farbbalken,
  Anzahl und Summe je Monat und Jahr; alphabetisch, „Ohne Kategorie“ zuletzt. Beendete Verträge bleiben ungruppiert.

## D195 – Verträge: Anzahl hervorgehoben, Trennstrich nur zwischen Kategorien
- „x laufende Verträge“ oben im Verträge-Block steht größer und fett.
- Der Trennstrich steht jetzt zwischen den Kategorie-Gruppen, nicht mehr zwischen den einzelnen Verträgen einer Gruppe.

## D196 – Verträge eingeklappt einzeilig
- PC: eine Zeile mit Name · Empfänger, Stand („kündbar bis …“) und „… / Monat · … / Jahr“.
- Handy: eine Zeile mit Name, Monatsbetrag und – nur wenn die Kündigungsfrist bald endet – orange „bis TT.MM.“.
  Empfänger, Stand und Jahresbetrag stehen dort erst im aufgeklappten Vertrag (Angaben „Kosten“, „Nächstes Vertragsende“).

## D197 – Intervall „halbjährlich“
*Wunsch des Nutzers (14.11.2026)*
- Wiederkehrende Buchungen können jetzt auch halbjährlich laufen (alle 6 Monate ab dem Start, `halbjaehrlich`).
- Überall ergänzt: Auswahl im Dialog, eigene Gruppe „Halbjährlich“ in Annahmen → Wiederkehrende, Prognose,
  Vertragskosten (× 2 im Jahr), Suche und Notfall-Mappe. Kein neues Datenmodell nötig.

## D198 – Zeitstrich im Budgetbalken
*Wunsch des Nutzers (14.11.2026)*
- Im Budgetbalken unter „Noch erwartet bis Monatsende“ steht ein senkrechter Strich: So weit ist der
  Budget-Zeitraum heute vorbei (heutiger Tag mitgezählt; 15.11. = 50 %). Liegt der Verbrauch links vom Strich,
  wurde anteilig weniger ausgegeben als geplant; rechts davon mehr.
- Monatsbudget: Zeitraum = laufender Monat. Jahresbudget (D90): Zeitraum = Abschnitt der aktuellen Tranche
  (z. B. 01.07.–31.12. bei hälftig; neues Feld `vonMonat` in den Tranchen).
- Tooltip am Balken: „47 % der Zeit vorbei, 96 % verbraucht“.

## D199 – Budget antippen zeigt die zugehörigen Buchungen
*Wunsch des Nutzers (14.11.2026)*
- Der Dialog nach dem Antippen eines Budgetbalkens zeigt unter dem Betragsfeld „Gebucht in diesem Monat (n)“ mit
  Summe und allen echten Buchungen, die das Budget verbrauchen (gleiche Regel wie beim Verbrauch: Ausgaben ohne
  Projekt auf Unterkategorien dieser Hauptkategorie auf diesem Konto, abgehende Umbuchungen mit Budget, D98),
  neueste zuerst. Darunter „Noch eingeplant (n)“ mit den offenen wiederkehrenden/geplanten Terminen.
- Eine Buchung antippen schließt den Budget-Dialog und öffnet die Buchung.
- Jahresbudgets sind jetzt ebenfalls antippbar: Sie zeigen nur die Liste (Zeitraum der laufenden Tranche),
  geändert werden sie wie bisher unter Annahmen.

## D200–D206 – Runde 7 (Wunsch des Nutzers, 14.11.2026: Punkte 1, 4, 5, 6, 7, 8, 9)

### D200 – Wischen zum Monatswechsel
- In der Kontoansicht der Übersicht wechselt Wischen nach links/rechts den Monat (wie ‹ ›). Nur bei deutlich
  waagerechter, schneller Bewegung (> 70 px); nicht in Eingabefeldern, Dialogen und waagerecht scrollbaren Leisten.

### D201 – Summen bei den wiederkehrenden Buchungen
- Annahmen → Wiederkehrend: oben „Je Monat insgesamt“ (Einnahmen und feste Kosten), je Konto „… / Monat“ und je
  Intervall-Gruppe die Summe je Termin. Vierteljährlich/halbjährlich/jährlich wird auf den Monat umgerechnet;
  ausgeschaltete, beendete und Umbuchungen zählen nicht, künftig beginnende schon (wie bei den Verträgen).

### D202 – Abgleich-Status an der Wolke
- Neben dem ✓ oben steht, wann zuletzt mit Drive abgeglichen wurde („14:32“, „gestern“, „12.11.“). Länger als
  24 Stunden her → orange, Tooltip „länger als einen Tag her“. Die Angabe wird jede Minute aktualisiert.

### D203 – Preisänderung erkennen
- Waren die letzten zwei gebuchten Termine einer wiederkehrenden Buchung (fast) gleich hoch und beide spürbar anders
  als geplant (≥ 50 Cent und ≥ 2 %), erscheint oben in der Übersicht „Preisänderung erkannt“ mit „Übernehmen“
  (Wertänderung ab dem nächsten Termin) oder „Nicht ändern“ (gemerkt je Buchung und Betrag, einstellungen 'erkennung').

### D204 – Hilfe bei der Kontoabstimmung
- Bei einer Differenz sucht die App Posten, die sie genau erklären: fällige, nicht gebuchte Termine (Knopf „Buchen“),
  Buchungen bis 7 Tage nach dem Abstimm-Datum (bei der Bank vielleicht schon gebucht) und vorgemerkte Buchungen
  (bei der Bank vielleicht noch nicht). Erst Einzelposten, sonst Paare; höchstens 5 Vorschläge.

### D205 – Empfänger vereinheitlichen
- Neuer Umschalter Stammdaten → Empfänger: alle Empfänger/Absender (Buchungen, wiederkehrende, geplante, relevante,
  Verträge) mit Anzahl; ähnliche Schreibweisen oben als Vorschlag (gleicher Kern ohne Rechtsform/„Markt“/„City“ usw.,
  oder ein Kern beginnt mit dem anderen). „Zusammenfassen“ bzw. Umbenennen ändert alle Datensätze; archivierte Jahre
  bleiben unverändert. Bei Gleichstand gewinnt die Schreibweise mit Großbuchstaben.

### D206 – Monatsabschluss-Checkliste
- Vom 1. bis 10. eines Monats oben in der Übersicht „Monatsabschluss Oktober · x von 4 erledigt“: Konten im Monat
  oder danach ohne Differenz abgestimmt, keine vorgemerkten Buchungen bis Monatsende, keine fälligen offenen Termine,
  Belege bei allen relevanten Ausgaben des Monats. Verschwindet, wenn alles erfüllt ist oder nach „Als erledigt
  markieren“ (einstellungen 'abschluss', über Drive abgeglichen).

## D207 – Empfänger: getrennt lassen und von Hand zusammenfassen
*Wunsch des Nutzers (14.11.2026)*
- Jeder Vorschlag „Ähnliche Schreibweisen“ hat neben „Zusammenfassen“ den Knopf **„Getrennt lassen“**. Die Gruppe
  wird gemerkt (einstellungen 'empfaenger' → getrennt, über Drive abgeglichen) und nicht mehr vorgeschlagen.
- Kommt später eine **neue passende Schreibweise** dazu, erscheint genau diese Gruppe wieder – mit den alten und der
  neuen Schreibweise. Andere getrennt gelassene Gruppen bleiben verborgen. Erneutes „Getrennt lassen“ ersetzt den
  alten Eintrag durch die größere Gruppe.
- **„Zusammenfassen …“** neben „Alle Empfänger“: Empfänger per Häkchen auswählen (mit Suche), gemeinsamen Namen
  eintragen (vorbelegt mit dem häufigsten) – ganz ohne Vorschlag.

## D208–D213 – Runde 8 (Wunsch des Nutzers, 15.11.2026: Punkte 2, 3, 4, 6, 7, 8)

### D208 – Budget-Vorschlag beim Anlegen
- Neues Budget: unter Kategorie und Konto „Bisher im Schnitt je Monat: 3 Monate … · 6 Monate …“ (abgeschlossene Monate,
  gleiche Regel wie der Verbrauch, Monate vor der ersten Buchung zählen nicht). Antippen übernimmt den Betrag
  (Jahresbudget × 12, Quartal × 3). Das Feld „Belastet Konto“ steht dafür jetzt direkt unter der Kategorie.

### D209 – Monat im Vergleich
- Unter der Monatsübersicht des laufenden Monats: „Ausgaben bis heute … · Vormonat bis TT.MM.: … (±x %)“ –
  nur Ausgaben dieses Kontos, ohne Umbuchungen; mehr = orange, weniger = grün.

### D210 – Unterkategorien zusammenführen
- Stammdaten → Kategorien: Knopf „Zusammenführen“ je Unterkategorie. Ziel: andere Unterkategorie gleicher Art
  (dieselbe Hauptkategorie zuerst). Buchungen, wiederkehrende, geplante und relevante Ausgaben ziehen um,
  danach wird die alte Unterkategorie gelöscht. Budgets (je Hauptkategorie) bleiben; Archivjahre unverändert.

### D211 – Buchungen wischen (Handy)
- In der Übersicht und in „Alle Buchungen“: nach **rechts** wischen = in den Papierkorb (kurze Rückfrage, danach
  „Rückgängig“), nach **links** = Kopie mit heutigem Datum (Buchungsdialog). Ab 90 px; farbiger Hinweis beim Wischen.
  Auf Buchungszeilen startet kein Monatswechsel (D200). Archivierte Buchungen: nur lesen.

### D212 – Sicherungsdatei mit Passwort
- „Kompletter Datenstand (JSON)“ fragt jetzt: „Mit Passwort verschlüsseln“ (vorgewählt, abwählbar). Verfahren:
  PBKDF2-SHA256 (310.000 Durchläufe, zufälliges Salz) → AES-GCM-256, nur Web-Crypto des Browsers. Passwort mind.
  8 Zeichen, zweimal eingeben, wird nirgends gespeichert. Beim Wiederherstellen erkennt die App die verschlüsselte
  Datei und fragt nach dem Passwort; alte unverschlüsselte Dateien gehen weiter.

### D213 – Belastungstest und Zwischenspeicher
- Test mit 11.000 erfundenen Buchungen über 10 Jahre (PC): Lesen aus IndexedDB war der größte Brocken (~150 ms).
- Neu: Zwischenspeicher in db.js – jede Sammlung wird einmal gelesen und als tiefe Kopie (structuredClone)
  ausgegeben; jede Änderung leert ihn, andere offene App-Fenster werden per BroadcastChannel informiert.
- Ergebnis (PC, 11.000 Buchungen): Übersicht 224 → 130 ms, Alle Buchungen 116 → 60 ms, Annahmen 83 → 20 ms.
  Am Handy ist mit etwa dem 4- bis 5-Fachen zu rechnen; mit Archivierung alter Jahre (D68) bleibt der Bestand kleiner.

## D214–D216 – Runde 9 (Wunsch des Nutzers, 15.11.2026)

### D214 – Auslagen (bekomme ich zurück)
- Ausgabe im Buchungsdialog unter „Weitere Angaben“ als **Auslage** markieren, optional „Von wem?“. Feld `auslage`
  ({ fuer, erledigtAm, restCent }) an der Ausgabe; Rückzahlung = Einnahme mit `auslageId` (Datenversion 24).
- Rückzahlung zuordnen beim Erfassen der Einnahme („Rückzahlung für Auslage“). Passt Absender oder Betrag zu einer offenen
  Auslage, erscheint unter dem Betrag ein Vorschlag – zugeordnet wird erst per Klick. Teilzahlungen möglich.
- Zählregel (`zaehltCent`): offene Auslagen und Rückzahlungen zählen **nicht** als Ausgabe/Einnahme – weder in Analyse,
  Rückblick, Vormonatsvergleich, Erkennung noch gegen Budgets. Der Kontostand rechnet immer mit dem vollen Betrag;
  die Monatsübersicht zeigt die Differenz als „Auslagen und Rückzahlungen (saldiert)“ (wie Umbuchungen).
- Kommt weniger zurück: „Rest als Ausgabe“ bzw. „Kommt nicht zurück“ schließt die Auslage ab (Rückfrage); der Rest zählt
  ab dann als normale Ausgabe ihrer Kategorie (auch gegen das Budget). „Wieder öffnen“ macht das rückgängig.
- Liste unter Projekte → **Auslagen**: offene oben (Summe offen), erledigte eingeklappt. Marken „Auslage“/„Rückzahlung“ in den Listen.
- Bewusst nicht: Auslagen in der Prognose als erwartete Einnahme; Überzahlungen (mehr zurück als ausgelegt) zählen nicht als Einnahme.

### D215 – Aufrunden auf volle Euro
- Stammdaten → Einstellungen → „Aufrunden auf volle Euro“: an/aus, „Ausgaben von Konto“, „Aufrundung auf Konto“
  (Kontonamen nicht im Code; gedacht für Girokonto → Sparkonto wie beim Aufrunden der Bank).
- Nur **Ausgaben** vom Von-Konto mit Cent-Betrag: zusätzlich eine Umbuchung über den Rest bis zum vollen Euro
  (12,30 € → 0,70 €), gleiches Datum und gleicher Status, Notiz „Aufrundung“, Feld `aufrundungFuer` = ID der Ausgabe.
- Im Buchungsdialog Häkchen „Auf vollen Euro aufrunden: … auf …“, bei neuen Ausgaben vorgewählt, im Einzelfall abwählbar.
- Die Aufrundung folgt ihrer Ausgabe: Betrag/Datum/Konto ändern passt sie an; Häkchen aus, glatter Betrag oder anderes Konto
  legt sie in den Papierkorb; Papierkorb, Wiederherstellen und endgültiges Löschen der Ausgabe nehmen sie mit.
- Bewusst nicht: alte Buchungen nachträglich aufrunden; Aufrundungen in der Prognose.

### D216 – Ausgaben automatisch ausgleichen (PayPal aus dem Girokonto)
- Stammdaten → Einstellungen → „Ausgaben automatisch ausgleichen“: an/aus, „Ausgaben auf Konto“ (z. B. PayPal),
  „Ausgleichen von Konto“ (z. B. Girokonto). Kontonamen nicht im Code.
- Jede **Ausgabe** auf dem Konto bekommt eine Umbuchung in gleicher Höhe vom Ausgleichs-Konto, gleiches Datum und gleicher
  Status, Notiz „Ausgleich <Empfänger>“, Feld `ausgleichFuer` = ID der Ausgabe. Das PayPal-Konto bleibt so bei 0.
- Die Umbuchung trägt die Hauptkategorie der Ausgabe als Budget-Zuordnung (D98): die Ausgabe zählt gegen das Budget auf dem
  Girokonto. Ohne Budget-Zuordnung bei Projekt-Ausgaben (D52) und Auslagen (D214).
- Häkchen im Buchungsdialog (neu: an), Umbuchung folgt der Ausgabe beim Ändern, Löschen und Wiederherstellen (wie D215).
- Bewusst nicht: Einnahmen auf PayPal weiterleiten; alte Buchungen nachträglich ausgleichen; späteres Datum.
- Dabei behoben: ausgeblendete Häkchen (Aufrunden/Ausgleich) waren wegen `.schalter` trotzdem sichtbar.

### D217 – Analyse: Budgetabweichung in derselben Zeile
*Wunsch des Nutzers (ändert D125)*
- Analyse → Nach Kategorien: Die Abweichung vom Budget steht als „· +12 %“ bzw. „· −8 %“ direkt hinter dem Ø der
  Hauptkategorie, in derselben Zeile (PC und Handy), ohne Orange. Der Budgetbetrag (Budget Ø …/Monat) steht im Tooltip.
- Die Zusatzzeile darunter zeigt nur noch den Vergleich zur Vorperiode.

### D218 – Analyse-Spaltenköpfe ausgerichtet, Vormonatsvergleich einzeilig
*Wunsch des Nutzers (ändert D209)*
- Analyse → Nach Kategorien: Die Spalten Summe, Anteil und Ø/Monat haben feste Breiten in `rem` statt `auto`/`em`.
  Vorher waren sie in der Kopfzeile (kleinere Schrift) schmaler, und „Summe“ war je Zeile verschieden breit, daher
  standen die Überschriften nicht über den Werten.
- Übersicht: „Ausgaben bis heute … · Vormonat bis 15.10.: … (+18 %)“ steht immer in einer Zeile, ohne Orange/Grün.
  Am Handy verkürzt zu „Bis heute … · Vormonat: … (+18 %)“; das Datum steht im Tooltip.

### D219 – Vertragskosten: Monat nur aus monatlichen Zahlungen, Summen passen zusammen
*Wunsch des Nutzers (ändert D192/D194/D197)*
- „/ Monat“ enthält nur Zahlungen mit monatlicher Zahlweise. Vierteljährliche, halbjährliche und jährliche Zahlungen
  werden nicht mehr auf Monate verteilt, sie stecken nur im Jahreswert („/ Jahr“ = alle Zahlungen aufs Jahr gerechnet).
  Ein Vertrag ohne monatliche Zahlung zeigt nur den Jahreswert (auch am Handy).
- Zwischensumme je Kategorie steht immer da (vorher fehlte sie bei 0 €). Gesamtsumme oben = Summe der einzelnen
  Verträge (vorher Jahr ÷ 12 gerundet, dadurch passte sie nicht zur Summe der Zeilen).
- Notfall-Übersicht unverändert: dort weiter alle Zahlungen auf den Monat umgerechnet.

### D220 – Verträge: Zahl passend zur Zahlweise hervorgehoben, Hinweis ohne wiederkehrende Buchung
*Wunsch des Nutzers (ergänzt D219)*
- Jede Vertragszeile zeigt auch bei nicht monatlicher Zahlweise den Monatswert („Ø … / Monat“ = Jahr ÷ 12).
- Fett und vorne steht die Zahl passend zur Zahlweise: monatlich → / Monat, vierteljährlich → / Quartal,
  halbjährlich → / Halbjahr, jährlich → / Jahr; gemischt → / Monat (wenn eine monatliche Zahlung dabei ist), sonst / Jahr.
  Die übrigen Werte stehen klein dahinter; am Handy nur die fette Zahl.
- Zwischen- und Gesamtsummen bleiben wie D219 (Monat nur aus monatlichen Zahlungen) – so vom Nutzer gewählt.
- Laufende Verträge ohne eingeschaltete wiederkehrende Buchung: „⚠ keine wiederkehrende Buchung“ in der Zeile und
  ein Hinweis unter der Gesamtsumme mit den Namen. Nur Hinweis, nichts wird automatisch angelegt.

### D221 – Verträge: feste Reihenfolge Monat · Quartal/Halbjahr · Jahr
*Wunsch des Nutzers (ändert D220)*
- Die Beträge in der Vertragszeile stehen immer in derselben Reihenfolge: (Ø) / Monat, ggf. / Quartal bzw. / Halbjahr,
  dann / Jahr. Nur die Hervorhebung (fett) wechselt je nach Zahlweise – so sieht man auf einen Blick, was monatlich
  und was jährlich bezahlt wird. Am Handy weiter nur die fette Zahl.

### D222 – Verträge: hervorgehobene Zahl weniger fett
*Wunsch des Nutzers (ergänzt D221)*
- Die zur Zahlweise passende Zahl in der Vertragszeile hat Schriftstärke 700 wie die Überschriften statt 900
  (vorher machte `<strong>` im schon halbfetten Betrag die Zahl extra fett).

### D223 – Verträge: geltende Zahl wie die Gesamtsumme
*Wunsch des Nutzers (ändert D222)*
- Die zur Zahlweise passende Zahl in der Vertragszeile sieht aus wie die Gesamtsumme oben: gleiche Schrift,
  halbfett (600), nicht kursiv. Die Nebenwerte bleiben klein und kursiv; die Größe ist unverändert.

### D224 – Vertrag direkt aus einer wiederkehrenden Buchung anlegen
*Wunsch des Nutzers*
- Im Dialog einer gespeicherten wiederkehrenden Buchung ohne Vertrag gibt es unter dem Feld „Vertrag“ den Knopf
  „Vertrag daraus anlegen …“. Er öffnet „Neuer Vertrag“ mit Empfänger und Hauptkategorie (aus der Unterkategorie)
  vorausgefüllt; Name, Beginn, Laufzeit und Fristen trägt der Nutzer selbst ein (Name und Beginn bewusst nicht übernommen).
- Erst beim Speichern entsteht der Vertrag; die wiederkehrende Buchung wird dann sofort mit ihm verbunden
  (Zahlweise und Betrag kommen wie immer aus der Buchung). Der Buchungsdialog bleibt offen und zeigt den neuen Vertrag.
- Der Knopf verschwindet, sobald im Feld „Vertrag“ ein vorhandener Vertrag gewählt ist.

### D225 – Verträge: Laufzeit als Mindestlaufzeit oder als Enddatum
*Wunsch des Nutzers*
- Im Vertragsdialog steht neben „Vertragsbeginn“ die Auswahl „Laufzeit als“: „Mindestlaufzeit“ (Monate,
  wie bisher) oder „Enddatum“ (Feld „Ende der Laufzeit“). Je nach Wahl erscheint das Zahlen- oder das Datumsfeld.
- Neues optionales Feld `laufzeitBis` (fehlt = null, keine Migration nötig). Gespeichert wird nur die gewählte Angabe;
  mit Enddatum ist `mindestlaufzeitMonate` leer. Ein Beginn ist dafür nicht nötig; liegt das Ende vor dem Beginn → Fehler.
- Rechnung: erstes Vertragsende = Enddatum (ggf. auf Monats-/Quartalsende geschoben, D192); Verlängerungen zählen ab
  dem Tag danach. In der Vertragszeile steht „Laufzeit: bis TT.MM.JJJJ …“.

### D226 – Wiederkehrende Buchungen: Zeichen für Vertrag
*Wunsch des Nutzers*
- In der Liste der wiederkehrenden Buchungen steht vorne in jeder Zeile (rechts neben dem Ein/Aus-Häkchen für die
  Prognose, das bleibt) ein Zeichen: 📄 = einem Vertrag zugeordnet (Tipp/Maus zeigt den Vertragsnamen), ○ = kein Vertrag.
- Die Erklärung über der Liste nennt beide Zeichen. Nur Anzeige, nichts wird automatisch zugeordnet.

### D227 – Gekoppelte wiederkehrende Umbuchung
*Wunsch des Nutzers (ergänzt D216)*
- Wiederkehrende **Ausgaben** haben das Feld „Gekoppelte Umbuchung von Konto (optional)“ (`umbuchungVonKontoId`,
  fehlt = null, keine Migration). Beispiel: Abo über PayPal, Umbuchung vom Girokonto. In der Liste steht
  „gekoppelte Umbuchung von …“ in der Zeile.
- Beim Buchen eines Termins zeigt der Buchungsdialog das Häkchen „Gekoppelte Umbuchung von „…“ mitbuchen“ (vorgewählt,
  abwählbar). Technisch wie der Ausgleich (D216): Umbuchung in gleicher Höhe und mit gleichem Datum, `ausgleichFuer`,
  Notiz „Umbuchung für <Empfänger>“, Budget-Zuordnung der Hauptkategorie; folgt der Ausgabe beim Ändern/Löschen.
- Für solche Buchungen entfällt der allgemeine Ausgleich (D216) – sonst wäre es doppelt. Wiederkehrende Ausgaben ohne
  Kopplung und normale Ausgaben werden weiter wie bisher ausgeglichen (so vom Nutzer gewählt).
- Prognose: `nurWirksam` ergänzt je gekoppelter Ausgabe eine abgeleitete wiederkehrende Umbuchung (gleiche Termine,
  Stufen, Ausnahmen), die nie gespeichert wird. Sie ist erledigt, sobald der Termin der Ausgabe gebucht ist.
  In „Noch erwartet“ trägt sie die Marke „gekoppelt“ und öffnet den Termin der Ausgabe; einzeln buchbar ist sie nicht
  (Fällig-Liste, Abstimmhilfe und Monatsabschluss lassen sie weg).
- Die Kopplung stellt der Nutzer je wiederkehrender Buchung selbst ein (echte Daten werden nicht automatisch geändert).

### D228 – Konto-Farben: Kontoname als farbiges Etikett
- Statt Bank-Logos (zu aufwendig, Markenrechte, Dark-/Hell-Modus) kann jedes Konto eine Farbe bekommen
  (Stammdaten › Konto bearbeiten › Farbe). Feld `farbe` am Konto: Schlüssel einer Bankfarbe (`bank-dkb`, `bank-n26`,
  `bank-paypal`, `bank-sparkasse`) oder der Palette (D159); `null` = keine Farbe, der Name steht wie bisher als Text.
  Datenmodell-Version 25 (Migration setzt `farbe: null`).
- Die Bankfarben sind an die Hausfarben angelehnt (ungefähr, nicht offiziell geprüft) und jederzeit änderbar.
- Mit Farbe steht der Kontoname überall, wo er sichtbar ist, in einem leicht abgerundeten, gefüllten Etikett
  (`kontoEtikett` in `js/ui.js`): Konto-Aufstellung, Kontoauswahl, Buchungslisten, Umbuchungen, Budgets, wiederkehrende
  und geplante Buchungen, Noch erwartet, Budgethinweis, Auslagen, Projekte, Verträge, Belege, Papierkorb.
  Mehrere Konten derselben Bank haben dieselbe Farbe, der Name im Etikett unterscheidet sie (z. B. „N26 Giro“).
- Schrift: Weiß, solange der Kontrast mindestens 3 : 1 ist (halbfett), sonst fast Schwarz (`schriftAuf`).
- Reine Texte bleiben Text: Auswahllisten, Dialogtitel, Meldungen, CSV-Export, Prognose-Texte.

### D229 – Etwas eckiger, Auswahl weiß bzw. dunkelgrau
- Rundungen in festen Stufen (Variablen in `css/style.css`): `--radius-gross` 12 px (Dialoge, Plus-Knopf),
  `--radius` 8 px (Karten/Bereiche), `--radius-klein` 6 px (Knöpfe, Felder, Untertabs, Hinweise, Meldung),
  `--radius-mini` 4 px (Marken, Konto-Etiketten, Balken, Farbfelder). Keine „Pillen“ (999px) mehr; Kopf-Knöpfe
  und Plus-Knopf nicht mehr kreisrund. Außen ist immer etwas runder als innen, damit Rahmen ineinander passen.
- Auswahl (gewählter Haupttab am PC, Untertabs, Kontoauswahl, Zeitraum, Liste/Analyse, Umschalter im Buchungsdialog,
  sortierte Spalte, gewählte Optionen/Filter, gewählte Spalte/Kategorie in der Analyse): eigene Farbe `--auswahl` –
  Dunkelmodus Weißton (#e7e9ec, Schrift dunkel), Hellmodus dunkles Grau (#3c4048, Schrift weiß).
  Am Handy bleibt die untere Leiste ohne Fläche, der gewählte Tab ist kräftig/fett.
- Blau (`--akzent`) bleibt für Aktionen: Hauptknöpfe (Speichern, + Konto), Plus-Knopf, Links, Häkchen.

### D230 – Konto-Etiketten: Abstände ringsum ausgeglichen
- Etikett: Innenabstand 2 px oben/unten, 6 px links/rechts (vorher 1 px / 8 px), damit der sichtbare Abstand um die
  Schrift ringsum etwa gleich ist; als Gruppenüberschrift 3 px / 7 px; Farbknöpfe im Konto-Dialog 4 px / 7 px.
- Kontoauswahl: Knöpfe mit Etikett haben links/rechts denselben Abstand wie oben/unten (5 px statt 12 px).

### D231 – Konto-Etiketten: Schrift mittig, Etikett auf Höhe der Zeile
- Die Schrift reserviert über den Großbuchstaben mehr Platz als unter der Grundlinie (Windows ca. 7 zu 5 px), dadurch
  wirkte sie im Etikett zu tief. Jetzt `text-box: trim-both cap alphabetic` (nur wo der Browser es kann, sonst wie
  bisher) und ringsum gleicher Innenabstand (5 px oben/unten, 6 px seitlich; Gruppenüberschrift 6/8 px, Farbknöpfe 8 px).
- In der Zeile: Mitte des Etiketts auf Mitte der Großbuchstaben daneben (`vertical-align: calc(.06em - 5px)`, weil
  ein Etikett mit „…“-Kürzung seine Grundlinie an der Unterkante hat). Gemessen: Abweichung unter 0,3 px.
- Fehler behoben: Die Klasse `btab-konto` war doppelt belegt (Tabelle auf der Kontoseite und Spalte „Konto“ in Alle
  Buchungen); 4 px Abstand der Tabelle schoben die Spalte 2 px nach unten. Regeln jetzt `.btab.btab-konto` bzw.
  `.btab-zelle.btab-konto`.

### D232 – Auswahl wieder blau
- Die Auswahlfarbe aus D229 (Weißton/dunkles Grau) ist zurückgenommen: Alle gewählten Zustände sehen wieder aus wie
  vor D229 (Blau, `--akzent`). Die eckigeren Rundungen aus D229 bleiben.

### D233 – Abschlagsrechner für Strom und Gas (Annahmen → Energie)
- Neuer Umschalter „Energie“ zwischen Verträgen und Geplant; neue Sammlung `zaehler` (Datenversion 26, IndexedDB-Struktur 13).
  Rechenlogik in `js/energie.js`, Ansicht in `js/views/energie.js`.
- Je Zähler: Strom oder Gas; Gas wahlweise in m³ (kWh = m³ × Brennwert × Zustandszahl von der Rechnung) oder kWh.
  Jeder Zähler hat sein eigenes Abrechnungsende (z. B. 31.03. bzw. 31.05.), Preise gelten ab Datum (nur feste Beträge).
- Hochrechnung aus den Zählerständen: von der letzten Ablesung am/vor Beginn des Abrechnungsjahres bis zur neuesten.
  Strom gleichmäßig je Tag (Entscheidung des Nutzers, auch mit Laden des Firmen-PKW: es zählt der Gesamtverbrauch am
  Zähler, die Erstattung läuft getrennt). Gas nach der Gradtagszahlen-Verteilung (VDI, Promille je Monat, Summe 1000).
  Ohne zwei Zählerstände: Vorjahresverbrauch als Ersatz. Unter 60 Tagen Messung: Hinweis „noch ungenau“.
- Unterjähriger Start: Anfangsstand laut letzter Abrechnung beim Anlegen; Abschläge vor der App als „bisher gezahlt
  bis …“ (Buchungen bis zu diesem Tag zählen dann nicht doppelt).
- Gezahlt = Ausgaben des verknüpften Vertrags im Zeitraum (ohne Papierkorb, ohne Buchungen zu einer geplanten
  Einmalbuchung); noch erwartet = offene Termine der wiederkehrenden Ausgabe des Vertrags nach der letzten Zahlung.
  Ergebnis = Kosten − gezahlt − noch erwartet (Nachzahlung bzw. Guthaben).
- Vorschläge, auf volle Euro aufgerundet: Abschlag bis zur Abrechnung = (Kosten − gezahlt) ÷ offene Termine;
  neues Abrechnungsjahr = Kosten ÷ 12. „Abschlag übernehmen“ legt eine Betragsstufe ab dem gewählten Termin an;
  „In die Prognose“ öffnet die geplante Einmalbuchung vorbefüllt (Datum: 45 Tage nach Abrechnungsende) und merkt
  sie am Zähler (`geplantId`). Gespeichert wird beides erst nach Klick.
- Erinnerung: Eine echte Handy-Benachrichtigung zu fester Zeit geht ohne eigenen Server nicht. Stattdessen Hinweis
  oben in der Übersicht vom Monatsletzten bis zum 5. des Folgemonats für eingeschaltete Zähler ohne Ablesung ab
  3 Tage vor dem Monatsletzten; „Diesen Monat nicht“ merkt sich das Gerät. Zahl am Umschalter „Energie“.

### D234 – Zählerwechsel im Abschlagsrechner
- Im Dialog „Zählerstand …“ eines Zählers: Häkchen „Zählerwechsel“ mit Endstand des alten Zählers, Anfangsstand des
  neuen (vorbelegt 0) und optional der neuen Zählernummer. Gespeichert als Ablesung mit
  `wechsel: { endstandAlt, zaehlernummerAlt }`; `stand` ist der Anfangsstand des neuen Zählers. Die neue Nummer kommt
  an den Zähler, die alte bleibt an der Ablesung. Optionales Feld, darum keine neue Datenmodell-Version.
- Verbrauch von einer Ablesung zur nächsten: bei einem Wechsel Endstand alt − Stand davor, danach ab dem Anfangsstand
  neu (`schritt()` in `js/energie.js`). So laufen Hochrechnung, Nachzahlung und Vorschlag übers ganze Abrechnungsjahr
  weiter, auch bei mehreren Wechseln. Ein kleinerer Stand ohne Häkchen wird weiter abgelehnt, mit Hinweis auf den Wechsel.
- In der Liste: „🔄 Wechsel: alt … → neu …“.

### D235 – Ergebnis je Zählerstand mit Trendpfeil
- Neue Spalte „Ergebnis zur Abrechnung“ in der Tabelle der Zählerstände: Nachzahlung bzw. Guthaben, so wie die App am
  Tag dieser Ablesung gerechnet hätte (nur Ablesungen und Buchungen bis dahin). Ohne Abschlag-Buchung: „Kosten / Jahr“.
- Abschläge nach dem heutigen Plan (Betragsstufen der wiederkehrenden Buchung): Ein übernommener neuer Abschlag
  verändert also auch die früheren Zeilen. So unterscheiden sich die Zeilen nur durch den Verbrauch, und der Pfeil zeigt
  ehrlich, ob der Verbrauch teurer (▲, ab 1 €) oder günstiger (▼) wird; → = etwa gleich. Vergleich nur innerhalb
  desselben Abrechnungsjahres. Nichts davon wird gespeichert, alles wird beim Öffnen berechnet (`ergebnisVerlauf`).
- `abschlagsRechnung` zählt erledigte Termine nur aus Buchungen bis zum Stichtag (nötig für die Rückrechnung).

## D236 – Aufräumen: Erinnerung, Notfall-Mappe, Preisentwicklung, Logos; Wegweiser mit Prüftest
*Wunsch des Nutzers, 21.11.2026*
- **Abstimm-Erinnerung nach 10 Tagen ausgebaut (ersetzt D145):** „Zuletzt abgestimmt“ wird nicht mehr farbig und zeigt
  kein „vor N Tagen“ mehr; „Noch nicht abgestimmt.“ steht grau. Ans Abstimmen erinnert der Monatsabschluss (D206).
- **Notfall-Mappe ausgebaut (ersetzt D168):** Umschalter in den Stammdaten, Dateien `js/notfall.js` und
  `js/views/notfall.js` entfallen. Datenversion 27 entfernt die Einstellung „notfall“ (eigene Hinweise); ältere Stände
  liegen weiter in den Sicherungen.
- **Preisentwicklung im Vertrag ausgebaut (ersetzt D166).** Die Preisänderungs-Erkennung (D203) bleibt.
- **Logos entfallen dauerhaft** (Bank, Empfänger). Im Code gab es keine; das App-Symbol in der Kopfzeile bleibt.
- Ungenutzte Funktion `datenbankLoeschen` (db.js) entfernt.
- Testdateien nach Thema statt nach Runde benannt (z. B. `runde9` → `auslagen-aufrunden-ausgleich`).
- **Wegweiser mit Prüftest:** „Was gilt aktuell“ hat eine Stand-Zeile (D-Nummer, Datenmodell, DB-Struktur, Cache).
  `tests/wegweiser.test.js` vergleicht sie – und die Zeile in CLAUDE.md – mit dem Code und prüft, dass `sw.js` alle
  Programmdateien enthält. Vergisst man das Nachtragen, schlägt `npm test` fehl.

## D237–D239 – Runde 10 (Wunsch des Nutzers, 21.11.2026: K2, E1, E2)

### D237 – Rückblick geht in der Analyse auf (ersetzt D156)
- Der Knopf „Rückblick“ und sein Dialog entfallen (`js/rueckblick.js`, `js/views/rueckblick.js`). Grund: Analyse,
  Rückblick und Vormonatsvergleich zeigten teils dieselben Zahlen. Vorperioden-Vergleich, 12-Monats-Trend und
  größte Ausgaben hatte die Analyse schon.
- Neu oben in der Analyse: Bereich **„Einnahmen und Ausgaben“** mit Einnahmen, Ausgaben, Saldo und Sparquote im
  gewählten Zeitraum, daneben Vorperiode und Δ (gleiche Vorperiode wie in der Kategorientabelle, D125; Sparquote in
  Prozentpunkten). Es gelten alle Filter außer „Art“ (sonst gäbe es keinen Saldo); Umbuchungen, offene Auslagen und
  Rückzahlungen zählen nicht (`bilanz()` in `js/auswertung.js`).
- **„Drucken / PDF“** steht in der Analyse rechts neben Liste · Analyse · Belege und druckt Summenkarte und Analyse
  (Knöpfe als Text, Diagrammfarben erhalten).
- Die Anzeige „Bis heute … · Vormonat …“ in der Übersicht (D209/D218) bleibt als schneller Blick. Monatsnotizen schreibt
  man weiter in der Übersicht (✎), angezeigt werden sie in der Analyse. `monatKurz`/`monatLang` liegen jetzt in `format.js`.

### D238 – Zählerstände im Monatsabschluss (ersetzt den Hinweis aus D233)
- Der Monatsabschluss hat mit eingeschalteten Zählern einen 5. Punkt **„Zählerstände eingetragen“**. Erfüllt, sobald
  jeder Zähler einen Stand ab 3 Tage vor dem Monatsletzten hat (auch später nachgetragen). Dahinter „Erfassen …“.
- Damit am Ablesetag erinnert wird, erscheint der Monatsabschluss schon **am Monatsletzten** (für den laufenden Monat),
  danach wie bisher vom 1. bis 10. für den Vormonat. „Als erledigt markieren“ gilt für den ganzen Monat.
- Der eigene Hinweis „Zählerstände · Ende … ablesen“ samt „Diesen Monat nicht“ entfällt. Die Zahl am Umschalter
  „Energie“ zählt die noch offenen Zähler, solange der Monatsabschluss läuft (`offeneAblesungen` in `js/energie.js`).

### D239 – Jahreswechsel-Check (ersetzt die Archiv-Erinnerung aus D185)
- Vom **15.12. bis 31.01.** oben in der Übersicht „Jahreswechsel JJJJ · x von 5 erledigt“, aufgebaut wie der
  Monatsabschluss (`js/jahreswechsel.js`, Ansicht in `js/views/erkennung.js`):
  1. **Budgets für das neue Jahr** – automatisch: Budgets, die im Dezember gelten, im Januar nicht mehr und keinen
     Nachfolger für dieselbe Kategorie und dasselbe Konto haben.
  2. **Kündigungsfristen bis Ende März** – automatisch: laufende Verträge, deren Frist bis 31.03. des neuen Jahres abläuft.
  3. **Preisänderungen ab Januar eingetragen** – von Hand abhaken (○ antippen).
  4. **Abgeschlossenes Jahr archiviert** – automatisch wie D185 (mit Hinweis auf Papierkorb-Hindernis).
  5. **Jahres-Sicherungsdatei heruntergeladen** – von Hand abhaken.
- Zu jedem offenen Punkt ein Knopf an die passende Stelle (Budgets, Verträge, Wiederkehrende, Daten & Sicherheit).
- Haken und „Als erledigt markieren“ liegen in `einstellungen` ('jahreswechsel': erledigt, haken je Jahr) und werden über
  Drive abgeglichen; neue optionale Einstellung, darum keine neue Datenmodell-Version.
- Die Archiv-Erinnerung (D185) mit „In 30 Tagen erinnern“ entfällt; archiviert wird weiter unter Daten & Sicherheit.

## D240 – Rückblick zurück als Umschalter, Tab heißt „Auswertungen“
*Wunsch des Nutzers, 21.11.2026 (nimmt den Ausbau aus D237 zurück)*
- Der Rückblick aus D156 ist wieder da – unverändert im Inhalt (Monat mit den beiden Vormonaten bzw. Jahr gegen Vorjahr,
  Kategorien, Monate, größte Ausgaben, Monatsnotiz ✎, „Drucken / PDF“), aber **nicht mehr als Dialog**, sondern als
  eigener Umschalter: **Liste · Analyse · Rückblick · Belege**. Die Filter oben gelten für den Rückblick nicht (Hinweis darunter).
- Der Bereich „Einnahmen und Ausgaben“ oben in der Analyse (D237) ist wieder ausgebaut: Der Rückblick zeigt dieselben
  Zahlen, und zwar mit dem besseren Vergleich (drei Monate bzw. Vorjahr). `bilanz()` entfällt. „Drucken / PDF“ in der
  Analyse bleibt.
- Der Haupt-Tab „Alle Buchungen“ heißt jetzt **„Auswertungen“** (Navigation, Seitentitel, Hinweistexte). Intern bleiben
  der Tab-Schlüssel `buchungen` und die Datei `js/views/alle-buchungen.js`, damit gemerkte Ansichten und Links weiter gehen.
- `monatKurz`/`monatLang` bleiben in `format.js`; `js/rueckblick.js` nutzt sie von dort. Tests in `tests/rueckblick.test.js`.

## D241 – Rückblick: Spalten untereinander, Zeitraum „6 Monate“
*Wunsch des Nutzers, 21.11.2026*
- Die Tabellen „Einnahmen und Ausgaben“, „Ausgaben je Kategorie“ (und „Monate“ beim Jahr) haben feste Spalten:
  Namensspalte 9rem, Zahlenspalten gleich breit (`table-layout: fixed`). So stehen die Werte genau untereinander.
  Mindestbreite je nach Spaltenzahl (9rem + 6,5rem je Zahlenspalte); am Handy wischt man die Tabelle seitlich.
  Lange Kategorienamen brechen um. Gilt auch in der Druckansicht.
- Neuer Umschalter **Monat · 6 Monate · Jahr**. „6 Monate“: der gewählte Monat („bis Oktober 2026“) und die 5 Monate
  davor nebeneinander, Δ zum Vormonat; „Größte Ausgaben der 6 Monate“ (10 Stück). `monatsRueckblick(…, anzahl = 6)`.
- Dabei behoben: Die Veränderung der Sparquote zeigte bei kleinen Änderungen „-0 Pkt.“ in Orange; jetzt wird erst
  gerundet, 0 steht grau ohne Vorzeichen.

## D242 – Rückblick: Ø der 6 Vormonate mit Pfeil, Buchungen per Antippen
*Wunsch des Nutzers, 22.11.2026*
- Bei **Monat** und **6 Monate** steht vor „Δ Vormonat“ die Spalte **„Ø 6 Mon.“** – in beiden Tabellen, damit die
  Spalten untereinander bleiben. Ø = Durchschnitt je Monat der 6 Monate **vor** dem gewählten (rechten) Monat; der
  gewählte Monat zählt nicht mit, damit der Vergleich fair ist. Monate vor der ersten erfassten Buchung zählen nicht
  (dann z. B. „Ø 3 Mon.“). Sparquote im Ø = aus Ø-Einnahmen und Ø-Ausgaben. Beim Jahr gibt es keinen Ø.
- **Pfeil** hinter dem Wert des rechten Monats bei „Ausgaben“ und bei jeder Kategorie: ▲ über dem Ø (orange),
  ▼ unter dem Ø (grün), → weniger als 1 € Unterschied (grau). Tooltip nennt den Ø. Läuft der Monat noch, zählt er nur
  bis heute (Hinweis oben).
- **Antippen** (nur am Bildschirm, nicht im Druck): der Kategoriename zeigt die Ausgaben dieser Hauptkategorie in allen
  gezeigten Zeiträumen (Monat: 3 Monate, 6 Monate: 6, Jahr: beide Jahre), ein Betrag nur die des jeweiligen Monats bzw.
  Jahres. Liste im Dialog mit Anzahl und Summe, neueste zuerst; eine Buchung antippen öffnet sie (Archiv: nur lesen).
  Gleiche Zählregel wie der Rückblick (`kategorieBuchungen`, `schnittVormonate`, `trendPfeil` in `js/rueckblick.js`).

## D243 – Buchungen aus dem Rückblick drucken oder als CSV
*Wunsch des Nutzers, 22.11.2026*
- Im Dialog mit den Buchungen einer Kategorie (D242) stehen oben **„Drucken / PDF“** und **„Als CSV (Excel)“**.
- Drucken: Überschrift = Dialogtitel (Kategorie und Zeitraum), Stand, Anzahl und Summe; Tabelle Datum · Empfänger ·
  Unterkategorie · Konto · Notiz · Betrag, älteste zuerst, Summenzeile. PDF über „Als PDF speichern“ im Druckdialog.
- CSV: dasselbe Format wie „Als CSV (Excel)“ in der Liste (`buchungenAlsCsv`), Dateiname z. B.
  `finanzen-lebensmittel-mai-26-okt-26-2026-11-22.csv` (`dateiTeil` in `js/export.js`).

## D244 – Rückblick ohne Umschalter „Monat“
*Wunsch des Nutzers, 22.11.2026*
- Im Rückblick gibt es nur noch **6 Monate · Jahr**; „6 Monate“ ist der Standard. Der Monatsvergleich (gewählter Monat
  mit 2 Vormonaten) entfällt in der Ansicht. `monatsRueckblick` rechnet weiter mit beliebig vielen Monaten (Tests).
- Das ✎ für die Monatsnotiz steht jetzt bei „6 Monate“ und gilt für den gewählten (rechten) Monat.

## D245 – Wiederkehrende Buchungen: wöchentlich, zweiwöchentlich, Monatsmitte, 3 Tage vor Monatsende
*Wunsch des Nutzers, 27.11.2026*
- Neue Intervalle **wöchentlich** und **zweiwöchentlich**: Termine alle 7 bzw. 14 Tage ab dem ersten Termin
  (`TAGE_SCHRITT` in `js/prognose.js`). Ein Tag im Monat gilt dafür nicht. Auf Monat/Jahr umgerechnet mit 52 bzw. 26
  Zahlungen im Jahr (Summen im Annahmen-Tab, Vertragskosten; Vertrag zeigt „… / Woche“ bzw. „… / 2 Wochen“).
- Das Häkchen „Immer am Monatsletzten“ wird zur Auswahl **„Tag im Monat“**: Wie erster Termin · Zur Mitte des Monats
  (15.) · 3 Tage vor Monatsende (Monatsletzter − 3, z. B. 27.11., 28.12., 25.02.) · Am Monatsletzten (Standard für neue).
  Bei einer Regel springt „Erster Termin“ auf den passenden Tag; wer selbst einen anderen Tag wählt, stellt auf
  „Wie erster Termin“ zurück.
- Datenmodell 28: Feld `tagRegel` ('datum' | 'mitte' | 'vorEnde3' | 'letzter') ersetzt `monatsletzter`
  (Migration: true → 'letzter', sonst 'datum'). Alte App-Versionen lesen diesen Stand nicht mehr.

## D246 – Beginn des Monats, Fälligkeit erst am Tag, Kontokopf je gewähltem Monat
*Wunsch des Nutzers, 27.11.2026*
- „Tag im Monat“ hat zusätzlich **„Zum Beginn des Monats (1.)“** (`tagRegel` 'anfang'; Datenmodell bleibt 28).
- Die Zahl fälliger Buchungen am Kontoknopf zählt Termine erst **am Tag selbst** (überfällige weiter mit);
  `FAELLIG_TAGE` = 0 statt 3 (ändert D189).
- Kontokopf (`kopfWerte` in `js/prognose.js`): „Prognose Monatsende“ und „Niedrigster erwarteter Stand“ gelten für den
  **gewählten Monat**, mit Monatsname in Klammern, sobald es nicht der laufende ist.
  - Laufender Monat: wie bisher (D110/D111).
  - Zukunftsmonat: Stand Monatsende aus der Zeitleiste; niedrigster erwarteter Stand = Stand am Monatsanfang + alle
    Bewegungen des Monats außer Einnahmen (Umbuchungen in beide Richtungen, Budgetreste), also wie D111.
  - Vergangener Monat: „Stand Monatsende“ (echt) und „Niedrigster Stand“ = niedrigster Tagesstand laut Buchungen.

## D247 – Niedrigster erwarteter Stand Tag für Tag, mit Einnahmen
*Wunsch des Nutzers, 27.11.2026 – ersetzt die Rechenregel aus D110/D111*
- Der niedrigste erwartete Stand ist der **niedrigste Tagesstand** im Zeitraum (laufender Monat: heute bis
  Monatsende; Zukunftsmonat: ganzer Monat), Tag für Tag fortgeschrieben (`niedrigsterVerlauf` in `js/prognose.js`).
- **Einnahmen zählen jetzt mit**, aber erst an ihrem Datum. Erfasste spätere Buchungen und offene Termine stehen an
  ihrem Tag, überfällige Termine am heutigen Tag. Mehrere Bewegungen am selben Tag zählen zusammen (Stand am Tagesende).
- **Budgetreste** (Monats-, einmalige und Jahresbudgets) werden nur für diese Rechnung gleichmäßig auf die
  verbleibenden Tage verteilt (laufender Monat: ab heute einschließlich; Zukunftsmonat: alle Tage). Budgetbalken,
  Prognose Monatsende und Zeitleiste bleiben unverändert.
- Die Mindestsaldo-Warnung „bis Monatsende“ nutzt denselben Wert.

## D248 – Tag, ab dem der Stand unter den Mindestsaldo fällt
*Wunsch des Nutzers, 27.11.2026*
- Fällt der niedrigste Stand unter den Mindestsaldo, nennt der Kontokopf den ersten Tag darunter:
  „– unter Mindestsaldo ab 18.11.2026“ (laufender und Zukunftsmonat aus dem Tagesverlauf von D247,
  vergangener Monat aus den echten Tagesständen). Ebenso die Warnkarte oben: „… kann bis zum Monatsende unter den
  Mindestsaldo fallen – ab dem 18.11.2026: …“ (`tagesVerlauf` liefert `unterAb`).

## D249 – Belastungen vor Eingängen am selben Tag, Tag in der Zukunftswarnung
*Wunsch/Hinweis des Nutzers, 27.11.2026*
- Fehler in D247: Bewegungen eines Tages wurden zusammengerechnet. Lagen Ausgaben und Einnahme am selben Tag (z. B.
  beides am Monatsletzten, dem Standard für wiederkehrende Buchungen), verdeckte die Einnahme den Tiefpunkt.
  Jetzt zählen je Tag zuerst alle Belastungen samt Budgetanteil, dann wird der Stand geprüft, danach kommen die Eingänge.
- Die Mindestsaldo-Warnung für spätere Monate nutzt ebenfalls den Tagesverlauf (`zukunftsVerlauf`) statt des
  Monatsendstands und nennt den Tag: „… fällt voraussichtlich am 15.01.2027 erstmals unter den Mindestsaldo:
  niedrigster erwarteter Stand …“. Damit warnt sie auch bei Tiefpunkten mitten im Monat.

## D250 – Eingänge am selben Tag zählen wieder sofort mit
*Wunsch des Nutzers, 27.11.2026 – nimmt den ersten Teil von D249 zurück*
- Im Tagesverlauf zählen wieder alle Bewegungen eines Tages zusammen (Stand am Tagesende). Sonst fiele z. B. ein
  Verrechnungskonto, auf dem Geld eingeht und am selben Tag weitergebucht wird, rechnerisch jedes Mal ins Minus.
- Die Zukunftswarnung mit Tag (D249) bleibt.

## D251 – Verlaufsgrafik im Kontokopf
*Wunsch des Nutzers, 27.11.2026*
- Im Kontokopf der Übersicht zeigt eine kleine Liniengrafik den Kontostand im **gewählten Monat** Tag für Tag
  (`js/views/verlauf-grafik.js`, Daten aus `kopfWerte(...).verlauf`): echter Stand bis gestern durchgezogen,
  erwarteter Stand ab heute gestrichelt (gleiche Rechnung wie der niedrigste erwartete Stand, D247/D250);
  seit D284 bis heute durchgezogen, wenn für heute nichts mehr offen ist. Vergangene Monate nur echt, Zukunftsmonate nur erwartet. Erster Punkt = Stand am Monatsanfang.
- Mindestsaldo als gestrichelte Linie mit getönter Fläche darunter; Tiefpunkt als Punkt (bei Unterschreitung in der
  Warnfarbe). Oben steht der Tiefpunkt mit Datum; Antippen/Überfahren zeigt Tag und Stand.
- Am PC zwischen Ständen und „Abstimmen“, immer sichtbar. Am Handy unter den Ständen als „Verlauf im Monat“ zum
  Aufklappen, Standard zu (bleibt so, solange die App offen ist).

## D252 – Verlaufsgrafik größer, mit Raster, überall einklappbar
*Wunsch des Nutzers, 27.11.2026 – ändert D251*
- „Verlauf im Monat“ ist jetzt auf **allen Geräten** zum Auf- und Einklappen, Standard zu (bleibt so, solange die App
  offen ist). Er steht über die volle Breite unter den Ständen und der Zeile „Niedrigster erwarteter Stand“.
- Größer: 190 px hoch am PC, 160 px am Handy.
- Raster: waagerechte Linien in runden Euro-Stufen (1/2/2,5/5 × 10ⁿ €, etwa 4 Stufen, `rasterSchritte`) mit
  Beschriftung links, die 0-€-Linie etwas kräftiger; senkrechte Linien an den Tagen 1., 5., 10., 15., 20., 25. und
  am Monatsletzten (`tagesMarken`, im Februar ohne den 25.) mit Beschriftung unten.
- Die senkrechte Linie für „heute“ ist etwas kräftiger als das Raster.

## D253 – Verlaufsgrafik: alle Konten, jeder Tag, feinere Euro-Stufen
*Wunsch des Nutzers, 27.11.2026 – ergänzt D252*
- In der Übersicht „Alle Konten“ steht unter der Aufstellung je Konto ein eigener Bereich „Verlauf im Monat – alle
  Konten“ für den laufenden Monat: Summe der Tagesverläufe aller aktiven Konten (`gesamtVerlauf`), ohne
  Mindestsaldo-Linie (die gibt es nur je Konto). Auf- und Zuklappen teilt sich den Zustand mit dem Kontokopf.
- Senkrechte Rasterlinie für **jeden Tag** (1., 5., 10. … etwas kräftiger). Beschriftet ist jeder Tag; am Handy
  (unter 768 px) jeder zweite und der Monatsletzte, sonst überlappen die Zahlen.
- Waagerecht etwa 8 statt 4 Euro-Stufen (mindestens 1 €), mit einer Stufe Luft, wenn Tief- oder Höchstwert sonst
  fast auf dem Rand läge.

## D254 – Verlaufsgrafik: Zwischenlinien im waagerechten Raster
*Wunsch des Nutzers, 27.11.2026 – ergänzt D253*
- Zwischen zwei beschrifteten Euro-Stufen liegt je eine schwächere Linie ohne Beschriftung (halbe Stufe),
  gleich hell wie die Tageslinien. Die Beschriftung bleibt wie in D253.

## D255 – Verlaufsgrafik: quadratisches Raster aus gleich starken Linien
*Wunsch des Nutzers, 27.11.2026 – ersetzt D254 und die kräftigeren Tageslinien aus D252/D253*
- Alle Rasterlinien sind gleich stark (nur die 0-€-Linie bleibt etwas kräftiger). Beschriftet bleiben die
  Euro-Stufen (D253) und die Tage (am Handy jeder zweite).
- Das Raster bildet möglichst Quadrate (`rasterTeilung`): Ist ein Tag mindestens 20 px breit (PC), kommt je eine
  Linie zwischen zwei Tagen dazu; jede Euro-Stufe wird in so viele Teile geteilt, dass ein Teil etwa so hoch ist wie
  ein Kästchen breit (1–10 Teile). Die Teilung richtet sich nach der tatsächlichen Größe und passt sich beim
  Aufklappen, Verkleinern des Fensters und Drehen des Handys an (ResizeObserver).
- Gemessen mit erfundenen Werten: PC etwa 15 × 14 px, Handy etwa 9 × 8 px je Kästchen.

## D256 – Monatsleiste ganz oben, Lücke vor den Konten entfällt
*Wunsch des Nutzers, 27.11.2026 – ändert D164*
- In der Übersicht eines Kontos steht die Monatsleiste (‹ Monat ›, ✎ Monatsnotiz, „Heute“) samt Notizzeile direkt
  unter dem Übersicht-Kasten, vor Hinweisen, Kontoauswahl und Kontokopf. Blättern wirkt wie bisher auf das gewählte
  Konto (Kontokopf, Grafik, Monatsübersicht, Buchungen).
- Die bewusst gelassene Lücke vor der Kontoauswahl (D164, `.konten-abstand`) entfällt – auch in „Alle Konten“.

## D257 – Auswertungen: Ansichtswahl direkt unter dem Filter, gestaltet wie Untertabs
*Wunsch des Nutzers, 27.11.2026*
- „Liste · Analyse · Rückblick · Belege“ steht in allen vier Ansichten an derselben Stelle direkt unter dem Filter
  (in Liste und Analyse vorher unter der Summenkarte – die Auswahl sprang beim Wechseln). Die Summenkarte folgt
  darunter; „Drucken / PDF“ bleibt in der Analyse rechts neben der Auswahl.
- Gestaltung wie die Untertabs in Annahmen, Projekte und Stammdaten (`.chips`/`.chip`): einzelne Kästchen mit
  abgerundeten Ecken, die gewählte Ansicht blau.

## D258 – Große Dateien aufgeteilt (nur Code, an der App ändert sich nichts)
*Wunsch des Nutzers, 28.11.2026*
- `js/prognose.js` (gut 1.000 Zeilen) → `js/termine.js` (Datums-Helfer, Ein/Aus-Schalter, Stufen, Termine
  wiederkehrender Buchungen), `js/budgets.js` (Budgets, Jahresbudgets, Budget-Vorschlag) und der Rest in
  `prognose.js` (Monatsprognose, Budgethinweise, Zeitleiste). `prognose.js` gibt alles aus den beiden neuen
  Dateien weiter – alle bisherigen `import … from './prognose.js'` funktionieren unverändert.
- `js/views/alle-buchungen.js` (gut 1.100 Zeilen) → gemeinsamer Zustand `auswertung-zustand.js`, Filterbereich
  `auswertung-filter.js`, Ansicht Analyse `auswertung-analyse.js`; Liste und Aufbau bleiben in `alle-buchungen.js`.
- Die Abschnitte wurden unverändert verschoben; nur Importe/Exporte kamen dazu. Neue Dateien stehen in `sw.js`.
- **Warum:** Kürzere Dateien lassen sich leichter und sicherer ändern.

## D259 – Tests für den Drive-Abgleich: Nachfrage bei Konflikten
*Wunsch des Nutzers, 28.11.2026*
- `tests/abgleich-konflikte.test.js` lässt den echten Ablauf aus `js/sync/abgleich.js` gegen einen nachgebauten
  Drive und eine nachgebaute Datenbank laufen. Geprüft wird u. a.: beide Geräte ändern dieselbe Buchung → Nachfrage,
  „später“ ändert nichts; gelöscht ↔ geändert → Nachfrage; verworfene Fassung landet als Backup in Drive; anderes Gerät
  speichert genau vor dem Hochladen → erst zusammenführen; während der Nachfrage hier weiter gebucht → nichts geht
  verloren; erstes Verbinden und Neubeginn auf anderem Gerät fragen nach. Dazu 500 Zufallsfälle für `fuehreZusammen`.
- Gegenprobe: Mit absichtlich eingebauten Fehlern (Konflikt still übernehmen, Versionsprüfung vor dem Hochladen
  weglassen) schlagen die Tests an.
- Dafür läuft `npm test` mit `--experimental-test-module-mocks` (eingebauter Node-Testrunner, keine Zusatzpakete).

## D260 – Mehrere Buchungen auf einmal ändern
*Wunsch des Nutzers, 28.11.2026*
- Auswertungen → Liste → Knopf **„Auswählen“**: Häkchen vor jeder Zeile, „Alle“ hakt die angezeigten an.
  Aktionen: **Kategorie …**, **Konto …**, **Papierkorb**; „Fertig“ beendet die Auswahl. Archiv-Buchungen lassen sich
  nicht anhaken. Ein neuer Filter leert die Auswahl.
- Es gelten dieselben Regeln wie beim Bearbeiten einer einzelnen Buchung (`mehrereAendern()` in `js/buchungen.js`,
  nutzt `baueBuchungen`): Stichtag des Kontos, Aufrundung (D215) und Ausgleich (D216) folgen – bestehende werden
  angepasst oder in den Papierkorb gelegt, neue entstehen nicht.
- Übersprungen (und in der Meldung genannt): Umbuchungen (bei Kategorie und Konto), Buchungen der anderen Art,
  Buchungen, die schon so sind. Sind Einnahmen und Ausgaben ausgewählt, wählt man, für welche die Kategorie gilt.
- Papierkorb mit Rückfrage; Umbuchungen mit beiden Hälften. Jede Aktion hat „Rückgängig“ in der Meldung (wie D176).
- Projekt bewusst nicht dabei (Wahl des Nutzers: Kategorie, Konto, Papierkorb).

## D261 – Betragsvergleiche in der Lupe
*Wunsch des Nutzers, 28.11.2026*
- Die Suche (D146) versteht „> 100“, „>= 100“, „< 20“, „<= 49,99“ und „50-100“ (auch mit Leerzeichen) als Bedingung
  für den Betrag in Euro, ohne Vorzeichen; kombinierbar mit Wörtern, z. B. „Markt > 50“. Mehrere Bedingungen gelten zusammen.
- Mit Betragsbedingung erscheinen nur Einträge mit Betrag (Buchungen, relevante Ausgaben, wiederkehrende mit
  aktuellem Betrag, geplante); Projekte und Verträge nicht.
- Eine einzelne Zahl wie „49,99“ sucht weiter wie bisher als Text (findet also auch 149,99 €) – „Nur genaue Treffer“
  hat der Nutzer nicht gewählt.

## D262 – Schalter „Zählt gegen Budget“ bei wiederkehrenden Ausgaben
*Wunsch des Nutzers, 30.11.2026: Budgets sollen frei verfügbar sein*
- Wiederkehrende Ausgabe → Schalter **„Zählt gegen Budget“** (Standard: an, bisherige bleiben an). Aus = Feld `ohneBudget`:
  Die Ausgabe verbraucht weder Monats-, Jahres- noch einmalige Budgets; das volle Budget kommt in der Prognose dazu.
  Die ausgewiesene Belastung steigt dadurch, solange das Budget nicht gesenkt wird. Budgets ändert die App nicht selbst.
- `ohneBudget` steht auch an der Buchung (nur Ausgaben): beim Buchen eines Termins übernommen, beim Umlegen des Schalters
  auf alle schon gebuchten Termine übertragen (`ohneBudgetUebertragen()`, Meldung nennt die Anzahl; Archivjahre bleiben).
  So gilt es auch, wenn die wiederkehrende Ausgabe später pausiert oder gelöscht wird.
- Gekoppelte Umbuchung (D227) und Ausgleich (D216) folgen der Ausgabe: ohne Budget-Zuordnung.
- Budgethinweise, Budgetvorschlag, Budgetlisten und der Prozentvergleich mit dem Budget in der Analyse lassen diese Ausgaben weg;
  in allen Ausgabensummen zählen sie unverändert. Geplante und normale Buchungen verbrauchen Budgets wie bisher.
- Datenversion 29, damit eine alte App-Version das Feld beim Bearbeiten nicht still entfernt.

## D263 – Ausgabe auf mehrere Kategorien aufteilen
*Wunsch des Nutzers, 04.12.2026 (Ideenliste Punkt 1): z. B. Einkauf 84 € = 60 € Lebensmittel + 24 € Drogerie*
- Im Buchungsdialog unter der Kategorie: Knopf **„✂ Aufteilen“** (nur Ausgaben), dann Zeilen „Kategorie · Betrag · ✕“ und
  „+ Weiterer Teil“. Die Kategorie oben bekommt den **Rest** (Beschriftung „Kategorie (Rest: 60,00 €)“). Rechnen im Betrag geht auch.
- Je Teil unterschiedlich: nur Kategorie und Betrag. Datum, Konto, Empfänger, Status, Notiz, Projekt, Vertrag gelten für alle Teile.
  Mit Teilen sind „Relevante Ausgabe“ und „Auslage“ ausgeblendet (`baueBuchungen` lehnt die Kombination ab).
- **Speicherung:** ein Datensatz je Teil mit gemeinsamer `aufteilungId` und `teilNr` (0 = Hauptteil mit dem Rest).
  So zählen Auswertungen, Budgets, Analyse, Rückblick, Kontostand und Export ohne Sonderfall je Kategorie richtig.
  **Belege hängen nur am Hauptteil** (sonst würde der Abgleich dieselbe Datei mehrfach hochladen).
  Fallen beim Bearbeiten Teile weg, werden sie samt ihrem Ausgleich endgültig entfernt (`speichereBuchung`).
- `gruppeVon()` liefert alle Teile (Hauptteil zuerst) → Papierkorb, Wiederherstellen, „Als gebucht markieren“ und Wischen
  wirken immer auf die ganze Buchung. „Mehrere ändern“ (D260) überspringt aufgeteilte Buchungen („bitte einzeln bearbeiten“).
- **Listen** (Übersicht am PC und Handy, Auswertungen → Liste, Lupe, Papierkorb, Verträge, Vorgemerkte buchen): eine Zeile mit
  Gesamtbetrag, Kategorien „Supermarkt + Drogerie“ und Marke **„✂ 2“** – antippen klappt die Teile auf (`zusammenfassen()`,
  `js/views/teile-anzeige.js`). Gefiltert nach einer Kategorie erscheint nur der passende Teil. Analyse/Rückblick/Projekte zeigen
  die Teile je Kategorie. Der CSV-Export enthält die Teile als einzelne Zeilen.
- Erkennungen (wiederkehrend, „↑ hoch“, Preisänderung) und Abstimmhilfe sehen eine aufgeteilte Buchung als **eine** Zahlung mit
  Gesamtbetrag. Aufrunden (D215) einmal über den Gesamtbetrag am Hauptteil; Ausgleich (D216) je Teil, damit jeder Teil gegen
  das Budget seiner Kategorie zählt. Kopieren (Dialog und Wischen) übernimmt die Teile; „Als wiederkehrend anlegen“ nicht.
- Zähler am Untertab Papierkorb zählt jetzt wie die Liste (Umbuchung und aufgeteilte Buchung je einmal).
- Datenversion 30 (`aufteilungId`, `teilNr`), damit eine alte App-Version die Felder beim Bearbeiten nicht still entfernt.

## D264 – Aufräumen: Dokumentation aktuell, toter Code entfernt
*Wunsch des Nutzers, 04.12.2026: Dokumentation prüfen, Ungenutztes entfernen, beim Lesen weniger Tokens verbrauchen*
- **NOTES.md gelöscht** (Stand 15.11., überholt). Die noch offenen Handy-Prüfungen stehen in CLAUDE.md unter „Aktueller Stand“.
- **CLAUDE.md:** „Wo liegt was“ nennt jetzt jede Datei mit einer Zeile; dazu Leseregeln (erst Dateiliste, dann gezielt suchen,
  große Dateien nur ausschnittweise, README nicht lesen). So muss bei einem neuen Thema nicht erst gesucht werden.
- **README.md:** Stand-Zeile, „Neu in Runde 9“ und die doppelte Ordnerliste entfernt (die Liste steht in CLAUDE.md);
  Tab-Namen aktualisiert (Auswertungen, Energie, ohne Notfall-Mappe). Die Anleitungen bleiben.
- SPEC.md (Energie unter Annahmen) und Wegweiser (Auslagen unter Projekte) ergänzt; veraltete Kopfkommentare in sechs Dateien korrigiert.
- **Toter Code entfernt:** `auswahlListe` (auswertung-filter.js) und drei Funktionen, die nur noch Tests benutzten:
  `archivKostenVon` (dieselbe Rechnung steckt in `projektZahlen`), `trancheImMonat`, `suchWoerter`.
  Eine Prüfung aller Exporte ergab sonst keine ungenutzten Dateien oder Funktionen. DECISIONS.md bleibt in einem Stück,
  weil sie ohnehin nur gezielt durchsucht wird.

## D265 – Hausfinanzierung, Schritt 1: Annuitätendarlehen mit Tilgungsplan
*Wunsch des Nutzers, 04.12.2026: Hausfinanzierung in die App (nicht eigene App), die App rechnet selbst (Variante B)*
- **Gesamtplan in 6 Schritten** (jeder weitere Schritt wird vorher mit dem Nutzer besprochen): 1 Hauptkredit mit Tilgungsplan ·
  2 Bausparverträge in der Darlehensphase · 3 Bausparvertrag in der Ansparphase · 4 Zwischenfinanzierung, Deckungsprüfung,
  Vorschläge · 5 Gesamtbild/Zeitleiste · 6 Zins und Tilgung in Auswertungen trennen. Bausparkonten sind keine Konten in der App,
  Bausparraten sind Ausgaben.
- **Ausnahme von „nur absolute Werte“:** Der **Sollzins aus dem Vertrag** darf als Prozentzahl eingegeben und gerechnet werden –
  er ist fest vereinbart, keine Schätzung. Inflation und Prozentsteigerungen bleiben ausgeschlossen.
- Neuer Umschalter **Projekte → Finanzierung** (an erster Stelle, vor Projekte; Wunsch des Nutzers – zuerst unter Annahmen geplant, ein eigener
  Haupt-Tab wäre am Handy zu eng). Später sollen Kredit und Bausparverträge zu **einer** Finanzierung zusammengefasst werden
  (Schritt 5, vorher besprechen). Neue Sammlung
  `finanzierungen` (Datenversion 31, DB-Struktur 14), Rechnung in `js/finanzierung.js`, Ansicht in `js/views/finanzierung.js`.
- **Startpunkt statt Vergangenheit:** Restschuld laut Bank an einem Stichtag (am besten Jahresauszug); ein Stand gilt als „nach
  der Rate dieses Monats“, gerechnet wird ab dem Folgemonat. Weitere **Stände laut Bank** zeigen die Abweichung der Rechnung
  und setzen sie auf den Bankwert (höchstens einer je Monat).
- **Rechenweg (30/360):** Zins je Monat = Restschuld × Sollzins ÷ 12, auf Cent gerundet; von der Rate zuerst der Zins, der Rest
  ist Tilgung; Sondertilgungen tilgen ganz (nach dem Zins des Monats). Ohne Zahlung wächst die Schuld um den Zins.
  Ist die Schuld getilgt, ist die letzte Rate nur noch der Rest („abbezahlt“).
- **Zahlungen aus verknüpften wiederkehrenden Buchungen** (Rate, optional Sondertilgungen): echte Buchungen mit ihrem Betrag
  (aufgeteilte zusammen, D263; Papierkorb nicht), sonst die offenen Termine – nichts wird doppelt gepflegt, die Prognose bleibt
  wie bisher von den wiederkehrenden Buchungen gesteuert. Ausgeschaltete wiederkehrende Buchungen zählen wie in der Prognose nicht.
  Zahlungen nach dem Laufzeitende zählen im Tilgungsplan nicht; die App weist darauf hin (ohne etwas zu ändern).
- Anzeige je Kredit: Restschuld Ende des laufenden Monats, Restschuld am Laufzeitende („muss dann abgelöst werden“),
  Zinsen/Tilgung im laufenden Jahr, bis Laufzeitende und seit dem Startpunkt; Tilgungsplan je Jahr mit Summenzeile,
  ein Jahr antippen zeigt die Monate; Tabelle „Abgleich mit der Bank“.
- Testdaten: „Hauskredit (Test)“ mit Rate (zählt nicht gegen das Budget) und jährlicher Sondertilgung, dazu ein Stand laut Bank
  mit 3,12 € Abweichung.

## D266 – Immer der erste Umschalter beim Betreten eines Tabs
*Wunsch des Nutzers, 04.12.2026: „bei jedem neuen Einstieg immer der erste Umschalter“, auch in der Übersicht*
- Bisher merkte sich jedes Gerät den zuletzt gewählten Umschalter (D160) bzw. das Konto in der Übersicht. Jetzt gilt die Wahl
  nur, solange man im Tab bleibt (auch nach dem Speichern, wenn der Tab neu gezeichnet wird). Wechselt man den Tab oder
  startet die App, ist wieder der **erste Umschalter** offen: Übersicht „Alle Konten“, Auswertungen „Liste“, Projekte
  „Finanzierung“, Annahmen „Budgets“, Stammdaten „Konten“.
- Technik: `wahlVon`/`merkeWahl` in `ui.js` (nur im Arbeitsspeicher), `neuerEinstieg()` beim Tab-Wechsel in `app.js`.
  Sprünge an eine bestimmte Stelle („Zum Vertrag“, Jahreswechsel-Check) merken ihr Ziel mit `beimEinstieg` vor.
  Die alten gemerkten Werte im Gerätespeicher werden nicht mehr gelesen. Filter in den Auswertungen bleiben wie bisher erhalten.

## D267 – Tilgungsplan: erste Rate nicht mehr doppelt
*Fehlermeldung des Nutzers, 04.12.2026: „eine Rate läuft im ersten Monat ohne Zinsen und geht doppelt in die Tilgung“*
- **Ursache:** D265 nahm jeden Stand als „nach der Rate dieses Monats“ und schob Zahlungen, die im selben Monat nach dem
  Stand-Datum kamen, in den Folgemonat. Lag der Startpunkt vor der Rate (z. B. Stand 01.12., Rate 30.12.), standen im
  Folgemonat zwei Raten gegen nur einen Monatszins – eine Rate ging ganz in die Tilgung.
- **Jetzt:** Ein Stand gilt genau an seinem Datum. Jede Zahlung zählt in ihrem eigenen Monat. Kommt nach dem Startpunkt im
  selben Monat noch eine Zahlung, wird dieser Monat mit vollem Monatszins noch gerechnet, sonst beginnt die Rechnung im
  Folgemonat. Ein späterer Stand laut Bank, der vor der letzten Zahlung seines Monats liegt, wird zuerst abgeglichen,
  danach wird der Monat gerechnet. Die Abweichung vergleicht mit dem Wert, den die App genau für dieses Datum gerechnet hat
  (`bank.gerechnetCent`); der Dialog „Stand laut Bank“ zeigt ihn vorab.

## D268 – Restschuld tagesgenau
*Wunsch des Nutzers, 04.12.2026: Betrag oben rechts in der Kreditzeile – kommt die Rate erst Ende des Monats, ist ihre Tilgung heute noch nicht verrechnet*
- Bisher zeigte die Kreditzeile die Restschuld am **Ende des laufenden Monats**, also schon nach der Rate, auch wenn sie erst
  am 28. kommt. Jetzt: **Restschuld heute** = Stand nach der letzten Zahlung bis heute (bzw. Startpunkt).
- Jede Monatszeile hat ein `datum` (Tag der letzten Zahlung im Monat, ohne Zahlung Monatsende). „Seit …“ (bisher) und „Noch bis
  Laufzeitende“ trennen nach diesem Tag statt nach dem Monat. Neben der Restschuld steht die nächste Rate mit Datum und Tilgung.
- Zwischen zwei Raten bleibt die Restschuld gleich (der Zins wird mit der Rate verrechnet, wie bei der Bank).

## D269 – Hausfinanzierung, Schritt 2: Bauspardarlehen und Klammer „Finanzierung“
*Besprochen mit dem Nutzer, 04.12.2026: Bausparvertrag 1 und 2 in der Darlehensphase*
- Neue Art **Bauspardarlehen** (neben dem Annuitätendarlehen): gleiche Rechnung wie D265/D267/D268 (gleichbleibende Rate,
  Zins monatlich = Restschuld × Sollzins ÷ 12, Rest Tilgung). **Kein festes Ende nötig:** läuft, bis es abbezahlt ist
  (längstens bis Ende 2050, wie die Prognose); die letzte Rate ist nur noch der Rest.
- **Jahresentgelt** (Betrag, Monat; beim Nutzer im Januar) wird dem Darlehenskonto belastet und **erhöht die Restschuld**.
- **Staatliche Zulage** (Betrag pro Jahr, Monat; beim Nutzer im Mai, immer gleich hoch) geht direkt an die Bausparkasse und
  **tilgt wie eine Sondertilgung** – keine Einnahme auf den Konten. Fällt sie im letzten Jahr anders aus, korrigiert das
  der nächste Stand laut Bank. Bausparvertrag 3 (Schritt 3) bekommt keine Zulage.
- Tabelle: Spalte „Sondertilg./Zulage“ und „Entgelt“ (am Handy ausgeblendet; „Tilgung*“ enthält dann Sondertilgung und Zulage).
  Summen „Tilgung“ enthalten die Zulage, Entgelte stehen extra.
- **Vorschlag „Ende der Rate eintragen“** (Wunsch des Nutzers): Läuft die einzige verknüpfte Rate über „abbezahlt“ bzw. das
  Laufzeitende hinaus, zeigt die App den letzten Termin; ein Klick setzt dort das Ende der wiederkehrenden Buchung –
  beim Abbezahlen mit dem kleineren letzten Betrag nur für diesen Termin (`endeVorschlag`, `mitEndeDerRate`). Gilt auch für
  den Hauptkredit (Rate endet mit dem Laufzeitende).
- **Klammer „Finanzierung“** (Wunsch des Nutzers, schon jetzt einfach): Feld „Gehört zu Finanzierung“ (`gruppe`, z. B. „Haus“).
  Die Liste zeigt je Finanzierung **Monatsrate gesamt** (aktuelle Raten der laufenden Bausteine) und **Restschuld heute gesamt**,
  darunter die Bausteine. Zeitleiste, Grafik und „schuldenfrei am …“ folgen mit Schritt 5.
- Oben rechts zeigt jede Zeile die Restschuld heute (auch wenn „abbezahlt“ erst in der Zukunft liegt).
- Knopf „+ Darlehen“ (statt „+ Kredit“), Dialog mit Art. Datenversion 32 (gruppe, entgeltCent/-Monat, zulageCent/-Monat).

## D270 – Hausfinanzierung, Schritt 3+4: Bausparvertrag (Ansparphase) und Zwischenfinanzierung
*Besprochen mit dem Nutzer, 04.12.2026*
- Neue Art **Bausparvertrag (Ansparen → Darlehen)**: Bausparsumme, Bewertungszahl (nur Info), erwartete Zuteilung (laut
  Bausparkasse, die App rechnet sie nicht), Guthaben-Startpunkt laut Bausparkasse, Guthabenzins, Jahresentgelt (Januar),
  verknüpfte Sparrate (wiederkehrende Buchung; die höhere Rate ab Kreditende ist dort eine Betragsstufe). Keine Zulage.
- **Ansparphase** (`sparplan`): Guthaben + Sparraten − Entgelt; Guthabenzins je Monat = Guthaben × Zins ÷ 12, gesammelt und
  zum 31.12. bzw. bei der Zuteilung gutgeschrieben. Weitere Guthaben-Stände laut Bausparkasse gleichen ab wie D265/D267.
- **Darlehensphase**: Bauspardarlehen = Bausparsumme − Guthaben bei Zuteilung, Rechnung wie D269. Die Rate legt der Nutzer
  selbst als wiederkehrende Buchung an und verknüpft sie (bis dahin Hinweis); Sondertilgungen möglich.
  Auszahlung = Guthaben + Bauspardarlehen. Stände laut Bank nach der Zuteilung landen im Bausparvertrag.
- **Vorschlag**: Die Sparrate endet mit der Zuteilung – ein Klick setzt das Ende (wie D269, `endeBis`).
- Neue Art **Zwischenfinanzierung** (eigener Baustein, eigener Zinssatz): **Betrag = Restschuld des verknüpften Kredits am
  Laufzeitende** – ändert sich automatisch mit dem Kredit (Sondertilgungen, Stände laut Bank). Nur Zinsen bis zur Zuteilung
  des verknüpften Bausparvertrags; die Zinszahlung ist eine verknüpfte wiederkehrende Ausgabe. Vorschläge per Klick:
  „Betrag anpassen“ (neue Betragsstufe, ab 1 € Abweichung) und „Ende eintragen“ (mit der Zuteilung).
- **Differenz bei der Ablösung**: Reicht die Auszahlung des Bausparvertrags nicht, erzeugt die App eine **geplante
  Einmalausgabe** über den Differenzbetrag am Zuteilungstag, vom gewählten Konto, Kategorie wählbar (Vorgabe „Rate
  Finanzierung“). Sie wird bei jedem Öffnen berechnet, nie gespeichert (`abgeleiteteZahlungen`, id `…#differenz`), steht in
  Prognose und „Noch erwartet“; Verschieben/„Schon gebucht“ gibt es dafür nicht, Buchen schon – dann ist sie erledigt.
- **Prozent-Regel**: Die Ausnahme gilt jetzt für **Zinssätze aus Verträgen** (Sollzins, Guthabenzins). Inflation und
  Prozentsteigerungen bleiben ausgeschlossen.
- Knopf „+ Baustein“, Dialog mit vier Arten. Datenversion 33 (Felder für Bausparvertrag und Zwischenfinanzierung).

## D271 – Vorzeitige Ablösung des Bauspardarlehens
*Wunsch des Nutzers, 04.12.2026: Bauspardarlehen 3 im Oktober 2034 mit einer Restzahlung ablösen*
- Beim **Bausparvertrag** optional „Bauspardarlehen ablösen am“ (`abloesungAm`, nach der Zuteilung) mit **Konto und
  Kategorie** der Restzahlung (wählbar wie bei der Differenzzahlung, Vorgabe „Rate Finanzierung“).
- Rechnung: Die Rate des Monats läuft normal (mit dem vollen Monatszins, 30/360); am Ablösetag wird die dann offene
  Restschuld auf einmal gezahlt – im Tilgungsplan wie eine Sondertilgung, danach ist das Darlehen abbezahlt. Raten nach dem
  Ablösetag zählen im Tilgungsplan nicht. Ein späterer Stand laut Bank fließt wie immer ein.
- Die **Restzahlung** erscheint als berechnete geplante Einmalausgabe in der Prognose (wie D270, nie gespeichert, id
  `…#abloesung`). Ohne verknüpfte Darlehensrate kann die App sie nicht berechnen (Hinweis); ist das Darlehen schon vorher
  abbezahlt, gibt es keine.
- **Vorschlag**: Die Darlehensrate endet mit der letzten Zahlung bis zum Ablösetag – eingetragen erst nach einem Klick.
- Den genauen Ablösebetrag nennt die Bausparkasse; Abweichungen (z. B. Zinstage) gleicht ein Stand laut Bank aus.
- Datenversion 34 (`abloesungAm`).

## D272 – Fehler: Vorschlag „Sparrate endet“ beendete auch die Darlehensrate
*Vom Nutzer gemeldet, 04.12.2026*
- Ist Sparrate und spätere Darlehensrate **eine** wiederkehrende Buchung (Betragsstufe ab Zuteilung), setzte der Vorschlag
  „Ende eintragen“ das Ende zur Zuteilung – die Darlehensrate danach fiel weg.
- Jetzt erscheint der Vorschlag nicht, wenn die Buchung auch als Darlehensrate verknüpft ist oder eine Betragsstufe nach der
  Zuteilung hat (`sparEndeVorschlag`). Die Monatsrate der Gruppe zählt eine solche Buchung nur einmal.
- Wiederherstellen: Annahmen → Wiederkehrend → Buchung öffnen → „Letzter Termin“ leeren → Speichern.

## D273 – Hinweis „letzte Rate fehlt“ im letzten Monat der Laufzeit
*Vom Nutzer gemeldet, 04.12.2026: Laufzeit bis 30.07.2029, letzte Rate im Plan am 30.06., Juli mit Rate 0*
- Ursache: Rate am **Monatsletzten** (oder Start an einem 31.) mit Ende 30.07. – der Juli-Termin wäre der 31.07. und fällt
  weg. Der Tilgungsplan rechnet den letzten Monat dann nur mit Zins.
- Neu: Hinweis beim Kredit (`letzteRateFehlt`): nennt den Monat, die Rate, ihr Ende und den Termin, der wegfällt, und sagt,
  wo man es ändert (Annahmen → Wiederkehrend: „Tag im Monat“ oder „Letzter Termin“). Geändert wird nichts von selbst.
- Der Vorschlag „Ende der Rate“ (D269) sucht beim Laufzeitende jetzt bis **Ende des letzten Monats** – wie der Tilgungsplan,
  der alle Zahlungen dieses Monats zählt. Vorher hätte er bei einer Rate am Monatsletzten selbst das Ende 30.06. gesetzt.

## D274 – Weniger Angaben in den aufgeklappten Bausteinen
*Wunsch des Nutzers, 04.12.2026: Vertragsdaten sind nur für die Einstellungen relevant*
- **Annuitätendarlehen / Bauspardarlehen:** nur „Restschuld heute“ und „Abbezahlt“ bzw. (mit Laufzeitende, nicht abbezahlt)
  „Restschuld am Laufzeitende“ – die Werte der Kopfzeile.
- **Bausparvertrag:** „Guthaben heute“ (bis zur Zuteilung), „Guthaben bei Zuteilung“, „Bauspardarlehen“, „Ablösung“ (falls
  eingetragen) und „Abbezahlt“.
- Weggefallen: Art, Zinssatz, Laufzeit, Rate, Sondertilgung, Jahresentgelt/Zulage, Startpunkt, Jahres- und Restsummen,
  Auszahlung, Notiz – das steht unter „Bearbeiten“ bzw. im Tilgungsplan.
- **Bleiben**, weil sie nur bei Bedarf erscheinen: Vorschläge („Ende eintragen“, „Betrag anpassen“), Hinweise (D273,
  Rate läuft nach dem Ende weiter, Rate noch nicht verknüpft) und Warnungen (verknüpfte Buchung fehlt).
- Zwischenfinanzierung unverändert.

## D275 – Schlichtere Kopfzeile der Bausteine, Abstand nach dem Aufklappen
*Wunsch des Nutzers, 04.12.2026*
- Die Kopfzeile jedes Bausteins zeigt nur noch **Name** und **aktuellen Stand** rechts: Darlehen = Restschuld heute (abbezahlt
  = 0 €), Bausparvertrag = Guthaben heute bzw. nach der Zuteilung Restschuld heute, **Zwischenfinanzierung = Restschuld heute**
  (vor Beginn und nach der Ablösung 0 €; vorher stand dort immer der künftige Betrag).
- Weggefallen: Zinssatz, Art, Laufzeit/„Rest dann“, Zuteilung/Auszahlung, Zeitraum, „abbezahlt …“ als Text.
- Nach dem Aufklappen 14 px Abstand zwischen Kopfzeile und Angaben (nur im Bereich Finanzierung).

## D276 – Zinsen der Zwischenfinanzierung aus der Rechnung statt aus einer wiederkehrenden Buchung
*Wunsch des Nutzers, 04.12.2026: der Zins ergibt sich aus dem übernommenen Kreditbetrag und dem Zinssatz*
- Die App rechnet die Zinsen selbst: **Betrag (Restschuld des Kredits am Laufzeitende) × Sollzins ÷ 12** je Monat, ab dem
  Monat nach dem Kreditende bis zum Zuteilungsmonat. Ändert sich die Restschuld, ändern sich die Zinsen mit.
- In der Prognose stehen sie als berechnete geplante Ausgaben (wie D270, nie gespeichert, id `…#zins-JJJJ-MM`) **am
  Monatsletzten**, die letzte am Zuteilungstag – vom Konto und mit der Kategorie der Differenzzahlung. Gebucht werden sie
  wie andere geplante Einmalbuchungen („Noch erwartet“ → Buchen), dann sind sie erledigt.
- Die Monatsrate der Klammer „Haus“ zählt die berechneten Zinsen, solange die Zwischenfinanzierung läuft.
- Eine früher verknüpfte wiederkehrende Zinszahlung würde doppelt zählen: Die App zeigt einen Vorschlag mit Knopf
  **„Ausschalten“** (erst nach dem Klick). Im Dialog gibt es keine Auswahl „Zinszahlung“ mehr; die Vorschläge
  „Betrag anpassen“/„Ende eintragen“ zur Zinszahlung (D270) entfallen.
- Beim Bausparvertrag steht hinter „Guthaben bei Zuteilung“ kein Zusatz mehr (gespart, Zinsen, Entgelte).

## D277 – Zwischenfinanzierung: Monatstabelle und Sondertilgungen
*Wunsch des Nutzers, 04.12.2026*
- Aufgeklappt nur noch **Betrag, Zeitraum, Ablösung, Differenz** (dazu Vorschläge/Warnungen bei Bedarf); darunter die
  Monate/Jahre wie bei den anderen Bausteinen (gleiche Tabelle: Rate = Zins, Tilgung 0, Sondertilgung, Restschuld).
- **Sondertilgungen**: verknüpfte wiederkehrende Buchungen wie bei den Darlehen (Dialog „Sondertilgungen“). Der Zins eines
  Monats gilt für die Restschuld zu Monatsbeginn; danach sinken Zinsen (auch die berechneten Zinsposten in der Prognose)
  und die Restschuld bei der Ablösung – und damit die Differenzzahlung. „Ablösung“ nennt dann die Restschuld nach
  Sondertilgungen. Monatsrate der Klammer = Zins des laufenden Monats.

## D278 – Wiederkehrende Zahlungen im Baustein per Suchfeld wählen
*Wunsch des Nutzers, 04.12.2026*
- Statt der ganzen Häkchen-Liste aller wiederkehrenden Ausgaben gibt es je Auswahl (Rate, Sparrate, Sondertilgungen) ein
  **Suchfeld**: Tippen zeigt bis zu 8 passende Ausgaben (Name, Kategorie, Betrag), ein Klick bzw. Enter wählt den ersten.
- Gewählte Zahlungen stehen **darüber im Baustein** als Einträge mit „ד zum Entfernen; Escape leert das Suchfeld.
- Gespeichert wird wie bisher (ratenIds, sparIds, sondertilgungIds).

## D279 – Reihenfolge der Bausteine, Umschalter „Belastung“
*Wunsch des Nutzers, 04.12.2026 (Teil des Gesamtbilds, Schritt 5)*
- **Reihenfolge:** ▲/▼ in der Kopfzeile jedes Bausteins (auch am Handy); verschoben wird innerhalb seiner Finanzierung
  (Klammer). Feld `reihenfolge` (Datenversion 35, Migration: bisher alphabetisch), wird mit Drive abgeglichen; neue
  Bausteine kommen ans Ende. Der Klick auf ▲/▼ klappt die Zeile nicht auf.
- **Umschalter „Bausteine · Belastung“** in Projekte → Finanzierung (beim Betreten „Bausteine“, D266).
- **Belastung:** je Monat eine Zeile vom laufenden Monat bis zur letzten Zahlung (längstens 2050), je Baustein eine Spalte
  (in der Reihenfolge) und „Gesamt“. Gezählt wird alles, was abgeht: Raten, Sparraten, berechnete Zinsen (D276),
  Sondertilgungen, Differenz- (D270) und Restzahlungen (D271). Zulage und Jahresentgelt laufen nicht über die Konten und
  zählen nicht. Alle Monate untereinander (ohne Jahressummen) – so gewünscht.

## D280 – Kürzel, Belastung im Gruppenkopf, Ausrichtung
*Wunsch bzw. Meldung des Nutzers, 04.12.2026*
- **Kürzel** je Baustein: Pflicht, höchstens 6 Zeichen, eindeutig (Groß/klein egal); Spaltenüberschrift der Belastung
  (voller Name als Tooltip). Datenversion 36: vorhandene Bausteine bekommen die ersten 6 Zeichen des Namens (ohne
  Leerzeichen, bei Gleichstand mit Ziffer, z. B. „Bausp2“) – änderbar unter „Bearbeiten“.
- **Fehler „Monatsrate passt nicht“:** Der Gruppenkopf zählte die Beträge der verknüpften wiederkehrenden Buchungen – auch
  von Bausteinen, die schon vorbei oder abbezahlt sind, ohne Sondertilgungen, Einmalzahlungen und echte (abweichende)
  Buchungsbeträge. Jetzt heißt er „Belastung <Monat>“ und ist genau die Zeile des laufenden Monats der Belastungsliste.
- **Ausrichtung:** ▲/▼ stehen ganz rechts in jeder Kopfzeile (immer gleich ausgerichtet), der Betrag links davon.
  Gruppenkopf: Name links, „n Bausteine · Belastung · Restschuld heute“ rechtsbündig über den Beträgen.

## D281 – Kürzel bis 10 Zeichen, Beträge ganz rechts
*Wunsch des Nutzers, 04.12.2026 (ändert D280)*
- Kürzel: höchstens **10** Zeichen (statt 6); die Vorbelegung aus D280 bleibt.
- Gruppenkopf ohne „n Bausteine“: Name links, Belastung des Monats und Restschuld heute ganz rechts.
- Kopfzeile der Bausteine: ▲/▼ **vor** dem Betrag; der Betrag steht ganz rechts in einer festen Breite (8,5 em, am Handy
  7,5 em), dadurch stehen die Pfeile in jeder Zeile an derselben Stelle und die Beträge bündig mit der Restschuld im Gruppenkopf.

## D282 – Restschuld und Belastung mit Minus
*Vorschlag des Nutzers, 05.12.2026*
- Schulden und abgehendes Geld erscheinen wie negative Kontostände bzw. Ausgaben mit **Minus** in der Ausgabenfarbe:
  Restschuld in der Kopfzeile der Bausteine (Darlehen, laufende Zwischenfinanzierung, Bausparvertrag nach der Zuteilung),
  „Restschuld heute“ im Gruppenkopf, die Zeilen „Restschuld heute“/„Restschuld am …“, „Belastung <Monat>“ und alle Beträge
  der Belastungsliste samt „Gesamt“. 0 € ohne Vorzeichen.
- Ohne Vorzeichen bleiben: Guthaben des Bausparvertrags (grün) und die Spalten der Tilgungs-/Anspar-/Zinspläne
  (Bestandteile der Rechnung) sowie Texte wie „Rest dann …“. Gerechnet wird unverändert mit positiven Beträgen.

## D283 – Tilgungsplan: Rate, Zins und Restschuld mit Minus
*Wunsch des Nutzers, 05.12.2026 (ändert D282)*
- In den Tilgungsplänen (Darlehen, Bauspardarlehen, Zwischenfinanzierung) stehen **Rate, Zins und Restschuld** in Jahres-,
  Monats- und Summenzeilen mit Minus in der Ausgabenfarbe (auch abgeglichene Stände 🏦). 0 € ohne Vorzeichen.
- Unverändert: Tilgung, Sondertilgung/Zulage, Entgelt, Ansparplan (Guthaben) und der Abgleich mit der Bank.

## D284 – Verlaufsgrafik: bis heute durchgezogen, wenn für heute nichts mehr offen ist
*Wunsch des Nutzers, 07.12.2026 (ergänzt D251)*
- Bisher war das Stück von gestern bis heute immer gestrichelt, weil der Punkt „heute“ den erwarteten Stand am
  Tagesende zeigt. Jetzt gilt: Ist für heute kein wiederkehrender oder geplanter Termin mehr offen (auch kein
  überfälliger), zeigt der Punkt „heute“ den echten Stand aus den Buchungen und die Linie ist bis heute durchgezogen.
  Gestrichelt ist dann erst das Stück ab morgen.
- Der gleichmäßig verteilte Budgetrest gilt nicht als offene Buchung; sein Anteil für heute rutscht in den Punkt
  „morgen“. Die Prognose zum Monatsende bleibt gleich.
- Die senkrechte Heute-Linie steht immer am heutigen Tag (Kennzeichen `heute` im Verlauf aus `kopfWerte`).
- „Alle Konten“: gestrichelt, sobald bei einem Konto für heute noch etwas offen ist.

## D285 – Budget-Liste „Gebucht in diesem Monat“: lange Texte abschneiden
*Wunsch des Nutzers, 11.12.2026 (ergänzt D199)*
- Am breiten Bildschirm liefen lange Einträge (Empfänger · Kategorie · Notiz) in den Betrag hinein und standen
  übereinander, weil die Einzeilig-Regeln nur am Handy galten. Jetzt ist jede Zeile auf allen Breiten einzeilig:
  Datum und Betrag bleiben ganz, der Text dazwischen endet bei Platzmangel mit „…“ (nur CSS, `.budget-liste`).

## D286 – Budgetrest im Tagesverlauf mit festem Tagessatz
*Wunsch des Nutzers, 17.12.2026 (ändert die Verteilung aus D247 für den laufenden Monat)*
- Bisher wurde der offene Budgetrest gleichmäßig auf die verbleibenden Tage verteilt (Rest ÷ Resttage). Wer weniger
  ausgab als geplant, bekam gegen Monatsende einen immer höheren angenommenen Verbrauch je Tag – die gestrichelte
  Linie fiel am Ende steil ab.
- Jetzt je Budget höchstens der **feste Tagessatz** (Budget ÷ Tage seines Zeitraums, Jahresbudget-Abschnitt über
  den ganzen Abschnitt) für die verbleibenden Tage (heute eingeschlossen). Was darüber hinaus übrig ist (bisher
  gespart), zieht der Verlauf erst **am Monatsletzten** ab (`budgetVerteilung` in `js/prognose.js`).
- Wurde mehr verbraucht als geplant, wird der kleinere Rest wie bisher ganz auf die Resttage verteilt.
- Prognose Monatsende, Budgetbalken und Zeitleiste bleiben unverändert (weiter mit vollem Budget); es ändern sich nur
  die Form der Verlaufslinie, der niedrigste erwartete Stand und der Tag „unter Mindestsaldo ab“.
- Zukunftsmonate verteilen das Budget wie bisher auf alle Tage (dort ist das schon der feste Tagessatz).

## D287 – Auswertungen: Dashboard als erste Ansicht, Filter eingeklappt
*Wunsch des Nutzers, 23.12.2026 (Schritt 1 des Layout-Vorschlags; ändert D257 und D266)*
- Neue erste Ansicht **Dashboard**: ein Monat auf einen Blick, mit eigener Monatswahl ‹ › (erster erfasster bis laufender
  Monat) und Kontowahl. Beide sind unabhängig von den Filtern und beginnen bei jedem Einstieg mit dem laufenden Monat
  und allen Konten.
- Kennzahlen: Ausgaben und Einnahmen mit Unterschied zum Vormonat in Euro (laufender Monat: nur bis zum gleichen Tag),
  Saldo (laufender Monat: samt Erwartetem bis Monatsende), tiefster Kontostand (heute oder an einem Monatsende der
  nächsten 12 Monate – Tage dazwischen können tiefer liegen).
- Diagramme: Einnahmen/Ausgaben je Monat (Erwartetes blass), Ausgabentempo gegen den Vormonat, Kontostand 12 Monate
  voraus; Antippen zeigt den genauen Wert. Einnahmen blau, Ausgaben orange (auch bei Farbsehschwäche unterscheidbar).
- Kategorien führen zur Analyse, Budgets zur Liste – jeweils mit passendem Filter. Budgets zählen Vorgemerktes mit, die
  Auswertungen nicht; der Anteil steht deshalb dabei („inkl. … vorgemerkt“). Vergangene Monate zeigen nur Monatsbudgets.
- „Was auffällt“ (nur Regeln, keine KI): kommender Monat mit dem größten Minus (nächste 6), überschrittene Budgets,
  größte Ausgabe außer der Reihe (nicht wiederkehrend und nicht genauso im Vormonat).
- Gezählt wird wie in der Analyse: gebucht, bis heute, ohne Umbuchungen und offene Auslagen. Erwartetes kommt
  unverändert aus der Prognose und wird nicht gespeichert.
- Der Umschalter steht ganz oben. Der Filter ist eingeklappt hinter „Filter (Anzahl)“; daneben steht, was gerade gilt,
  und „Zurücksetzen“. Bei Dashboard, Rückblick und Belegen ist er ausgeblendet, die Hinweise dazu entfallen.
- „Ansehen“ eines Archivjahres öffnet weiter die Liste. „Drucken / PDF“ gibt es fürs Dashboard am PC.

## D288 – Übersicht aufgeräumt: großer Gesamtstand, „Zu erledigen“, zwei Spalten am PC
*Wunsch des Nutzers, 23.12.2026 (Schritt 2 des Layout-Vorschlags; ändert D117 und D164)*
- Oben steht „Alle Konten heute“ groß, daneben Prognose Monatsende, Jahresende (im Dezember weggelassen, weil gleich)
  und neu der tiefste Stand der nächsten 12 Monate (wie im Dashboard: heute und Monatsenden, `kontostandVerlauf`).
- Mindestsaldo-Warnungen, Budgethinweise, Kündigungsfristen, erkannte Zahlungen, Preisänderungen, Monatsabschluss und
  Jahreswechsel stehen als aufklappbare Zeilen in **einer** Karte „Zu erledigen“ mit Anzahl. In „Alle Konten“ ist sie
  offen, beim einzelnen Konto zugeklappt (⚠ zeigt, dass eine Warnung dabei ist). Inhalt und Knöpfe der Hinweise sind unverändert.
- „Alle Konten“ zeigt neu „Noch erwartet im …“ über alle Konten: offene Termine nach Datum ohne Umbuchungen (die heben
  sich auf) und der freie Rest der Budgets. Antippen öffnet denselben Dialog wie beim Konto (Buchen, Verschieben …).
- PC ab 1024 px: zwei Spalten (Konten, Verlauf, Zukunft | Zu erledigen, Noch erwartet). Handy: Zu erledigen, Konten,
  Noch erwartet, Verlauf, Zukunft. Die Ansicht eines einzelnen Kontos bleibt einspaltig, die Monatsleiste oben (D256).

## D289 – Menü links am PC, Plus in der Handy-Leiste
*Wunsch des Nutzers, 23.12.2026 (Schritt 3 des Layout-Vorschlags)*
- PC ab 1024 px Fensterbreite: Menü fest links mit „Neue Buchung“, den fünf Tabs, Suchen, Hell/Dunkel und dem
  Drive-Abgleich. Der Inhalt darf bis 1200 px breit werden (vorher 980). Fixierte Leisten stehen dort ganz oben (`--kopf-hoehe` 0).
- Schmalere Fenster (768–1023 px): Menü weiter oben, „+“ daneben.
- Handy: unten Übersicht, Auswertungen, **+**, Projekte, Annahmen. Stammdaten öffnet das Regler-Symbol oben rechts.
  Oben steht der Name des Tabs statt des App-Namens.
- Der schwebende Plus-Knopf entfällt; er hat Beträge in den Listen verdeckt.
- Ohne Drive-Verbindung ist der Wolken-Knopf ausgeblendet (war so gedacht, wurde aber leer angezeigt).

## D290 – Nach dem App-Login gleich mit Drive verbinden
*Wunsch des Nutzers, 30.12.2026 (ergänzt D70)*
- Direkt nach dem Login meldet sich die App bei Google an und gleicht ab (`verbindeNachAnmeldung`). Der Klick auf
  „Anmelden“ bzw. die Eingabetaste gilt dem Browser noch als Antippen, deshalb darf das Google-Fenster kurz aufgehen.
- Die Google-Bibliothek wird dafür schon während des Anmeldebildschirms geladen.
- Zählt das Antippen nicht mehr (Passkey startet von selbst oder dauert zu lange), bleibt es bei D70: Anmeldung beim
  nächsten Antippen. Ist die Google-Anmeldung noch länger als 10 Minuten gültig, wird nur abgeglichen.
- Ganz ohne Google-Fenster geht es weiterhin nicht (bräuchte einen Server, siehe D70).

## D291 – Google-Konto merken
*Rückmeldung des Nutzers, 30.12.2026 (ergänzt D290)*
- Bei mehreren Google-Konten im Browser weiß Google beim automatischen Anmelden nicht, welches gemeint ist, und fragt nach.
  Die App merkt sich deshalb die Adresse des verbundenen Kontos und gibt sie mit (`login_hint`).
- Die Adresse liegt nur auf dem Gerät (localStorage `finanzapp-drive-konto`), nicht im Datenstand und nicht im Code.
- „Trennen“ vergisst sie; beim Verbinden in den Stammdaten kann ein anderes Konto gewählt werden.
- Beim ersten Mal nach dem Update kann Google noch einmal nach dem Konto fragen.

## D292 – Dokumentation geprüft, Ungenutztes entfernt
*Wunsch des Nutzers, 30.12.2026*
- README, SPEC, CLAUDE.md und der Wegweiser oben an den Stand D288–D291 angepasst (Übersicht, Menü, Finanzierung, Drive).
- Entfernt: Funktion `mitNeuemBetrag` (seit D276 ohne Aufrufer), vier ungenutzte Importe, zwei Hilfsfunktionen und zwei CSS-Klassen.
- Der Hinweis „Testdaten laden“ bei leerer App entfällt, weil es die Testdaten in der veröffentlichten App nicht gibt (D66).
- Am Verhalten der App ändert sich sonst nichts.
- Vom Nutzer mit echten Daten geprüft und in Ordnung: Wischen (D200), Zurück-Taste (D176), Tempo, Auslagen/Aufrunden/Ausgleich
  auch zwischen zwei Geräten (D214–D216).

## D293 – Jahreswechsel-Check wieder öffnen
*Wunsch des Nutzers, 31.12.2026 (ergänzt D239): aus Versehen alles übersprungen*
- Ist der Check erledigt oder ganz abgehakt, steht vom 15.12. bis 31.01. unten in „Zu erledigen“ die Zeile
  „Jahreswechsel JJJJ ist erledigt. Wieder öffnen“. Sie zählt nicht als Hinweis; ohne Hinweise steht dort „nichts offen“.
- „Wieder öffnen“ nimmt „erledigt“ und die beiden Hand-Haken (Preise, Sicherung) dieses Jahres zurück; der Check beginnt
  von vorn. Die übrigen Punkte prüft die App ohnehin selbst. Gilt über Drive auf allen Geräten.

## D294 – Punkte im Monatsabschluss und Jahreswechsel-Check einzeln abhaken
*Wunsch des Nutzers, 31.12.2026 (ändert D206, D239 und D293)*
- Jeder offene Punkt hat den Knopf **„Abhaken“**, auch die von der App geprüften (z. B. Kündigungsfristen: angesehen, aber
  bewusst nicht gekündigt). Danach steht „von Hand abgehakt“ mit „Zurücknehmen“. Das Öffnen der verlinkten Stelle hakt
  nichts ab, denn die App weiß nicht, ob dort alles erledigt ist. Der kaum erkennbare Knopf im Kreis ○ entfällt.
- Der Haken gilt für diesen Monat bzw. dieses Jahr, auch wenn später etwas Neues dazukommt.
- „Als erledigt markieren“ heißt jetzt „Alles als erledigt markieren“, damit es nicht mit dem einzelnen Punkt verwechselt wird.
- „Wieder öffnen“ (D293) gibt es jetzt auch beim Monatsabschluss, wenn er von Hand erledigt oder abgehakt wurde – sonst wäre
  der letzte Haken nicht zurückzunehmen.
- Gemeinsame Logik in `js/checkliste.js`; Haken in `einstellungen` ('abschluss' neu mit `haken`), keine neue Datenmodell-Version.

## D295 – Sonderausgaben
*Wunsch des Nutzers, 01.01.2027*
- Ausgaben bekommen unter „Weitere Angaben“ das Häkchen „Sonderausgabe“ (Feld `sonderausgabe`, Datenmodell 37). Bei einer
  aufgeteilten Ausgabe gilt es für alle Teile. In der Liste der Auswertungen steht die Marke „Sonder“.
- Auswahl „Mit / Ohne / Nur Sonderausgaben“ im Kopf von Dashboard und Rückblick und im Filter von Liste und Analyse. Es ist
  überall dieselbe Wahl (`zustand.filter.sonder`); sie gilt, solange die App offen ist, Standard ist „Mit“.
- Budgets, Kontostand und Prognose rechnen immer mit allen Buchungen, denn das Geld ist ausgegeben. Ein Budget im Dashboard
  antippen zeigt deshalb die Liste mit Sonderausgaben.
- „Ohne“ lässt Einnahmen unverändert. „Nur“ blendet Einnahmen, Saldo und Sparquote aus. Erwartete Ausgaben aus wiederkehrenden,
  geplanten Buchungen und Budgets sind nie Sonderausgaben.
- Gemeint sind Ausgaben außer der Reihe, kein Steuerthema (Steuer-Paket, D169).
