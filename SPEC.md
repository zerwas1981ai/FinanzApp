# Finanzapp: fachliche Spezifikation

Details zu Datenmodell, Oberfläche und Rechenlogik (aus CLAUDE.md verschoben). Begründungen stehen in DECISIONS.md unter der jeweiligen D-Nummer.

## Datenmodell
- Konto: Name, Anfangssaldo, Stichtag, Mindestsaldo, Reihenfolge (per ▲/▼, D84), Farbe (optional, D228: Kontoname dann als farbiges Etikett)
- Kategorie: Hauptkategorie mit Unterkategorien (Startsatz vorbelegt, in den
  Stammdaten anpassbar; Unterkategorien zwischen Hauptkategorien gleicher Art
  verschiebbar, D93; Unterkategorien zusammenführbar, D210)
- Buchung: Datum, Betrag, Art (Einnahme/Ausgabe), Konto, Empfänger/Absender
  (optional), Unterkategorie, Notiz, Projekt (optional), Belege (mehrere
  möglich, PDF/JPG), Status, Auslage bzw. Rückzahlung (D214), Sonderausgabe (D295)
- Sonderausgabe (D295): Häkchen an einer Ausgabe (außer der Reihe). Dashboard, Liste, Analyse und Rückblick zeigen wahlweise
  mit, ohne oder nur Sonderausgaben; Budgets, Kontostand und Prognose rechnen immer mit allen Buchungen.
- Aufgeteilte Ausgabe (D263): ein Datensatz je Teil (gemeinsame aufteilungId, teilNr 0 = Hauptteil mit Rest und Belegen);
  in Listen eine Zeile mit ✂, in Auswertungen und Budgets zählt jeder Teil in seiner Kategorie
- Umbuchung: zwei verknüpfte Buchungen (Abgang Konto A, Zugang Konto B).
  Zählt in Auswertungen NICHT als Einnahme oder Ausgabe. Optional einem Budget
  zugeordnet: verbraucht dann das Budget dieser Hauptkategorie auf dem
  abgebenden Konto (auch wiederkehrend/geplant, D98).
- Auslage (D214): Ausgabe, die ich zurückbekomme; Rückzahlungen sind Einnahmen mit Verweis darauf. Offene Auslagen und
  Rückzahlungen zählen nicht als Ausgabe/Einnahme und nicht gegen Budgets, nur im Kontostand.
- Aufrunden (D215): Ausgaben vom gewählten Konto bekommen eine Umbuchung bis zum vollen Euro aufs gewählte Sparkonto.
- Ausgleich (D216): Ausgaben auf z. B. PayPal bekommen eine Umbuchung in gleicher Höhe vom Girokonto (mit Budget-Zuordnung).
- Gekoppelte Umbuchung (D227): wiederkehrende Ausgabe mit „Gekoppelte Umbuchung von Konto“ → beim Buchen eines Termins Umbuchung in gleicher Höhe von dort (Häkchen, vorgewählt; ersetzt den Ausgleich D216), in der Prognose als abgeleitete Umbuchung (nie gespeichert).
- Budget: pro Hauptkategorie und Konto, monatlich, jährlich (in Tranchen, D90) oder einmalig (D85);
  je Kategorie und Konto entweder Monats- oder Jahresbudget
- Monatsnotiz (D165): ein Satz je Monat
- Vertrag (D148): Name, Empfänger (Pflicht, D150), Kategorie (Hauptkategorie, gruppiert, D194), Vertragsnummer, Beginn, Mindestlaufzeit oder Ende der Laufzeit (Datum, D225), Verlängerung,
  Kündigungsfrist (zum Laufzeit-, Monats- oder Quartalsende, D192), Erinnerung, gekündigt zum, Unterlagen; Klammer um Buchungen und wiederkehrende
  Buchungen (Feld „Vertrag“, rückwirkend über die wiederkehrende Buchung). Kosten (D219): / Monat nur aus monatlichen
  Zahlungen, / Jahr aus allen; Zwischensumme je Kategorie immer, Gesamtsumme = Summe der Verträge.
  Zeile (D220/D221): immer Monat · Quartal/Halbjahr · Jahr in dieser Reihenfolge, der Wert passend zur Zahlweise groß und gerade (wie die Gesamtsumme);
  laufende Verträge ohne wiederkehrende Buchung bekommen einen Hinweis.
  Aus einer wiederkehrenden Buchung ohne Vertrag: „Vertrag daraus anlegen …“ (Empfänger + Hauptkategorie vorausgefüllt, D224); in der Liste der wiederkehrenden Buchungen zeigt vorne 📄 (mit Vertrag) bzw. ○ (ohne) an, ob ein Vertrag zugeordnet ist (D226)
- Zähler (D233, Annahmen → Energie): Strom oder Gas (Gas in m³ mit Brennwert × Zustandszahl oder direkt in kWh), Vertrag,
  Ende des Abrechnungsjahres (Tag/Monat), Preise ab Datum (Arbeitspreis ct/kWh, Grundpreis €/Monat), Zählerstände,
  optional Vorjahresverbrauch und „bisher gezahlt bis“. Zählerwechsel (D234): Ablesung mit Endstand des alten und
  Anfangsstand des neuen Zählers; der Verbrauch läuft über den Wechsel hinweg weiter.
  Tabelle der Zählerstände (D235): je Ablesung das damalige Ergebnis (Nachzahlung/Guthaben, ohne Abschlag-Buchung die
  Jahreskosten) mit Pfeil ▲ teurer / ▼ günstiger / → gleich gegenüber der vorigen Ablesung im selben Abrechnungsjahr. Hochrechnung aufs Abrechnungsjahr: Strom gleichmäßig, Gas nach
  Gradtagszahlen (Promille je Monat 170/150/130/80/40/13⅓/13⅓/13⅓/30/80/120/160). Gezahlt = Ausgaben des Vertrags im
  Zeitraum (ohne geplante Nachzahlung); noch erwartet = offene Termine der wiederkehrenden Ausgabe des Vertrags.
  Vorschläge (Abschlag bis zur Abrechnung, Abschlag fürs neue Jahr = Kosten ÷ 12, auf volle Euro aufgerundet) werden
  erst nach Klick übernommen (neue Betragsstufe bzw. geplante Einmalbuchung). Erinnerung „Zählerstände eingetragen“ als
  Punkt im Monatsabschluss, der dafür schon am Monatsletzten erscheint (D238).
- Finanzierung (D265, Projekte → Finanzierung): Annuitäten- oder Bauspardarlehen (D269) mit Name, Finanzierung (Klammer wie
  „Haus“), Sollzins (%), läuft bis (beim Bauspardarlehen optional), Ständen laut Bank (erster = Startpunkt), verknüpften
  wiederkehrenden Buchungen für Rate und Sondertilgungen, Jahresentgelt und Zulage (Betrag, Monat). Tilgungsplan je Monat
  (30/360), Restschuld heute tagesgenau (D268), am Laufzeitende bzw. „abbezahlt“, Abweichung zu späteren Ständen laut Bank.
  D270: Bausparvertrag (Bausparsumme, Bewertungszahl, Zuteilung, Guthaben-Stände, Guthabenzins, Sparrate; Ansparplan bis zur
  Zuteilung, danach Bauspardarlehen) und Zwischenfinanzierung (Kredit, Bausparvertrag, Konto, Kategorie, Zinszahlung; Betrag =
  Restschuld des Kredits am Laufzeitende, nur Zinsen – von der App berechnet und am Monatsletzten in der Prognose, D276; Sondertilgungen möglich, D277; fehlender Betrag bei der Ablösung als berechnete geplante Ausgabe).
  D271: Bausparvertrag optional mit „ablösen am“ (nach der Zuteilung) samt Konto und Kategorie; die Restschuld nach der Rate des
  Monats erscheint als berechnete geplante Ausgabe, die Rate endet per Vorschlag.
  D279: Reihenfolge der Bausteine per ▲/▼ (Feld reihenfolge); Umschalter „Bausteine · Belastung“: je Monat (ab heute bis zur
  letzten Zahlung) was je Baustein abgeht, plus Gesamt. D280: Pflicht-Kürzel (≤ 10 Zeichen, D281; eindeutig) als Spaltenkopf;
  Gruppenkopf zeigt die Belastung des laufenden Monats aus derselben Rechnung.
- Wiederkehrende Buchung: Intervall (wöchentlich/zweiwöchentlich/monatlich/vierteljährlich/halbjährlich/jährlich, D197, D245),
  Tag im Monat (wie erster Termin, Beginn = 1. (D246), Mitte = 15., 3 Tage vor Monatsende, Monatsletzter; D245), Start, optional Ende, Wertänderungen ab Datum, feste Abweichung je
  Kalendermonat (jedes Jahr, D94), einzelne Monate überspringen oder verschieben;
  keine Pflicht-Bezeichnung, sondern optionale Notiz wie bei Buchungen (D96)
- Geplante Einmalbuchung: bekannt, aber nicht wiederkehrend. Wird bei
  Eingang der echten Buchung als erledigt markiert und nicht doppelt gezählt
  (Soll/Ist-Abgleich).
- Gelöschte Buchungen kommen zuerst in einen Papierkorb.

## Oberfläche (5 Tabs)
Menü am PC ab 1024 px links, am Handy unten mit „+“ in der Mitte; Stammdaten am Handy oben rechts (D289).

1. Übersicht
   - Oben (D288): Gesamtstand heute groß, daneben Prognose zum Monats- und Jahresende (alle Konten, D116) und der
     tiefste Stand der nächsten 12 Monate
   - Karte „Zu erledigen“ (D288) mit allen Warnungen und Hinweisen: Unterschreiten des Mindestsaldos (mit erstem
     betroffenen Monat; im laufenden Monat nach dem niedrigsten erwarteten Tagesstand mit Einnahmen in zeitlicher
     Reihenfolge, D247, Budgetrest mit festem Tagessatz, D286), max. 2 Budgethinweise (eingeklappt in einer Zeile, D117),
     Kündigungsfristen, erkannte Zahlungen, Preisänderungen, Monatsabschluss, Jahreswechsel
   - „Alle Konten“ zeigt „Noch erwartet“ über alle Konten. Keine Kategorie-Kacheln (Budgetauslastung steht je Konto
     unter „Noch erwartet“, D78)
   - PC ab 1024 px: zwei Spalten (D288)
   - „Alle Konten“: Aufstellung je Konto (heute, Monats-, Jahresende) mit Summe (D118)
   - Konten nebeneinander oder umschaltbar, je Konto Monatsansicht mit
     Zwischensummen; am PC Buchungen als Tabelle mit Tageszeilen (Tagesstand), am Handy
     einzeilig. Umbuchungen per Knopf ein-/ausblendbar (D75–D78)
   - Unter dem aktuellen Monat die Zukunftsmonate: Rest des laufenden Jahres
     immer sichtbar (komprimiert, aufklappbar), Folgejahre bis 2050 einzeln
     ein- und ausblendbar. Zukunftswerte optisch klar als Annahme
     gekennzeichnet (z. B. kursiv oder schraffiert).
2. Auswertungen (bis D240 „Alle Buchungen“; Umschalter Dashboard · Liste · Analyse · Rückblick · Belege, D191/D240/D287; Filter eingeklappt, nur bei Liste und Analyse): über alle Konten filtern, sortieren, analysieren (Analyse mit „Drucken / PDF“, D237; Rückblick 6 Monate · Jahr als eigener Umschalter mit Ø der 6 Vormonate, Pfeil und Buchungen per Antippen – drucken oder als CSV, D156/D240–D243); nur gebuchte
   Buchungen bis heute (D120/D121); Filter "ohne Beleg" vorerst entfallen (D123)
3. Projekte (Umschalter Finanzierung · Projekte · Relevante Ausgaben · Auslagen, D153/D191/D214/D265): Einmalausgaben (echte und geplante Buchungen) einem Projekt
   zuordnen, z. B. Umbau oder Urlaub; Gesamtkosten mit optionalem Rahmen.
   Projektausgaben zählen nicht gegen das Monatsbudget. (Ersetzt die
   früher geplanten Szenarien „Was wäre wenn“, siehe DECISIONS.md D51.)
4. Annahmen (Umschalter Budgets · Wiederkehrende · Verträge · Energie · Geplante, D160/D191/D193/D233): wiederkehrende Buchungen, Budgets für die Zukunft, geplante
   Einmalbuchungen. Nur absolute Werte, KEINE Prozentsteigerungen oder
   Inflation (einzige Ausnahme: Zinssätze aus Verträgen, D265, D270). Ein/Aus-Schalter je Posten, um ihn für die Prognose
   auszuschalten, ohne etwas zu löschen.
5. Stammdaten (Umschalter Konten · Kategorien · Empfänger · Daten & Sicherheit · Papierkorb · Einstellungen, D180/D205/D236)

## Rechenlogik
- Zukunftsmonate werden bei jedem Öffnen berechnet, nicht gespeichert.
- Budget: Es gilt pro Hauptkategorie, Konto und Monat. Nur Buchungen
  (echte, wiederkehrende, geplante) auf Unterkategorien auf DIESEM Konto
  verbrauchen es; Ausgaben auf Konten ohne eigenes Budget zählen gegen kein
  Budget (D85). Wiederkehrende Ausgaben mit ausgeschaltetem „Zählt gegen Budget“
  verbrauchen keins (D262). Nicht verbrauchter Rest verfällt am Monatsende.
- Jahresbudget (D90): wirkt zu einem Monatsende, hälftig zum 30.06./31.12. oder
  je Quartalsende (Euro je Quartal). Rest einer abgelaufenen Tranche geht ins
  Restbudget zum 31.12., Überziehung verringert es; kein Übertrag ins neue Jahr.
- Monatsbudget mit festen Abweichungen je Kalendermonat (z. B. jeden Juli 200 €,
  D92); eine Einzel-Ausnahme für genau einen Monat hat Vorrang.
- Zukunft: Das Budget wirkt wie eine wiederkehrende Ausgabe in der vom
  Nutzer vorgegebenen Höhe.
- Laufender Monat: Prognose = echte Buchungen bisher + noch offener
  Budgetrest, mindestens aber die echten Buchungen.
- Budgethinweis (je Konto, D85): Wenn eine Hauptkategorie auf einem Konto 3 Monate in Folge über oder unter
  dem Budget liegt (Durchschnittsabweichung mehr als 10 %, beides einstellbar),
  erscheint eine ruhige Hinweiskarte (kein Pop-up) mit Zahlen und einem
  Vorschlag zur Anpassung. Nutzer wählt: übernehmen (ab welchem Monat),
  ablehnen, später erinnern. Die App ändert nie selbst etwas.
- Kontoabstimmung: Der Nutzer gibt den echten Bankstand ein, die App zeigt
  die Differenz zum berechneten Stand.

## Komfort und Sicherheit
- Schnellerfassung: Betrag, Kategorie, fertig. Datum Standard heute, Konto
  zuletzt benutzt. „Erfassen & weitere“, Rechnen im Betragsfeld, häufige Kategorien oben (D175). Kurzbefehle am
  App-Symbol (D105), Belege per „Teilen“ an die App schicken (Android, D106).
- Hinweise aus eigenen Buchungen, ohne KI: wiederkehrende Zahlungen erkennen (D182), ungewöhnlich hohe
  Ausgaben markieren (D183), Kategorie aus der Notiz vorschlagen (D184),
  Preisänderung erkennen (D203), Hilfe bei der Kontoabstimmung (D204), Monatsabschluss-Checkliste (D206, mit Zählerständen D238),
  Jahreswechsel-Check 15.12.–31.01. mit Budgets, Kündigungsfristen, Preisen, Archiv und Sicherung (D239), beide Listen: Punkte einzeln abhaken (D294), nach „erledigt“ wieder öffnen (D293)
- Kamera-Button für Belegfoto, Bilder beim Hochladen verkleinern
- Automatisches Backup bei jedem Speichern (letzte 30 Stände), Export als
  CSV/Excel, kompletter Datenstand als Datei sichern und wiederherstellen (D178), wahlweise mit Passwort verschlüsselt (D212)
- App-Login: Pflicht-Passwort für alle Geräte (über Drive abgeglichen), je Gerät
  ersetzbar durch Passkey (siehe DECISIONS.md D83)
- Google Drive: Anmeldung direkt nach dem App-Login, sonst beim nächsten Antippen (D70, D290); das Google-Konto
  merkt sich die App je Gerät (D291)
- Dark- und Hell-Modus umschaltbar, Schriftgröße je Gerät (D177); schlichtes, modernes Design
