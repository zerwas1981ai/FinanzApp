// D265: Bereich „Finanzierung“ unter Projekte – Schritt 1: Annuitätendarlehen mit Tilgungsplan.
// Je Kredit: Kennzahlen (Restschuld jetzt und am Laufzeitende, Zinsen), Tilgungsplan je Jahr (aufklappbar je Monat)
// und Stände laut Bank mit Abweichung. Die Rate kommt aus verknüpften wiederkehrenden Buchungen – nichts doppelt.
// D269 (Schritt 2): Bauspardarlehen, Klammer „Finanzierung“ (z. B. „Haus“) mit Gesamtsummen, Vorschlag „Ende der Rate“.

import { h } from '../dom.js';
import * as db from '../db.js';
import { formatEuro, formatDatum, formatMonat, heuteIso, parseEuro, centZuEingabe } from '../format.js';
import { dialog, frage, toast, eingabe, auswahl, datenGeaendert, kurzLang } from '../ui.js';
import { annahmeTitel, betragAm } from '../prognose.js';
import { ART_TEXT, tilgungsplan, baueFinanzierung, parseProzent, endeVorschlag, mitEndeDerRate, gruppiere } from '../finanzierung.js';

const offen = new Set(); // aufgeklappte Kredite, solange die App offen ist
const offeneJahre = new Set(); // aufgeklappte Jahre im Tilgungsplan ("kreditId|jahr")
const nachName = (a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });
const monatText = (m) => formatMonat(Number(m.slice(0, 4)), Number(m.slice(5, 7)));
// Am Handy kurz: „09/2026“
const monatZelle = (m) => [h('span', { class: 'nur-breit' }, monatText(m)), h('span', { class: 'nur-schmal' }, `${m.slice(5, 7)}/${m.slice(0, 4)}`)];
const prozentText = (x) => `${x.toLocaleString('de-DE', { maximumFractionDigits: 3 })} %`;
const MONATSNAMEN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/**
 * Der Bereich unter Projekte (D265).
 * daten: braucht finanzierungen, wiederkehrend, buchungen, kategorien
 */
export function finanzierungBereich(daten) {
  const heute = heuteIso();
  const liste = [...(daten.finanzierungen ?? [])].sort(nachName);
  // D269: Klammer „Finanzierung“ – benannte Gruppen mit Gesamtsummen, Bausteine ohne Gruppe darunter
  const gruppen = gruppiere(liste, daten, heute);
  const mitNamen = gruppen.some((g) => g.name);
  const gruppenBlock = (g) => {
    const zeilen = h('ul', { class: 'vertrag-liste' }, g.bausteine.map(({ f, plan }) => h('li', {}, kreditZeile(f, plan, daten, heute))));
    if (!g.name) return mitNamen ? h('div', { class: 'finanzierung-gruppe' }, h('h3', { class: 'finanzierung-gruppe-name' }, 'Ohne Finanzierung'), zeilen) : zeilen;
    return h('div', { class: 'finanzierung-gruppe' },
      h('div', { class: 'vertrag-summe finanzierung-gruppe-kopf' },
        h('span', {}, h('strong', {}, g.name), h('span', { class: 'klein gedaempft' }, ` · ${g.bausteine.length} ${g.bausteine.length === 1 ? 'Baustein' : 'Bausteine'}`)),
        h('span', { class: 'klein' }, 'Monatsrate ', h('strong', {}, formatEuro(g.rateCent)), ' · Restschuld heute ', h('strong', { class: 'betrag' }, formatEuro(g.restschuldHeuteCent)))),
      zeilen);
  };
  return h('section', { class: 'bereich vertraege finanzierung', 'aria-labelledby': 'titel-finanzierung' },
    h('div', { class: 'bereich-kopf' },
      h('h2', { id: 'titel-finanzierung' }, 'Finanzierung'),
      h('div', { class: 'knopfreihe' },
        h('button', { type: 'button', class: 'knopf knopf-primaer', onclick: () => kreditDialog(null, daten) }, '+ Darlehen'))),
    h('p', { class: 'hinweis erklaerung' },
      'Tilgungsplan für deine Kredite. Ausgangspunkt ist die Restschuld laut Bank (z. B. Jahresauszug). Von dort rechnet die App ' +
      'Monat für Monat weiter: Zins = Restschuld × Sollzins ÷ 12, der Rest der Rate ist Tilgung, Sondertilgungen tilgen ganz. ' +
      'Die Zahlungen kommen aus den verknüpften wiederkehrenden Buchungen – gebuchte mit dem echten Betrag, künftige mit dem geplanten. ' +
      'Trägst du später einen neuen Stand laut Bank ein, zeigt die App die Abweichung und rechnet mit dem Bankwert weiter. ' +
      'Bauspardarlehen laufen, bis sie abbezahlt sind; Jahresentgelt und staatliche Zulage rechnet die App mit ein. ' +
      'Mit „Gehört zu Finanzierung“ fasst du Bausteine zusammen, z. B. Kredit und Bausparverträge zu „Haus“. ' +
      'Der Zinssatz ist die einzige Prozentzahl in der App: Er steht fest im Vertrag (keine Schätzung).'),
    liste.length === 0
      ? h('p', { class: 'leer' }, 'Noch kein Darlehen. Lege mit „+ Darlehen“ deinen Kredit oder ein Bauspardarlehen an.')
      : h('div', { class: 'finanzierung-gruppen' }, gruppen.map(gruppenBlock)));
}

/** Eine aufklappbare Zeile je Darlehen */
function kreditZeile(f, p, daten, heute) {
  const angabe = (titel, ...wert) => h('div', { class: 'vertrag-angabe' }, h('span', { class: 'klein gedaempft' }, titel), h('span', {}, ...wert));
  const wiederkehrend = daten.wiederkehrend ?? [];
  const zahlungText = (ids) => ids.map((id) => wiederkehrend.find((w) => w.id === id)).filter(Boolean)
    .map((w) => `${annahmeTitel(w, daten.kategorien)} (${formatEuro(betragAm(w.stufen, heute))})`).join(', ');
  const vorbei = p.endeMonat < p.dieserMonat || (p.abbezahltMonat && p.restschuldHeuteCent <= 0);
  const bisText = f.endeAm ? 'Noch bis Laufzeitende' : 'Noch bis abbezahlt';
  const summenText = (x) => `Zinsen ${formatEuro(x.zinsCent)} · Tilgung ${formatEuro(x.tilgungCent)}` + (x.entgeltCent ? ` · Entgelt ${formatEuro(x.entgeltCent)}` : '');
  const vorschlag = endeVorschlag(f, p, daten); // D269
  const jahr = p.dieserMonat.slice(0, 4);

  const angaben = [
    angabe('Art', `${ART_TEXT[f.art]} · Sollzins ${prozentText(f.sollzinsProzent)}`),
    angabe('Läuft bis', f.endeAm ? formatDatum(f.endeAm) : 'kein festes Ende – bis es abbezahlt ist'),
    angabe('Rate', zahlungText(f.ratenIds) || h('span', { class: 'warn-text' }, '⚠ wiederkehrende Buchung fehlt')),
    f.sondertilgungIds?.length > 0 && angabe('Sondertilgung', zahlungText(f.sondertilgungIds) || '–'),
    (f.zulageCent > 0 || f.entgeltCent > 0) && angabe('Jährlich', [
      f.zulageCent > 0 && `Zulage ${formatEuro(f.zulageCent)} im ${MONATSNAMEN[f.zulageMonat - 1]}`,
      f.entgeltCent > 0 && `Jahresentgelt ${formatEuro(f.entgeltCent)} im ${MONATSNAMEN[f.entgeltMonat - 1]}`,
    ].filter(Boolean).join(' · ')),
    angabe('Startpunkt', `${formatEuro(p.start.restschuldCent)} am ${formatDatum(p.start.datum)} laut Bank`),
    !vorbei && angabe(`Restschuld heute (${formatDatum(heute)})`, h('strong', {}, formatEuro(p.restschuldHeuteCent)),
      p.naechste ? h('span', { class: 'klein gedaempft' }, ` · nächste Rate ${formatDatum(p.naechste.datum)}: Tilgung ${formatEuro(p.naechste.tilgungCent + p.naechste.sondertilgungCent)}`) : ''),
    p.abbezahltMonat
      ? angabe('Abbezahlt', h('strong', { class: 'plus' }, monatText(p.abbezahltMonat)), p.abbezahltMonat >= p.dieserMonat ? ' (voraussichtlich)' : '')
      : f.endeAm
        ? angabe(`Restschuld am ${formatDatum(f.endeAm)}`, h('strong', {}, formatEuro(p.restschuldAmEndeCent)), ' – muss dann abgelöst werden')
        : angabe('Abbezahlt', h('span', { class: 'warn-text' }, `nicht bis Ende 2050 – Rest dann ${formatEuro(p.restschuldAmEndeCent)}`)),
    !vorbei && angabe(`${jahr}`, summenText(p.diesesJahr)),
    !vorbei && angabe(bisText, summenText(p.nochBisEnde)),
    p.bisher.zinsCent + p.bisher.tilgungCent > 0 && angabe(`Seit ${formatDatum(p.start.datum)}`, summenText(p.bisher)),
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
    !vorschlag && p.nachEnde > 0 && angabe('Hinweis', h('span', { class: 'warn-text' },
      `Die Rate läuft nach dem ${formatDatum(f.endeAm)} weiter (${p.nachEnde} Zahlungen in den 2 Jahren danach). ` +
      'Im Tilgungsplan zählen sie nicht; in der Prognose schon. Ein Ende kannst du bei der wiederkehrenden Buchung eintragen.')),
    f.notiz && angabe('Notiz', f.notiz),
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

  // Oben rechts: Restschuld heute (D268); erst wenn abbezahlt bzw. vorbei etwas anderes
  const rechts = p.abbezahltMonat && p.restschuldHeuteCent <= 0
    ? h('span', { class: 'vertrag-kosten klein plus' }, `abbezahlt ${monatText(p.abbezahltMonat)}`)
    : h('span', { class: 'betrag annahme vertrag-kosten' }, h('strong', {}, formatEuro(p.endeMonat < p.dieserMonat ? p.restschuldAmEndeCent : p.restschuldHeuteCent)));
  const mitte = p.abbezahltMonat ? `abbezahlt ${monatText(p.abbezahltMonat)}`
    : f.endeAm ? `bis ${formatDatum(f.endeAm)} · Rest dann ${formatEuro(p.restschuldAmEndeCent)}` : '';
  const d = h('details', { class: 'vertrag', open: offen.has(f.id) },
    h('summary', { class: 'vertrag-kopf' },
      h('span', { class: 'vertrag-name' }, h('strong', {}, f.name), h('span', { class: 'klein gedaempft' }, ` · ${f.art === 'bauspardarlehen' ? 'Bauspar · ' : ''}${prozentText(f.sollzinsProzent)}`)),
      h('span', { class: 'vertrag-stand klein gedaempft' }, h('span', { class: 'nur-breit' }, mitte)),
      rechts),
    h('div', { class: 'vertrag-inhalt' }, ...inhalt));
  d.addEventListener('toggle', () => { if (d.open) offen.add(f.id); else offen.delete(f.id); });
  return d;
}

/** Tilgungsplan: eine Zeile je Jahr, per Antippen die Monate darunter */
function planTabelle(f, p, mitSonder) {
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
      h('td', { class: 'spalte-rate' }, formatEuro(m.rateCent)),
      h('td', {}, formatEuro(m.zinsCent)),
      h('td', { class: m.tilgungCent < 0 ? 'negativ' : '' }, ...tilgung(m.tilgungCent, extra(m))),
      mitSonder && h('td', { class: 'spalte-sonder' }, extra(m) ? formatEuro(extra(m)) : ''),
      mitEntgelt && h('td', { class: 'spalte-sonder' }, m.entgeltCent ? `+${formatEuro(m.entgeltCent)}` : ''),
      h('td', {}, m.bank ? h('span', { title: 'Mit dem Stand laut Bank abgeglichen' }, `🏦 ${formatEuro(m.restschuldCent)}`) : formatEuro(m.restschuldCent))));
    const jahresZeile = h('tr', {
      class: 'tilgung-jahr', tabindex: 0, role: 'button', 'aria-expanded': String(auf),
      onclick: () => umschalten(), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); umschalten(); } },
    },
    h('td', {}, h('span', { class: 'tilgung-pfeil' }, auf ? '▾' : '▸'), ` ${j.jahr}`, j.monate.length < 12 ? h('span', { class: 'klein gedaempft nur-breit' }, ` (${j.monate.length} M.)`) : ''),
    h('td', { class: 'spalte-rate' }, formatEuro(j.rateCent)),
    h('td', {}, formatEuro(j.zinsCent)),
    h('td', {}, ...tilgung(j.tilgungCent, extra(j))),
    mitSonder && h('td', { class: 'spalte-sonder' }, extra(j) ? formatEuro(extra(j)) : ''),
    mitEntgelt && h('td', { class: 'spalte-sonder' }, j.entgeltCent ? `+${formatEuro(j.entgeltCent)}` : ''),
    h('td', {}, formatEuro(j.restschuldCent)));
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
    h('td', { class: 'spalte-rate' }, formatEuro(summe('rateCent'))),
    h('td', {}, formatEuro(summe('zinsCent'))),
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
function standDialog(f, daten, heute) {
  const datum = eingabe({ label: 'Datum laut Auszug', type: 'date', value: `${Number(heute.slice(0, 4)) - 1}-12-31` });
  const rest = eingabe({ label: 'Restschuld laut Bank', inputmode: 'decimal', class: 'eingabe-betrag', autofocus: true });
  const vergleich = h('p', { class: 'feld-hilfe' });
  const zeige = () => {
    // D267: Was die App genau für dieses Datum rechnet (vor oder nach der Rate dieses Monats)
    const tag = datum.input.value;
    const start = (f.staende ?? [])[0];
    if (!tag || !start || tag.slice(0, 7) <= start.datum.slice(0, 7) || (f.endeAm && tag > f.endeAm)) { vergleich.textContent = ''; return; }
    const andere = (f.staende ?? []).filter((s) => s.datum.slice(0, 7) !== tag.slice(0, 7));
    const probe = tilgungsplan({ ...f, staende: [...andere, { datum: tag, restschuldCent: 0 }] }, daten, heute);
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

/** Wiederkehrende Ausgaben als Häkchen-Liste (für Rate und Sondertilgungen) */
function zahlungsWahl(titel, hilfe, daten, gewaehlt) {
  const heute = heuteIso();
  const ausgaben = (daten.wiederkehrend ?? []).filter((w) => w.art === 'ausgabe')
    .sort((a, b) => annahmeTitel(a, daten.kategorien).localeCompare(annahmeTitel(b, daten.kategorien), 'de'));
  const haken = ausgaben.map((w) => ({
    w,
    input: h('input', { type: 'checkbox', checked: gewaehlt.includes(w.id) }),
  }));
  const feld = h('div', { class: 'feld' },
    h('span', { class: 'feld-label' }, titel),
    ausgaben.length
      ? h('div', { class: 'haken-liste' }, haken.map(({ w, input }) => h('label', { class: 'schalter' }, input,
        `${annahmeTitel(w, daten.kategorien)} · ${formatEuro(betragAm(w.stufen, heute))}`,
        w.aktiv === false ? h('span', { class: 'klein gedaempft' }, ' (ausgeschaltet)') : '')))
      : h('p', { class: 'leer' }, 'Noch keine wiederkehrenden Ausgaben – lege die Rate zuerst unter „Wiederkehrend“ an.'),
    hilfe && h('small', { class: 'feld-hilfe' }, hilfe));
  return { feld, ids: () => haken.filter((x) => x.input.checked).map((x) => x.w.id) };
}

/** Darlehen anlegen oder bearbeiten (Annuitätendarlehen oder Bauspardarlehen, D269) */
function kreditDialog(f, daten) {
  const art = auswahl({ label: 'Art', optionen: Object.entries(ART_TEXT).map(([wert, text]) => ({ wert, text })), wert: f?.art ?? 'annuitaet' });
  const name = eingabe({ label: 'Name', value: f?.name ?? '', placeholder: 'z. B. Hauskredit', maxlength: 60, autofocus: !f || undefined });
  // D269: Klammer „Finanzierung“ – vorhandene Namen zur Auswahl
  const gruppenNamen = [...new Set((daten.finanzierungen ?? []).map((x) => x.gruppe).filter(Boolean))].sort();
  const gruppe = eingabe({ label: 'Gehört zu Finanzierung (optional)', value: f?.gruppe ?? '', placeholder: 'z. B. Haus', maxlength: 40, list: 'finanzierung-gruppen',
    hilfe: 'Bausteine mit gleichem Namen werden zusammengefasst (Restschuld und Monatsrate gesamt).' });
  const gruppenListe = h('datalist', { id: 'finanzierung-gruppen' }, gruppenNamen.map((g) => h('option', { value: g })));
  const zins = eingabe({ label: 'Sollzins in % (gebunden)', inputmode: 'decimal', value: f ? String(f.sollzinsProzent).replace('.', ',') : '', placeholder: 'z. B. 2,15', hilfe: 'Steht im Vertrag (Sollzins, nicht effektiver Jahreszins).' });
  const ende = eingabe({ label: 'Läuft bis', type: 'date', value: f?.endeAm ?? '', hilfe: 'Ende der Laufzeit bzw. der Zinsbindung.' });
  const monatsWahl = (label, wert) => auswahl({ label, optionen: MONATSNAMEN.map((m, i) => ({ wert: String(i + 1), text: m })), wert: String(wert) });
  const entgelt = eingabe({ label: 'Jahresentgelt in € (optional)', inputmode: 'decimal', class: 'eingabe-betrag', value: f?.entgeltCent ? centZuEingabe(f.entgeltCent) : '', hilfe: 'Wird dem Darlehenskonto belastet und erhöht die Restschuld.' });
  const entgeltMonat = monatsWahl('im Monat', f?.entgeltMonat ?? 1);
  const zulage = eingabe({ label: 'Staatliche Zulage in € pro Jahr (optional)', inputmode: 'decimal', class: 'eingabe-betrag', value: f?.zulageCent ? centZuEingabe(f.zulageCent) : '', hilfe: 'Geht direkt an die Bausparkasse und tilgt wie eine Sondertilgung (keine Einnahme auf deinen Konten).' });
  const zulageMonat = monatsWahl('im Monat', f?.zulageMonat ?? 5);
  const bausparFelder = h('div', {}, h('div', { class: 'feld-paar' }, entgelt.feld, entgeltMonat.feld), h('div', { class: 'feld-paar' }, zulage.feld, zulageMonat.feld));
  const passeAn = () => {
    const bauspar = art.select.value === 'bauspardarlehen';
    bausparFelder.hidden = !bauspar;
    ende.feld.querySelector('label').textContent = bauspar ? 'Läuft bis (optional)' : 'Läuft bis';
    ende.feld.querySelector('.feld-hilfe').textContent = bauspar ? 'Leer lassen: läuft, bis es abbezahlt ist.' : 'Ende der Laufzeit bzw. der Zinsbindung.';
  };
  art.select.addEventListener('change', passeAn);
  passeAn();
  const start = (f?.staende ?? [])[0];
  const startDatum = eingabe({ label: 'Startpunkt: Datum', type: 'date', value: start?.datum ?? '' });
  const startRest = eingabe({ label: 'Restschuld laut Bank', inputmode: 'decimal', class: 'eingabe-betrag', value: start ? centZuEingabe(start.restschuldCent) : '' });
  const raten = zahlungsWahl('Rate (wiederkehrende Buchung)', 'Die monatliche Rate aus Zins und Tilgung.', daten, f?.ratenIds ?? []);
  const sonder = zahlungsWahl('Sondertilgungen (optional)', 'Wiederkehrende Buchungen, die ganz in die Tilgung gehen.', daten, f?.sondertilgungIds ?? []);
  const notiz = eingabe({ label: 'Notiz (optional)', value: f?.notiz ?? '', maxlength: 300 });

  dialog({
    titel: f ? 'Darlehen bearbeiten' : 'Neues Darlehen',
    inhalt: [
      h('div', { class: 'feld-paar' }, art.feld, name.feld), gruppe.feld, gruppenListe,
      h('div', { class: 'feld-paar' }, zins.feld, ende.feld),
      h('div', { class: 'feld-paar' }, startDatum.feld, startRest.feld),
      h('small', { class: 'feld-hilfe' }, 'Startpunkt: am besten die Restschuld vom letzten Jahresauszug (z. B. 31.12.) – mit genau dem Datum vom Auszug. Liegt die Rate des Monats danach, verrechnet die App sie noch.'),
      raten.feld, sonder.feld, bausparFelder, notiz.feld,
    ],
    zusatz: f && {
      text: 'Löschen',
      variante: 'knopf-gefahr',
      onclick: async (dlg) => {
        const ok = await frage({
          titel: 'Darlehen löschen?',
          text: [`„${f.name}“ mit Tilgungsplan und Ständen laut Bank wird gelöscht.`, 'Die wiederkehrenden Buchungen und alle Buchungen bleiben erhalten.'],
          jaText: 'Löschen', gefahr: true,
        });
        if (!ok) return;
        await db.loesche('finanzierungen', f.id);
        dlg.close();
        toast('Darlehen gelöscht');
        datenGeaendert();
      },
    },
    onSpeichern: async () => {
      const restCent = parseEuro(startRest.input.value, 'Restschuld');
      if (!startDatum.input.value || restCent == null) throw new Error('Bitte den Startpunkt eintragen: Datum und Restschuld laut Bank.');
      // Weitere Stände laut Bank bleiben; der Startpunkt ersetzt den bisherigen ersten
      const weitere = (f?.staende ?? []).slice(1).filter((s) => s.datum.slice(0, 7) > startDatum.input.value.slice(0, 7));
      const bauspar = art.select.value === 'bauspardarlehen';
      const neu = baueFinanzierung({
        art: art.select.value,
        name: name.input.value,
        gruppe: gruppe.input.value,
        entgeltCent: bauspar ? parseEuro(entgelt.input.value || '0', 'Jahresentgelt') : 0,
        entgeltMonat: Number(entgeltMonat.select.value),
        zulageCent: bauspar ? parseEuro(zulage.input.value || '0', 'Zulage') : 0,
        zulageMonat: Number(zulageMonat.select.value),
        sollzinsProzent: parseProzent(zins.input.value),
        endeAm: ende.input.value,
        staende: [{ datum: startDatum.input.value, restschuldCent: restCent }, ...weitere],
        ratenIds: raten.ids(),
        sondertilgungIds: sonder.ids(),
        notiz: notiz.input.value,
      }, { finanzierungen: daten.finanzierungen ?? [], alt: f });
      await db.speichere('finanzierungen', neu);
      offen.add(neu.id);
      toast(f ? 'Gespeichert' : 'Darlehen angelegt');
      datenGeaendert();
    },
  });
}
