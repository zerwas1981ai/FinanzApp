// Übersicht (Etappe 4):
// - oben: Gesamtstand mit Prognosen; „Zu erledigen“ mit Mindestsaldo-Warnung und allen Hinweisen (D288)
// - je Konto: "Noch erwartet bis Monatsende" mit offenen wiederkehrenden Terminen und
//   den Budgets, die dieses Konto belasten – genau das, was die Prognose ausmacht.

import { h } from '../dom.js';
import * as db from '../db.js';
import { formatEuro, formatDatum, formatMonat, formatProzent, formatTag, heuteIso, istGueltigesDatum } from '../format.js';
import { dialog, eingabe, toast, datenGeaendert, auswahl, klappBereich, katPunkt, kontoEtikett } from '../ui.js';
import { plusMonate, plusTage, annahmeTitel, budgetBuchungen, budgetHauptVon, erwartetGesamt } from '../prognose.js';
import { farbenZuordnung } from '../farben.js';
import { budgetMitVorschlag, merkeHinweis } from '../annahmen.js';
import { oeffneBuchungsdialog } from './buchung-dialog.js';
import { speichereAusnahme, aendereGeplant } from './annahmen.js';
import { budgetMonatAendern, budgetBuchungenDialog } from './posten-dialog.js';

const monatText = (m) => formatMonat(Number(m.slice(0, 4)), Number(m.slice(5, 7)));
const kurzMonat = (m) => new Intl.DateTimeFormat('de-DE', { month: 'short' }).format(new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)) - 1, 1)).replace('.', '');
const mitVorzeichen = (cent) => (cent > 0 ? '+' : '') + formatEuro(cent);

/* =========================== Kennzahlen oben =========================== */

/**
 * D288: Gesamtstand groß, daneben die Prognosen und der tiefste Stand der nächsten 12 Monate.
 * tiefster: { monat, stand } aus `kontostandVerlauf` (monat null = heute)
 */
export function kennzahlenBereich(p, heute, jahresendeCent, tiefster) {
  const wert = (titel, cent, zusatz = null) => h('div', { class: 'kz' },
    h('div', { class: 'klein' }, titel),
    h('div', { class: 'kz-wert annahme' + (cent < 0 ? ' negativ' : '') }, formatEuro(cent)),
    zusatz && h('div', { class: 'klein' }, zusatz));
  return h('section', { class: 'bereich kz-kasten', 'aria-label': 'Kennzahlen' },
    h('div', { class: 'kz kz-gross' },
      h('div', { class: 'klein' }, 'Alle Konten heute'),
      h('div', { class: 'kz-wert' + (p.gesamtHeute < 0 ? ' negativ' : '') }, formatEuro(p.gesamtHeute))),
    wert('Prognose Monatsende', p.gesamtPrognose),
    // D116: Stand Ende Dezember; im Dezember selbst dasselbe wie das Monatsende
    jahresendeCent != null && heute.slice(5, 7) !== '12' && wert(`Prognose Jahresende ${heute.slice(0, 4)}`, jahresendeCent),
    wert('Tiefster Stand (12 Monate)', tiefster.stand, tiefster.monat ? `Ende ${monatText(tiefster.monat)}` : 'heute'));
}

/** D288: Mindestsaldo-Warnungen als aufklappbare Zeilen in „Zu erledigen“ (je Konto eine) */
const warnungOffen = new Set();
export function warnZeilen(warnungen, p) {
  const monat = monatText(p.monat);
  return warnungen.map((w) => {
    const mindest = formatEuro(w.konto.mindestsaldoCent);
    const wann = {
      heute: () => 'heute',
      monatsende: () => (w.unterAb ? `ab ${formatDatum(w.unterAb)}` : `bis Ende ${monat}`),
      zukunft: () => (w.unterAb ? `ab ${formatDatum(w.unterAb)}` : `im ${monatText(w.monat)}`),
    }[w.wann]();
    const text = {
      heute: () => `${w.konto.name} liegt heute unter dem Mindestsaldo: ${formatEuro(w.standCent)} (Mindestsaldo ${mindest}).`,
      // D247: geprüft wird der niedrigste erwartete Tagesstand; D248: mit dem ersten Tag darunter
      monatsende: () => `${w.konto.name} kann bis zum Monatsende (${monat}) unter den Mindestsaldo fallen` +
        (w.unterAb ? ` – ab dem ${formatDatum(w.unterAb)}: ` : ': ') +
        `niedrigster erwarteter Stand ${formatEuro(w.standCent)}, Mindestsaldo ${mindest}.`,
      // D249: mit Tag; Betrag = niedrigster erwarteter Stand in diesem Monat
      zukunft: () => `${w.konto.name} fällt voraussichtlich ` +
        (w.unterAb ? `am ${formatDatum(w.unterAb)}` : `im ${monatText(w.monat)}`) + ' erstmals unter den Mindestsaldo: ' +
        `niedrigster erwarteter Stand ${formatEuro(w.standCent)}, Mindestsaldo ${mindest}.`,
    }[w.wann]();
    return klappBereich({
      klasse: 'hinweise-klapp warnung',
      titel: `${w.konto.name} unter Mindestsaldo`,
      unter: `${wann}: ${w.wann === 'heute' ? '' : 'erwartet '}${formatEuro(w.standCent)}`,
      offen: warnungOffen.has(w.konto.id),
      beiWechsel: (o) => { if (o) warnungOffen.add(w.konto.id); else warnungOffen.delete(w.konto.id); },
    }, h('p', { class: 'todo-text' }, text));
  });
}

/**
 * D288: Alle Hinweise in einer Karte. In „Alle Konten“ offen, beim einzelnen Konto zugeklappt,
 * damit der Monat gleich zu sehen ist; die Wahl gilt, solange die App offen ist.
 * fuss (D293): Zeilen ganz unten, zählen nicht als Hinweis; mit ihnen erscheint die Karte auch ohne Hinweise.
 */
const todoOffen = { alle: true, konto: false };
export function todoBereich(warnungen, hinweise, ansicht, fuss = []) {
  const zeilen = [...warnungen, ...hinweise.filter(Boolean)];
  if (zeilen.length === 0 && fuss.length === 0) return null;
  const n = zeilen.length;
  return klappBereich({
    klasse: 'todo',
    titel: 'Zu erledigen',
    rechts: h('span', { class: 'klapp-wert-text' + (warnungen.length ? ' warn-text' : '') },
      (warnungen.length ? '⚠ ' : '') + (n === 0 ? 'nichts offen' : `${n} ${n === 1 ? 'Hinweis' : 'Hinweise'}`)),
    offen: todoOffen[ansicht],
    beiWechsel: (o) => { todoOffen[ansicht] = o; },
  }, ...zeilen, ...fuss);
}

/* ================= Umbuchungen ein-/ausblenden (D76 Handy, D78 auch am PC) ================= */

/**
 * Knopf, der die Umbuchungen in Übersicht und "Alle Buchungen" ein- bzw. ausblendet (Standard: aus),
 * am Handy und am PC. Die Wahl hängt als Klasse am <body>, gilt für alle Listen und bleibt beim
 * Neuzeichnen erhalten, bis die App geschlossen wird.
 */
export function umbuchungKnopf(anzahl) {
  if (!anzahl) return null;
  const knopf = h('button', { type: 'button', class: 'knopf knopf-klein ub-knopf' });
  const beschriften = () => {
    const an = document.body.classList.contains('umbuchungen-sichtbar');
    knopf.textContent = an ? 'Umbuchungen ausblenden' : `Umbuchungen einblenden (${anzahl})`;
    knopf.setAttribute('aria-pressed', String(an));
  };
  knopf.addEventListener('beschriften', beschriften);
  knopf.addEventListener('click', () => {
    document.body.classList.toggle('umbuchungen-sichtbar');
    document.querySelectorAll('.ub-knopf').forEach((k) => k.dispatchEvent(new Event('beschriften')));
  });
  beschriften();
  return knopf;
}

/* ================= Je Konto: noch erwartet bis Monatsende ================= */

/**
 * kd = prognose.jeKonto.get(konto.id). Zeigt offene Termine (mit Aktionen) und die
 * Budgets, die dieses Konto belasten, jeweils mit ihrer Wirkung auf die Prognose.
 */
// D112: "Noch erwartet bis Monatsende" standardmäßig eingeklappt; bleibt offen, solange die App offen ist
let erwartetOffen = false;

export function erwartetBereich(kd, daten) {
  if (!kd || (kd.termine.length === 0 && kd.budgets.length === 0)) return null;
  const heute = heuteIso();
  const kat = new Map(daten.kategorien.map((k) => [k.id, k]));
  const kontoNach = new Map(daten.konten.map((k) => [k.id, k]));
  const farben = farbenZuordnung(daten.kategorien); // D177: Budgetbalken in der Farbe der Kategorie

  const terminZeilen = kd.termine.map((t) => {
    const w = t.wiederkehrend;
    const titel = annahmeTitel(w, daten.kategorien); // D96
    // D228: Gegenkonto als Etikett (als Funktion, weil es am PC und am Handy steht)
    const umbuchungText = () => (t.wirkung < 0
      ? ['Umbuchung → ', kontoEtikett(kontoNach.get(w.gegenkontoId))]
      : ['Umbuchung ← ', kontoEtikett(kontoNach.get(w.kontoId))]);
    const zuordnung = w.art === 'umbuchung'
      ? umbuchungText()
      // Empfänger/Absender nur, wenn er nicht schon im Titel steht (D96)
      : (w.partner && !titel.includes(w.partner) ? `${w.partner} · ` : '') + `${kat.get(kat.get(w.kategorieId)?.elternId)?.name ?? '?'} › ${kat.get(w.kategorieId)?.name ?? '?'}`;
    const status = t.datum === heute ? 'heute fällig' : t.ueberfaellig ? 'überfällig' : null;
    // Am Handy eine Zeile (D75/D76): ohne Datum und Kategorie – Empfänger/Absender, sonst die Bezeichnung
    // (Reihenfolge bleibt nach Fälligkeitsdatum)
    const titelHandy = w.art === 'umbuchung' ? umbuchungText() : (w.partner || titel);
    return h('li', { class: w.art === 'umbuchung' ? 'ub-ausblendbar' : null },
      // D227: gekoppelte Umbuchung → Dialog der Ausgabe (beide werden zusammen gebucht)
      h('button', { type: 'button', class: 'buchung geplant einzeilig', onclick: () => (w.gekoppelt
        ? terminDialog({ ...t, wiederkehrend: w.gekoppelt }, annahmeTitel(w.gekoppelt, daten.kategorien))
        : terminDialog(t, titel)) },
        h('span', { class: 'buchung-text' },
          h('span', { class: 'buchung-titel' },
            h('span', { class: 'datum-klein nur-breit' }, formatTag(t.datum)),
            h('span', { class: 'nur-breit' }, titel),
            h('span', { class: 'nur-schmal', title: typeof titelHandy === 'string' ? titelHandy : null }, titelHandy),
            t.quelle === 'geplant' && h('span', { class: 'marke' }, 'einmalig'),
            w.gekoppelt && h('span', { class: 'marke' }, 'gekoppelt'),
            status && h('span', { class: 'marke' + (t.ueberfaellig ? ' marke-warn' : '') }, status)),
          h('span', { class: 'buchung-unter nur-breit' }, zuordnung, t.verschoben && ` · verschoben vom ${formatDatum(t.termin)}`)),
        h('span', { class: 'betrag annahme' + (t.wirkung > 0 ? ' plus' : '') }, mitVorzeichen(t.wirkung))));
  });

  const monat = heute.slice(0, 7);
  const budgetZeilen = kd.budgets.map((b) => {
    const ueber = b.ist > b.budget;
    const anteil = b.budget > 0 ? Math.min(1, b.ist / b.budget) : 0;
    // D170: noch ausstehende wiederkehrende Ausgaben schraffiert direkt hinter dem Verbrauchten
    const anteilOffen = b.budget > 0 ? Math.max(0, Math.min(1 - anteil, b.offen / b.budget)) : 0;
    const offenUeber = !ueber && b.ist + b.offen > b.budget; // mit den eingeplanten Terminen über Budget
    // D198: Zeitstrich – so weit ist der Budget-Zeitraum heute vorbei; Verbrauch links davon = sparsam
    const zeitText = b.zeit != null ? `${formatProzent(b.zeit)} der Zeit vorbei, ${formatProzent(b.ist / b.budget)} verbraucht` : null;
    const inhalt = [
      h('div', { class: 'budget-kopf' },
        h('span', { class: 'buchung-titel' }, katPunkt(farben.get(b.id)?.hex), `Budget ${b.name}`),
        h('span', { class: 'betrag annahme' }, b.rest > 0 ? formatEuro(-b.rest) : formatEuro(0))),
      h('div', { class: 'meter-huelle', title: zeitText },
        h('div', {
          class: 'meter' + (ueber ? ' ueber' : ''),
          style: farben.get(b.id) ? `--balken:${farben.get(b.id).hex}` : null,
          role: 'meter',
          'aria-valuemin': '0',
          'aria-valuemax': String(b.budget),
          'aria-valuenow': String(Math.min(b.ist, b.budget)),
          'aria-label': `${b.name}: ${formatProzent(b.ist / b.budget)} des Budgets verbraucht` +
            (b.offen > 0 ? `, weitere ${formatProzent(b.offen / b.budget)} noch eingeplant` : ''),
        },
        h('span', { class: 'meter-ist', style: `width:${anteil * 100}%` }),
        anteilOffen > 0 && h('span', {
          class: 'meter-eingeplant' + (offenUeber ? ' ueber' : ''),
          style: `width:${anteilOffen * 100}%`,
          title: `${formatEuro(b.offen)} noch eingeplant`,
        })),
        b.zeit != null && b.budget > 0 && h('span', { class: 'meter-zeit', style: `left:${(b.zeit * 100).toFixed(1)}%`, 'aria-hidden': 'true' })),
      h('div', { class: 'buchung-unter' + (ueber ? ' warn-text' : '') },
        ueber
          ? `${formatEuro(b.ist)} von ${formatEuro(b.budget)} – überschritten um ${formatEuro(b.ist - b.budget)}`
          : `${formatEuro(b.ist)} von ${formatEuro(b.budget)} verbraucht` +
            (b.offen > 0 ? ` · ${formatEuro(b.offen)} noch eingeplant` : '') +
            ` · Rest ${formatEuro(b.rest)}`)]; // D115: ohne „in der Prognose“
    // D199: die Buchungen, die dieses Budget verbrauchen, und die noch eingeplanten Termine
    const zr = b.zeitraum ?? { von: `${monat}-01`, bis: `${monat}-31` };
    const liste = {
      buchungen: budgetBuchungen(daten.buchungen, daten.kategorien, b.kontoId, b.id, zr.von, zr.bis),
      termine: kd.termine.filter((t) => t.wiederkehrend.kontoId === b.kontoId
        && budgetHauptVon(t.wiederkehrend, (id) => kat.get(id)?.elternId) === b.id),
      zeitraum: zr,
    };
    // D99: Monatsbudget im laufenden Monat nur für diesen Monat ändern; Jahresbudgets: nur die Liste (D199)
    return h('li', { class: 'budget-eintrag' },
      h('button', {
        type: 'button',
        class: 'budget-knopf',
        title: b.jaehrlich ? 'Buchungen zu diesem Budget anzeigen' : 'Buchungen anzeigen und Budget für diesen Monat ändern',
        onclick: () => (b.jaehrlich
          ? budgetBuchungenDialog({ name: b.name, ...liste }, daten)
          : budgetMonatAendern({
            kategorieId: b.id, kontoId: b.kontoId, monat, betragCent: b.budget, verbrauchtCent: b.ist + b.offen, laufend: true, liste,
          }, daten)),
      }, ...inhalt));
  });

  const gesamt = kd.offenWirkung - kd.rest;
  return klappBereich({
    klasse: 'erwartet',
    titel: 'Noch erwartet bis Monatsende',
    zusatz: h('span', { class: 'marke annahme-marke' }, 'Annahme'),
    rechts: h('span', { class: 'annahme' + (gesamt < 0 ? ' negativ' : gesamt > 0 ? ' plus' : '') }, mitVorzeichen(gesamt)),
    offen: erwartetOffen,
    beiWechsel: (offen) => { erwartetOffen = offen; },
  },
    // D112: die beiden Teile mit kräftigerer Summenzeile, getrennt durch eine dünne Linie
    terminZeilen.length > 0 && h('div', { class: 'erwartet-teil' },
      h('div', { class: 'erwartet-summe' },
        h('span', {}, h('span', { class: 'nur-breit' }, 'Wiederkehrende und geplante Buchungen'), h('span', { class: 'nur-schmal' }, 'Wiederkehrend und geplant')),
        h('span', { class: 'annahme' }, mitVorzeichen(kd.offenWirkung))),
      h('ul', { class: 'liste' }, terminZeilen),
      h('div', { class: 'ub-reihe' }, umbuchungKnopf(kd.termine.filter((t) => t.wiederkehrend.art === 'umbuchung').length))),
    budgetZeilen.length > 0 && h('div', { class: 'erwartet-teil' },
      h('div', { class: 'erwartet-summe' }, h('span', {}, 'Budgets (belasten dieses Konto)'), h('span', { class: 'annahme' }, formatEuro(-kd.rest))),
      h('ul', { class: 'liste' }, budgetZeilen),
      h('p', { class: 'hinweis' }, 'Budget antippen: Buchungen dazu ansehen' + (kd.budgets.some((b) => !b.jaehrlich) ? ' und das Budget nur für diesen Monat ändern.' : '.'))),
  );
}

/**
 * D288: „Noch erwartet“ über alle Konten: offene Termine nach Datum (ohne Umbuchungen, die heben sich auf)
 * und der offene Rest aller Budgets. Antippen öffnet denselben Dialog wie beim einzelnen Konto.
 */
let erwartetAlle = false;
const ERWARTET_ZEILEN = 6;
export function erwartetGesamtBereich(p, daten) {
  const { termine, budgetRest, summe } = erwartetGesamt(p);
  if (termine.length === 0 && budgetRest === 0) return null;
  const heute = heuteIso();
  const kontoNach = new Map(daten.konten.map((k) => [k.id, k]));
  const zeilen = termine.map((t, i) => {
    const titel = annahmeTitel(t.wiederkehrend, daten.kategorien);
    const status = t.datum === heute ? 'heute' : t.ueberfaellig ? 'überfällig' : null;
    return h('li', { hidden: !erwartetAlle && i >= ERWARTET_ZEILEN }, h('button', {
      type: 'button', title: `${titel} · ${kontoNach.get(t.wiederkehrend.kontoId)?.name ?? ''}`, onclick: () => terminDialog(t, titel),
    },
      h('span', { class: 'klein eg-datum' }, `${t.datum.slice(8, 10)}.${t.datum.slice(5, 7)}.`),
      h('span', { class: 'eg-titel' }, titel),
      status && h('span', { class: 'marke' + (t.ueberfaellig ? ' marke-warn' : '') }, status),
      h('span', { class: 'betrag annahme' + (t.wirkung > 0 ? ' plus' : '') }, mitVorzeichen(t.wirkung))));
  });
  const mehr = termine.length > ERWARTET_ZEILEN && h('button', {
    type: 'button',
    class: 'knopf knopf-klein',
    onclick: () => {
      erwartetAlle = !erwartetAlle;
      zeilen.forEach((z, i) => { z.hidden = !erwartetAlle && i >= ERWARTET_ZEILEN; });
      beschrifte();
    },
  });
  const beschrifte = () => { mehr.textContent = erwartetAlle ? 'Weniger anzeigen' : `${termine.length - ERWARTET_ZEILEN} weitere anzeigen`; };
  if (mehr) beschrifte();
  return h('section', { class: 'bereich erwartet-gesamt', 'aria-labelledby': 'titel-erwartet-gesamt' },
    h('div', { class: 'bereich-kopf' },
      h('h2', { id: 'titel-erwartet-gesamt' }, `Noch erwartet im ${monatText(p.monat).split(' ')[0]}`),
      h('span', { class: 'betrag annahme' + (summe < 0 ? ' negativ' : summe > 0 ? ' plus' : '') }, mitVorzeichen(summe))),
    h('ul', {}, zeilen,
      budgetRest > 0 && h('li', { class: 'eg-budget' },
        h('span', { class: 'eg-titel' }, 'Noch frei in den Budgets'), h('span', { class: 'betrag annahme' }, formatEuro(-budgetRest)))),
    mehr);
}

/**
 * Kleiner Dialog für einen offenen Posten: Buchen, Verschieben oder Überspringen.
 * t.quelle: 'wiederkehrend' (Termin einer wiederkehrenden Buchung) oder 'geplant' (Einmalbuchung).
 */
function terminDialog(t, titel) {
  const w = t.wiederkehrend;
  const istGeplant = t.quelle === 'geplant';
  const betrag = w.art === 'umbuchung' ? formatEuro(t.betragCent) : mitVorzeichen(w.art === 'einnahme' ? t.betragCent : -t.betragCent);
  let dlg;
  const verschieben = h('button', { type: 'button', class: 'knopf', onclick: () => { dlg.close(); verschiebenDialog(t, titel); } }, 'Verschieben');
  const ueberspringen = h('button', {
    type: 'button',
    class: 'knopf',
    onclick: async () => {
      if (istGeplant) {
        await aendereGeplant(w, { erledigtAm: new Date().toISOString() });
        toast(`${titel} als schon gebucht markiert (rückgängig unter Annahmen)`);
      } else {
        await speichereAusnahme(w, t.termin, 'ueberspringen');
        toast(`${titel} am ${formatDatum(t.termin)} übersprungen (rückgängig unter Annahmen)`);
      }
      dlg.close();
      datenGeaendert();
    },
  }, istGeplant ? 'Schon gebucht' : 'Überspringen');

  dlg = dialog({
    titel,
    inhalt: [
      h('p', {}, `${betrag} · fällig ${t.datum === t.termin ? 'am' : 'verschoben auf'} ${formatDatum(t.datum)}`),
      h('p', { class: 'hinweis' }, istGeplant
        ? 'Geplante Einmalbuchung. „Buchen“ öffnet den vorausgefüllten Buchungsdialog – den Betrag kannst du dort anpassen. ' +
          '„Schon gebucht“ wählst du, wenn du sie bereits von Hand erfasst hast' +
          (w.projektId ? ' (ordne diese Buchung dann bitte selbst dem Projekt zu).' : '.')
        : '„Buchen“ öffnet den vorausgefüllten Buchungsdialog. „Überspringen“ passt auch, wenn du die Buchung schon von Hand erfasst hast.'),
      // D270: berechnete Differenzzahlung der Zwischenfinanzierung – nur buchen; ändern unter Projekte → Finanzierung
      w.abgeleitet
        ? h('p', { class: 'hinweis' }, 'Automatisch aus der Finanzierung berechnet (Differenz bei der Ablösung). Ändern unter Projekte → Finanzierung.')
        : h('div', { class: 'knopfreihe' }, verschieben, ueberspringen),
    ],
    speichernText: 'Buchen',
    onSpeichern: () => {
      setTimeout(() => oeffneBuchungsdialog(null, buchungsVorgaben(t, titel)), 0);
    },
  });
}

function verschiebenDialog(t, titel) {
  const w = t.wiederkehrend;
  const datum = eingabe({ label: 'Neues Datum', type: 'date', value: plusTage(t.datum, 1) });
  dialog({
    titel: `${titel} verschieben`,
    inhalt: [h('p', { class: 'hinweis' }, t.quelle === 'geplant'
      ? `Bisher geplant am ${formatDatum(t.datum)}.`
      : `Regulärer Termin: ${formatDatum(t.termin)}. Nur dieser eine Termin wird verschoben.`), datum.feld],
    speichernText: 'Verschieben',
    onSpeichern: async () => {
      if (!istGueltigesDatum(datum.input.value)) throw new Error('Bitte ein gültiges Datum wählen.');
      if (t.quelle === 'geplant') await aendereGeplant(w, { datum: datum.input.value });
      else await speichereAusnahme(w, t.termin, 'verschieben', datum.input.value);
      toast(`Verschoben auf ${formatDatum(datum.input.value)}`);
      datenGeaendert();
    },
  });
}

/* =========================== Budgethinweise =========================== */

// D117: Budgethinweise standardmäßig eingeklappt; bleibt offen, solange die App offen ist
let hinweiseOffen = false;

export function hinweisBereich(hinweise, daten) {
  if (hinweise.length === 0) return null;
  const heute = heuteIso();
  const aktuell = heute.slice(0, 7);
  const gezeigt = hinweise.slice(0, 2);
  const namen = gezeigt.map((x) => x.kategorie.name).join(', ');

  return klappBereich({
    klasse: 'hinweise-klapp',
    titel: gezeigt.length === 1 ? '1 Budgethinweis' : `${gezeigt.length} Budgethinweise`,
    unter: namen,
    offen: hinweiseOffen,
    beiWechsel: (offen) => { hinweiseOffen = offen; },
  }, h('div', { class: 'hinweiskarten' }, gezeigt.map((x) => {
    const n = x.zeilen.length;
    const prozent = formatProzent(Math.abs(x.abweichung));
    const ab = auswahl({
      label: 'Übernehmen ab',
      optionen: [
        { wert: plusMonate(aktuell, 1), text: `ab ${monatText(plusMonate(aktuell, 1))}` },
        { wert: aktuell, text: `ab ${monatText(aktuell)} (dieser Monat)` },
        { wert: plusMonate(aktuell, 2), text: `ab ${monatText(plusMonate(aktuell, 2))}` },
      ],
      wert: plusMonate(aktuell, 1),
    });
    ab.select.setAttribute('aria-label', 'Übernehmen ab Monat');

    const gleichesBudget = x.zeilen.every((z) => z.budget === x.zeilen[0].budget);
    const verlauf = x.zeilen.map((z) => `${kurzMonat(z.monat)} ${formatEuro(z.ist)}` + (gleichesBudget ? '' : ` (Budget ${formatEuro(z.budget)})`)).join(' · ');

    const titel = x.kategorie.name + (x.konto ? ` (${x.konto.name})` : '');
    return h('section', { class: 'bereich hinweiskarte', 'aria-label': `Budgethinweis ${titel}` },
      h('h2', {}, h('span', { class: 'klein' }, 'Budgethinweis · '), x.kategorie.name, x.konto && [' ', kontoEtikett(x.konto)]),
      h('p', {},
        `${n} Monate in Folge ${x.richtung === 'ueber' ? 'über' : 'unter'} Budget, im Schnitt um ${prozent}: ${verlauf}` +
        (gleichesBudget ? ` bei ${formatEuro(x.zeilen[0].budget)} Budget.` : '.')),
      h('p', {}, h('strong', {}, 'Vorschlag: '),
        `${formatEuro(x.aktuellesBudgetCent || x.zeilen.at(-1).budget)} → ${formatEuro(x.vorschlagCent)} `,
        h('span', { class: 'klein' }, '(Ø der Ausgaben, auf 10 € gerundet)')),
      h('div', { class: 'hinweis-aktionen' },
        ab.select,
        h('button', {
          type: 'button',
          class: 'knopf knopf-primaer',
          onclick: async () => {
            const budgets = await db.alle('budgets');
            await db.speichere('budgets', budgetMitVorschlag(budgets, {
              kategorieId: x.kategorie.id, abMonat: ab.select.value, betragCent: x.vorschlagCent, kontoId: x.kontoId,
            }));
            await merkeHinweis(x, 'uebernommen');
            toast(`Budget ${titel} ab ${monatText(ab.select.value)}: ${formatEuro(x.vorschlagCent)}`);
            datenGeaendert();
          },
        }, 'Übernehmen'),
        h('button', {
          type: 'button',
          class: 'knopf',
          onclick: async () => {
            await merkeHinweis(x, 'abgelehnt');
            toast('Hinweis abgelehnt');
            datenGeaendert();
          },
        }, 'Ablehnen'),
        h('button', {
          type: 'button',
          class: 'knopf',
          onclick: async () => {
            await merkeHinweis(x, 'spaeter', plusTage(heute, 7));
            toast('Ich erinnere dich in einer Woche.');
            datenGeaendert();
          },
        }, 'Später')));
  })));
}

/** Vorgaben für den Buchungsdialog beim Buchen eines offenen Termins (auch für die Abstimmhilfe, D204) */
export function buchungsVorgaben(t, titel) {
  const w = t.wiederkehrend;
  const istGeplant = t.quelle === 'geplant';
  return {
    titel: `Buchen: ${titel}`,
    art: w.art,
    betragCent: t.betragCent,
    kontoId: w.kontoId,
    gegenkontoId: w.gegenkontoId,
    budgetKategorieId: w.budgetKategorieId ?? null, // D98
    kategorieId: w.kategorieId,
    datum: t.datum,
    notiz: istGeplant ? w.bezeichnung : (w.notiz ?? ''), // D96: Notiz der wiederkehrenden Buchung
    partner: w.partner ?? '',
    ...(istGeplant ? { geplantId: w.id, projektId: w.projektId ?? null } : { wiederkehrendId: w.id, faelligAm: t.termin }),
  };
}
