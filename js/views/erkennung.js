// Ruhige Hinweise oben in der Übersicht: erkannte wiederkehrende Zahlungen (D182), Preisänderung (D203),
// Monatsabschluss (D206) und Jahreswechsel-Check (D239). Die App schlägt nur vor; geändert wird erst nach einem Klick.

import { h } from '../dom.js';
import * as db from '../db.js';
import { formatEuro, formatDatum } from '../format.js';
import { klappBereich, toast, datenGeaendert, beimEinstieg, frage } from '../ui.js';
import { wiederkehrendDialog } from './annahmen.js';
import { mitWertAenderung } from '../erkennung.js';
import { annahmeTitel } from '../prognose.js';
import { formatMonat } from '../format.js';
import { hakenUmschalten, alsErledigt, wiederOeffnen } from '../checkliste.js';

let erkanntOffen = false;
let jahreswechselOffen = false;
let preisOffen = false;
let abschlussOffen = false;

/** D203: abgelehnte Preisänderungen („id|betrag“) */
export const abgelehntePreise = (einstellungen = []) => einstellungen.find((e) => e.id === 'erkennung')?.preisAbgelehnt ?? [];

/** Abgelehnte Vorschläge (Schlüssel „art|empfänger“), über Drive abgeglichen (einstellungen, id 'erkennung') */
export const abgelehnteVorschlaege = (einstellungen = []) => einstellungen.find((e) => e.id === 'erkennung')?.abgelehnt ?? [];

/** Erster Termin: der nächste Monat nach der letzten Buchung, gleicher Tag (am Monatsende gekürzt) */
function naechsterTermin(letzte, tag) {
  const j = Number(letzte.slice(0, 4));
  const m = Number(letzte.slice(5, 7));
  const nj = m === 12 ? j + 1 : j;
  const nm = m === 12 ? 1 : m + 1;
  const letzter = new Date(Date.UTC(nj, nm, 0)).getUTCDate();
  return `${nj}-${String(nm).padStart(2, '0')}-${String(Math.min(tag, letzter)).padStart(2, '0')}`;
}

/** D182: „Wiederkehrende Zahlung erkannt“ – daten braucht konten, kategorien, buchungen, vertraege, einstellungen */
export function erkanntBereich(vorschlaege, daten) {
  if (!vorschlaege.length) return null;
  const namen = vorschlaege.map((v) => v.partner).join(', ');
  return klappBereich({
    klasse: 'hinweise-klapp',
    titel: `${vorschlaege.length === 1 ? 'Wiederkehrende Zahlung erkannt' : `${vorschlaege.length} wiederkehrende Zahlungen erkannt`}`,
    unter: namen,
    offen: erkanntOffen,
    beiWechsel: (o) => { erkanntOffen = o; },
  }, h('div', { class: 'hinweiskarten' }, vorschlaege.map((v) => {
    const artText = v.art === 'einnahme' ? 'Einnahme' : 'Ausgabe';
    const ablehnen = async () => {
      const alt = (await db.hole('einstellungen', 'erkennung')) ?? { id: 'erkennung', abgelehnt: [] };
      await db.speichere('einstellungen', { ...alt, abgelehnt: [...new Set([...(alt.abgelehnt ?? []), v.schluessel])], geaendertAm: new Date().toISOString() });
      toast(`${v.partner}: kein Vorschlag mehr`);
      datenGeaendert();
    };
    return h('section', { class: 'bereich hinweiskarte', 'aria-label': `Erkannt: ${v.partner}` },
      h('h2', {}, h('span', { class: 'klein' }, 'Erkannt · '), v.partner),
      h('p', {}, `Seit ${v.monate} Monaten jeden Monat etwa ${formatEuro(v.betragCent)} (zuletzt am ${formatDatum(v.letzte)}). ` +
        `Als wiederkehrende ${artText} anlegen? Dann rechnet die Prognose damit.`),
      h('div', { class: 'hinweis-aktionen' },
        h('button', {
          type: 'button', class: 'knopf knopf-primaer',
          onclick: () => wiederkehrendDialog(null, daten, {
            art: v.art, kontoId: v.kontoId, kategorieId: v.kategorieId, partner: v.partner, betragCent: v.betragCent,
            intervall: 'monatlich', start: naechsterTermin(v.letzte, v.tag), tagRegel: 'datum',
            titel: 'Als wiederkehrende Buchung anlegen',
          }),
        }, 'Anlegen …'),
        h('button', { type: 'button', class: 'knopf', onclick: ablehnen }, 'Nicht wiederkehrend')));
  })));
}

/**
 * D183/D186: Marke „↑ hoch“ an einer ungewöhnlich hohen Ausgabe. Antippen fragt „Betrag stimmt?“ und merkt sich
 * den bestätigten Betrag an der Buchung (hochOkCent) – ändert sich der Betrag später, erscheint die Marke wieder.
 */
export function hochMarke(b, schnitt) {
  if (schnitt == null) return null;
  const bestaetigen = async (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (b.archivJahr) { toast(`Archiv ${b.archivJahr}: nur lesen.`); return; }
    const ok = await frage({
      titel: 'Betrag bestätigen',
      text: [`${formatEuro(b.betragCent)} am ${formatDatum(b.datum)}${b.partner ? ` an ${b.partner.trim()}` : ''} ist höher als sonst (Ø ${formatEuro(schnitt)}).`,
        'Stimmt der Betrag? Dann verschwindet die Markierung „↑ hoch“.'],
      jaText: 'Betrag stimmt',
    });
    if (!ok) return;
    const aktuell = (await db.hole('buchungen', b.id)) ?? b;
    // D263: bei einer aufgeteilten Buchung gilt der Gesamtbetrag (er steht am Hauptteil)
    await db.speichere('buchungen', { ...aktuell, hochOkCent: b.teile ? b.betragCent : aktuell.betragCent, geaendertAm: new Date().toISOString() });
    toast('Betrag bestätigt');
    datenGeaendert();
  };
  return h('span', {
    class: 'marke marke-warn marke-ungewoehnlich', role: 'button', tabindex: '0',
    title: `Ungewöhnlich hoch – sonst Ø ${formatEuro(schnitt)}. Antippen zum Bestätigen.`,
    onclick: bestaetigen,
    onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') bestaetigen(e); },
  }, '↑ hoch');
}

/** D203: „Preisänderung erkannt“ – Betrag einer wiederkehrenden Buchung ab dem nächsten Termin anpassen? */
export function preisBereich(vorschlaege, daten) {
  if (!vorschlaege.length) return null;
  const titelVon = (w) => annahmeTitel(w, daten.kategorien ?? []);
  return klappBereich({
    klasse: 'hinweise-klapp',
    titel: `${vorschlaege.length === 1 ? 'Preisänderung erkannt' : `${vorschlaege.length} Preisänderungen erkannt`}`,
    unter: vorschlaege.map((v) => titelVon(v.w)).join(', '),
    offen: preisOffen,
    beiWechsel: (o) => { preisOffen = o; },
  }, h('div', { class: 'hinweiskarten' }, vorschlaege.map((v) => {
    const uebernehmen = async () => {
      const w = (await db.hole('wiederkehrend', v.w.id)) ?? v.w;
      await db.speichere('wiederkehrend', { ...mitWertAenderung(w, v.ab, v.neuCent), geaendertAm: new Date().toISOString() });
      toast(`${titelVon(w)}: ab ${formatDatum(v.ab)} ${formatEuro(v.neuCent)}`);
      datenGeaendert();
    };
    const ablehnen = async () => {
      const alt = (await db.hole('einstellungen', 'erkennung')) ?? { id: 'erkennung', abgelehnt: [] };
      await db.speichere('einstellungen', { ...alt, preisAbgelehnt: [...new Set([...(alt.preisAbgelehnt ?? []), v.schluessel])], geaendertAm: new Date().toISOString() });
      toast('Betrag bleibt wie geplant');
      datenGeaendert();
    };
    return h('section', { class: 'bereich hinweiskarte', 'aria-label': `Preisänderung ${titelVon(v.w)}` },
      h('h2', {}, h('span', { class: 'klein' }, 'Preisänderung · '), titelVon(v.w)),
      h('p', {}, `Die letzten zwei Zahlungen waren ${formatEuro(v.neuCent)} statt geplant ${formatEuro(v.altCent)}. ` +
        `Ab dem nächsten Termin (${formatDatum(v.ab)}) mit ${formatEuro(v.neuCent)} rechnen? Frühere Termine bleiben unverändert.`),
      h('div', { class: 'hinweis-aktionen' },
        h('button', { type: 'button', class: 'knopf knopf-primaer', onclick: uebernehmen }, 'Übernehmen'),
        h('button', { type: 'button', class: 'knopf', onclick: ablehnen }, 'Nicht ändern')));
  })));
}

/* ---------- Monatsabschluss (D206) und Jahreswechsel-Check (D239): gleich aufgebaute Listen ---------- */

const LISTEN = {
  abschluss: {
    name: (monat) => `Monatsabschluss ${formatMonat(Number(monat.slice(0, 4)), Number(monat.slice(5, 7)))}`,
    offen: () => abschlussOffen, merke: (o) => { abschlussOffen = o; },
  },
  jahreswechsel: {
    name: (jahr) => `Jahreswechsel ${jahr}`,
    offen: () => jahreswechselOffen, merke: (o) => { jahreswechselOffen = o; },
  },
};

/** Gespeicherten Stand einer Liste ändern: aendern(alt, id, zeitraum) → neuer Datensatz */
async function aendereListe(id, zeitraum, aendern, meldung = null) {
  await db.speichere('einstellungen', aendern(await db.hole('einstellungen', id), id, zeitraum));
  if (meldung) toast(meldung);
  datenGeaendert();
}

/** D293: Zeile unten in „Zu erledigen“, solange die Liste erledigt oder ganz abgehakt ist */
export function wiederOeffnenZeile(id, zeitraum) {
  const { name, merke } = LISTEN[id];
  return h('p', { class: 'todo-fuss klein gedaempft' }, `${name(zeitraum)} ist erledigt. `,
    h('button', {
      type: 'button', class: 'link-knopf klein',
      onclick: () => {
        merke(true); // gleich aufgeklappt zeigen
        return aendereListe(id, zeitraum, wiederOeffnen, `${name(zeitraum)} wieder geöffnet`);
      },
    }, 'Wieder öffnen'));
}

/**
 * Liste mit Prüfpunkten. Was die App selbst erkennt, ist abgehakt; jeden offenen Punkt kann man von Hand
 * abhaken und das wieder zurücknehmen (D294). aktionen: { [punkt-id]: { text, beiKlick(punkt) } } – Knopf am offenen Punkt.
 */
function listenBereich(id, zeitraum, punkte, aktionen) {
  if (punkte.every((p) => p.ok)) return null;
  const { name, offen, merke } = LISTEN[id];
  const titel = name(zeitraum);
  const umschalten = (p) => aendereListe(id, zeitraum, (alt) => hakenUmschalten(alt, id, zeitraum, p.id));
  const link = (text, beiKlick, label = null) => [' ', h('button', { type: 'button', class: 'link-knopf klein', 'aria-label': label, onclick: beiKlick }, text)];
  return klappBereich({
    klasse: 'hinweise-klapp',
    titel,
    unter: `${punkte.filter((p) => p.ok).length} von ${punkte.length} erledigt`,
    offen: offen(),
    beiWechsel: merke,
  }, h('section', { class: 'bereich hinweiskarte', 'aria-label': titel },
    h('ul', { class: 'abschluss-liste' }, punkte.map((p) => h('li', { class: p.ok ? 'ok' : 'offen' },
      h('span', { class: 'abschluss-haken', 'aria-hidden': 'true' }, p.ok ? '✓' : '○'),
      h('span', {}, h('strong', {}, p.titel),
        !p.ok && p.text && h('span', { class: 'klein gedaempft' }, ` – ${p.text}`),
        p.vonHand && h('span', { class: 'klein gedaempft' }, ' – von Hand abgehakt'),
        !p.ok && aktionen[p.id] && link(aktionen[p.id].text, () => aktionen[p.id].beiKlick(p)),
        !p.ok && link('Abhaken', () => umschalten(p), `${p.titel}: abhaken`),
        p.vonHand && link('Zurücknehmen', () => umschalten(p), `${p.titel}: Haken zurücknehmen`))))),
    h('div', { class: 'hinweis-aktionen' },
      h('button', { type: 'button', class: 'knopf', onclick: () => aendereListe(id, zeitraum, alsErledigt, `${titel} erledigt`) }, 'Alles als erledigt markieren'))));
}

/** D206: „Monatsabschluss Oktober · 2 von 4 erledigt“ – erscheint vom 1. bis 10., solange etwas offen ist */
export const abschlussBereich = (monat, punkte, aktionen = {}) => listenBereich('abschluss', monat, punkte, aktionen);

/** D239: Jahreswechsel-Check (15.12.–31.01.); ein Knopf führt je Punkt an die passende Stelle. Ersetzt die Archiv-Erinnerung (D185). */
export function jahreswechselBereich(neuesJahr, punkte) {
  const gehe = (text, tab, speicher, ansicht) => ({ text, beiKlick: () => { beimEinstieg(speicher, ansicht); location.hash = `#${tab}`; } }); // D266
  return listenBereich('jahreswechsel', neuesJahr, punkte, {
    budgets: gehe('Zu den Budgets', 'annahmen', 'ansicht-annahmen', 'budgets'),
    vertraege: gehe('Zu den Verträgen', 'annahmen', 'ansicht-annahmen', 'vertraege'),
    preise: gehe('Zu den Wiederkehrenden', 'annahmen', 'ansicht-annahmen', 'wiederkehrend'),
    archiv: gehe('Zum Archiv', 'stammdaten', 'ansicht-stammdaten', 'daten'),
    sicherung: gehe('Zur Sicherung', 'stammdaten', 'ansicht-stammdaten', 'daten'),
  });
}
