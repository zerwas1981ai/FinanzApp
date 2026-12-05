// D265: Bereich „Finanzierung“ unter Projekte – Schritt 1: Annuitätendarlehen mit Tilgungsplan.
// Je Kredit: Kennzahlen (Restschuld jetzt und am Laufzeitende, Zinsen), Tilgungsplan je Jahr (aufklappbar je Monat)
// und Stände laut Bank mit Abweichung. Die Rate kommt aus verknüpften wiederkehrenden Buchungen – nichts doppelt.
// D269 (Schritt 2): Bauspardarlehen, Klammer „Finanzierung“ (z. B. „Haus“) mit Gesamtsummen, Vorschlag „Ende der Rate“.
// D270 (Schritt 3+4): Bausparvertrag (Ansparen → Darlehen) und Zwischenfinanzierung mit Differenzzahlung.
// D271: vorzeitige Ablösung des Bauspardarlehens mit Restzahlung in der Prognose.
// D276: Zinsen der Zwischenfinanzierung berechnet die App selbst (keine wiederkehrende Buchung mehr).
// D277: Zwischenfinanzierung mit Monatstabelle und Sondertilgungen. D278: wiederkehrende Zahlungen per Suchfeld wählen.
// D279: Reihenfolge per ▲/▼, Umschalter „Bausteine · Belastung“ (monatliche Belastung aller Bausteine).
// D280: Kürzel je Baustein (Spaltenkopf der Belastung). D281: Kürzel bis 10 Zeichen, ▲/▼ vor den Beträgen, Beträge ganz rechts.
// D282: Restschuld und Belastung mit Minus (rot) wie negative Kontostände. D283: im Tilgungsplan auch Rate, Zins, Restschuld.

import { h } from '../dom.js';
import * as db from '../db.js';
import { formatEuro, formatDatum, formatMonat, heuteIso, parseEuro, centZuEingabe } from '../format.js';
import { dialog, frage, toast, eingabe, auswahl, datenGeaendert, kurzLang, bereichsWahl } from '../ui.js';
import { annahmeTitel, betragAm } from '../prognose.js';
import {
  ART_TEXT, tilgungsplan, baueFinanzierung, parseProzent, endeVorschlag, mitEndeDerRate, gruppiere, sparEndeVorschlag, letzteRateFehlt, alteZinszahlungen,
  sortiereBausteine, verschiebeBaustein, belastung,
} from '../finanzierung.js';
import { sortiereKonten } from '../konten.js';

const offen = new Set(); // aufgeklappte Kredite, solange die App offen ist
const offeneJahre = new Set(); // aufgeklappte Jahre im Tilgungsplan ("kreditId|jahr")
const monatText = (m) => formatMonat(Number(m.slice(0, 4)), Number(m.slice(5, 7)));
// Am Handy kurz: „09/2026“
const monatZelle = (m) => [h('span', { class: 'nur-breit' }, monatText(m)), h('span', { class: 'nur-schmal' }, `${m.slice(5, 7)}/${m.slice(0, 4)}`)];
const prozentText = (x) => `${x.toLocaleString('de-DE', { maximumFractionDigits: 3 })} %`;
/** D282: Schuld bzw. Belastung als negativer Betrag (rot); 0 ohne Vorzeichen */
const minus = (cent, attr = {}) => h('strong', { ...attr, class: [attr.class, cent > 0 ? 'negativ' : ''].filter(Boolean).join(' ') }, formatEuro(-cent));
const MONATSNAMEN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/**
 * Der Bereich unter Projekte (D265).
 * daten: braucht finanzierungen, wiederkehrend, buchungen, kategorien
 */
export function finanzierungBereich(daten) {
  const heute = heuteIso();
  const liste = sortiereBausteine(daten.finanzierungen ?? []); // D279: Reihenfolge des Nutzers
  alleBausteine = liste;
  // D279: Umschalter „Bausteine · Belastung“ – beim Betreten ist „Bausteine“ offen (D266)
  const wahl = bereichsWahl('finanzierung-ansicht', [['bausteine', 'Bausteine'], ['belastung', 'Belastung']]);
  // D269: Klammer „Finanzierung“ – benannte Gruppen mit Gesamtsummen, Bausteine ohne Gruppe darunter
  const gruppen = gruppiere(liste, daten, heute);
  const mitNamen = gruppen.some((g) => g.name);
  const gruppenBlock = (g) => {
    const zeile = (f, plan) => (f.art === 'bausparvertrag' ? bausparZeile(f, plan, daten, heute)
      : f.art === 'zwischenfinanzierung' ? zwischenZeile(f, plan, daten, heute) : kreditZeile(f, plan, daten, heute));
    const zeilen = h('ul', { class: 'vertrag-liste' }, g.bausteine.map(({ f, plan }) => h('li', {}, zeile(f, plan))));
    if (!g.name) return mitNamen ? h('div', { class: 'finanzierung-gruppe' }, h('h3', { class: 'finanzierung-gruppe-name' }, 'Ohne Finanzierung'), zeilen) : zeilen;
    return h('div', { class: 'finanzierung-gruppe' },
      // D280/D281: Name links; Belastung des Monats (wie in der Belastungsliste) und Restschuld ganz rechts
      h('div', { class: 'finanzierung-gruppe-kopf' },
        h('strong', { class: 'finanzierung-gruppe-titel' }, g.name),
        h('span', { class: 'finanzierung-gruppe-werte' },
          h('span', {}, `Belastung ${MONATSNAMEN[Number(heute.slice(5, 7)) - 1]} `, minus(g.rateCent)),
          h('span', {}, 'Restschuld heute ', minus(g.restschuldHeuteCent, { class: 'betrag' })))),
      zeilen);
  };
  const kopf = h('div', { class: 'bereich-kopf' },
    h('h2', { id: 'titel-finanzierung' }, 'Finanzierung'),
    h('div', { class: 'knopfreihe' },
      h('button', { type: 'button', class: 'knopf knopf-primaer', onclick: () => kreditDialog(null, daten) }, '+ Baustein')));
  let abschnitt = null;
  const leiste = wahl.leiste(() => abschnitt.replaceWith(finanzierungBereich(daten)));
  if (wahl.aktuell === 'belastung') {
    abschnitt = h('section', { class: 'bereich vertraege finanzierung', 'aria-labelledby': 'titel-finanzierung' },
      kopf, leiste,
      h('p', { class: 'hinweis erklaerung' },
        'Was je Monat für die Bausteine abgeht: Raten, Sparraten, berechnete Zinsen, Sondertilgungen, Differenz- und Restzahlungen – ' +
        'vom laufenden Monat bis zur letzten Zahlung. Zulage und Jahresentgelt laufen nicht über deine Konten und zählen hier nicht.'),
      belastungTabelle(daten, heute));
    return abschnitt;
  }
  abschnitt = h('section', { class: 'bereich vertraege finanzierung', 'aria-labelledby': 'titel-finanzierung' },
    kopf, leiste,
    h('p', { class: 'hinweis erklaerung' },
      'Tilgungsplan für deine Kredite. Ausgangspunkt ist die Restschuld laut Bank (z. B. Jahresauszug). Von dort rechnet die App ' +
      'Monat für Monat weiter: Zins = Restschuld × Sollzins ÷ 12, der Rest der Rate ist Tilgung, Sondertilgungen tilgen ganz. ' +
      'Die Zahlungen kommen aus den verknüpften wiederkehrenden Buchungen – gebuchte mit dem echten Betrag, künftige mit dem geplanten. ' +
      'Trägst du später einen neuen Stand laut Bank ein, zeigt die App die Abweichung und rechnet mit dem Bankwert weiter. ' +
      'Bauspardarlehen laufen, bis sie abbezahlt sind; Jahresentgelt und staatliche Zulage rechnet die App mit ein. ' +
      'Ein Bausparvertrag in der Ansparphase zeigt Guthaben und Zinsen bis zur Zuteilung, danach das Bauspardarlehen. ' +
      'Eine Zwischenfinanzierung übernimmt die Restschuld eines Kredits (nur Zinsen) bis zur Zuteilung; fehlt dann Geld, steht die Differenz als Ausgabe in der Prognose. ' +
      'Mit „Gehört zu Finanzierung“ fasst du Bausteine zusammen, z. B. Kredit und Bausparverträge zu „Haus“. ' +
      'Die Zinssätze sind die einzigen Prozentzahlen in der App: Sie stehen fest im Vertrag (keine Schätzung).'),
    liste.length === 0
      ? h('p', { class: 'leer' }, 'Noch kein Baustein. Lege mit „+ Baustein“ deinen Kredit, ein Bauspardarlehen, einen Bausparvertrag oder eine Zwischenfinanzierung an.')
      : h('div', { class: 'finanzierung-gruppen' }, gruppen.map(gruppenBlock)));
  return abschnitt;
}

/** D279: alle Bausteine in der Reihenfolge des Nutzers (für ▲/▼) */
let alleBausteine = [];

/** D279: ▲/▼ – innerhalb der Finanzierung verschieben; der Klick klappt die Zeile nicht auf */
function reihenfolgeKnoepfe(f) {
  const schiebe = async (e, richtung) => {
    e.preventDefault();
    e.stopPropagation();
    const geaendert = verschiebeBaustein(alleBausteine, f.id, richtung);
    if (!geaendert.length) return;
    await db.speichere('finanzierungen', geaendert);
    datenGeaendert();
  };
  const knopf = (richtung, zeichen, text) => h('button', {
    type: 'button', class: 'knopf knopf-klein', disabled: verschiebeBaustein(alleBausteine, f.id, richtung).length === 0,
    'aria-label': `${f.name} ${text}`, title: text[0].toUpperCase() + text.slice(1), onclick: (e) => schiebe(e, richtung),
  }, zeichen);
  return h('span', { class: 'reihenfolge-knoepfe' }, knopf(-1, '▲', 'nach oben'), knopf(1, '▼', 'nach unten'));
}

/** D279: monatliche Belastung aller Bausteine – je Monat eine Zeile, je Baustein eine Spalte, dazu „Gesamt“ */
function belastungTabelle(daten, heute) {
  const b = belastung(alleBausteine, daten, heute);
  if (!b.monate.length) return h('p', { class: 'leer' }, 'Ab diesem Monat sind keine Zahlungen mehr geplant.');
  const zelle = (cent) => h('td', { class: cent ? 'negativ' : '' }, cent ? formatEuro(-cent) : '–'); // D282
  return h('div', { class: 'tabelle-rahmen' }, h('table', { class: 'tabelle tilgungsplan belastung' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Monat'), ...b.bausteine.map((f) => h('th', { title: f.name }, f.kuerzel || f.name)), h('th', {}, 'Gesamt'))), // D280
    h('tbody', {}, b.monate.map((m) => h('tr', { class: 'tilgung-monat' + (m.monat === heute.slice(0, 7) ? ' jetzt' : '') },
      h('td', {}, ...monatZelle(m.monat)),
      ...m.je.map(zelle),
      h('td', {}, minus(m.gesamtCent)))))));
}

/** Eine aufklappbare Zeile je Darlehen */
function kreditZeile(f, p, daten, heute) {
  const angabe = (titel, ...wert) => h('div', { class: 'vertrag-angabe' }, h('span', { class: 'klein gedaempft' }, titel), h('span', {}, ...wert));
  const wiederkehrend = daten.wiederkehrend ?? [];
  const zahlungText = (ids) => ids.map((id) => wiederkehrend.find((w) => w.id === id)).filter(Boolean)
    .map((w) => `${annahmeTitel(w, daten.kategorien)} (${formatEuro(betragAm(w.stufen, heute))})`).join(', ');
  const vorbei = p.endeMonat < p.dieserMonat || (p.abbezahltMonat && p.restschuldHeuteCent <= 0);
  const vorschlag = endeVorschlag(f, p, daten); // D269
  const ohneLetzte = letzteRateFehlt(f, p, daten); // D273

  const angaben = [
    // D274: nur die Kennzahlen aus der Kopfzeile; Vertragsdaten stehen unter „Bearbeiten“, Hinweise nur bei Bedarf
    !zahlungText(f.ratenIds) && angabe('Achtung', h('span', { class: 'warn-text' }, '⚠ Die wiederkehrende Buchung mit der Rate fehlt – bitte unter „Bearbeiten“ wählen.')),
    !vorbei && angabe(`Restschuld heute (${formatDatum(heute)})`, minus(p.restschuldHeuteCent),
      p.naechste ? h('span', { class: 'klein gedaempft' }, ` · nächste Rate ${formatDatum(p.naechste.datum)}: Tilgung ${formatEuro(p.naechste.tilgungCent + p.naechste.sondertilgungCent)}`) : ''),
    p.abbezahltMonat
      ? angabe('Abbezahlt', h('strong', { class: 'plus' }, monatText(p.abbezahltMonat)), p.abbezahltMonat >= p.dieserMonat ? ' (voraussichtlich)' : '')
      : f.endeAm
        ? angabe(`Restschuld am ${formatDatum(f.endeAm)}`, minus(p.restschuldAmEndeCent), ' – muss dann abgelöst werden')
        : angabe('Abbezahlt', h('span', { class: 'warn-text' }, `nicht bis Ende 2050 – Rest dann ${formatEuro(p.restschuldAmEndeCent)}`)),
    p.fehlend.length > 0 && angabe('Achtung', h('span', { class: 'warn-text' }, 'Eine verknüpfte wiederkehrende Buchung gibt es nicht mehr – bitte unter „Bearbeiten“ neu wählen.')),
    // D269: Vorschlag „Ende der Rate eintragen“ (geändert wird erst nach dem Klick)
    vorschlag && angabe('Vorschlag', h('span', {},
      vorschlag.grund === 'abbezahlt'
        ? `Die Rate endet voraussichtlich mit der Zahlung am ${formatDatum(vorschlag.datum)}`
          + (vorschlag.letzteCent != null ? ` (letzte Rate nur ${formatEuro(vorschlag.letzteCent)})` : '') + '. '
        : `Die Rate endet mit dem Laufzeitende – letzte Zahlung am ${formatDatum(vorschlag.datum)}. `,
      h('button', {
        type: 'button', class: 'knopf knopf-klein',
        onclick: async () => {
          await db.speichere('wiederkehrend', mitEndeDerRate(vorschlag));
          toast('Ende der Rate eingetragen');
          datenGeaendert();
        },
      }, 'Ende eintragen'))),
    // D273: im letzten Monat der Laufzeit keine Rate mehr
    ohneLetzte && angabe('Hinweis', h('span', { class: 'warn-text' },
      `Im ${monatText(ohneLetzte.monat)} (letzter Monat der Laufzeit) kommt keine Rate mehr – der Tilgungsplan rechnet dort nur den Zins. `
      + (ohneLetzte.w
        ? `Die Rate „${annahmeTitel(ohneLetzte.w, daten.kategorien)}“ endet am ${formatDatum(ohneLetzte.rateEnde)}`
          + (ohneLetzte.terminWaere ? `, ihr Termin in diesem Monat wäre der ${formatDatum(ohneLetzte.terminWaere)}` : '') + '. '
        : '')
      + 'Prüfe unter Annahmen → Wiederkehrend „Tag im Monat“ oder „Letzter Termin“ der Rate.')),
    !vorschlag && p.nachEnde > 0 && angabe('Hinweis', h('span', { class: 'warn-text' },
      `Die Rate läuft nach dem ${formatDatum(f.endeAm)} weiter (${p.nachEnde} Zahlungen in den 2 Jahren danach). ` +
      'Im Tilgungsplan zählen sie nicht; in der Prognose schon. Ein Ende kannst du bei der wiederkehrenden Buchung eintragen.')),
  ];

  const mitSonder = p.monate.some((m) => m.sondertilgungCent > 0 || m.zulageCent > 0);
  const bankStaende = (f.staende ?? []).slice(1);
  const inhalt = [
    h('div', { class: 'vertrag-angaben' }, ...angaben.filter(Boolean)),
    h('div', { class: 'tag-kopf' }, h('span', {}, 'Tilgungsplan'), h('span', { class: 'klein gedaempft' }, 'Jahr antippen für die Monate')),
    ...planTabelle(f, p, mitSonder),
    bankStaende.length > 0 && h('div', { class: 'tag-kopf' }, h('span', {}, 'Abgleich mit der Bank')),
    bankStaende.length > 0 && bankTabelle(p),
    h('div', { class: 'knopfreihe' },
      h('button', { type: 'button', class: 'knopf knopf-klein knopf-primaer', onclick: () => standDialog(f, daten, heute) }, 'Stand laut Bank …'),
      h('button', { type: 'button', class: 'knopf knopf-klein', onclick: () => kreditDialog(f, daten) }, 'Bearbeiten')),
  ].filter(Boolean);

  // Oben rechts: Restschuld heute (D268); D275: immer als Betrag, abbezahlt = 0 €
  const stand = p.abbezahltMonat && p.restschuldHeuteCent <= 0 ? 0 : p.endeMonat < p.dieserMonat ? p.restschuldAmEndeCent : p.restschuldHeuteCent;
  return aufklappZeile(f, minus(stand), inhalt);
}

/** Tilgungsplan: eine Zeile je Jahr, per Antippen die Monate darunter */
function planTabelle(f, p, mitSonder) {
  // D283: Rate, Zins und Restschuld mit Minus (rot); Tilgung, Sondertilgung und Entgelt wie bisher
  const neg = (cent, klasse = '') => h('td', { class: [klasse, cent > 0 ? 'negativ' : ''].filter(Boolean).join(' ') }, formatEuro(-cent));
  // D269: Zulage steht bei der Sondertilgung (beides tilgt ganz); Jahresentgelt als eigene Spalte (nur am PC)
  const mitZulage = p.monate.some((m) => m.zulageCent > 0);
  const mitEntgelt = p.monate.some((m) => m.entgeltCent > 0);
  const extra = (x) => x.sondertilgungCent + (x.zulageCent ?? 0);
  // Am Handy ohne Spalte „Rate“ (= Zins + Tilgung), damit die Restschuld ohne Wischen sichtbar bleibt
  const kopf = h('tr', {}, h('th', {}, 'Zeitraum'), h('th', { class: 'spalte-rate' }, 'Rate'), h('th', {}, 'Zins'), h('th', {}, 'Tilgung'),
    mitSonder && h('th', { class: 'spalte-sonder' }, mitZulage ? 'Sondertilg./Zulage' : 'Sondertilgung'),
    mitEntgelt && h('th', { class: 'spalte-sonder' }, 'Entgelt'), h('th', {}, 'Restschuld'));
  // Am Handy steht die Sondertilgung mit in „Tilgung“ (eigene Spalte ausgeblendet)
  const tilgung = (t, sonder) => (mitSonder && sonder
    ? [h('span', { class: 'nur-breit' }, formatEuro(t)), h('span', { class: 'nur-schmal', title: `inkl. Sondertilgung ${formatEuro(sonder)}` }, `${formatEuro(t + sonder)}*`)]
    : [formatEuro(t)]);
  const koerper = p.jahre.map((j) => {
    const schluessel = `${f.id}|${j.jahr}`;
    const auf = offeneJahre.has(schluessel);
    const monatsZeilen = j.monate.map((m) => h('tr', { class: 'tilgung-monat' + (m.vergangen ? ' vergangen' : '') + (m.monat === p.dieserMonat ? ' jetzt' : ''), hidden: !auf },
      h('td', {}, ...monatZelle(m.monat)),
      neg(m.rateCent, 'spalte-rate'),
      neg(m.zinsCent),
      h('td', { class: m.tilgungCent < 0 ? 'negativ' : '' }, ...tilgung(m.tilgungCent, extra(m))),
      mitSonder && h('td', { class: 'spalte-sonder' }, extra(m) ? formatEuro(extra(m)) : ''),
      mitEntgelt && h('td', { class: 'spalte-sonder' }, m.entgeltCent ? `+${formatEuro(m.entgeltCent)}` : ''),
      m.bank ? h('td', { class: m.restschuldCent > 0 ? 'negativ' : '' }, h('span', { title: 'Mit dem Stand laut Bank abgeglichen' }, `🏦 ${formatEuro(-m.restschuldCent)}`)) : neg(m.restschuldCent)));
    const jahresZeile = h('tr', {
      class: 'tilgung-jahr', tabindex: 0, role: 'button', 'aria-expanded': String(auf),
      onclick: () => umschalten(), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); umschalten(); } },
    },
    h('td', {}, h('span', { class: 'tilgung-pfeil' }, auf ? '▾' : '▸'), ` ${j.jahr}`, j.monate.length < 12 ? h('span', { class: 'klein gedaempft nur-breit' }, ` (${j.monate.length} M.)`) : ''),
    neg(j.rateCent, 'spalte-rate'),
    neg(j.zinsCent),
    h('td', {}, ...tilgung(j.tilgungCent, extra(j))),
    mitSonder && h('td', { class: 'spalte-sonder' }, extra(j) ? formatEuro(extra(j)) : ''),
    mitEntgelt && h('td', { class: 'spalte-sonder' }, j.entgeltCent ? `+${formatEuro(j.entgeltCent)}` : ''),
    neg(j.restschuldCent));
    function umschalten() {
      const neu = !offeneJahre.has(schluessel);
      if (neu) offeneJahre.add(schluessel); else offeneJahre.delete(schluessel);
      for (const z of monatsZeilen) z.hidden = !neu;
      jahresZeile.setAttribute('aria-expanded', String(neu));
      jahresZeile.querySelector('.tilgung-pfeil').textContent = neu ? '▾' : '▸';
    }
    return h('tbody', {}, jahresZeile, ...monatsZeilen);
  });
  const summe = (feld) => p.monate.reduce((s, m) => s + (m[feld] ?? 0), 0);
  const fuss = h('tfoot', {}, h('tr', { class: 'tilgung-summe' },
    h('td', {}, 'Summe'),
    neg(summe('rateCent'), 'spalte-rate'),
    neg(summe('zinsCent')),
    h('td', {}, ...tilgung(summe('tilgungCent'), summe('sondertilgungCent') + summe('zulageCent'))),
    mitSonder && h('td', { class: 'spalte-sonder' }, formatEuro(summe('sondertilgungCent') + summe('zulageCent'))),
    mitEntgelt && h('td', { class: 'spalte-sonder' }, `+${formatEuro(summe('entgeltCent'))}`),
    h('td', {}, '')));
  return [
    h('div', { class: 'tabelle-rahmen' }, h('table', { class: 'tabelle tilgungsplan' }, h('thead', {}, kopf), ...koerper, fuss)),
    mitSonder && h('p', { class: 'feld-hilfe nur-schmal-block' }, mitZulage ? '* inklusive Sondertilgung und Zulage' : '* inklusive Sondertilgung'),
  ];
}

/** Stände laut Bank (ohne den Startpunkt) mit der Abweichung der Rechnung */
function bankTabelle(p) {
  const zeilen = p.monate.filter((m) => m.bank).map((m) => {
    const ab = m.bank.abweichungCent;
    return h('tr', {},
      h('td', {}, ...monatZelle(m.monat)),
      h('td', {}, formatEuro(m.bank.restschuldCent)),
      h('td', {}, formatEuro(m.bank.gerechnetCent)),
      h('td', { class: Math.abs(ab) >= 100 ? 'warn-text' : 'gedaempft' }, Math.abs(ab) < 1 ? 'passt genau' : `${ab > 0 ? '+' : '−'}${formatEuro(Math.abs(ab))}`));
  });
  return h('div', { class: 'tabelle-rahmen' }, h('table', { class: 'tabelle' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Monat'), h('th', {}, 'Laut Bank'), h('th', {}, kurzLang('App gerechnet', 'App')), h('th', {}, kurzLang('Abweichung', 'Abw.')))),
    h('tbody', {}, zeilen)));
}

/* =========================== Dialoge =========================== */

/** Neuer Stand laut Bank – zeigt vor dem Speichern, was die App für dieses Datum gerechnet hat */
function standDialog(f, daten, heute, rechnung = f) {
  const datum = eingabe({ label: 'Datum laut Auszug', type: 'date', value: `${Number(heute.slice(0, 4)) - 1}-12-31` });
  const rest = eingabe({ label: 'Restschuld laut Bank', inputmode: 'decimal', class: 'eingabe-betrag', autofocus: true });
  const vergleich = h('p', { class: 'feld-hilfe' });
  const zeige = () => {
    // D267: Was die App genau für dieses Datum rechnet (vor oder nach der Rate dieses Monats)
    const tag = datum.input.value;
    const start = (rechnung.staende ?? [])[0];
    if (!tag || !start || tag.slice(0, 7) <= start.datum.slice(0, 7) || (rechnung.endeAm && tag > rechnung.endeAm)) { vergleich.textContent = ''; return; }
    const andere = (rechnung.staende ?? []).filter((s) => s.datum.slice(0, 7) !== tag.slice(0, 7));
    const probe = tilgungsplan({ ...rechnung, staende: [...andere, { datum: tag, restschuldCent: 0 }] }, daten, heute);
    const m = probe.monate.find((x) => x.monat === tag.slice(0, 7));
    vergleich.textContent = m?.bank ? `Die App hat für den ${formatDatum(tag)} ${formatEuro(m.bank.gerechnetCent)} gerechnet.` : '';
  };
  datum.input.addEventListener('change', zeige);
  zeige();
  dialog({
    titel: 'Stand laut Bank',
    inhalt: [
      h('p', { class: 'hinweis' }, 'Z. B. vom Jahresauszug: die Restschuld an diesem Datum. Liegt die Rate des Monats danach, verrechnet die App sie noch. Ab hier rechnet die App mit dem Bankwert weiter.'),
      h('div', { class: 'feld-paar' }, datum.feld, rest.feld), vergleich,
    ],
    onSpeichern: async () => {
      const cent = parseEuro(rest.input.value, 'Restschuld');
      if (cent == null) throw new Error('Bitte die Restschuld eintragen.');
      if (!datum.input.value) throw new Error('Bitte das Datum wählen.');
      const monat = datum.input.value.slice(0, 7);
      const staende = [...(f.staende ?? []).filter((s) => s.datum.slice(0, 7) !== monat), { datum: datum.input.value, restschuldCent: cent }];
      const neu = baueFinanzierung({ ...f, staende }, { finanzierungen: [], alt: f });
      await db.speichere('finanzierungen', neu);
      offen.add(f.id);
      toast('Stand gespeichert');
      datenGeaendert();
    },
  });
}

/**
 * Wiederkehrende Ausgaben wählen (Rate, Sparrate, Sondertilgungen) – D278: per Suchfeld statt ganzer Liste;
 * gewählte Zahlungen stehen darüber im Baustein (mit × zum Entfernen).
 */
function zahlungsWahl(titel, hilfe, daten, gewaehlt) {
  const heute = heuteIso();
  const ausgaben = (daten.wiederkehrend ?? []).filter((w) => w.art === 'ausgabe')
    .sort((a, b) => annahmeTitel(a, daten.kategorien).localeCompare(annahmeTitel(b, daten.kategorien), 'de'));
  const text = (w) => `${annahmeTitel(w, daten.kategorien)} · ${formatEuro(betragAm(w.stufen, heute))}`;
  const ids = [...gewaehlt].filter((id) => ausgaben.some((w) => w.id === id));
  const liste = h('div', { class: 'wahl-liste' });
  const treffer = h('div', { class: 'wahl-treffer', hidden: true });
  const suche = h('input', { type: 'search', class: 'eingabe', placeholder: 'Wiederkehrende Zahlung suchen …', 'aria-label': `${titel}: suchen`, autocomplete: 'off' });

  const zeigeGewaehlt = () => {
    liste.replaceChildren(...ids.map((id) => {
      const w = ausgaben.find((x) => x.id === id);
      return h('span', { class: 'wahl-eintrag' }, text(w), w.aktiv === false ? h('span', { class: 'klein gedaempft' }, ' (ausgeschaltet)') : '',
        h('button', { type: 'button', class: 'wahl-weg', 'aria-label': `${annahmeTitel(w, daten.kategorien)} entfernen`,
          onclick: () => { ids.splice(ids.indexOf(id), 1); zeigeGewaehlt(); zeigeTreffer(); } }, '×'));
    }));
    liste.hidden = ids.length === 0;
  };
  const zeigeTreffer = () => {
    const q = suche.value.trim().toLowerCase();
    if (!q) { treffer.hidden = true; treffer.replaceChildren(); return; }
    const passend = ausgaben.filter((w) => !ids.includes(w.id) && text(w).toLowerCase().includes(q)).slice(0, 8);
    treffer.replaceChildren(...(passend.length ? passend.map((w) => h('button', {
      type: 'button', class: 'wahl-treffer-zeile',
      onclick: () => { ids.push(w.id); suche.value = ''; zeigeGewaehlt(); zeigeTreffer(); suche.focus(); },
    }, text(w), w.aktiv === false ? h('span', { class: 'klein gedaempft' }, ' (ausgeschaltet)') : '')) : [h('p', { class: 'leer klein' }, 'Keine passende wiederkehrende Ausgabe.')]));
    treffer.hidden = false;
  };
  suche.addEventListener('input', zeigeTreffer);
  suche.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); treffer.querySelector('.wahl-treffer-zeile')?.click(); } // erster Treffer
    if (e.key === 'Escape' && suche.value) { e.preventDefault(); e.stopPropagation(); suche.value = ''; zeigeTreffer(); }
  });
  zeigeGewaehlt();

  const feld = h('div', { class: 'feld' },
    h('span', { class: 'feld-label' }, titel),
    ausgaben.length
      ? h('div', { class: 'wahl' }, liste, suche, treffer)
      : h('p', { class: 'leer' }, 'Noch keine wiederkehrenden Ausgaben – lege die Zahlung zuerst unter „Wiederkehrend“ an.'),
    hilfe && h('small', { class: 'feld-hilfe' }, hilfe));
  return { feld, ids: () => [...ids] };
}

/** Knopf für einen Vorschlag, der eine wiederkehrende Buchung ändert (geändert wird erst nach dem Klick) */
function vorschlagKnopf(text, neu, meldung) {
  return h('button', {
    type: 'button', class: 'knopf knopf-klein',
    onclick: async () => { await db.speichere('wiederkehrend', neu()); toast(meldung); datenGeaendert(); },
  }, text);
}

/** Text „Name (Betrag)“ der verknüpften wiederkehrenden Buchungen */
function zahlungText(ids, daten, heute) {
  return (ids ?? []).map((id) => (daten.wiederkehrend ?? []).find((w) => w.id === id)).filter(Boolean)
    .map((w) => `${annahmeTitel(w, daten.kategorien)} (${formatEuro(betragAm(w.stufen, heute))})`).join(', ');
}

const angabeZeile = (titel, ...wert) => h('div', { class: 'vertrag-angabe' }, h('span', { class: 'klein gedaempft' }, titel), h('span', {}, ...wert));

/** Aufklappbare Zeile (wie bei den Darlehen) */
function aufklappZeile(f, betrag, inhalt) {
  const d = h('details', { class: 'vertrag', open: offen.has(f.id) },
    h('summary', { class: 'vertrag-kopf' },
      // D275: Kopfzeile nur mit Name und aktuellem Stand (Zinssätze, Termine und Hinweise stehen darunter bzw. unter „Bearbeiten“)
      h('span', { class: 'vertrag-name' }, h('strong', {}, f.name)),
      h('span', { class: 'vertrag-stand reihenfolge-platz' }, reihenfolgeKnoepfe(f)), // D279, D281: vor dem Betrag, gleich ausgerichtet
      h('span', { class: 'betrag annahme vertrag-kosten' }, betrag)), // D281: Betrag ganz rechts (feste Breite)
    h('div', { class: 'vertrag-inhalt' }, ...inhalt));
  d.addEventListener('toggle', () => { if (d.open) offen.add(f.id); else offen.delete(f.id); });
  return d;
}

/* ---------- D270: Bausparvertrag (Ansparen → Darlehen) ---------- */

function bausparZeile(f, p, daten, heute) {
  const angabe = angabeZeile;
  const sp = p.spar;
  const sparEnde = sparEndeVorschlag(f, daten); // D272
  const darlehensEnde = p.darlehen ? endeVorschlag(p.darlehenF, p.darlehen, daten) : null;
  const angaben = [
    // D274: nur Guthaben, Bauspardarlehen, Ablösung, Abbezahlt; Vertragsdaten stehen unter „Bearbeiten“, Hinweise nur bei Bedarf
    !zahlungText(f.sparIds, daten, heute) && angabe('Achtung', h('span', { class: 'warn-text' }, '⚠ Die wiederkehrende Buchung mit der Sparrate fehlt – bitte unter „Bearbeiten“ wählen.')),
    !p.zugeteilt && angabe(`Guthaben heute (${formatDatum(heute)})`, h('strong', {}, formatEuro(sp.guthabenHeuteCent))),
    angabe('Guthaben bei Zuteilung', h('strong', {}, formatEuro(sp.guthabenBeiZuteilungCent))), // D276: ohne Zusatz
    angabe('Bauspardarlehen', h('strong', {}, formatEuro(p.darlehenCent)), ` ab ${formatDatum(f.zuteilungAm)}`),
    !p.darlehen && angabe('Hinweis', h('span', { class: 'warn-text' }, 'Rate des Bauspardarlehens noch nicht verknüpft – lege sie als wiederkehrende Buchung ab der Zuteilung an und wähle sie unter „Bearbeiten“.')),
    f.abloesungAm && angabe('Ablösung', abloesungText(f, p, daten)), // D271
    p.darlehen && (p.darlehen.abbezahltMonat
      ? angabe('Abbezahlt', h('strong', { class: 'plus' }, monatText(p.darlehen.abbezahltMonat)), ' (voraussichtlich)')
      : angabe('Abbezahlt', h('span', { class: 'warn-text' }, `nicht bis Ende 2050 – Rest dann ${formatEuro(p.darlehen.restschuldAmEndeCent)}`))),
    sparEnde && angabe('Vorschlag', h('span', {}, `Die Sparrate endet mit der Zuteilung – letzte Zahlung am ${formatDatum(sparEnde.datum)}. `,
      vorschlagKnopf('Ende eintragen', () => mitEndeDerRate(sparEnde), 'Ende der Sparrate eingetragen'))),
    darlehensEnde && angabe('Vorschlag', h('span', {}, darlehensEnde.grund === 'abloesung'
      ? `Die Darlehensrate endet mit der Ablösung – letzte Zahlung am ${formatDatum(darlehensEnde.datum)}. `
      : `Die Darlehensrate endet voraussichtlich mit der Zahlung am ${formatDatum(darlehensEnde.datum)}`
      + (darlehensEnde.letzteCent != null ? ` (letzte Rate nur ${formatEuro(darlehensEnde.letzteCent)})` : '') + '. ',
    vorschlagKnopf('Ende eintragen', () => mitEndeDerRate(darlehensEnde), 'Ende der Rate eingetragen'))),
    sp.fehlend.length > 0 && angabe('Achtung', h('span', { class: 'warn-text' }, 'Die verknüpfte Sparrate gibt es nicht mehr – bitte unter „Bearbeiten“ neu wählen.')),
  ];
  const inhalt = [
    h('div', { class: 'vertrag-angaben' }, ...angaben.filter(Boolean)),
    h('div', { class: 'tag-kopf' }, h('span', {}, 'Ansparphase'), h('span', { class: 'klein gedaempft' }, 'Jahr antippen für die Monate')),
    sparTabelle(f, sp, heute),
    p.darlehen && h('div', { class: 'tag-kopf' }, h('span', {}, 'Bauspardarlehen (Tilgungsplan)')),
    ...(p.darlehen ? planTabelle(p.darlehenF, p.darlehen, p.darlehen.monate.some((m) => m.sondertilgungCent > 0)) : []),
    h('div', { class: 'knopfreihe' },
      !p.zugeteilt && h('button', { type: 'button', class: 'knopf knopf-klein knopf-primaer', onclick: () => guthabenDialog(f) }, 'Guthaben laut Bausparkasse …'),
      p.zugeteilt && p.darlehen && h('button', { type: 'button', class: 'knopf knopf-klein knopf-primaer', onclick: () => standDialog(f, daten, heute, p.darlehenF) }, 'Stand laut Bank …'),
      h('button', { type: 'button', class: 'knopf knopf-klein', onclick: () => kreditDialog(f, daten) }, 'Bearbeiten')),
  ].filter(Boolean);
  const betrag = p.zugeteilt
    ? minus(p.restschuldHeuteCent)
    : h('strong', { class: 'plus', title: 'Guthaben heute' }, formatEuro(sp.guthabenHeuteCent));
  return aufklappZeile(f, betrag, inhalt);
}

/** D271: Text zur vorzeitigen Ablösung (Restzahlung, Konto, Kategorie) */
function abloesungText(f, p, daten) {
  const a = p.darlehen?.abloesung;
  if (!p.darlehen) return h('span', { class: 'warn-text' }, `am ${formatDatum(f.abloesungAm)} – die Restzahlung berechnet die App, sobald die Rate des Bauspardarlehens verknüpft ist.`);
  if (!(a?.cent > 0)) return `am ${formatDatum(f.abloesungAm)} – nicht nötig, das Darlehen ist dann schon abbezahlt.`;
  const konto = (daten.konten ?? []).find((k) => k.id === f.kontoId);
  const kat = (daten.kategorien ?? []).find((k) => k.id === f.kategorieId);
  return h('span', {}, 'Restzahlung ', h('strong', { class: 'negativ' }, formatEuro(a.cent)),
    ` am ${formatDatum(a.datum)} (nach der Rate des Monats) – von ${konto?.name ?? '?'} als „${kat?.name ?? '?'}“. Steht automatisch in der Prognose.`);
}

/** Ansparphase je Jahr, per Antippen die Monate */
function sparTabelle(f, sp, heute) {
  const jahre = new Map();
  for (const m of sp.monate) {
    const j = m.monat.slice(0, 4);
    const x = jahre.get(j) ?? { jahr: j, sparCent: 0, zinsCent: 0, entgeltCent: 0, guthabenCent: 0, monate: [] };
    x.sparCent += m.sparCent;
    x.zinsCent += m.zinsCent;
    x.entgeltCent += m.entgeltCent;
    x.guthabenCent = m.guthabenCent;
    x.monate.push(m);
    jahre.set(j, x);
  }
  const mitEntgelt = sp.entgelteCent > 0;
  const koerper = [...jahre.values()].map((j) => {
    const schluessel = `${f.id}|spar|${j.jahr}`;
    const auf = offeneJahre.has(schluessel);
    const zeilen = j.monate.map((m) => h('tr', { class: 'tilgung-monat' + (m.vergangen ? ' vergangen' : '') + (m.monat === heute.slice(0, 7) ? ' jetzt' : ''), hidden: !auf },
      h('td', {}, ...monatZelle(m.monat)),
      h('td', {}, m.sparCent ? formatEuro(m.sparCent) : ''),
      h('td', {}, m.zinsCent ? formatEuro(m.zinsCent) : ''),
      mitEntgelt && h('td', { class: 'spalte-sonder' }, m.entgeltCent ? `−${formatEuro(m.entgeltCent)}` : ''),
      h('td', {}, m.bank ? h('span', { title: 'Mit dem Guthaben laut Bausparkasse abgeglichen' }, `🏦 ${formatEuro(m.guthabenCent)}`) : formatEuro(m.guthabenCent))));
    const kopf = h('tr', {
      class: 'tilgung-jahr', tabindex: 0, role: 'button', 'aria-expanded': String(auf),
      onclick: () => umschalten(), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); umschalten(); } },
    },
    h('td', {}, h('span', { class: 'tilgung-pfeil' }, auf ? '▾' : '▸'), ` ${j.jahr}`),
    h('td', {}, formatEuro(j.sparCent)),
    h('td', {}, formatEuro(j.zinsCent)),
    mitEntgelt && h('td', { class: 'spalte-sonder' }, j.entgeltCent ? `−${formatEuro(j.entgeltCent)}` : ''),
    h('td', {}, formatEuro(j.guthabenCent)));
    function umschalten() {
      const neu = !offeneJahre.has(schluessel);
      if (neu) offeneJahre.add(schluessel); else offeneJahre.delete(schluessel);
      for (const z of zeilen) z.hidden = !neu;
      kopf.setAttribute('aria-expanded', String(neu));
      kopf.querySelector('.tilgung-pfeil').textContent = neu ? '▾' : '▸';
    }
    return h('tbody', {}, kopf, ...zeilen);
  });
  return h('div', { class: 'tabelle-rahmen' }, h('table', { class: 'tabelle tilgungsplan' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Zeitraum'), h('th', {}, 'Sparrate'), h('th', {}, 'Zinsen'),
      mitEntgelt && h('th', { class: 'spalte-sonder' }, 'Entgelt'), h('th', {}, 'Guthaben'))),
    ...koerper));
}

/** Guthaben laut Bausparkasse (z. B. Jahresauszug) – die App rechnet ab dort mit dem Bankwert weiter */
function guthabenDialog(f) {
  const datum = eingabe({ label: 'Datum laut Auszug', type: 'date', value: `${Number(heuteIso().slice(0, 4)) - 1}-12-31` });
  const betrag = eingabe({ label: 'Guthaben laut Bausparkasse', inputmode: 'decimal', class: 'eingabe-betrag', autofocus: true });
  dialog({
    titel: 'Guthaben laut Bausparkasse',
    inhalt: [h('p', { class: 'hinweis' }, 'Z. B. vom Jahresauszug. Die App zeigt den Abgleich im Ansparplan (🏦) und rechnet ab hier mit diesem Wert weiter.'),
      h('div', { class: 'feld-paar' }, datum.feld, betrag.feld)],
    onSpeichern: async () => {
      const cent = parseEuro(betrag.input.value, 'Guthaben');
      if (cent == null || !datum.input.value) throw new Error('Bitte Datum und Guthaben eintragen.');
      const monat = datum.input.value.slice(0, 7);
      const guthabenStaende = [...(f.guthabenStaende ?? []).filter((x) => x.datum.slice(0, 7) !== monat), { datum: datum.input.value, guthabenCent: cent }];
      await db.speichere('finanzierungen', baueFinanzierung({ ...f, guthabenStaende }, { alt: f }));
      offen.add(f.id);
      toast('Guthaben gespeichert');
      datenGeaendert();
    },
  });
}

/* ---------- D270: Zwischenfinanzierung ---------- */

function zwischenZeile(f, p, daten, heute) {
  const angabe = angabeZeile;
  const bearbeiten = h('div', { class: 'knopfreihe' }, h('button', { type: 'button', class: 'knopf knopf-klein', onclick: () => kreditDialog(f, daten) }, 'Bearbeiten'));
  if (p.fehlt) {
    return aufklappZeile(f, h('span', { class: 'klein warn-text' }, '⚠ unvollständig'), [
      h('p', { class: 'warn-text' }, p.fehlt === 'kredit' ? 'Der verknüpfte Kredit fehlt oder hat kein Laufzeitende.' : 'Der verknüpfte Bausparvertrag fehlt.'),
      bearbeiten]);
  }
  const alte = alteZinszahlungen(f, daten); // D276
  const konto = (daten.konten ?? []).find((k) => k.id === f.kontoId);
  const kat = (daten.kategorien ?? []).find((k) => k.id === f.kategorieId);
  // D277: nur Betrag, Zeitraum, Ablösung, Differenz; darunter die Monate wie bei den anderen Bausteinen
  const angaben = [
    angabe('Betrag', h('strong', {}, formatEuro(p.betragCent)), ` = Restschuld „${p.kredit.name}“ am ${formatDatum(p.beginn)} (passt sich automatisch an)`),
    angabe('Zeitraum', `${formatDatum(p.beginn)} bis zur Zuteilung „${p.bauspar.name}“ am ${formatDatum(p.ende)} (${p.monate.length} Monate)`),
    angabe('Ablösung', `Auszahlung „${p.bauspar.name}“ ${formatEuro(p.auszahlungCent)}`
      + (p.sondertilgungenCent > 0 ? ` · Restschuld dann ${formatEuro(p.restschuldBeiAbloesungCent)} (nach Sondertilgungen)` : '')),
    p.differenzCent > 0
      ? angabe('Differenz', h('strong', { class: 'negativ' }, formatEuro(p.differenzCent)),
        ` zahlst du am ${formatDatum(p.ende)} dazu – von ${konto?.name ?? '?'} als „${kat?.name ?? '?'}“. Steht automatisch in der Prognose.`)
      : angabe('Differenz', h('span', { class: 'plus' }, p.differenzCent < 0 ? `Überschuss ${formatEuro(-p.differenzCent)} – die Auszahlung ist höher als die Zwischenfinanzierung.` : 'passt genau')),
    // D276: frühere wiederkehrende Zinszahlung zählt sonst doppelt – ausschalten erst nach Klick
    ...alte.map((w) => angabe('Vorschlag', h('span', { class: 'warn-text' },
      `Die wiederkehrende Buchung „${annahmeTitel(w, daten.kategorien)}“ zählt die Zinsen doppelt – die App rechnet sie jetzt selbst. `),
    vorschlagKnopf('Ausschalten', () => ({ ...w, aktiv: false, geaendertAm: new Date().toISOString() }), 'Wiederkehrende Zinszahlung ausgeschaltet'))),
    p.fehlend.length > 0 && angabe('Achtung', h('span', { class: 'warn-text' }, 'Eine verknüpfte Sondertilgung gibt es nicht mehr – bitte unter „Bearbeiten“ neu wählen.')),
  ];
  // D275: aktueller Stand – vor Beginn und nach der Ablösung 0 €
  return aufklappZeile(f, minus(p.restschuldHeuteCent), [
    h('div', { class: 'vertrag-angaben' }, ...angaben.filter(Boolean)),
    h('div', { class: 'tag-kopf' }, h('span', {}, 'Zinsen (am Monatsletzten)'), h('span', { class: 'klein gedaempft' }, 'Jahr antippen für die Monate')),
    ...planTabelle(f, p, p.sondertilgungenCent > 0),
    bearbeiten,
  ].filter(Boolean));
}

/** Baustein anlegen oder bearbeiten – vier Arten (D269, D270); die Felder passen sich der Art an */
function kreditDialog(f, daten) {
  const art = auswahl({ label: 'Art', optionen: Object.entries(ART_TEXT).map(([wert, text]) => ({ wert, text })), wert: f?.art ?? 'annuitaet' });
  const name = eingabe({ label: 'Name', value: f?.name ?? '', placeholder: 'z. B. Hauskredit', maxlength: 60, autofocus: !f || undefined });
  const kuerzel = eingabe({ label: 'Kürzel', value: f?.kuerzel ?? '', placeholder: 'z. B. HK', maxlength: 10, hilfe: 'Höchstens 10 Zeichen – Spaltenüberschrift in der Belastung.' }); // D280, D281
  // D269: Klammer „Finanzierung“ – vorhandene Namen zur Auswahl
  const gruppenNamen = [...new Set((daten.finanzierungen ?? []).map((x) => x.gruppe).filter(Boolean))].sort();
  const gruppe = eingabe({ label: 'Gehört zu Finanzierung (optional)', value: f?.gruppe ?? '', placeholder: 'z. B. Haus', maxlength: 40, list: 'finanzierung-gruppen',
    hilfe: 'Bausteine mit gleichem Namen werden zusammengefasst (Restschuld und Monatsrate gesamt).' });
  const gruppenListe = h('datalist', { id: 'finanzierung-gruppen' }, gruppenNamen.map((g) => h('option', { value: g })));
  const zins = eingabe({ label: 'Sollzins in % (gebunden)', inputmode: 'decimal', value: f ? String(f.sollzinsProzent).replace('.', ',') : '', placeholder: 'z. B. 2,15', hilfe: 'Steht im Vertrag (Sollzins, nicht effektiver Jahreszins).' });
  const ende = eingabe({ label: 'Läuft bis', type: 'date', value: f?.endeAm ?? '', hilfe: 'Ende der Laufzeit bzw. der Zinsbindung.' });
  const monatsWahl = (label, wert) => auswahl({ label, optionen: MONATSNAMEN.map((m, i) => ({ wert: String(i + 1), text: m })), wert: String(wert) });
  const entgelt = eingabe({ label: 'Jahresentgelt in € (optional)', inputmode: 'decimal', class: 'eingabe-betrag', value: f?.entgeltCent ? centZuEingabe(f.entgeltCent) : '' });
  const entgeltMonat = monatsWahl('im Monat', f?.entgeltMonat ?? 1);
  const entgeltFeld = h('div', { class: 'feld-paar' }, entgelt.feld, entgeltMonat.feld);
  const zulage = eingabe({ label: 'Staatliche Zulage in € pro Jahr (optional)', inputmode: 'decimal', class: 'eingabe-betrag', value: f?.zulageCent ? centZuEingabe(f.zulageCent) : '', hilfe: 'Geht direkt an die Bausparkasse und tilgt wie eine Sondertilgung (keine Einnahme auf deinen Konten).' });
  const zulageMonat = monatsWahl('im Monat', f?.zulageMonat ?? 5);
  const zulageFeld = h('div', { class: 'feld-paar' }, zulage.feld, zulageMonat.feld);
  const start = (f?.staende ?? [])[0];
  const startDatum = eingabe({ label: 'Startpunkt: Datum', type: 'date', value: start?.datum ?? '' });
  const startRest = eingabe({ label: 'Restschuld laut Bank', inputmode: 'decimal', class: 'eingabe-betrag', value: start ? centZuEingabe(start.restschuldCent) : '' });
  const startFeld = h('div', {}, h('div', { class: 'feld-paar' }, startDatum.feld, startRest.feld),
    h('small', { class: 'feld-hilfe' }, 'Startpunkt: am besten die Restschuld vom letzten Jahresauszug (z. B. 31.12.) – mit genau dem Datum vom Auszug. Liegt die Rate des Monats danach, verrechnet die App sie noch.'));
  // D270: Bausparvertrag
  const summe = eingabe({ label: 'Bausparsumme in €', inputmode: 'decimal', class: 'eingabe-betrag', value: f?.bausparsummeCent ? centZuEingabe(f.bausparsummeCent) : '' });
  const bwz = eingabe({ label: 'Bewertungszahl (optional, nur zur Info)', inputmode: 'decimal', value: f?.bewertungszahl != null ? String(f.bewertungszahl).replace('.', ',') : '' });
  const zuteilung = eingabe({ label: 'Zuteilung erwartet am', type: 'date', value: f?.zuteilungAm ?? '', hilfe: 'Laut Bausparkasse – die App kann ihn nicht selbst berechnen.' });
  const gStart = (f?.guthabenStaende ?? [])[0];
  const gDatum = eingabe({ label: 'Startpunkt: Datum', type: 'date', value: gStart?.datum ?? '' });
  const gBetrag = eingabe({ label: 'Guthaben laut Bausparkasse', inputmode: 'decimal', class: 'eingabe-betrag', value: gStart ? centZuEingabe(gStart.guthabenCent) : '' });
  const gZins = eingabe({ label: 'Guthabenzins in %', inputmode: 'decimal', value: f?.guthabenzinsProzent != null ? String(f.guthabenzinsProzent).replace('.', ',') : '', placeholder: 'z. B. 0,1', hilfe: 'Laut Vertrag; gutgeschrieben zum 31.12. und bei der Zuteilung.' });
  const spar = zahlungsWahl('Sparrate (wiederkehrende Buchung)', 'Die höhere Sparrate ab Kreditende als Betragsstufe dort eintragen.', daten, f?.sparIds ?? []);
  // D271: vorzeitige Ablösung des Bauspardarlehens
  const abloesung = eingabe({ label: 'Bauspardarlehen ablösen am (optional)', type: 'date', value: f?.abloesungAm ?? '',
    hilfe: 'Tag, an dem du nach der Rate des Monats den Rest auf einmal zahlst. Die App berechnet den Betrag und trägt ihn in die Prognose ein.' });
  const bausparFeld = h('div', {}, h('div', { class: 'feld-paar' }, summe.feld, bwz.feld), zuteilung.feld,
    h('div', { class: 'feld-paar' }, gDatum.feld, gBetrag.feld), gZins.feld, spar.feld, abloesung.feld);
  // D270: Zwischenfinanzierung
  const kredite = (daten.finanzierungen ?? []).filter((x) => x.endeAm && x.id !== f?.id);
  const bausparVertraege = (daten.finanzierungen ?? []).filter((x) => x.art === 'bausparvertrag');
  const kreditWahl = auswahl({ label: 'Löst die Restschuld ab von', optionen: [{ wert: '', text: 'Bitte wählen' }, ...kredite.map((x) => ({ wert: x.id, text: `${x.name} (bis ${formatDatum(x.endeAm)})` }))], wert: f?.kreditId ?? kredite[0]?.id ?? '' });
  const bausparWahl = auswahl({ label: 'Wird abgelöst durch', optionen: [{ wert: '', text: 'Bitte wählen' }, ...bausparVertraege.map((x) => ({ wert: x.id, text: `${x.name} (Zuteilung ${formatDatum(x.zuteilungAm)})` }))], wert: f?.bausparId ?? bausparVertraege[0]?.id ?? '' });
  const konten = sortiereKonten((daten.konten ?? []).filter((k) => !k.archiviert));
  const kontoWahl = auswahl({ label: 'Zinsen und Differenz von Konto', optionen: [{ wert: '', text: 'Bitte wählen' }, ...konten.map((k) => ({ wert: k.id, text: k.name }))], wert: f?.kontoId ?? '' });
  const katName = new Map((daten.kategorien ?? []).map((k) => [k.id, k]));
  const ausgabeKats = (daten.kategorien ?? []).filter((k) => k.elternId && katName.get(k.elternId)?.art === 'ausgabe' && !k.archiviert)
    .sort((a, b) => `${katName.get(a.elternId).name} ${a.name}`.localeCompare(`${katName.get(b.elternId).name} ${b.name}`, 'de'));
  const vorgabeKat = ausgabeKats.find((k) => k.name === 'Rate Finanzierung')?.id ?? '';
  const katWahl = auswahl({ label: 'als Kategorie', optionen: [{ wert: '', text: 'Bitte wählen' }, ...ausgabeKats.map((k) => ({ wert: k.id, text: `${katName.get(k.elternId).name} › ${k.name}` }))], wert: f?.kategorieId ?? vorgabeKat });
  const zahlungFeld = h('div', {}, h('div', { class: 'feld-paar' }, kontoWahl.feld, katWahl.feld)); // Differenz- bzw. Restzahlung (D270, D271)
  const zwischenFeld = h('div', {}, h('div', { class: 'feld-paar' }, kreditWahl.feld, bausparWahl.feld),
    h('small', { class: 'feld-hilfe' }, 'Betrag = Restschuld des Kredits am Laufzeitende (automatisch). Die Zinsen (Betrag × Sollzins ÷ 12) stehen am Monatsletzten in der Prognose. Reicht die Auszahlung des Bausparvertrags nicht, erscheint die Differenz als Ausgabe.'));

  const raten = zahlungsWahl('Rate (wiederkehrende Buchung)', 'Die monatliche Rate aus Zins und Tilgung.', daten, f?.ratenIds ?? []);
  const sonder = zahlungsWahl('Sondertilgungen (optional)', 'Wiederkehrende Buchungen, die ganz in die Tilgung gehen.', daten, f?.sondertilgungIds ?? []);
  const notiz = eingabe({ label: 'Notiz (optional)', value: f?.notiz ?? '', maxlength: 300 });

  const setzeText = (feld, label, hilfe = null) => {
    feld.querySelector('label, .feld-label').textContent = label;
    const hl = feld.querySelector('.feld-hilfe');
    if (hl && hilfe != null) hl.textContent = hilfe;
  };
  const passeAn = () => {
    const a = art.select.value;
    const kredit = a === 'annuitaet' || a === 'bauspardarlehen';
    ende.feld.hidden = !kredit;
    startFeld.hidden = !kredit;
    entgeltFeld.hidden = !(a === 'bauspardarlehen' || a === 'bausparvertrag');
    zulageFeld.hidden = a !== 'bauspardarlehen';
    bausparFeld.hidden = a !== 'bausparvertrag';
    zwischenFeld.hidden = a !== 'zwischenfinanzierung';
    zahlungFeld.hidden = !(a === 'zwischenfinanzierung' || (a === 'bausparvertrag' && abloesung.input.value));
    setzeText(kontoWahl.feld, a === 'zwischenfinanzierung' ? 'Zinsen und Differenz von Konto' : 'Restzahlung von Konto');
    raten.feld.hidden = a === 'zwischenfinanzierung'; // D276: Zinsen rechnet die App selbst
    setzeText(ende.feld, a === 'bauspardarlehen' ? 'Läuft bis (optional)' : 'Läuft bis', a === 'bauspardarlehen' ? 'Leer lassen: läuft, bis es abbezahlt ist.' : 'Ende der Laufzeit bzw. der Zinsbindung.');
    setzeText(zins.feld, a === 'bausparvertrag' ? 'Sollzins des Bauspardarlehens in %' : 'Sollzins in % (gebunden)');
    setzeText(raten.feld,
      a === 'zwischenfinanzierung' ? 'Zinszahlung (wiederkehrende Buchung)' : a === 'bausparvertrag' ? 'Rate des Bauspardarlehens ab Zuteilung (optional)' : 'Rate (wiederkehrende Buchung)',
      a === 'zwischenfinanzierung' ? 'Nur Zinsen – die App schlägt den passenden Betrag vor.' : a === 'bausparvertrag' ? 'Kannst du später anlegen und hier verknüpfen.' : 'Die monatliche Rate aus Zins und Tilgung.');
  };
  art.select.addEventListener('change', passeAn);
  abloesung.input.addEventListener('input', passeAn);
  passeAn();

  dialog({
    titel: f ? 'Baustein bearbeiten' : 'Neuer Baustein',
    inhalt: [
      h('div', { class: 'feld-paar' }, art.feld, name.feld), h('div', { class: 'feld-paar' }, kuerzel.feld, gruppe.feld), gruppenListe,
      h('div', { class: 'feld-paar' }, zins.feld, ende.feld),
      startFeld, bausparFeld, zwischenFeld, zahlungFeld,
      raten.feld, sonder.feld, entgeltFeld, zulageFeld, notiz.feld,
    ],
    zusatz: f && {
      text: 'Löschen',
      variante: 'knopf-gefahr',
      onclick: async (dlg) => {
        const ok = await frage({
          titel: 'Baustein löschen?',
          text: [`„${f.name}“ wird gelöscht.`, 'Die wiederkehrenden Buchungen und alle Buchungen bleiben erhalten.'],
          jaText: 'Löschen', gefahr: true,
        });
        if (!ok) return;
        await db.loesche('finanzierungen', f.id);
        dlg.close();
        toast('Baustein gelöscht');
        datenGeaendert();
      },
    },
    onSpeichern: async () => {
      const a = art.select.value;
      const eingabeDaten = {
        art: a,
        name: name.input.value,
        kuerzel: kuerzel.input.value,
        gruppe: gruppe.input.value,
        sollzinsProzent: parseProzent(zins.input.value),
        ratenIds: a === 'zwischenfinanzierung' ? (f?.ratenIds ?? []) : raten.ids(), // D276: frühere Zinszahlung nur für den Hinweis
        sondertilgungIds: sonder.ids(), // D277: auch bei der Zwischenfinanzierung
        entgeltCent: parseEuro(entgelt.input.value || '0', 'Jahresentgelt'),
        entgeltMonat: Number(entgeltMonat.select.value),
        zulageCent: a === 'bauspardarlehen' ? parseEuro(zulage.input.value || '0', 'Zulage') : 0,
        zulageMonat: Number(zulageMonat.select.value),
        notiz: notiz.input.value,
      };
      if (a === 'annuitaet' || a === 'bauspardarlehen') {
        const restCent = parseEuro(startRest.input.value, 'Restschuld');
        if (!startDatum.input.value || restCent == null) throw new Error('Bitte den Startpunkt eintragen: Datum und Restschuld laut Bank.');
        // Weitere Stände laut Bank bleiben; der Startpunkt ersetzt den bisherigen ersten
        const weitere = (f?.staende ?? []).slice(1).filter((x) => x.datum.slice(0, 7) > startDatum.input.value.slice(0, 7));
        Object.assign(eingabeDaten, { endeAm: ende.input.value, staende: [{ datum: startDatum.input.value, restschuldCent: restCent }, ...weitere] });
      } else if (a === 'bausparvertrag') {
        const gCent = parseEuro(gBetrag.input.value, 'Guthaben');
        if (!gDatum.input.value || gCent == null) throw new Error('Bitte den Startpunkt eintragen: Datum und Guthaben laut Bausparkasse.');
        const weitere = (f?.guthabenStaende ?? []).slice(1).filter((x) => x.datum.slice(0, 7) > gDatum.input.value.slice(0, 7));
        const bwzText = bwz.input.value.trim();
        Object.assign(eingabeDaten, {
          bausparsummeCent: parseEuro(summe.input.value, 'Bausparsumme'),
          bewertungszahl: bwzText ? parseProzent(bwzText, 'Bewertungszahl') : null,
          zuteilungAm: zuteilung.input.value,
          guthabenStaende: [{ datum: gDatum.input.value, guthabenCent: gCent }, ...weitere],
          guthabenzinsProzent: parseProzent(gZins.input.value || '0', 'Guthabenzins'),
          sparIds: spar.ids(),
          staende: f?.art === 'bausparvertrag' ? f.staende ?? [] : [],
          abloesungAm: abloesung.input.value || null,
          kontoId: abloesung.input.value ? kontoWahl.select.value : null,
          kategorieId: abloesung.input.value ? katWahl.select.value : null,
        });
      } else {
        Object.assign(eingabeDaten, { kreditId: kreditWahl.select.value, bausparId: bausparWahl.select.value, kontoId: kontoWahl.select.value, kategorieId: katWahl.select.value });
      }
      const neu = baueFinanzierung(eingabeDaten, { finanzierungen: daten.finanzierungen ?? [], alt: f });
      await db.speichere('finanzierungen', neu);
      offen.add(neu.id);
      toast(f ? 'Gespeichert' : 'Baustein angelegt');
      datenGeaendert();
    },
  });
}
