// Tab "Stammdaten": Umschalter Konten · Kategorien · Empfänger · Daten & Sicherheit · Papierkorb · Einstellungen;
// Testdaten laden/löschen (nur localhost).

import { h } from '../dom.js';
import * as db from '../db.js';
import { formatEuro, formatDatum, parseEuro, centZuEingabe, heuteIso, istGueltigesDatum } from '../format.js';
import { dialog, frage, toast, eingabe, auswahl, optionsGruppe, knopf, schalter, katPunkt, kontoEtikett, bereichsWahl, kurzLang, geraet } from '../ui.js';
import { PALETTE, BANK_FARBEN, farbenZuordnung, paletteEintrag, kontoFarbe } from '../farben.js';
import { empfaengerBereich } from './empfaenger.js';
import { hatTestdaten, ladeTestdaten, loescheTestdaten } from '../testdaten.js';
import { neueKategorie } from '../startdaten.js';
import { DATENMODELL_VERSION } from '../migrationen.js';
import { anzahlFuerKonto, anzahlFuerKategorien, gruppeVon, wiederherstellen, endgueltigLoeschen, zusammenfassen } from '../buchungen.js';
import { wirkungCent } from '../rechnen.js';
import { leseEinstellungen, speichereEinstellungen } from '../annahmen.js';
import { belegeEntfernen } from './belege.js';
import { driveBereich, exportBereich, neuBeginnenBereich, archivBereich } from './drive-bereich.js';
import { sperreBereich } from './sperre-ui.js';
import { sortiereKonten, verschiebeKonto, naechsteReihenfolge } from '../konten.js';
import { moeglicheZiele, verschiebeUnterkategorie, zusammenfuehrZiele, unterkategorieZusammenfuehren, KATEGORIE_SAMMLUNGEN } from '../kategorien.js';

// Alle Buchungen (auch im Papierkorb) – für die Löschsperre. Wird bei jedem Zeichnen neu geladen.
let buchungen = [];
// Eigene relevante Ausgaben (D74) – für den Papierkorb
let relevantListe = [];
// [Budgets, wiederkehrende Buchungen] – für die Löschsperre und um Testdaten zu erkennen
let testAnnahmen = [[], [], [], []]; // budgets, wiederkehrend, geplant, projekte

/** Budgets und wiederkehrende Buchungen, die an Konto bzw. Kategorien hängen */
function annahmenFuer({ kontoId = null, kategorieIds = [] }) {
  const ids = new Set(kategorieIds);
  const [budgets, wiederkehrend, geplant = []] = testAnnahmen;
  // kontoId nur vergleichen, wenn eines gesucht wird – sonst träfe "gegenkontoId === null" fast jede Annahme (D93)
  const amKonto = (x) => kontoId !== null && (x.kontoId === kontoId || x.gegenkontoId === kontoId);
  const haengt = (x) => amKonto(x) || ids.has(x.kategorieId) || ids.has(x.budgetKategorieId); // inkl. Budget-Zuordnung (D98)
  return budgets.filter((b) => amKonto(b) || ids.has(b.kategorieId)).length
    + wiederkehrend.filter(haengt).length
    + geplant.filter(haengt).length;
}

/** Wird gelöscht, obwohl etwas daran hängt? Dann stattdessen Archivieren anbieten. */
async function loeschenGesperrt(anzahl, datensatz, sammlung, neu, anzahlAnnahmen = 0) {
  if (anzahl === 0 && anzahlAnnahmen === 0) return false;
  const teile = [];
  if (anzahl) teile.push(anzahl === 1 ? '1 Buchung (Papierkorb mitgezählt)' : `${anzahl} Buchungen (Papierkorb mitgezählt)`);
  if (anzahlAnnahmen) teile.push(anzahlAnnahmen === 1 ? '1 Annahme (Budget, wiederkehrende oder geplante Buchung)' : `${anzahlAnnahmen} Annahmen (Budgets, wiederkehrende oder geplante Buchungen)`);
  const ok = await frage({
    titel: 'Löschen nicht möglich',
    text: [
      `An „${datensatz.name}“ hängen: ${teile.join(' und ')}.`,
      'Damit nichts sein Konto oder seine Kategorie verliert, kannst du nur archivieren.',
    ],
    jaText: datensatz.archiviert ? 'OK' : 'Stattdessen archivieren',
  });
  if (ok && !datensatz.archiviert) await setzeArchiv(sammlung, datensatz, true, neu);
  return true;
}

// Merkt sich Ansichts-Einstellungen, solange die Seite offen ist
const ansicht = { kontenArchiv: false, kategorienArchiv: false, offen: new Set() };

const nachName = (a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });
const gleicherName = (a, b) => a.trim().toLocaleLowerCase('de') === b.trim().toLocaleLowerCase('de');
const jetzt = () => new Date().toISOString();
const ART_TEXT = { einnahme: 'Einnahme', ausgabe: 'Ausgabe' };
// D140: „Alles löschen und neu beginnen“ ist ausgeblendet; zum Wiedereinblenden auf true setzen
const ZEIGE_NEU_BEGINNEN = false;
const IST_ENTWICKLUNG = ['localhost', '127.0.0.1'].includes(location.hostname);

export async function zeigeStammdaten(container) {
  const [konten, kategorien, alleBuchungen, budgets, wiederkehrend, geplant, projekte, relevant] = await Promise.all(
    ['konten', 'kategorien', 'buchungen', 'budgets', 'wiederkehrend', 'geplant', 'projekte', 'relevant'].map((s) => db.alle(s)),
  );
  buchungen = alleBuchungen;
  relevantListe = relevant;
  testAnnahmen = [budgets, wiederkehrend, geplant, projekte];
  const neu = () => zeigeStammdaten(container);
  // filter(Boolean): ausgeblendete Bereiche (false) weglassen – sonst stünde "false" als Text da
  // D160: Umschalter statt alles untereinander (ersetzt die Klappbereiche aus D154); Wahl merkt sich das Gerät
  const papierkorbAnzahl = zusammenfassen(alleBuchungen.filter((b) => b.geloeschtAm && b.richtung !== 'zu')).length + relevant.filter((r) => r.geloeschtAm).length;
  // D180/D236: sechs Umschalter – selten Gebrauchtes ist zusammengefasst
  const mehrere = async (...teile) => h('div', { class: 'stamm-gruppe' }, ...(await Promise.all(teile.map((t) => t()))).filter(Boolean));
  const bereiche = [
    ['konten', 'Konten', () => kontenBereich(konten, neu)],
    ['kategorien', 'Kategorien', () => kategorienBereich(kategorien, neu)],
    ['empfaenger', 'Empfänger', () => empfaengerBereich(neu)], // D205
    ['daten', kurzLang('Daten & Sicherheit', 'Daten'), () => mehrere(() => driveBereich(neu), () => sperreBereich(neu), () => exportBereich(), () => archivBereich(neu))],
    // Testdaten nur beim Entwickeln am PC (localhost), nicht in der veröffentlichten App (D66)
    IST_ENTWICKLUNG && ['testdaten', 'Testdaten', () => testdatenBereich(konten, kategorien, neu)],
    // D140: auf Wunsch ausgeblendet – zum Wiedereinblenden auf true setzen (die Funktion bleibt im Code)
    ZEIGE_NEU_BEGINNEN && ['neu', 'Neu beginnen', () => neuBeginnenBereich()],
    ['papierkorb', 'Papierkorb', () => papierkorbBereich(konten, kategorien, neu), papierkorbAnzahl],
    ['einstellungen', 'Einstellungen', () => mehrere(() => darstellungBereich(), async () => schwellenBereich(await leseEinstellungen()), async () => aufrundenBereich(konten, await db.hole('einstellungen', 'aufrunden')), async () => ausgleichBereich(konten, await db.hole('einstellungen', 'ausgleich')), () => infoBereich())],
  ].filter(Boolean);
  const wahl = bereichsWahl('ansicht-stammdaten', bereiche.map(([k, text, , zahl]) => [k, text, zahl]));
  const bereich = await bereiche.find(([k]) => k === wahl.aktuell)[2]();
  container.replaceChildren(
    h('h1', { class: 'seitentitel unsichtbar' }, 'Stammdaten'),
    wahl.leiste(neu),
    bereich,
  );
}

async function setzeArchiv(sammlung, datensatz, archiviert, neu) {
  await db.speichere(sammlung, { ...datensatz, archiviert, geaendertAm: jetzt() });
  toast(`„${datensatz.name}“ ${archiviert ? 'archiviert' : 'wiederhergestellt'}`);
  neu();
}

/* =========================== Konten =========================== */

function kontenBereich(konten, neu) {
  const anzahlArchiv = konten.filter((k) => k.archiviert).length;
  // Eigene Reihenfolge (D84), archivierte zuletzt
  const sichtbar = sortiereKonten(konten.filter((k) => ansicht.kontenArchiv || !k.archiviert));

  return h('section', { class: 'bereich', 'aria-labelledby': 'titel-konten' },
    h('div', { class: 'bereich-kopf' },
      h('h2', { id: 'titel-konten' }, 'Konten'),
      h('button', { type: 'button', class: 'knopf knopf-primaer', onclick: () => kontoDialog(null, konten, neu) }, '+ Konto'),
    ),
    sichtbar.length === 0
      ? h('p', { class: 'leer' }, konten.length
        ? 'Alle Konten sind archiviert.'
        : 'Noch keine Konten. Lege dein erstes Konto an oder lade unten die Testdaten.')
      : h('ul', { class: 'liste' }, sichtbar.map((k) => kontoZeile(k, konten, neu))),
    anzahlArchiv > 0 && schalter(`Archivierte Konten anzeigen (${anzahlArchiv})`, ansicht.kontenArchiv, (an) => {
      ansicht.kontenArchiv = an;
      neu();
    }),
  );
}

function kontoZeile(k, konten, neu) {
  const mindest = k.mindestsaldoCent == null ? 'keiner' : formatEuro(k.mindestsaldoCent);
  return h('li', { class: 'zeile' + (k.archiviert ? ' archiviert' : '') },
    h('div', {},
      h('div', { class: 'zeile-titel' }, kontoEtikett(k), k.archiviert && h('span', { class: 'marke' }, 'archiviert')),
      h('div', { class: 'zeile-info' }, `Stichtag ${formatDatum(k.stichtag)} · Mindestsaldo ${mindest}`),
    ),
    h('div', { class: 'zeile-betrag' + (k.anfangssaldoCent < 0 ? ' negativ' : '') },
      h('small', {}, 'Anfangssaldo'),
      formatEuro(k.anfangssaldoCent),
    ),
    h('div', { class: 'zeile-aktionen' },
      !k.archiviert && reihenfolgeKnoepfe(k, konten, neu),
      knopf('Bearbeiten', () => kontoDialog(k, konten, neu)),
      k.archiviert
        ? knopf('Wiederherstellen', () => setzeArchiv('konten', k, false, neu))
        : knopf('Archivieren', () => setzeArchiv('konten', k, true, neu)),
      knopf('Löschen', () => kontoLoeschen(k, neu), 'knopf-gefahr'),
    ),
  );
}

/** ▲/▼: Konto eine Stelle nach oben bzw. unten (D84) – gilt nach dem Abgleich auf allen Geräten */
function reihenfolgeKnoepfe(k, konten, neu) {
  const aktiv = sortiereKonten(konten.filter((x) => !x.archiviert));
  const platz = aktiv.findIndex((x) => x.id === k.id);
  const schiebe = async (richtung) => {
    const geaendert = verschiebeKonto(konten, k.id, richtung);
    if (!geaendert.length) return;
    await db.speichere('konten', geaendert);
    neu();
  };
  return h('span', { class: 'reihenfolge-knoepfe' },
    h('button', {
      type: 'button', class: 'knopf knopf-klein', disabled: platz <= 0,
      'aria-label': `${k.name} nach oben`, title: 'Nach oben', onclick: () => schiebe(-1),
    }, '▲'),
    h('button', {
      type: 'button', class: 'knopf knopf-klein', disabled: platz >= aktiv.length - 1,
      'aria-label': `${k.name} nach unten`, title: 'Nach unten', onclick: () => schiebe(1),
    }, '▼'));
}

function kontoDialog(konto, konten, neu) {
  const name = eingabe({ label: 'Name', value: konto?.name ?? '', maxlength: 60, placeholder: 'z. B. Girokonto' });
  const saldo = eingabe({
    label: 'Anfangssaldo in €',
    value: konto ? centZuEingabe(konto.anfangssaldoCent) : '0,00',
    inputmode: 'decimal',
    hilfe: 'Kontostand laut Bank am Stichtag. Bei Schulden mit Minus, z. B. -250,00',
  });
  const stichtag = eingabe({
    label: 'Stichtag',
    type: 'date',
    value: konto?.stichtag ?? heuteIso(),
    hilfe: 'Ab diesem Tag rechnet die App mit diesem Konto.',
  });
  const mindest = eingabe({
    label: 'Mindestsaldo in € (optional)',
    value: konto?.mindestsaldoCent == null ? '' : centZuEingabe(konto.mindestsaldoCent),
    inputmode: 'decimal',
    hilfe: 'Später warnt die App, wenn der Stand darunter fällt. Leer lassen = keine Warnung.',
  });
  const farbe = kontoFarbFeld(konto, name.input);

  dialog({
    titel: konto ? 'Konto bearbeiten' : 'Neues Konto',
    inhalt: [name.feld, farbe.feld, saldo.feld, stichtag.feld, mindest.feld],
    onSpeichern: async () => {
      const n = name.input.value.trim();
      if (!n) throw new Error('Bitte einen Namen eingeben.');
      if (konten.some((k) => k.id !== konto?.id && gleicherName(k.name, n))) {
        throw new Error(`Ein Konto „${n}“ gibt es schon (eventuell archiviert).`);
      }
      const anfangssaldoCent = parseEuro(saldo.input.value, 'Anfangssaldo') ?? 0;
      if (!istGueltigesDatum(stichtag.input.value)) throw new Error('Bitte einen gültigen Stichtag wählen.');
      if (konto) {
        const frueheste = buchungen
          .filter((b) => b.kontoId === konto.id && !b.geloeschtAm)
          .reduce((min, b) => (min === null || b.datum < min ? b.datum : min), null);
        if (frueheste && stichtag.input.value > frueheste) {
          throw new Error(`Es gibt Buchungen ab ${formatDatum(frueheste)}. Der Stichtag darf nicht danach liegen.`);
        }
      }
      const mindestsaldoCent = parseEuro(mindest.input.value, 'Mindestsaldo');

      const zeit = jetzt();
      // Neues Konto kommt ans Ende der Reihenfolge (D84)
      const basis = konto ?? { id: crypto.randomUUID(), archiviert: false, erstelltAm: zeit, reihenfolge: naechsteReihenfolge(konten) };
      await db.speichere('konten', {
        ...basis,
        name: n,
        anfangssaldoCent,
        stichtag: stichtag.input.value,
        mindestsaldoCent,
        farbe: farbe.wert(),
        geaendertAm: zeit,
      });
      toast(konto ? 'Konto gespeichert' : `Konto „${n}“ angelegt`);
      neu();
    },
  });
}

/**
 * D228: Farbe eines Kontos – „Keine“, eine der Bankfarben oder eine Farbe der Palette.
 * Oben eine Vorschau, wie der Kontoname überall in der App aussieht.
 */
function kontoFarbFeld(konto, nameInput) {
  let farbe = kontoFarbe(konto)?.schluessel ?? '';
  const vorschau = h('span', { class: 'konto-vorschau' });
  const zeigeVorschau = () => {
    vorschau.replaceChildren(kontoEtikett({ name: nameInput.value.trim() || 'Kontoname', farbe }));
  };
  const alleKnoepfe = [];
  const waehle = (k, wert) => {
    farbe = wert;
    alleKnoepfe.forEach((b) => b.setAttribute('aria-pressed', String(b === k)));
    zeigeVorschau();
  };
  const merke = (k) => { alleKnoepfe.push(k); return k; };
  const textKnopf = (wert, text) => {
    const f = kontoFarbe({ farbe: wert });
    const k = h('button', {
      type: 'button', class: 'konto-farb-wahl', 'aria-pressed': String(farbe === wert),
      style: f ? `--konto-farbe:${f.hex};--konto-schrift:${f.schrift}` : null,
      onclick: () => waehle(k, wert),
    }, text);
    return merke(k);
  };
  const farbKnopf = (p) => {
    const k = h('button', {
      type: 'button', class: 'farb-wahl', style: `--kat-farbe:${p.hex}`, title: p.name, 'aria-label': p.name,
      'aria-pressed': String(farbe === p.schluessel), onclick: () => waehle(k, p.schluessel),
    });
    return merke(k);
  };
  nameInput.addEventListener('input', zeigeVorschau);
  zeigeVorschau();
  const feld = h('div', { class: 'feld' },
    h('span', { class: 'feld-label' }, 'Farbe ', vorschau),
    h('div', { class: 'konto-farben', role: 'group', 'aria-label': 'Keine oder Bankfarbe' },
      textKnopf('', 'Keine'), BANK_FARBEN.map((b) => textKnopf(b.schluessel, b.name))),
    h('details', { class: 'weitere-angaben', open: !!farbe && !farbe.startsWith('bank-') },
      h('summary', {}, 'Andere Farbe'),
      h('div', { class: 'farb-raster farb-grau', role: 'group', 'aria-label': 'Weiß, Grau, Schwarz' },
        PALETTE.filter((p) => p.grau).map(farbKnopf)),
      h('div', { class: 'farb-raster', role: 'group', 'aria-label': 'Farbe' },
        PALETTE.filter((p) => !p.grau).map(farbKnopf))),
    h('small', { class: 'feld-hilfe' }, 'Der Kontoname erscheint überall in dieser Farbe. „Keine“ = wie bisher als Text.'));
  return { feld, wert: () => farbe || null };
}

async function kontoLoeschen(k, neu) {
  if (await loeschenGesperrt(anzahlFuerKonto(k.id, buchungen), k, 'konten', neu, annahmenFuer({ kontoId: k.id }))) return;
  const ok = await frage({
    titel: 'Konto löschen?',
    text: [`„${k.name}“ wird endgültig gelöscht.`, 'Tipp: „Archivieren“ blendet das Konto nur aus und lässt sich rückgängig machen.'],
    jaText: 'Endgültig löschen',
    gefahr: true,
  });
  if (!ok) return;
  await db.loesche('konten', k.id);
  toast(`„${k.name}“ gelöscht`);
  neu();
}

/* ========================= Kategorien ========================= */

function kategorienBereich(kategorien, neu) {
  const haupt = kategorien.filter((k) => !k.elternId);
  const anzahlArchiv = kategorien.filter((k) => k.archiviert).length;

  const gruppe = (art, titel) => {
    const liste = haupt.filter((k) => k.art === art && (ansicht.kategorienArchiv || !k.archiviert)).sort(nachName);
    return h('div', { class: `kat-gruppe ${art}` },
      h('h3', {}, titel),
      liste.length
        ? liste.map((k) => hauptKarte(k, kategorien, neu))
        : h('p', { class: 'leer' }, 'Keine Kategorien.'),
    );
  };

  return h('section', { class: 'bereich', 'aria-labelledby': 'titel-kategorien' },
    h('div', { class: 'bereich-kopf' },
      h('h2', { id: 'titel-kategorien' }, 'Kategorien'),
      h('button', { type: 'button', class: 'knopf knopf-primaer', onclick: () => hauptDialog(null, kategorien, neu) }, '+ Hauptkategorie'),
    ),
    h('p', { class: 'hinweis erklaerung' }, 'Gebucht wird später immer auf eine Unterkategorie. Budgets gelten für die ganze Hauptkategorie. Zum Aufklappen auf eine Kategorie tippen.'),
    gruppe('einnahme', 'Einnahmen'),
    gruppe('ausgabe', 'Ausgaben'),
    anzahlArchiv > 0 && schalter(`Archivierte Kategorien anzeigen (${anzahlArchiv})`, ansicht.kategorienArchiv, (an) => {
      ansicht.kategorienArchiv = an;
      neu();
    }),
  );
}

function hauptKarte(k, kategorien, neu) {
  const unter = kategorien.filter((u) => u.elternId === k.id);
  const aktiv = unter.filter((u) => !u.archiviert).length;
  const sichtbar = unter.filter((u) => ansicht.kategorienArchiv || !u.archiviert).sort(nachName);

  const karte = h('details', { class: 'kat' + (k.archiviert ? ' archiviert' : ''), open: ansicht.offen.has(k.id) },
    h('summary', {},
      katPunkt(farbenZuordnung(kategorien).get(k.id)?.hex), // D155
      h('span', { class: 'kat-name' }, k.name),
      k.archiviert && h('span', { class: 'marke' }, 'archiviert'),
      h('span', { class: 'kat-anzahl' }, aktiv === 1 ? '1 Unterkategorie' : `${aktiv} Unterkategorien`),
    ),
    h('div', { class: 'kat-inhalt' },
      aktiv === 0 && !k.archiviert && h('p', { class: 'warnhinweis' }, 'Noch keine Unterkategorie – auf diese Kategorie kann später nicht gebucht werden.'),
      sichtbar.length > 0 && h('ul', { class: 'liste liste-unter' }, sichtbar.map((u) => unterZeile(u, k, kategorien, neu))),
      h('div', { class: 'knopfreihe' },
        knopf('+ Unterkategorie', () => unterDialog(null, k, kategorien, neu)),
        knopf('Bearbeiten', () => hauptDialog(k, kategorien, neu)),
        k.archiviert
          ? knopf('Wiederherstellen', () => setzeArchiv('kategorien', k, false, neu))
          : knopf('Archivieren', () => setzeArchiv('kategorien', k, true, neu)),
        knopf('Löschen', () => hauptLoeschen(k, unter, neu), 'knopf-gefahr'),
      ),
    ),
  );
  karte.addEventListener('toggle', () => (karte.open ? ansicht.offen.add(k.id) : ansicht.offen.delete(k.id)));
  return karte;
}

function unterZeile(u, haupt, kategorien, neu) {
  return h('li', { class: 'zeile' + (u.archiviert ? ' archiviert' : '') },
    h('div', { class: 'zeile-titel' }, u.name, u.archiviert && h('span', { class: 'marke' }, 'archiviert')),
    h('div', { class: 'zeile-aktionen' },
      knopf('Bearbeiten', () => unterDialog(u, haupt, kategorien, neu)),
      !u.archiviert && moeglicheZiele(u, kategorien).length > 0 && knopf('Verschieben', () => verschiebenDialog(u, haupt, kategorien, neu)),
      zusammenfuehrZiele(u, kategorien).length > 0 && knopf('Zusammenführen', () => zusammenfuehrenDialog(u, kategorien, neu)), // D210
      u.archiviert
        ? knopf('Wiederherstellen', () => setzeArchiv('kategorien', u, false, neu))
        : knopf('Archivieren', () => setzeArchiv('kategorien', u, true, neu)),
      knopf('Löschen', () => unterLoeschen(u, neu), 'knopf-gefahr'),
    ),
  );
}

function hauptDialog(kat, kategorien, neu) {
  const name = eingabe({ label: 'Name der Hauptkategorie', value: kat?.name ?? '', maxlength: 60, placeholder: 'z. B. Wohnen' });
  const art = optionsGruppe({
    label: 'Art',
    optionen: [{ wert: 'ausgabe', text: 'Ausgabe' }, { wert: 'einnahme', text: 'Einnahme' }],
    wert: kat?.art ?? 'ausgabe',
  });
  // D155/D158: Farbe – „Automatisch“ oder eine der 36 Farben; nur für Ausgaben-Kategorien
  const autoFarbe = farbenZuordnung([...kategorien.filter((x) => x.id !== kat?.id),
    { ...(kat ?? { id: '__neu', erstelltAm: '9999' }), art: 'ausgabe', farbe: null }]).get(kat?.id ?? '__neu');
  let farbe = paletteEintrag(kat?.farbe)?.schluessel ?? '';
  const alleKnoepfe = [];
  const farbKnopf = (wert, hex, text) => {
    const k = h('button', {
      type: 'button', class: 'farb-wahl' + (wert === '' ? ' farb-auto' : ''), style: `--kat-farbe:${hex}`, title: text, 'aria-label': text,
      'aria-pressed': String(farbe === wert),
      onclick: () => {
        farbe = wert;
        alleKnoepfe.forEach((b) => b.setAttribute('aria-pressed', String(b === k)));
      },
    }, wert === '' ? 'A' : '');
    alleKnoepfe.push(k);
    return k;
  };
  // D159: oben die Grauleiste (Weiß … Schwarz), darunter das Raster: Spalten = Farbton (Rot … Magenta),
  // Zeilen = Helligkeit 1 (sehr hell) … 6 (sehr dunkel)
  const farbFeld = h('div', { class: 'feld' },
    h('span', { class: 'feld-label' }, 'Farbe'),
    h('div', { class: 'farb-auto-zeile' },
      farbKnopf('', autoFarbe?.hex ?? '#8a94a3', `Automatisch${autoFarbe ? ` (${autoFarbe.name})` : ''}`),
      h('span', { class: 'klein gedaempft' }, `Automatisch${autoFarbe ? ` (jetzt ${autoFarbe.name})` : ''}`)),
    h('div', { class: 'farb-raster farb-grau', role: 'group', 'aria-label': 'Weiß, Grau, Schwarz' },
      PALETTE.filter((p) => p.grau).map((p) => farbKnopf(p.schluessel, p.hex, p.name))),
    h('div', { class: 'farb-raster', role: 'group', 'aria-label': 'Farbe' },
      PALETTE.filter((p) => !p.grau).map((p) => farbKnopf(p.schluessel, p.hex, p.name))),
    h('small', { class: 'feld-hilfe' }, 'Erscheint als kleiner Punkt bei den Buchungen. Unterkategorien haben dieselbe Farbe.'));
  // D158: Einnahme-Kategorien haben keine Farbe
  const zeigeFarbe = () => { farbFeld.hidden = art.wert() === 'einnahme'; };
  art.feld.addEventListener('change', zeigeFarbe);
  zeigeFarbe();

  dialog({
    titel: kat ? 'Hauptkategorie bearbeiten' : 'Neue Hauptkategorie',
    inhalt: [name.feld, art.feld, farbFeld, h('p', { class: 'hinweis' }, 'Unterkategorien übernehmen automatisch die Art der Hauptkategorie.')],
    onSpeichern: async () => {
      const n = name.input.value.trim();
      if (!n) throw new Error('Bitte einen Namen eingeben.');
      if (kategorien.some((k) => !k.elternId && k.id !== kat?.id && gleicherName(k.name, n))) {
        throw new Error(`Eine Hauptkategorie „${n}“ gibt es schon (eventuell archiviert).`);
      }
      if (kat) {
        await db.speichere('kategorien', { ...kat, name: n, art: art.wert(), farbe: art.wert() === 'einnahme' ? null : farbe || null, geaendertAm: jetzt() });
        toast('Kategorie gespeichert');
      } else {
        const neueKat = { ...neueKategorie({ name: n, art: art.wert() }), ...(farbe && art.wert() !== 'einnahme' ? { farbe } : {}) };
        await db.speichere('kategorien', neueKat);
        ansicht.offen.add(neueKat.id); // gleich aufgeklappt zeigen
        toast(`„${n}“ angelegt – jetzt Unterkategorien hinzufügen`);
      }
      neu();
    },
  });
}

/** Unterkategorie in eine andere Hauptkategorie gleicher Art verschieben (D93) */
function verschiebenDialog(u, haupt, kategorien, neu) {
  const ziele = moeglicheZiele(u, kategorien).sort(nachName);
  const ziel = auswahl({
    label: 'Neue Hauptkategorie',
    optionen: ziele.map((k) => ({ wert: k.id, text: k.name })),
    wert: ziele[0]?.id,
  });
  const anzahl = anzahlFuerKategorien([u.id], buchungen);
  const annahmen = annahmenFuer({ kategorieIds: [u.id] });
  const betroffen = [
    anzahl === 1 ? '1 Buchung' : `${anzahl} Buchungen`,
    annahmen > 0 && (annahmen === 1 ? '1 wiederkehrende/geplante Buchung' : `${annahmen} wiederkehrende/geplante Buchungen`),
  ].filter(Boolean).join(' und ');
  dialog({
    titel: `„${u.name}“ verschieben`,
    inhalt: [
      h('p', { class: 'hinweis' }, `Bisher in „${haupt.name}“. Möglich sind nur ${ART_TEXT[haupt.art] === 'Ausgabe' ? 'Ausgaben' : 'Einnahmen'}-Kategorien.`),
      ziel.feld,
      h('p', { class: 'hinweis' },
        `${betroffen} mit dieser Unterkategorie zählen danach zur neuen Hauptkategorie – auch rückwirkend ` +
        'in „Auswertungen“, bei den Budgets und den Budgethinweisen. Die Buchungen selbst bleiben unverändert.'),
    ],
    speichernText: 'Verschieben',
    onSpeichern: async () => {
      const neuer = verschiebeUnterkategorie(u, ziel.select.value, kategorien, jetzt());
      await db.speichere('kategorien', neuer);
      const zielName = kategorien.find((k) => k.id === neuer.elternId)?.name;
      ansicht.offen.add(neuer.elternId);
      toast(`„${u.name}“ gehört jetzt zu „${zielName}“`);
      neu();
    },
  });
}

/** D210: Unterkategorie in eine andere aufgehen lassen – alle Verweise ziehen um, danach wird sie gelöscht */
function zusammenfuehrenDialog(u, kategorien, neu) {
  const ziele = zusammenfuehrZiele(u, kategorien);
  const ziel = auswahl({ label: 'Aufgehen in', optionen: ziele.map((k) => ({ wert: k.id, text: k.pfad })), wert: ziele[0]?.id });
  const anzahl = anzahlFuerKategorien([u.id], buchungen);
  const annahmen = annahmenFuer({ kategorieIds: [u.id] });
  const relevantAnzahl = relevantListe.filter((r) => r.kategorieId === u.id).length;
  const teile = [
    anzahl === 1 ? '1 Buchung' : `${anzahl} Buchungen`,
    annahmen > 0 && `${annahmen} wiederkehrende/geplante`,
    relevantAnzahl > 0 && `${relevantAnzahl} relevante Ausgabe${relevantAnzahl === 1 ? '' : 'n'}`,
  ].filter(Boolean).join(', ');
  dialog({
    titel: `„${u.name}“ zusammenführen`,
    inhalt: [
      h('p', { class: 'hinweis' }, `${teile} mit „${u.name}“ ${anzahl + annahmen + relevantAnzahl === 1 ? 'bekommt' : 'bekommen'} die gewählte Unterkategorie. Danach wird „${u.name}“ gelöscht. ` +
        'Budgets gelten je Hauptkategorie und bleiben unverändert; archivierte Jahre behalten den alten Namen.'),
      ziel.feld,
    ],
    speichernText: 'Zusammenführen',
    onSpeichern: async () => {
      const daten = Object.fromEntries(await Promise.all(KATEGORIE_SAMMLUNGEN.map(async (s) => [s, await db.alle(s)])));
      const aenderungen = unterkategorieZusammenfuehren(u.id, ziel.select.value, daten, jetzt());
      for (const [s, liste] of Object.entries(aenderungen)) await db.speichere(s, liste);
      await db.loesche('kategorien', u.id);
      const zielKat = ziele.find((k) => k.id === ziel.select.value);
      ansicht.offen.add(zielKat?.elternId);
      toast(`„${u.name}“ ist jetzt Teil von „${zielKat?.pfad ?? '?'}“`);
      neu();
    },
  });
}

function unterDialog(unterKat, haupt, kategorien, neu) {
  // Beim Bearbeiten nur Hauptkategorien gleicher Art (D93), beim Anlegen alle
  const hauptListe = kategorien
    .filter((k) => !k.elternId && (!k.archiviert || k.id === haupt.id) && (!unterKat || k.art === haupt.art))
    .sort(nachName);
  const name = eingabe({ label: 'Name der Unterkategorie', value: unterKat?.name ?? '', maxlength: 60, placeholder: 'z. B. Miete' });
  const eltern = auswahl({
    label: 'Gehört zu Hauptkategorie',
    optionen: hauptListe.map((k) => ({ wert: k.id, text: `${k.name} (${ART_TEXT[k.art]})` })),
    wert: haupt.id,
  });

  dialog({
    titel: unterKat ? 'Unterkategorie bearbeiten' : `Neue Unterkategorie in „${haupt.name}“`,
    inhalt: [name.feld, eltern.feld],
    onSpeichern: async () => {
      const n = name.input.value.trim();
      const elternId = eltern.select.value;
      if (!n) throw new Error('Bitte einen Namen eingeben.');
      if (kategorien.some((k) => k.elternId === elternId && k.id !== unterKat?.id && gleicherName(k.name, n))) {
        throw new Error(`In dieser Hauptkategorie gibt es „${n}“ schon (eventuell archiviert).`);
      }
      if (unterKat) {
        const verschoben = elternId !== unterKat.elternId
          ? verschiebeUnterkategorie({ ...unterKat, name: n }, elternId, kategorien, jetzt())
          : { ...unterKat, name: n, geaendertAm: jetzt() };
        await db.speichere('kategorien', verschoben);
        toast('Unterkategorie gespeichert');
      } else {
        await db.speichere('kategorien', neueKategorie({ name: n, elternId }));
        toast(`„${n}“ angelegt`);
      }
      ansicht.offen.add(elternId);
      neu();
    },
  });
}

async function hauptLoeschen(k, unter, neu) {
  const ids = [k.id, ...unter.map((u) => u.id)];
  if (await loeschenGesperrt(anzahlFuerKategorien(ids, buchungen), k, 'kategorien', neu, annahmenFuer({ kategorieIds: ids }))) return;
  const text = [`„${k.name}“ wird endgültig gelöscht.`];
  if (unter.length) text[0] = `„${k.name}“ und ${unter.length === 1 ? 'ihre Unterkategorie' : `ihre ${unter.length} Unterkategorien`} werden endgültig gelöscht.`;
  text.push('Tipp: „Archivieren“ blendet die Kategorie nur aus und lässt sich rückgängig machen.');
  const ok = await frage({ titel: 'Kategorie löschen?', text, jaText: 'Endgültig löschen', gefahr: true });
  if (!ok) return;
  await db.loesche('kategorien', [k.id, ...unter.map((u) => u.id)]);
  ansicht.offen.delete(k.id);
  toast(`„${k.name}“ gelöscht`);
  neu();
}

async function unterLoeschen(u, neu) {
  if (await loeschenGesperrt(anzahlFuerKategorien([u.id], buchungen), u, 'kategorien', neu, annahmenFuer({ kategorieIds: [u.id] }))) return;
  const ok = await frage({
    titel: 'Unterkategorie löschen?',
    text: [`„${u.name}“ wird endgültig gelöscht.`, 'Tipp: „Archivieren“ blendet sie nur aus.'],
    jaText: 'Endgültig löschen',
    gefahr: true,
  });
  if (!ok) return;
  await db.loesche('kategorien', u.id);
  toast(`„${u.name}“ gelöscht`);
  neu();
}

/* =================== Schwellen für Budgethinweise =================== */

function schwellenBereich(einstellungen) {
  const monate = eingabe({ label: 'Monate in Folge', type: 'number', min: 2, max: 12, step: 1, inputmode: 'numeric', value: einstellungen.monate });
  const prozent = eingabe({ label: 'Mindestabweichung in %', type: 'number', min: 1, max: 100, step: 1, inputmode: 'numeric', value: einstellungen.prozent });
  const fehler = h('p', { class: 'dialog-fehler', role: 'alert' });
  return h('section', { class: 'bereich', 'aria-labelledby': 'titel-schwellen' },
    h('h2', { id: 'titel-schwellen' }, 'Schwellen für Budgethinweise'),
    h('p', { class: 'hinweis erklaerung' },
      'Ein Hinweis erscheint, wenn eine Kategorie so viele abgeschlossene Monate in Folge über (oder in Folge unter) ' +
      'ihrem Budget liegt und dabei im Schnitt um mehr als diesen Prozentsatz abweicht.'),
    h('div', { class: 'feld-paar' }, monate.feld, prozent.feld),
    fehler,
    h('div', { class: 'knopfreihe' }, h('button', {
      type: 'button',
      class: 'knopf',
      onclick: async () => {
        try {
          await speichereEinstellungen({ monate: Number(monate.input.value), prozent: Number(prozent.input.value) });
          fehler.textContent = '';
          toast('Schwellen gespeichert');
        } catch (err) {
          fehler.textContent = err.message;
        }
      },
    }, 'Speichern')),
  );
}

/* ===================== D215: Aufrunden auf volle Euro ===================== */

function aufrundenBereich(konten, gespeichert) {
  const e = gespeichert ?? { id: 'aufrunden', aktiv: false, vonKontoId: null, zielKontoId: null };
  const waehlbar = sortiereKonten(konten.filter((k) => !k.archiviert || k.id === e.vonKontoId || k.id === e.zielKontoId));
  const optionen = [{ wert: '', text: 'Bitte wählen …' }, ...waehlbar.map((k) => ({ wert: k.id, text: k.name }))];
  const aktiv = h('input', { type: 'checkbox', checked: Boolean(e.aktiv) });
  const von = auswahl({ label: 'Ausgaben von Konto', optionen, wert: e.vonKontoId ?? '' });
  const ziel = auswahl({ label: 'Aufrundung auf Konto', optionen, wert: e.zielKontoId ?? '' });
  const fehler = h('p', { class: 'dialog-fehler', role: 'alert' });
  return h('section', { class: 'bereich', 'aria-labelledby': 'titel-aufrunden' },
    h('h2', { id: 'titel-aufrunden' }, 'Aufrunden auf volle Euro'),
    h('p', { class: 'hinweis erklaerung' },
      'Bei jeder neuen Ausgabe vom gewählten Konto mit Cent-Betrag bucht die App zusätzlich eine Umbuchung über den Rest '
      + 'bis zum nächsten vollen Euro auf das Ziel-Konto (12,30 € → 0,70 €). Im Buchungsdialog steht dafür ein Häkchen, '
      + 'das du im Einzelfall abwählen kannst. Die Aufrundung folgt ihrer Ausgabe beim Ändern und Löschen. '
      + 'Bisherige Buchungen und die Prognose bleiben unverändert.'),
    h('label', { class: 'schalter feld-schalter' }, aktiv, 'Aufrunden eingeschaltet'),
    h('div', { class: 'feld-paar' }, von.feld, ziel.feld),
    fehler,
    h('div', { class: 'knopfreihe' }, h('button', {
      type: 'button',
      class: 'knopf',
      onclick: async () => {
        try {
          if (aktiv.checked && (!von.select.value || !ziel.select.value)) throw new Error('Bitte beide Konten wählen.');
          if (aktiv.checked && von.select.value === ziel.select.value) throw new Error('Bitte zwei verschiedene Konten wählen.');
          await db.speichere('einstellungen', { ...e, id: 'aufrunden', aktiv: aktiv.checked, vonKontoId: von.select.value || null,
            zielKontoId: ziel.select.value || null, geaendertAm: jetzt() });
          fehler.textContent = '';
          toast(aktiv.checked ? 'Aufrunden eingeschaltet' : 'Aufrunden ausgeschaltet');
        } catch (err) {
          fehler.textContent = err.message;
        }
      },
    }, 'Speichern')),
  );
}

/* ===================== D216: Ausgaben automatisch ausgleichen ===================== */

function ausgleichBereich(konten, gespeichert) {
  const e = gespeichert ?? { id: 'ausgleich', aktiv: false, kontoId: null, vonKontoId: null };
  const waehlbar = sortiereKonten(konten.filter((k) => !k.archiviert || k.id === e.kontoId || k.id === e.vonKontoId));
  const optionen = [{ wert: '', text: 'Bitte wählen …' }, ...waehlbar.map((k) => ({ wert: k.id, text: k.name }))];
  const aktiv = h('input', { type: 'checkbox', checked: Boolean(e.aktiv) });
  const konto = auswahl({ label: 'Ausgaben auf Konto (z. B. PayPal)', optionen, wert: e.kontoId ?? '' });
  const von = auswahl({ label: 'Ausgleichen von Konto', optionen, wert: e.vonKontoId ?? '' });
  const fehler = h('p', { class: 'dialog-fehler', role: 'alert' });
  return h('section', { class: 'bereich', 'aria-labelledby': 'titel-ausgleich' },
    h('h2', { id: 'titel-ausgleich' }, 'Ausgaben automatisch ausgleichen'),
    h('p', { class: 'hinweis erklaerung' },
      'Für ein Konto wie PayPal, das selbst kein Geld hat: Jede neue Ausgabe darauf bekommt eine Umbuchung in gleicher Höhe '
      + 'vom gewählten Konto (gleiches Datum). Die Umbuchung zählt gegen das Budget der Kategorie auf diesem Konto – außer bei '
      + 'Projekt-Ausgaben und Auslagen. Im Buchungsdialog steht dafür ein Häkchen; die Umbuchung folgt ihrer Ausgabe beim Ändern '
      + 'und Löschen. Bisherige Buchungen bleiben unverändert.'),
    h('label', { class: 'schalter feld-schalter' }, aktiv, 'Ausgleich eingeschaltet'),
    h('div', { class: 'feld-paar' }, konto.feld, von.feld),
    fehler,
    h('div', { class: 'knopfreihe' }, h('button', {
      type: 'button',
      class: 'knopf',
      onclick: async () => {
        try {
          if (aktiv.checked && (!konto.select.value || !von.select.value)) throw new Error('Bitte beide Konten wählen.');
          if (aktiv.checked && konto.select.value === von.select.value) throw new Error('Bitte zwei verschiedene Konten wählen.');
          await db.speichere('einstellungen', { ...e, id: 'ausgleich', aktiv: aktiv.checked, kontoId: konto.select.value || null,
            vonKontoId: von.select.value || null, geaendertAm: jetzt() });
          fehler.textContent = '';
          toast(aktiv.checked ? 'Ausgleich eingeschaltet' : 'Ausgleich ausgeschaltet');
        } catch (err) {
          fehler.textContent = err.message;
        }
      },
    }, 'Speichern')),
  );
}

/* ========================= Papierkorb ========================= */

function papierkorbBereich(konten, kategorien, neu) {
  // Umbuchungen nur einmal zeigen (die "ab"-Hälfte)
  // D263: Teile einer aufgeteilten Buchung als ein Eintrag
  const geloescht = zusammenfassen(buchungen.filter((b) => b.geloeschtAm && b.richtung !== 'zu'))
    .sort((a, b) => b.geloeschtAm.localeCompare(a.geloeschtAm));
  const kontoNach = new Map(konten.map((k) => [k.id, k]));
  const kat = new Map(kategorien.map((k) => [k.id, k]));

  const relevantWeg = relevantListe
    .filter((x) => x.geloeschtAm)
    .sort((a, b) => b.geloeschtAm.localeCompare(a.geloeschtAm));
  const anzahl = geloescht.length + relevantWeg.length;

  const beschreibung = (b) => {
    // D228: Konten als Etikett
    if (b.art === 'umbuchung') return ['Umbuchung ', kontoEtikett(kontoNach.get(b.kontoId)), ' → ', kontoEtikett(kontoNach.get(b.gegenkontoId))];
    const unter = kat.get(b.kategorieId);
    const name = b.teile?.length > 1 ? `✂ ${b.teile.map((t) => kat.get(t.kategorieId)?.name ?? '?').join(' + ')}` : unter?.name; // D263
    return [`${name ?? 'Unbekannte Kategorie'} · `, kontoEtikett(kontoNach.get(b.kontoId))];
  };

  return h('section', { class: 'bereich', 'aria-labelledby': 'titel-papierkorb' },
    h('div', { class: 'bereich-kopf' },
      h('h2', { id: 'titel-papierkorb' }, `Papierkorb (${anzahl})`),
      anzahl > 0 && h('button', {
        type: 'button',
        class: 'knopf knopf-gefahr',
        onclick: async () => {
          const ok = await frage({
            titel: 'Papierkorb leeren?',
            text: `${anzahl === 1 ? '1 Eintrag wird' : `${anzahl} Einträge werden`} endgültig gelöscht.`,
            jaText: 'Endgültig löschen',
            gefahr: true,
          });
          if (!ok) return;
          await belegeEntfernen(buchungen.filter((b) => b.geloeschtAm));
          await endgueltigLoeschen(buchungen.filter((b) => b.geloeschtAm));
          await belegeEntfernen(relevantWeg);
          await db.loesche('relevant', relevantWeg.map((x) => x.id));
          toast('Papierkorb geleert');
          neu();
        },
      }, 'Leeren'),
    ),
    anzahl === 0 && h('p', { class: 'leer' }, 'Der Papierkorb ist leer. Gelöschte Buchungen landen zuerst hier.'),
    geloescht.length > 0 && h('ul', { class: 'liste' }, geloescht.map((b) => {
        const wirkung = b.art === 'umbuchung' ? b.betragCent : wirkungCent(b);
        return h('li', { class: 'zeile' },
          h('div', {},
            h('div', { class: 'zeile-titel' }, beschreibung(b)),
            h('div', { class: 'zeile-info' }, `${formatDatum(b.datum)}${b.notiz ? ` · ${b.notiz}` : ''}`)),
          h('div', { class: 'zeile-betrag' + (wirkung < 0 ? ' negativ' : '') }, formatEuro(wirkung)),
          h('div', { class: 'zeile-aktionen' },
            knopf('Wiederherstellen', async () => {
              await wiederherstellen(gruppeVon(b, buchungen));
              toast('Buchung wiederhergestellt');
              neu();
            }),
            knopf('Endgültig löschen', async () => {
              const ok = await frage({ titel: 'Endgültig löschen?', text: 'Die Buchung kann danach nicht wiederhergestellt werden.', jaText: 'Endgültig löschen', gefahr: true });
              if (!ok) return;
              await belegeEntfernen(gruppeVon(b, buchungen));
              await endgueltigLoeschen(gruppeVon(b, buchungen));
              toast('Buchung endgültig gelöscht');
              neu();
            }, 'knopf-gefahr')));
      })),
    relevantWeg.length > 0 && h('div', { class: 'tag-kopf' }, h('span', {}, 'Relevante Ausgaben')),
    relevantWeg.length > 0 && h('ul', { class: 'liste' }, relevantWeg.map((x) => h('li', { class: 'zeile' },
      h('div', {},
        h('div', { class: 'zeile-titel' }, x.partner || x.notiz || 'Relevante Ausgabe'),
        h('div', { class: 'zeile-info' }, [formatDatum(x.datum), x.gruppe, x.partner && x.notiz].filter(Boolean).join(' · '))),
      h('div', { class: 'zeile-betrag negativ' }, formatEuro(-x.betragCent)),
      h('div', { class: 'zeile-aktionen' },
        knopf('Wiederherstellen', async () => {
          await db.speichere('relevant', { ...x, geloeschtAm: null, geaendertAm: jetzt() });
          toast('Wiederhergestellt');
          neu();
        }),
        knopf('Endgültig löschen', async () => {
          const ok = await frage({ titel: 'Endgültig löschen?', text: 'Der Eintrag kann danach nicht wiederhergestellt werden.', jaText: 'Endgültig löschen', gefahr: true });
          if (!ok) return;
          await belegeEntfernen([x]);
          await db.loesche('relevant', x.id);
          toast('Endgültig gelöscht');
          neu();
        }, 'knopf-gefahr'))))),
  );
}

/* ========================= Testdaten ========================= */

function testdatenBereich(konten, kategorien, neu) {
  const vorhanden = hatTestdaten(konten, kategorien, buchungen, ...testAnnahmen);
  return h('section', { class: 'bereich', 'aria-labelledby': 'titel-testdaten' },
    h('h2', { id: 'titel-testdaten' }, 'Testdaten'),
    h('p', { class: 'hinweis erklaerung' },
      'Erfundene Beispielkonten, -kategorien, Buchungen der letzten drei Monate, Budgets und ' +
      'wiederkehrende Buchungen zum Ausprobieren. ' +
      'Konten und Kategorien sind mit „(Test)“ markiert. „Testdaten löschen“ entfernt nur diese ' +
      '(und Buchungen, die an Testkonten hängen) – deine eigenen Einträge bleiben erhalten.'),
    h('div', { class: 'knopfreihe' },
      h('button', {
        type: 'button',
        class: 'knopf',
        disabled: vorhanden,
        onclick: async () => {
          const geladen = await ladeTestdaten();
          toast(geladen ? 'Testdaten geladen' : 'Testdaten sind schon geladen');
          neu();
        },
      }, 'Testdaten laden'),
      h('button', {
        type: 'button',
        class: 'knopf knopf-gefahr',
        disabled: !vorhanden,
        onclick: async () => {
          const ok = await frage({ titel: 'Testdaten löschen?', text: 'Alle mit „(Test)“ markierten Konten und Kategorien und alle Buchungen darauf werden endgültig entfernt.', jaText: 'Löschen', gefahr: true });
          if (!ok) return;
          const anzahl = await loescheTestdaten();
          toast(`Testdaten gelöscht (${anzahl.konten} Konten, ${anzahl.kategorien} Kategorien, ${anzahl.buchungen} Buchungen, ` +
            `${anzahl.budgets} Budgets, ${anzahl.wiederkehrend} wiederkehrende/geplante)`);
          neu();
        },
      }, 'Testdaten löschen'),
    ),
  );
}

/** D177: Schriftgröße je Gerät (klein / normal / groß) – wirkt sofort */
function darstellungBereich() {
  const aktuell = document.documentElement.getAttribute('data-schrift') ?? 'normal';
  const wahl = optionsGruppe({
    label: 'Schriftgröße auf diesem Gerät',
    optionen: [{ wert: 'klein', text: 'Klein' }, { wert: 'normal', text: 'Normal' }, { wert: 'gross', text: 'Groß' }],
    wert: aktuell,
  });
  wahl.feld.addEventListener('change', () => {
    const g = wahl.wert();
    if (g === 'normal') document.documentElement.removeAttribute('data-schrift');
    else document.documentElement.setAttribute('data-schrift', g);
    geraet.schreib('schrift', g);
  });
  return h('section', { class: 'bereich', 'aria-labelledby': 'titel-darstellung' },
    h('h2', { id: 'titel-darstellung' }, 'Darstellung'),
    wahl.feld,
    h('p', { class: 'hinweis' }, 'Gilt nur für dieses Gerät – Handy und PC lassen sich getrennt einstellen. Hell/Dunkel schaltest du oben rechts um.'));
}

function infoBereich() {
  return h('section', { class: 'bereich', 'aria-labelledby': 'titel-info' },
    h('h2', { id: 'titel-info' }, 'Über die Daten'),
    h('p', { class: 'hinweis erklaerung' },
      'Deine Daten liegen in diesem Browser auf diesem Gerät und – wenn verbunden – in deinem Google Drive. ' +
      'Der Programmcode enthält keine Finanzdaten und keine Zugangsdaten.'),
    h('p', { class: 'hinweis' }, `Datenmodell-Version: ${DATENMODELL_VERSION}`),
  );
}
