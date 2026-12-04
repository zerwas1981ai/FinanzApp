// Bereich "Relevante Ausgaben" im Tab "Projekte" (D74, Umschalter D153).
// Eigene Einträge (auch weit zurück) plus echte Ausgaben mit Häkchen "Relevante Ausgabe".
// Eigene Einträge zählen nirgends mit (kein Konto, kein Budget, keine Prognose).

import { h } from '../dom.js';
import * as db from '../db.js';
import { formatEuro, formatDatum, parseEuro, centZuEingabe, heuteIso } from '../format.js';
import { dialog, toast, eingabe, auswahl, optionsGruppe, datenGeaendert, herunterladen, merkeScroll, kontoEtikett } from '../ui.js';
import { relevantAlsCsv } from '../export.js';
import {
  baueRelevant, relevanteZeilen, gruppenListe, filtereGruppe, nachJahren, OHNE_GRUPPE, benenneBelege,
} from '../relevant.js';
import { belegeFeld, zeigeBeleg } from './belege.js';
import { oeffneBuchungsdialog, partnerFeld, fuelleKategorien, gruppeFeld } from './buchung-dialog.js';
import { ladeArchive } from './alle-buchungen.js';

// Ansicht merken, solange die App offen ist
const ansicht = { gruppe: '', offen: null }; // offen: Set der aufgeklappten Jahre (null = neuestes Jahr)

/**
 * Der Block für die Projekte-Seite.
 * daten: braucht konten, kategorien, buchungen, relevant, archive
 */
export async function relevantBereich(daten) {
  const { geladen, fehlend } = await ladeArchive(daten.archive ?? [], false);
  const archivBuchungen = geladen.flatMap(({ eintrag, inhalt }) => inhalt.buchungen.map((b) => ({ ...b, archivJahr: eintrag.jahr })));
  const alleZeilen = relevanteZeilen({ relevant: daten.relevant, buchungen: daten.buchungen, archivBuchungen });
  const gruppen = gruppenListe(alleZeilen);
  if (ansicht.gruppe && ansicht.gruppe !== OHNE_GRUPPE && !gruppen.some((g) => g.toLocaleLowerCase('de') === ansicht.gruppe.toLocaleLowerCase('de'))) ansicht.gruppe = '';
  const zeilen = filtereGruppe(alleZeilen, ansicht.gruppe);
  const jahre = nachJahren(zeilen);
  const gesamt = zeilen.reduce((s, z) => s + z.betragCent, 0);

  const bereich = h('section', { class: 'bereich relevant', 'aria-labelledby': 'titel-relevant' });
  const neu = async () => bereich.replaceWith(await relevantBereich(daten));

  const chip = (wert, text) => h('button', {
    type: 'button',
    class: 'chip',
    'aria-pressed': String(ansicht.gruppe === wert),
    onclick: () => { ansicht.gruppe = wert; neu(); },
  }, text);
  const gruppenWahl = gruppen.length > 0 && merkeScroll(h('div', { class: 'chips', role: 'group', 'aria-label': 'Gruppe' },
    chip('', 'Alle'), gruppen.map((g) => chip(g, g)), alleZeilen.some((z) => !z.gruppe) && chip(OHNE_GRUPPE, 'Ohne Gruppe')), 'relevant-gruppen'); // D171

  const offen = ansicht.offen ?? new Set(jahre.slice(0, 1).map((j) => j.jahr));
  const jahrBlock = (j) => {
    const d = h('details', { class: 'relevant-jahr', open: offen.has(j.jahr) },
      h('summary', {},
        h('span', { class: 'relevant-jahr-name' }, String(j.jahr)),
        h('span', { class: 'klein' }, j.zeilen.length === 1 ? '1 Ausgabe' : `${j.zeilen.length} Ausgaben`),
        h('span', { class: 'betrag' }, formatEuro(-j.summeCent))),
      tabelle(j.zeilen, daten));
    d.addEventListener('toggle', () => {
      ansicht.offen ??= new Set(offen);
      if (d.open) ansicht.offen.add(j.jahr);
      else ansicht.offen.delete(j.jahr);
    });
    return d;
  };

  bereich.append(...[
    h('div', { class: 'bereich-kopf' },
      h('h2', { id: 'titel-relevant' }, 'Relevante Ausgaben'),
      h('div', { class: 'knopfreihe' },
        zeilen.length > 0 && h('button', { type: 'button', class: 'knopf', onclick: () => listenDialog(zeilen, jahre, daten) }, 'Liste'),
        h('button', { type: 'button', class: 'knopf knopf-primaer', onclick: () => relevantDialog(null, daten) }, '+ Ausgabe'))), // D161
    h('p', { class: 'hinweis erklaerung' },
      'Sammle hier Ausgaben, die dir wichtig sind – auch aus früheren Jahren. Eigene Einträge zählen in keinem Konto, ' +
      'Budget und nicht in der Prognose. Echte Buchungen erscheinen hier, wenn du im Buchungsdialog „Relevante Ausgabe“ ' +
      'anhakst. Belege liegen in Google Drive zusätzlich im Ordner „Relevante Ausgaben“.'),
    fehlend.length > 0 && h('p', { class: 'hinweis warn-text' },
      `Archivierte Jahre ${fehlend.join(', ')} sind auf diesem Gerät noch nicht geladen – markierte Buchungen daraus fehlen. ` +
      'Unter „Auswertungen“ lassen sie sich aus Google Drive laden.'),
    gruppenWahl,
    alleZeilen.length === 0
      ? h('p', { class: 'leer' }, 'Noch keine relevanten Ausgaben.')
      : h('div', { class: 'relevant-gesamt' },
        h('span', { class: 'klein' }, `${zeilen.length === 1 ? '1 Ausgabe' : `${zeilen.length} Ausgaben`}${ansicht.gruppe ? ' in dieser Gruppe' : ''}`),
        h('span', { class: 'betrag stark' }, `Gesamt ${formatEuro(-gesamt)}`)),
    ...jahre.map(jahrBlock),
  ].filter(Boolean));
  return bereich;
}

/**
 * D144: Liste der relevanten Ausgaben – ein Jahr oder alle Jahre (Gesamtliste), als Druckansicht
 * (über „Drucken → Als PDF speichern“) oder als CSV für Excel. Der Gruppenfilter gilt mit.
 */
function listenDialog(zeilen, jahre, daten) {
  const zeitraum = auswahl({
    label: 'Zeitraum',
    optionen: [{ wert: '', text: 'Alle Jahre (Gesamtliste)' }, ...jahre.map((j) => ({ wert: String(j.jahr), text: String(j.jahr) }))],
    wert: '',
  });
  const format = optionsGruppe({
    label: 'Format',
    optionen: [{ wert: 'druck', text: 'Druckansicht / PDF' }, { wert: 'csv', text: 'CSV (Excel)' }],
    wert: 'druck',
  });
  dialog({
    titel: 'Liste der relevanten Ausgaben',
    inhalt: [
      zeitraum.feld,
      format.feld,
      ansicht.gruppe && h('p', { class: 'hinweis' }, `Nur Gruppe „${ansicht.gruppe === OHNE_GRUPPE ? 'Ohne Gruppe' : ansicht.gruppe}“ (wie oben gewählt).`),
      h('p', { class: 'hinweis' }, 'Druckansicht: im Druckfenster „Als PDF speichern“ wählen.'),
    ].filter(Boolean),
    speichernText: 'Erstellen',
    onSpeichern: () => {
      const jahr = zeitraum.select.value;
      const auswahlZeilen = jahr ? zeilen.filter((z) => z.datum.startsWith(jahr)) : zeilen;
      const teil = jahr || 'gesamt';
      if (format.wert() === 'csv') {
        herunterladen(relevantAlsCsv(auswahlZeilen, daten), `finanzen-relevante-ausgaben-${teil}-${heuteIso()}.csv`, 'text/csv;charset=utf-8');
      } else {
        // erst nach dem Schließen des Dialogs drucken, sonst erscheint er mit im Druck
        setTimeout(() => drucke(auswahlZeilen, jahr, daten), 50);
      }
    },
  });
}

/** Druckansicht: eigener Bereich, der nur beim Drucken sichtbar ist (CSS @media print) */
function drucke(zeilen, jahr, daten) {
  const kat = new Map(daten.kategorien.map((k) => [k.id, k]));
  const kontoNach = new Map(daten.konten.map((k) => [k.id, k]));
  const gruppenText = ansicht.gruppe ? ` · Gruppe ${ansicht.gruppe === OHNE_GRUPPE ? '„Ohne Gruppe“' : `„${ansicht.gruppe}“`}` : '';
  const jahresBlock = (j) => h('section', { class: 'druck-jahr' },
    h('h2', {}, String(j.jahr)),
    h('table', {},
      h('thead', {}, h('tr', {}, ['Datum', 'Empfänger', 'Kategorie', 'Notiz', 'Herkunft', 'Belege', 'Betrag'].map((t) => h('th', {}, t)))),
      h('tbody', {}, [...j.zeilen].reverse().map((z) => {
        const unter = kat.get(z.kategorieId);
        return h('tr', {},
          h('td', {}, formatDatum(z.datum)),
          h('td', {}, z.partner || '–'),
          h('td', {}, unter ? [kat.get(unter.elternId)?.name, unter.name].filter(Boolean).join(' › ') : ''),
          h('td', {}, z.notiz),
          h('td', {}, z.quelle === 'buchung' ? kontoEtikett(kontoNach.get(z.kontoId), { ersatz: 'Buchung' }) : 'Eigener Eintrag'),
          h('td', {}, (z.belege ?? []).map((b) => b.name).join(', ')),
          h('td', { class: 'zahl' }, formatEuro(z.betragCent)));
      })),
      h('tfoot', {}, h('tr', {}, h('td', { colspan: 6 }, `Summe ${j.jahr}`), h('td', { class: 'zahl' }, formatEuro(j.summeCent))))));
  const jahresListe = nachJahren(zeilen).reverse(); // ältestes Jahr zuerst
  const gesamt = zeilen.reduce((s, z) => s + z.betragCent, 0);
  const bereich = h('div', { id: 'druckbereich', class: 'druck-relevant' },
    h('h1', {}, `Relevante Ausgaben ${jahr || 'gesamt'}`),
    h('p', {}, `Stand ${formatDatum(heuteIso())} · ${zeilen.length === 1 ? '1 Ausgabe' : `${zeilen.length} Ausgaben`}${gruppenText}`),
    ...jahresListe.map(jahresBlock),
    !jahr && jahresListe.length > 1 && h('p', { class: 'druck-gesamt' }, `Gesamtsumme ${formatEuro(gesamt)}`));
  document.getElementById('druckbereich')?.remove();
  document.body.append(bereich);
  const weg = () => { bereich.remove(); window.removeEventListener('afterprint', weg); };
  window.addEventListener('afterprint', weg);
  window.print();
}

/** Tabelle eines Jahres – aufgebaut wie "Alle Buchungen" (am Handy zweizeilig).
 *  Ganz rechts eine eigene Spalte "Beleg": antippen öffnet den Beleg direkt (D101). */
function tabelle(zeilen, daten) {
  const kat = new Map(daten.kategorien.map((k) => [k.id, k]));
  const kontoNach = new Map(daten.konten.map((k) => [k.id, k]));
  const kopf = h('div', { class: 'btab-kopf', role: 'row', 'aria-hidden': 'true' },
    [['datum', 'Datum'], ['partner', 'Empfänger'], ['kategorie', 'Kategorie'], ['notiz', 'Notiz'], ['betrag', 'Betrag'], ['beleg', 'Beleg']]
      .map(([feld, text]) => h('span', { class: `btab-sort btab-fest btab-${feld}` }, text)));

  const zeile = (z) => {
    const unter = kat.get(z.kategorieId);
    const katText = unter ? [kat.get(unter.elternId)?.name, unter.name].filter(Boolean).join(' › ') : '';
    return h('li', { role: 'row', class: 'relevant-zeile' },
      h('button', {
        type: 'button',
        class: 'btab-zeile',
        onclick: () => {
          if (z.archivJahr) toast(`Archiv ${z.archivJahr}: nur lesen. Zum Ändern das Jahr in den Stammdaten zurückholen.`);
          else if (z.quelle === 'buchung') oeffneBuchungsdialog(z.ref);
          else relevantDialog(z.ref, daten);
        },
      },
      h('span', { class: 'btab-zelle btab-partner' },
        z.partner
          ? h('span', { class: 'btab-partner-name' }, z.partner)
          : [h('span', { class: 'nur-breit gedaempft' }, '–'), h('span', { class: 'nur-schmal btab-partner-name' }, unter?.name ?? z.notiz ?? 'Ausgabe')],
        z.quelle === 'buchung' && (kontoNach.get(z.kontoId)?.farbe // D228: mit Konto-Farbe als Etikett, sonst wie bisher
          ? h('span', { class: 'marke-konto', title: 'Echte Buchung von diesem Konto' }, kontoEtikett(kontoNach.get(z.kontoId)))
          : h('span', { class: 'marke marke-projekt', title: 'Echte Buchung von diesem Konto' }, kontoNach.get(z.kontoId)?.name ?? 'Buchung')),
        z.archivJahr && h('span', { class: 'marke' }, 'Archiv')),
      h('span', { class: 'btab-unter' },
        h('span', { class: 'btab-zelle btab-datum' }, formatDatum(z.datum)),
        h('span', { class: 'btab-zelle btab-kategorie', title: katText || null }, katText),
        h('span', { class: 'btab-zelle btab-notiz', title: z.notiz || null }, z.notiz)),
      h('span', { class: 'btab-zelle btab-betrag betrag' }, formatEuro(-z.betragCent))),
      belegZelle(z));
  };

  return h('div', { class: 'btab', role: 'table', 'aria-label': 'Relevante Ausgaben' },
    kopf,
    h('ul', { class: 'btab-liste', role: 'rowgroup' }, zeilen.map(zeile)));
}

/** Spalte "Beleg": ohne Beleg ein Strich, mit einem Beleg direkt öffnen, mit mehreren erst auswählen (D101) */
function belegZelle(z) {
  const belege = z.belege ?? [];
  if (belege.length === 0) {
    return h('span', { class: 'relevant-beleg ohne', role: 'cell', title: 'Kein Beleg', 'aria-label': 'Kein Beleg' }, '–');
  }
  const anzahl = belege.length;
  return h('span', { class: 'relevant-beleg', role: 'cell' },
    h('button', {
      type: 'button',
      class: 'beleg-knopf',
      title: anzahl === 1 ? `Beleg ansehen: ${belege[0].name}` : `${anzahl} Belege ansehen`,
      'aria-label': anzahl === 1 ? `Beleg ansehen: ${belege[0].name}` : `${anzahl} Belege ansehen`,
      onclick: () => (anzahl === 1 ? zeigeBeleg(belege[0]) : belegAuswahl(belege)),
    }, '📎', anzahl > 1 && h('span', { class: 'beleg-anzahl' }, String(anzahl))));
}

/** Mehrere Belege: kleine Liste, jeder einzeln zum Ansehen */
function belegAuswahl(belege) {
  dialog({
    titel: `${belege.length} Belege`,
    inhalt: [h('ul', { class: 'belege-liste' }, belege.map((b) => h('li', {},
      h('span', { class: 'beleg-name', title: b.name }, b.mime === 'application/pdf' ? '📄 ' : '🖼 ', b.name),
      h('button', { type: 'button', class: 'knopf knopf-klein', onclick: () => zeigeBeleg(b) }, 'Ansehen'))))],
    speichernText: 'Schließen',
    abbrechenText: null,
  });
}

/* =========================== Dialog =========================== */

/** Eigene relevante Ausgabe erfassen oder bearbeiten – aufgebaut wie der Buchungsdialog */
export function relevantDialog(e, daten) {
  const betrag = eingabe({
    label: 'Betrag in €',
    inputmode: 'decimal',
    placeholder: '0,00',
    value: e ? centZuEingabe(e.betragCent) : '',
    autofocus: true,
    class: 'eingabe-betrag',
  });
  const partner = partnerFeld([...daten.buchungen, ...daten.relevant], e?.partner ?? '', 'ausgabe');
  const kategorie = auswahl({ label: 'Kategorie (optional)', optionen: [] });
  fuelleKategorien(kategorie.select, daten.kategorien, 'ausgabe', e?.kategorieId ?? '');
  if (kategorie.select.options[0]) kategorie.select.options[0].textContent = 'Ohne Kategorie';
  const datum = eingabe({ label: 'Datum', type: 'date', value: e?.datum ?? heuteIso(), min: '1990-01-01' });
  const gruppen = gruppenListe(relevanteZeilen({ relevant: daten.relevant, buchungen: daten.buchungen }));
  const gruppe = gruppeFeld(gruppen, e?.gruppe ?? '');
  // D142: Notiz ist Pflicht und benennt den Beleg („JJJJ-MM-TT Notiz“)
  const notiz = eingabe({ label: 'Notiz (Pflicht – benennt den Beleg)', maxlength: 200, value: e?.notiz ?? '', placeholder: 'z. B. Einbauküche, Garantie bis 2030' });
  const belege = belegeFeld(e?.belege ?? [], () => [
    datum.input.value,
    notiz.input.value.trim() || 'Relevante Ausgabe',
  ].filter(Boolean).join(' '));

  dialog({
    titel: e ? 'Relevante Ausgabe bearbeiten' : 'Neue relevante Ausgabe',
    inhalt: [
      h('p', { class: 'hinweis' }, 'Zählt in keinem Konto, Budget und nicht in der Prognose.'),
      betrag.feld, partner.feld, kategorie.feld, datum.feld, gruppe.feld, notiz.feld, belege.feld,
    ],
    speichernText: e ? 'Speichern' : 'Erfassen',
    zusatz: e && {
      text: 'In den Papierkorb',
      variante: 'knopf-gefahr',
      onclick: async (d) => {
        const zeit = new Date().toISOString();
        await db.speichere('relevant', { ...e, geloeschtAm: zeit, geaendertAm: zeit });
        d.close();
        // D176: „Rückgängig“ direkt in der Meldung
        toast('In den Papierkorb gelegt', {
          aktion: 'Rückgängig',
          beiAktion: async () => {
            await db.speichere('relevant', { ...e, geloeschtAm: null, geaendertAm: new Date().toISOString() });
            toast('Wiederhergestellt');
            datenGeaendert();
          },
        });
        datenGeaendert();
      },
    },
    onSpeichern: async () => {
      if (notiz.input.value.trim()) belege.umbenennen((l) => benenneBelege(l, datum.input.value, notiz.input.value));
      const eintrag = baueRelevant({
        betragCent: parseEuro(betrag.input.value, 'Betrag'),
        datum: datum.input.value,
        partner: partner.input.value,
        kategorieId: kategorie.select.value,
        notiz: notiz.input.value,
        gruppe: gruppe.input.value,
        belege: belege.liste(),
      }, { alt: e });
      await db.speichere('relevant', eintrag);
      await belege.uebernehme(); // neue Dateien ablegen, entfernte vormerken
      toast(e ? 'Gespeichert' : 'Relevante Ausgabe erfasst');
      datenGeaendert();
    },
  });
}
