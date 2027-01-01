// Tab „Auswertungen“, Ansicht „Dashboard“ (D287): ein Monat auf einen Blick. Gerechnet wird in js/dashboard.js.

import { h } from '../dom.js';
import { formatEuro, formatDatum, monatKurz, monatLang } from '../format.js';
import { dialog, toast, katPunkt } from '../ui.js';
import { farbenZuordnung } from '../farben.js';
import { STANDARD_FILTER } from '../auswertung.js';
import { zeitleiste, nurWirksam, plusMonate, monatsende } from '../prognose.js';
import { sortiereKonten } from '../konten.js';
import { dashboardWerte, ersterMonat } from '../dashboard.js';
import { oeffneBuchungsdialog } from './buchung-dialog.js';
import { SEITE, zustand } from './auswertung-zustand.js';
import { sonderWahl } from './auswertung-filter.js';

const SVG = 'http://www.w3.org/2000/svg';
const monatsname = (m) => monatLang(m).split(' ')[0];
const mitPlus = (cent) => (cent > 0 ? '+' : '') + formatEuro(cent);
/** Obergrenze einer Achse in feineren Stufen als in der Analyse, damit die Kurven die Fläche besser füllen */
function obergrenze(wert) {
  const potenz = 10 ** Math.floor(Math.log10(wert));
  return ([1, 1.2, 1.5, 2, 3, 4, 5, 6, 8].find((s) => s * potenz >= wert) ?? 10) * potenz;
}
const zahl = (cent) => (cent / 100).toLocaleString('de-DE', { maximumFractionDigits: 0 });

/**
 * neu(): Dashboard neu zeichnen (anderer Monat/Konto); springe(modus): in eine andere Ansicht wechseln,
 * nachdem der Filter gesetzt wurde; neuZeichnen(): ganze Seite samt Filterbereich (Wahl der Sonderausgaben, D295).
 */
export function dashboard(daten, heute, { neu, neuZeichnen, springe }) {
  const { sonder } = zustand.filter;
  const konten = sortiereKonten(daten.konten.filter((k) => !k.archiviert));
  if (!konten.some((k) => k.id === zustand.dashKonto)) zustand.dashKonto = null;
  const kontoId = zustand.dashKonto;
  const aktuellerMonat = heute.slice(0, 7);
  const erster = ersterMonat(daten.buchungen, heute, kontoId);
  let monat = zustand.dashMonat ?? aktuellerMonat;
  if (monat < erster) { // anderes Konto mit späterem Beginn gewählt
    monat = erster;
    zustand.dashMonat = monat === aktuellerMonat ? null : monat;
  }

  const zl = zeitleiste(nurWirksam({ ...daten, buchungen: daten.hauptBuchungen }), heute, plusMonate(aktuellerMonat, 12));
  const w = dashboardWerte({ ...daten, zl, monat, heute, kontoId, sonder });

  const wechsle = (m) => { zustand.dashMonat = m === aktuellerMonat ? null : m; neu(); };
  const pfeil = (text, name, ziel, aus) => h('button', {
    type: 'button', class: 'knopf db-pfeil', 'aria-label': name, disabled: aus, onclick: () => wechsle(ziel),
  }, text);
  const kontoWahl = konten.length > 1 && h('select', {
    class: 'knopf db-konto', 'aria-label': 'Konto', onchange: (e) => { zustand.dashKonto = e.target.value || null; neu(); },
  }, h('option', { value: '' }, 'Alle Konten'), konten.map((k) => h('option', { value: k.id, selected: k.id === kontoId }, k.name)));

  /** Liste oder Analyse mit genau diesem Monat, Konto und dieser Kategorie öffnen */
  const zeige = (modus, kategorieId, { konto = kontoId, zeitraum = null, sonderausgaben = sonder } = {}) => {
    zustand.filter = {
      ...STANDARD_FILTER, zeitraum: 'eigen', von: zeitraum?.von ?? `${monat}-01`, bis: zeitraum?.bis ?? monatsende(`${monat}-01`),
      kontoIds: konto ? [konto] : [], kategorieIds: kategorieId ? [kategorieId] : [], sonder: sonderausgaben,
    };
    zustand.sichtbar = SEITE;
    zustand.vorMonatswahl = null;
    springe(modus);
  };

  return h('div', { class: 'dashboard' },
    h('div', { class: 'db-kopf' },
      h('div', { class: 'db-monat' },
        pfeil('‹', 'Vorheriger Monat', plusMonate(monat, -1), monat <= erster),
        h('strong', { 'aria-live': 'polite' }, monatLang(monat)),
        pfeil('›', 'Nächster Monat', plusMonate(monat, 1), monat >= aktuellerMonat)),
      kontoWahl,
      sonderWahl(neuZeichnen, 'db-sonder')),
    sonder !== 'alle' && h('p', { class: 'hinweis' }, sonder === 'ohne'
      ? 'Ohne Sonderausgaben. Budgets und Kontostand rechnen weiter mit allen Buchungen.'
      : 'Nur Sonderausgaben. Budgets und Kontostand rechnen weiter mit allen Buchungen.'),
    kacheln(w),
    h('div', { class: 'db-raster' },
      auffaelligKarte(w, zl, daten, kontoId, zeige),
      monateKarte(w),
      tempoKarte(w),
      kategorienKarte(w, daten, zeige),
      budgetKarte(w, daten, zeige),
      kontostandKarte(w)));
}

/* --------------------------- Kennzahlen --------------------------- */

const vergleichsText = (w) => (w.aktuell ? `bis ${String(w.bisTag).padStart(2, '0')}. ${monatsname(w.vormonat)}` : `im ${monatsname(w.vormonat)}`);

function kacheln(w) {
  const kachel = (titel, cent, text, klasse = '', textKlasse = '') => h('div', { class: 'bereich db-kachel' },
    h('div', { class: 'klein' }, titel),
    h('div', { class: `db-wert ${klasse}` }, formatEuro(cent)),
    h('div', { class: `klein ${textKlasse}` }, text));
  // Weniger ausgegeben bzw. mehr eingenommen = gut (grün); sonst neutral, damit nichts unnötig alarmiert
  const gegen = (jetzt, vorher, wenigerIstGut) => {
    if (vorher === null) return ['noch kein Vormonat erfasst'];
    const d = jetzt - vorher;
    if (d === 0) return [`wie ${vergleichsText(w)}`];
    return [`${formatEuro(Math.abs(d))} ${d < 0 ? 'weniger' : 'mehr'} als ${vergleichsText(w)}`, (d < 0) === wenigerIstGut ? 'plus' : ''];
  };
  const [aText, aKlasse] = gegen(w.ausgaben, w.vorAusgaben, true);
  const [eText, eKlasse] = gegen(w.einnahmen, w.vorEinnahmen, false);
  const offen = [w.nochAusgaben > 0 && `${formatEuro(w.nochAusgaben)} Ausgaben`, w.nochEinnahmen > 0 && `${formatEuro(w.nochEinnahmen)} Einnahmen`].filter(Boolean);
  const t = w.tiefster;
  const nurSonder = w.sonder === 'nur'; // D295: dann gibt es keine Einnahmen und keinen sinnvollen Saldo
  return h('div', { class: 'db-kacheln' + (nurSonder ? ' zwei' : '') },
    kachel(w.aktuell ? 'Ausgaben bis heute' : 'Ausgaben', w.ausgaben, aText, '', aKlasse),
    !nurSonder && kachel(w.aktuell ? 'Einnahmen bis heute' : 'Einnahmen', w.einnahmen, eText, '', eKlasse),
    !nurSonder && kachel(w.aktuell ? 'Saldo am Monatsende' : 'Saldo', w.saldo,
      w.aktuell ? (offen.length ? `erwartet, noch ${offen.join(' und ')}` : 'nichts mehr erwartet') : 'Einnahmen minus Ausgaben', w.saldo < 0 ? 'negativ' : w.saldo > 0 ? 'plus' : ''),
    kachel('Tiefster Kontostand', t.stand, `${t.monat ? `Ende ${monatLang(t.monat)}, erwartet` : 'heute'}`, t.stand < 0 ? 'negativ' : ''));
}

/* --------------------------- Diagramme --------------------------- */

const karte = (klasse, titel, unter, ...inhalt) => h('section', { class: `bereich db-karte ${klasse}` },
  h('div', {}, h('h2', {}, titel), unter && h('p', { class: 'klein db-unter' }, unter)), inhalt);

/** Zeile über dem Diagramm: zeigt die Werte der angetippten bzw. überfahrenen Stelle */
function ablesung(texte, start) {
  const zeile = h('p', { class: 'db-ablesung', role: 'status' }, texte[start]);
  const verbinde = (el, i) => {
    const zeige = () => { zeile.textContent = texte[i]; };
    for (const e of ['mouseenter', 'focus', 'click']) el.addEventListener(e, zeige);
    el.addEventListener('mouseleave', () => { zeile.textContent = texte[start]; });
    return el;
  };
  return { zeile, verbinde };
}

const achse = (werte) => h('div', { class: 'db-achse', 'aria-hidden': 'true' }, werte.map(({ cent, oben }) => h('span', { style: `top:${oben}%` }, zahl(cent))));
const gitter = (werte) => h('div', { class: 'db-gitter', 'aria-hidden': 'true' }, werte.map(({ cent, oben }) => h('span', { class: cent === 0 ? 'null' : null, style: `top:${oben}%` })));

function monateKarte(w) {
  const nurSonder = w.sonder === 'nur'; // D295
  const max = obergrenze(Math.max(1, ...w.monate.flatMap((z) => [z.einnahmen + z.einnahmenErwartet, z.ausgaben + z.ausgabenErwartet])));
  const linien = [1, 0.5, 0].map((t) => ({ cent: max * t, oben: (1 - t) * 100 }));
  const texte = w.monate.map((z) => `${monatKurz(z.monat)}: ${nurSonder ? '' : `${formatEuro(z.einnahmen + z.einnahmenErwartet)} rein, `}${formatEuro(z.ausgaben + z.ausgabenErwartet)} raus`
    + (z.zukunft || z.aktuell ? ' (erwartet)' : ''));
  const start = Math.max(0, w.monate.findIndex((z) => z.monat === w.monat));
  const { zeile, verbinde } = ablesung(texte, start);
  const balken = (art, ist, erwartet) => h('span', { class: `db-balken ${art}`, style: `height:${((ist + erwartet) / max) * 100}%` },
    erwartet > 0 && h('span', { class: 'db-erw', style: `flex:${erwartet}` }),
    ist > 0 && h('span', { style: `flex:${ist}` }));
  return karte('breit', nurSonder ? 'Sonderausgaben' : 'Einnahmen und Ausgaben', 'je Monat, ohne Umbuchungen',
    h('div', { class: 'legende' },
      !nurSonder && h('span', {}, h('span', { class: 'legende-punkt db-ein' }), 'Einnahmen'),
      h('span', {}, h('span', { class: 'legende-punkt db-aus' }), 'Ausgaben'),
      h('span', { class: 'klein' }, 'blass = erwartet')),
    zeile,
    h('div', { class: 'db-diagramm' }, achse(linien),
      h('div', { class: 'db-flaeche' },
        h('div', { class: 'db-plot' }, gitter(linien),
          h('div', { class: 'db-spalten' }, w.monate.map((z, i) => verbinde(h('button', { type: 'button', class: 'db-spalte', 'aria-label': texte[i] },
            !nurSonder && balken('db-ein', z.einnahmen, z.einnahmenErwartet), balken('db-aus', z.ausgaben, z.ausgabenErwartet)), i)))),
        h('div', { class: 'db-x db-x-spalten', 'aria-hidden': 'true' }, w.monate.map((z) => h('span', { class: z.monat === w.monat ? 'jetzt' : null }, monatKurz(z.monat).slice(0, 3)))))));
}

/** Liniendiagramm: reihen = [{ werte, klasse, flaeche? }], alle auf derselben x-Einteilung mit `anzahl` Stellen */
function linienPlot({ reihen, anzahl, min, max, linien, punkte, texte, verbinde }) {
  const x = (i) => (anzahl > 1 ? (i / (anzahl - 1)) * 100 : 0);
  const y = (v) => ((max - v) / (max - min)) * 100;
  const svg = document.createElementNS(SVG, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' })) svg.setAttribute(k, v);
  const pfad = (d, klasse) => {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    p.setAttribute('class', klasse);
    svg.append(p);
  };
  for (const r of reihen.filter((q) => q.werte.length)) {
    const d = r.werte.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)} ${y(v).toFixed(2)}`).join('');
    if (r.flaeche) pfad(`${d}L${x(r.werte.length - 1).toFixed(2)} ${y(0).toFixed(2)}L0 ${y(0).toFixed(2)}Z`, 'flaeche');
    pfad(d, `linie ${r.klasse}`);
  }
  return h('div', { class: 'db-plot' }, gitter(linien.map((cent) => ({ cent, oben: y(cent) }))), svg,
    punkte.map((p) => h('span', { class: `db-punkt ${p.klasse}`, style: `left:${x(p.i)}%;top:${y(p.wert)}%` })),
    h('div', { class: 'db-treffer', style: `margin:0 ${-50 / Math.max(1, anzahl - 1)}%` },
      texte.map((t, i) => verbinde(h('button', { type: 'button', 'aria-label': t }), i))));
}

function tempoKarte(w) {
  const { jetzt, vorher } = w.tempo;
  const anzahl = Math.max(31, jetzt.length, vorher.length);
  const max = obergrenze(Math.max(1, ...jetzt, ...vorher));
  const linien = [max, max / 2, 0];
  const name = monatsname(w.monat);
  const vorname = monatsname(w.vormonat);
  const kurz = (m) => monatKurz(m).slice(0, 3);
  const texte = Array.from({ length: anzahl }, (_, i) => `Bis ${i + 1}.: ` + [
    i < jetzt.length && `${kurz(w.monat)} ${formatEuro(jetzt[i])}`,
    vorher.length > 0 && `${kurz(w.vormonat)} ${formatEuro(vorher[Math.min(i, vorher.length - 1)])}`,
  ].filter(Boolean).join(', '));
  const letzter = jetzt.length - 1;
  const { zeile, verbinde } = ablesung(texte, letzter);
  return karte('schmal', 'Ausgabentempo', 'Tag für Tag zusammengezählt',
    h('div', { class: 'legende' },
      h('span', {}, h('span', { class: 'legende-punkt db-aus' }), name),
      vorher.length > 0 && h('span', {}, h('span', { class: 'legende-punkt db-vor' }), vorname)),
    zeile,
    h('div', { class: 'db-diagramm' }, achse(linien.map((cent) => ({ cent, oben: ((max - cent) / max) * 100 }))),
      h('div', { class: 'db-flaeche' },
        linienPlot({
          anzahl, min: 0, max, linien, texte, verbinde,
          reihen: [{ werte: vorher, klasse: 'vor' }, { werte: jetzt, klasse: 'aus' }],
          punkte: [{ i: letzter, wert: jetzt[letzter], klasse: 'aus' }],
        }),
        h('div', { class: 'db-x', 'aria-hidden': 'true' }, ['1.', '11.', '21.', '31.'].map((t) => h('span', {}, t))))));
}

function kontostandKarte(w) {
  const werte = w.stand.map((z) => z.stand);
  const max = obergrenze(Math.max(1, ...werte));
  const tief = Math.min(0, ...werte);
  const min = tief < 0 ? -obergrenze(-tief) : 0;
  // Bei kleinem Minus nur so weit nach unten wie nötig, damit die Kurve nicht zusammengedrückt wird
  const unten = min < 0 && -tief < max / 10 ? -max / 10 : min;
  const linien = unten < 0 && unten !== -max / 10 ? [max, 0, unten] : [max, max / 2, 0];
  const texte = w.stand.map((z) => `${z.monat ? `Ende ${monatKurz(z.monat)}, erwartet` : 'Heute'}: ${formatEuro(z.stand)}`);
  const i = w.stand.indexOf(w.tiefster);
  const { zeile, verbinde } = ablesung(texte, i);
  const marken = [0, 4, 8, w.stand.length - 1].filter((n, k, a) => n < w.stand.length && a.indexOf(n) === k);
  return karte('breit', `Kontostand bis ${monatLang(w.stand.at(-1).monat)}`, 'Prognose, jeweils am Monatsende',
    zeile,
    h('div', { class: 'db-diagramm' }, achse(linien.map((cent) => ({ cent, oben: ((max - cent) / (max - unten)) * 100 }))),
      h('div', { class: 'db-flaeche' },
        linienPlot({
          anzahl: werte.length, min: unten, max, linien, texte, verbinde,
          reihen: [{ werte, klasse: 'ein', flaeche: true }],
          punkte: [{ i, wert: werte[i], klasse: werte[i] < 0 ? 'minus' : 'ein' }],
        }),
        h('div', { class: 'db-x db-x-frei', 'aria-hidden': 'true' }, marken.map((n) => h('span', {
          style: `left:${(n / (werte.length - 1)) * 100}%`, class: n === 0 ? 'links' : n === werte.length - 1 ? 'rechts' : null,
        }, n === 0 ? 'Heute' : monatKurz(w.stand[n].monat)))))));
}

/* --------------------------- Listen --------------------------- */

function kategorienKarte(w, daten, zeige) {
  const farben = farbenZuordnung(daten.kategorien);
  const vorher = w.vorAusgaben;
  const unterschied = (jetzt, vor) => {
    const d = jetzt - vor;
    return h('td', { class: d < 0 ? 'plus' : d > 0 ? 'negativ' : 'gedaempft' }, d === 0 ? 'gleich' : mitPlus(d));
  };
  return karte('breit', 'Kategorien', w.mitVormonat ? `Vergleich mit den Ausgaben ${vergleichsText(w)}` : null,
    w.kategorien.length === 0 ? h('p', { class: 'leer' }, 'Keine Ausgaben in diesem Monat.')
      : h('table', { class: 'tabelle db-tabelle' },
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Kategorie'), h('th', { scope: 'col' }, monatsname(w.monat)),
          w.mitVormonat && h('th', { scope: 'col', class: 'db-breit-spalte' }, monatsname(w.vormonat)),
          w.mitVormonat && h('th', { scope: 'col' }, 'Unterschied'))),
        h('tbody', {}, w.kategorien.map((k) => h('tr', {},
          h('td', {}, k.id
            ? h('button', { type: 'button', class: 'db-kategorie', title: 'In der Analyse ansehen', onclick: () => zeige('analyse', k.id) },
              katPunkt(farben.get(k.id)?.hex), h('span', {}, k.name))
            : k.name),
          h('td', {}, formatEuro(k.jetzt)),
          w.mitVormonat && h('td', { class: 'gedaempft db-breit-spalte' }, formatEuro(k.vorher)),
          w.mitVormonat && unterschied(k.jetzt, k.vorher)))),
        h('tfoot', {}, h('tr', {}, h('td', {}, 'Gesamt'), h('td', {}, formatEuro(w.ausgaben)),
          w.mitVormonat && h('td', { class: 'db-breit-spalte' }, formatEuro(vorher)),
          w.mitVormonat && unterschied(w.ausgaben, vorher)))));
}

function budgetKarte(w, daten, zeige) {
  const konto = new Map(daten.konten.map((k) => [k.id, k]));
  const mehrere = new Set(w.budgets.map((b) => b.kontoId)).size > 1;
  return karte('schmal', 'Budgets', w.aktuell && w.budgets.length > 0 ? 'Der Strich zeigt, wie viel der Zeit vorbei ist' : null,
    w.budgets.length === 0 ? h('p', { class: 'leer' }, 'Keine Budgets für diesen Monat.')
      : h('ul', { class: 'db-budgets' }, w.budgets.map((b) => {
        const ueber = b.ist > b.budget;
        const rest = b.budget - b.ist;
        const eng = !ueber && b.offen > rest;
        const anteil = Math.min(1, Math.max(0, b.ist / b.budget));
        return h('li', {}, h('button', { type: 'button', title: 'Buchungen ansehen', onclick: () => zeige('liste', b.id, { konto: b.kontoId, zeitraum: b.zeitraum, sonderausgaben: 'alle' }) },
          h('span', { class: 'db-budget-kopf' },
            h('span', { class: 'db-budget-name' }, b.name, mehrere && h('span', { class: 'klein' }, ` ${konto.get(b.kontoId)?.name ?? ''}`)),
            h('span', { class: 'betrag' }, formatEuro(b.ist), h('span', { class: 'klein' }, ` von ${formatEuro(b.budget)}`))),
          h('span', { class: 'meter-huelle db-meter' },
            h('span', { class: 'meter' + (ueber ? ' ueber' : '') }, h('span', { class: 'meter-ist', style: `width:${anteil * 100}%` })),
            w.aktuell && h('span', { class: 'meter-zeit', style: `left:${(b.zeit * 100).toFixed(1)}%` })),
          h('span', { class: 'klein' + (ueber || eng ? ' warn-text' : '') },
            ueber ? `${formatEuro(-rest)} überschritten` : `${formatEuro(rest)} frei` + (b.offen > 0 ? `, ${formatEuro(b.offen)} noch eingeplant` : ''),
            b.vorgemerkt > 0 && ` · inkl. ${formatEuro(b.vorgemerkt)} vorgemerkt`)));
      })));
}

/** „Was auffällt“: höchstens drei Punkte, jeder führt per Antippen zu den Buchungen dahinter */
function auffaelligKarte(w, zl, daten, kontoId, zeige) {
  const { minusMonat, groesste } = w.auffaellig;
  const ueber = w.budgets.filter((b) => b.ist > b.budget);
  const punkte = [
    minusMonat && {
      warnung: true,
      titel: `${monatLang(minusMonat.monat)}: mehr Ausgaben als Einnahmen`,
      text: `${formatEuro(minusMonat.ausgaben)} raus, ${formatEuro(minusMonat.einnahmen)} rein (erwartet)`,
      klick: () => postenDialog(minusMonat, kontoId ? zl.jeKonto.get(kontoId) : zl.gesamt),
    },
    ueber.length > 0 && {
      warnung: true,
      titel: ueber.length === 1 ? `Budget ${ueber[0].name} überschritten` : `${ueber.length} Budgets überschritten`,
      text: ueber.length === 1 ? `${formatEuro(ueber[0].ist)} von ${formatEuro(ueber[0].budget)}` : ueber.map((b) => b.name).join(', '),
      klick: () => zeige('liste', ueber[0].id, { konto: ueber[0].kontoId, zeitraum: ueber[0].zeitraum, sonderausgaben: 'alle' }),
    },
    groesste && {
      titel: 'Größte Ausgabe außer der Reihe',
      text: `${groesste.partner?.trim() || groesste.notiz?.trim() || daten.kategorien.find((k) => k.id === groesste.kategorieId)?.name || 'Ausgabe'}, ${formatEuro(groesste.betragCent)} am ${formatDatum(groesste.datum)}`,
      klick: () => (groesste.archivJahr ? toast(`Archiv ${groesste.archivJahr}: nur lesen.`) : oeffneBuchungsdialog(groesste)),
    },
  ].filter(Boolean);
  if (punkte.length === 0) return null;
  return karte('ganz db-auffaellig', 'Was auffällt', null,
    h('ul', {}, punkte.map((p) => h('li', {}, h('button', { type: 'button', onclick: p.klick },
      h('span', { class: 'db-zeichen' + (p.warnung ? ' warn-text' : ''), 'aria-hidden': 'true' }, p.warnung ? '⚠' : 'ⓘ'),
      h('span', { class: 'db-punkt-text' }, h('span', {}, p.titel), h('span', { class: 'klein' }, p.text)),
      h('span', { class: 'gedaempft', 'aria-hidden': 'true' }, '›'))))));
}

/** Woraus sich die erwarteten Ausgaben eines Monats zusammensetzen, größte zuerst */
function postenDialog({ monat, ausgaben }, zeilen) {
  const posten = (zeilen.find((z) => z.monat === monat)?.posten ?? []).filter((p) => p.wirkung < 0 && !p.umbuchung).sort((a, b) => a.wirkung - b.wirkung);
  dialog({
    titel: `Erwartete Ausgaben ${monatLang(monat)}`,
    inhalt: [
      h('p', { class: 'klein gedaempft' }, `Zusammen ${formatEuro(ausgaben)}. Ändern kannst du sie unter Annahmen oder in der Übersicht.`),
      h('ul', { class: 'db-posten' }, posten.map((p) => h('li', {}, h('span', {}, p.text), h('span', { class: 'betrag' }, formatEuro(p.wirkung))))),
    ],
    speichernText: 'Schließen',
    abbrechenText: null,
  });
}
