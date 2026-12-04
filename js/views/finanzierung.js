// D265: Bereich „Finanzierung“ unter Projekte – Schritt 1: Annuitätendarlehen mit Tilgungsplan.
// Je Kredit: Kennzahlen (Restschuld jetzt und am Laufzeitende, Zinsen), Tilgungsplan je Jahr (aufklappbar je Monat)
// und Stände laut Bank mit Abweichung. Die Rate kommt aus verknüpften wiederkehrenden Buchungen – nichts doppelt.

import { h } from '../dom.js';
import * as db from '../db.js';
import { formatEuro, formatDatum, formatMonat, heuteIso, parseEuro, centZuEingabe } from '../format.js';
import { dialog, frage, toast, eingabe, datenGeaendert, kurzLang } from '../ui.js';
import { annahmeTitel, betragAm } from '../prognose.js';
import { ART_TEXT, tilgungsplan, baueFinanzierung, parseProzent } from '../finanzierung.js';

const offen = new Set(); // aufgeklappte Kredite, solange die App offen ist
const offeneJahre = new Set(); // aufgeklappte Jahre im Tilgungsplan ("kreditId|jahr")
const nachName = (a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });
const monatText = (m) => formatMonat(Number(m.slice(0, 4)), Number(m.slice(5, 7)));
// Am Handy kurz: „09/2026“
const monatZelle = (m) => [h('span', { class: 'nur-breit' }, monatText(m)), h('span', { class: 'nur-schmal' }, `${m.slice(5, 7)}/${m.slice(0, 4)}`)];
const prozentText = (x) => `${x.toLocaleString('de-DE', { maximumFractionDigits: 3 })} %`;

/**
 * Der Bereich unter Projekte (D265).
 * daten: braucht finanzierungen, wiederkehrend, buchungen, kategorien
 */
export function finanzierungBereich(daten) {
  const heute = heuteIso();
  const liste = [...(daten.finanzierungen ?? [])].sort(nachName);
  return h('section', { class: 'bereich vertraege finanzierung', 'aria-labelledby': 'titel-finanzierung' },
    h('div', { class: 'bereich-kopf' },
      h('h2', { id: 'titel-finanzierung' }, 'Finanzierung'),
      h('div', { class: 'knopfreihe' },
        h('button', { type: 'button', class: 'knopf knopf-primaer', onclick: () => kreditDialog(null, daten) }, '+ Kredit'))),
    h('p', { class: 'hinweis erklaerung' },
      'Tilgungsplan für deine Kredite. Ausgangspunkt ist die Restschuld laut Bank (z. B. Jahresauszug). Von dort rechnet die App ' +
      'Monat für Monat weiter: Zins = Restschuld × Sollzins ÷ 12, der Rest der Rate ist Tilgung, Sondertilgungen tilgen ganz. ' +
      'Die Zahlungen kommen aus den verknüpften wiederkehrenden Buchungen – gebuchte mit dem echten Betrag, künftige mit dem geplanten. ' +
      'Trägst du später einen neuen Stand laut Bank ein, zeigt die App die Abweichung und rechnet mit dem Bankwert weiter. ' +
      'Der Zinssatz ist die einzige Prozentzahl in der App: Er steht fest im Vertrag (keine Schätzung).'),
    liste.length === 0
      ? h('p', { class: 'leer' }, 'Noch kein Kredit. Lege mit „+ Kredit“ dein Annuitätendarlehen an.')
      : h('ul', { class: 'vertrag-liste' }, liste.map((f) => h('li', {}, kreditZeile(f, daten, heute)))));
}

/** Eine aufklappbare Zeile je Kredit */
function kreditZeile(f, daten, heute) {
  const p = tilgungsplan(f, daten, heute);
  const angabe = (titel, ...wert) => h('div', { class: 'vertrag-angabe' }, h('span', { class: 'klein gedaempft' }, titel), h('span', {}, ...wert));
  const wiederkehrend = daten.wiederkehrend ?? [];
  const zahlungText = (ids) => ids.map((id) => wiederkehrend.find((w) => w.id === id)).filter(Boolean)
    .map((w) => `${annahmeTitel(w, daten.kategorien)} (${formatEuro(betragAm(w.stufen, heute))})`).join(', ');
  const vorbei = p.endeMonat < p.dieserMonat;
  const jahr = p.dieserMonat.slice(0, 4);

  const angaben = [
    angabe('Art', `${ART_TEXT[f.art]} · Sollzins ${prozentText(f.sollzinsProzent)}`),
    angabe('Läuft bis', formatDatum(f.endeAm)),
    angabe('Rate', zahlungText(f.ratenIds) || h('span', { class: 'warn-text' }, '⚠ wiederkehrende Buchung fehlt')),
    f.sondertilgungIds?.length > 0 && angabe('Sondertilgung', zahlungText(f.sondertilgungIds) || '–'),
    angabe('Startpunkt', `${formatEuro(p.start.restschuldCent)} am ${formatDatum(p.start.datum)} laut Bank`),
    !vorbei && angabe(`Restschuld heute (${formatDatum(heute)})`, h('strong', {}, formatEuro(p.restschuldHeuteCent)),
      p.naechste ? h('span', { class: 'klein gedaempft' }, ` · nächste Rate ${formatDatum(p.naechste.datum)}: Tilgung ${formatEuro(p.naechste.tilgungCent + p.naechste.sondertilgungCent)}`) : ''),
    p.abbezahltMonat
      ? angabe('Abbezahlt', h('strong', { class: 'plus' }, monatText(p.abbezahltMonat)))
      : angabe(`Restschuld am ${formatDatum(f.endeAm)}`, h('strong', {}, formatEuro(p.restschuldAmEndeCent)), ' – muss dann abgelöst werden'),
    !vorbei && angabe(`${jahr}`, `Zinsen ${formatEuro(p.diesesJahr.zinsCent)} · Tilgung ${formatEuro(p.diesesJahr.tilgungCent)}`),
    !vorbei && angabe('Noch bis Laufzeitende', `Zinsen ${formatEuro(p.nochBisEnde.zinsCent)} · Tilgung ${formatEuro(p.nochBisEnde.tilgungCent)}`),
    p.bisher.zinsCent + p.bisher.tilgungCent > 0 && angabe(`Seit ${formatDatum(p.start.datum)}`, `Zinsen ${formatEuro(p.bisher.zinsCent)} · Tilgung ${formatEuro(p.bisher.tilgungCent)}`),
    p.fehlend.length > 0 && angabe('Achtung', h('span', { class: 'warn-text' }, 'Eine verknüpfte wiederkehrende Buchung gibt es nicht mehr – bitte unter „Bearbeiten“ neu wählen.')),
    p.nachEnde > 0 && angabe('Hinweis', h('span', { class: 'warn-text' },
      `Die Rate läuft nach dem ${formatDatum(f.endeAm)} weiter (${p.nachEnde} Zahlungen in den 2 Jahren danach). ` +
      'Im Tilgungsplan zählen sie nicht; in der Prognose schon. Ein Ende kannst du bei der wiederkehrenden Buchung eintragen.')),
    f.notiz && angabe('Notiz', f.notiz),
  ];

  const mitSonder = p.monate.some((m) => m.sondertilgungCent > 0);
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

  const rechts = p.abbezahltMonat
    ? h('span', { class: 'vertrag-kosten klein plus' }, `abbezahlt ${monatText(p.abbezahltMonat)}`)
    : h('span', { class: 'betrag annahme vertrag-kosten' }, h('strong', {}, formatEuro(vorbei ? p.restschuldAmEndeCent : p.restschuldHeuteCent)));
  const d = h('details', { class: 'vertrag', open: offen.has(f.id) },
    h('summary', { class: 'vertrag-kopf' },
      h('span', { class: 'vertrag-name' }, h('strong', {}, f.name), h('span', { class: 'klein gedaempft' }, ` · ${prozentText(f.sollzinsProzent)}`)),
      h('span', { class: 'vertrag-stand klein gedaempft' }, h('span', { class: 'nur-breit' }, `bis ${formatDatum(f.endeAm)} · Rest dann ${formatEuro(p.restschuldAmEndeCent)}`)),
      rechts),
    h('div', { class: 'vertrag-inhalt' }, ...inhalt));
  d.addEventListener('toggle', () => { if (d.open) offen.add(f.id); else offen.delete(f.id); });
  return d;
}

/** Tilgungsplan: eine Zeile je Jahr, per Antippen die Monate darunter */
function planTabelle(f, p, mitSonder) {
  // Am Handy ohne Spalte „Rate“ (= Zins + Tilgung), damit die Restschuld ohne Wischen sichtbar bleibt
  const kopf = h('tr', {}, h('th', {}, 'Zeitraum'), h('th', { class: 'spalte-rate' }, 'Rate'), h('th', {}, 'Zins'), h('th', {}, 'Tilgung'),
    mitSonder && h('th', { class: 'spalte-sonder' }, 'Sondertilgung'), h('th', {}, 'Restschuld'));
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
      h('td', { class: m.tilgungCent < 0 ? 'negativ' : '' }, ...tilgung(m.tilgungCent, m.sondertilgungCent)),
      mitSonder && h('td', { class: 'spalte-sonder' }, m.sondertilgungCent ? formatEuro(m.sondertilgungCent) : ''),
      h('td', {}, m.bank ? h('span', { title: 'Mit dem Stand laut Bank abgeglichen' }, `🏦 ${formatEuro(m.restschuldCent)}`) : formatEuro(m.restschuldCent))));
    const jahresZeile = h('tr', {
      class: 'tilgung-jahr', tabindex: 0, role: 'button', 'aria-expanded': String(auf),
      onclick: () => umschalten(), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); umschalten(); } },
    },
    h('td', {}, h('span', { class: 'tilgung-pfeil' }, auf ? '▾' : '▸'), ` ${j.jahr}`, j.monate.length < 12 ? h('span', { class: 'klein gedaempft nur-breit' }, ` (${j.monate.length} M.)`) : ''),
    h('td', { class: 'spalte-rate' }, formatEuro(j.rateCent)),
    h('td', {}, formatEuro(j.zinsCent)),
    h('td', {}, ...tilgung(j.tilgungCent, j.sondertilgungCent)),
    mitSonder && h('td', { class: 'spalte-sonder' }, j.sondertilgungCent ? formatEuro(j.sondertilgungCent) : ''),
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
  const summe = (feld) => p.monate.reduce((s, m) => s + m[feld], 0);
  const fuss = h('tfoot', {}, h('tr', { class: 'tilgung-summe' },
    h('td', {}, 'Summe'),
    h('td', { class: 'spalte-rate' }, formatEuro(summe('rateCent'))),
    h('td', {}, formatEuro(summe('zinsCent'))),
    h('td', {}, ...tilgung(summe('tilgungCent'), summe('sondertilgungCent'))),
    mitSonder && h('td', { class: 'spalte-sonder' }, formatEuro(summe('sondertilgungCent'))),
    h('td', {}, '')));
  return [
    h('div', { class: 'tabelle-rahmen' }, h('table', { class: 'tabelle tilgungsplan' }, h('thead', {}, kopf), ...koerper, fuss)),
    mitSonder && h('p', { class: 'feld-hilfe nur-schmal-block' }, '* inklusive Sondertilgung'),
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
    if (!tag || !start || tag.slice(0, 7) <= start.datum.slice(0, 7) || tag > f.endeAm) { vergleich.textContent = ''; return; }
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

/** Kredit anlegen oder bearbeiten */
function kreditDialog(f, daten) {
  const name = eingabe({ label: 'Name', value: f?.name ?? '', placeholder: 'z. B. Hauskredit', maxlength: 60, autofocus: !f || undefined });
  const zins = eingabe({ label: 'Sollzins in % (gebunden)', inputmode: 'decimal', value: f ? String(f.sollzinsProzent).replace('.', ',') : '', placeholder: 'z. B. 2,15', hilfe: 'Steht im Kreditvertrag (Sollzins, nicht effektiver Jahreszins).' });
  const ende = eingabe({ label: 'Läuft bis', type: 'date', value: f?.endeAm ?? '', hilfe: 'Ende der Laufzeit bzw. der Zinsbindung.' });
  const start = (f?.staende ?? [])[0];
  const startDatum = eingabe({ label: 'Startpunkt: Datum', type: 'date', value: start?.datum ?? '' });
  const startRest = eingabe({ label: 'Restschuld laut Bank', inputmode: 'decimal', class: 'eingabe-betrag', value: start ? centZuEingabe(start.restschuldCent) : '' });
  const raten = zahlungsWahl('Rate (wiederkehrende Buchung)', 'Die monatliche Rate aus Zins und Tilgung.', daten, f?.ratenIds ?? []);
  const sonder = zahlungsWahl('Sondertilgungen (optional)', 'Wiederkehrende Buchungen, die ganz in die Tilgung gehen.', daten, f?.sondertilgungIds ?? []);
  const notiz = eingabe({ label: 'Notiz (optional)', value: f?.notiz ?? '', maxlength: 300 });

  dialog({
    titel: f ? 'Kredit bearbeiten' : 'Neuer Kredit',
    inhalt: [
      name.feld, h('div', { class: 'feld-paar' }, zins.feld, ende.feld),
      h('div', { class: 'feld-paar' }, startDatum.feld, startRest.feld),
      h('small', { class: 'feld-hilfe' }, 'Startpunkt: am besten die Restschuld vom letzten Jahresauszug (z. B. 31.12.) – mit genau dem Datum vom Auszug. Liegt die Rate des Monats danach, verrechnet die App sie noch.'),
      raten.feld, sonder.feld, notiz.feld,
    ],
    zusatz: f && {
      text: 'Löschen',
      variante: 'knopf-gefahr',
      onclick: async (dlg) => {
        const ok = await frage({
          titel: 'Kredit löschen?',
          text: [`„${f.name}“ mit Tilgungsplan und Ständen laut Bank wird gelöscht.`, 'Die wiederkehrenden Buchungen und alle Buchungen bleiben erhalten.'],
          jaText: 'Löschen', gefahr: true,
        });
        if (!ok) return;
        await db.loesche('finanzierungen', f.id);
        dlg.close();
        toast('Kredit gelöscht');
        datenGeaendert();
      },
    },
    onSpeichern: async () => {
      const restCent = parseEuro(startRest.input.value, 'Restschuld');
      if (!startDatum.input.value || restCent == null) throw new Error('Bitte den Startpunkt eintragen: Datum und Restschuld laut Bank.');
      // Weitere Stände laut Bank bleiben; der Startpunkt ersetzt den bisherigen ersten
      const weitere = (f?.staende ?? []).slice(1).filter((s) => s.datum.slice(0, 7) > startDatum.input.value.slice(0, 7));
      const neu = baueFinanzierung({
        name: name.input.value,
        sollzinsProzent: parseProzent(zins.input.value),
        endeAm: ende.input.value,
        staende: [{ datum: startDatum.input.value, restschuldCent: restCent }, ...weitere],
        ratenIds: raten.ids(),
        sondertilgungIds: sonder.ids(),
        notiz: notiz.input.value,
      }, { finanzierungen: daten.finanzierungen ?? [], alt: f });
      await db.speichere('finanzierungen', neu);
      offen.add(neu.id);
      toast(f ? 'Gespeichert' : 'Kredit angelegt');
      datenGeaendert();
    },
  });
}
