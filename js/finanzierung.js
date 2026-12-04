// D265: Hausfinanzierung (Bereich „Finanzierung“ unter Projekte) – Schritt 1: Annuitätendarlehen mit Tilgungsplan.
// Reine Funktionen ohne Datenbank – mit `npm test` geprüft.
//
// Datensatz in der Sammlung "finanzierungen" (Datenversion 31):
// { id, art: 'annuitaet', name,
//   sollzinsProzent (Kommazahl, z. B. 2.15 – fester Zinssatz laut Vertrag; Ausnahme von „keine Prozente“, D265),
//   endeAm "JJJJ-MM-TT" (Ende der Laufzeit bzw. Zinsbindung – die Restschuld an diesem Tag muss abgelöst werden),
//   staende: [{ datum, restschuldCent }] (Restschuld laut Bank, z. B. Jahresauszug; der erste ist der Startpunkt,
//            jeder weitere setzt die Rechnung auf den Bankwert und zeigt die Abweichung),
//   ratenIds: [wiederkehrendId] (die Rate), sondertilgungIds: [wiederkehrendId] (Sondertilgungen, ganz Tilgung),
//   notiz, erstelltAm, geaendertAm, testdaten? }
//
// Rechenweg (wie bei Banken üblich, 30/360): Jeden Monat Zins = Restschuld × Sollzins ÷ 12, auf Cent gerundet.
// Von der Rate geht zuerst der Zins ab, der Rest ist Tilgung; Sondertilgungen tilgen ganz. Ein Stand gilt
// genau an seinem Datum: Kommt im selben Monat danach noch eine Rate, wird dieser Monat (mit Zins) noch gerechnet,
// sonst geht es mit dem Folgemonat los (D267 – vorher landete die spätere Rate doppelt im Folgemonat). Zahlungen sind die echten Buchungen der
// verknüpften wiederkehrenden Buchungen und – wo noch nicht gebucht – deren Termine (auch künftige).

import { termine, erledigteTermine, monatsende, plusMonate, wirksam } from './termine.js';
import { istAktiv } from './rechnen.js';

export const ART_TEXT = { annuitaet: 'Annuitätendarlehen' };
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Monatszins in Cent: Restschuld × Sollzins ÷ 12 (30/360), gerundet */
export const monatsZins = (restschuldCent, prozent) => Math.round((restschuldCent * prozent) / 1200);

/**
 * Alle Zahlungen der verknüpften wiederkehrenden Buchungen nach `von` bis einschließlich `bis`:
 * echte Buchungen (auch aufgeteilte, D263 – jeder Teil trägt die wiederkehrendId) und noch offene Termine.
 * Ergebnis: [{ datum, cent, art: 'rate'|'sondertilgung', gebucht }], nach Datum sortiert;
 * dazu fehlend = IDs, deren wiederkehrende Buchung es nicht mehr gibt.
 */
export function zahlungen(f, { wiederkehrend = [], buchungen = [] }, von, bis) {
  const ergebnis = [];
  const fehlend = [];
  const erledigt = erledigteTermine(buchungen);
  const rollen = [...(f.ratenIds ?? []).map((id) => [id, 'rate']), ...(f.sondertilgungIds ?? []).map((id) => [id, 'sondertilgung'])];
  for (const [id, art] of rollen) {
    const w = wiederkehrend.find((x) => x.id === id);
    if (!w) { fehlend.push(id); continue; }
    for (const b of buchungen) {
      if (istAktiv(b) && b.wiederkehrendId === id && b.datum > von && b.datum <= bis) {
        ergebnis.push({ datum: b.datum, cent: b.betragCent, art, gebucht: true });
      }
    }
    // Ausgeschaltete wiederkehrende Buchungen zählen wie in der Prognose nicht mit
    if (!wirksam(w)) continue;
    for (const t of termine(w, plusTageText(von), bis)) {
      if (!erledigt.has(`${id}|${t.termin}`)) ergebnis.push({ datum: t.datum, cent: t.betragCent, art, gebucht: false });
    }
  }
  return { liste: ergebnis.sort((a, b) => a.datum.localeCompare(b.datum)), fehlend };
}

// Tag nach `iso` (termine() schließt `von` mit ein)
function plusTageText(iso) {
  const [j, m, t] = iso.split('-').map(Number);
  const d = new Date(Date.UTC(j, m - 1, t + 1));
  return d.toISOString().slice(0, 10);
}

/**
 * Tilgungsplan eines Annuitätendarlehens Monat für Monat bis zum Laufzeitende (oder bis es abbezahlt ist).
 * daten: { wiederkehrend, buchungen }; heute "JJJJ-MM-TT".
 * Ergebnis: {
 *   monate: [{ monat, datum (Tag der letzten Zahlung, ohne Zahlung Monatsende), zinsCent, rateCent, tilgungCent,
 *              sondertilgungCent, restschuldCent, vergangen (datum <= heute),
 *              bank?: { restschuldCent (laut Bank), gerechnetCent, abweichungCent } }],
 *   jahre: [{ jahr, zinsCent, rateCent, tilgungCent, sondertilgungCent, restschuldCent, monate }],
 *   start: { datum, restschuldCent }, endeMonat, restschuldAmEndeCent, abbezahltMonat (null | "JJJJ-MM"),
 *   restschuldHeuteCent (D268: tagesgenau – nach der letzten Zahlung bis heute), naechste (Monatszeile der nächsten Zahlung), dieserMonat,
 *   bisher: { zinsCent, tilgungCent }, nochBisEnde: { zinsCent, tilgungCent }, diesesJahr: { zinsCent, tilgungCent },
 *   fehlend: [wiederkehrendId], nachEnde (Zahlungen nach Laufzeitende, nicht berücksichtigt)
 * }
 */
export function tilgungsplan(f, daten, heute) {
  const staende = [...(f.staende ?? [])].sort((a, b) => a.datum.localeCompare(b.datum));
  const start = staende[0];
  const endeMonat = f.endeAm.slice(0, 7);
  const startMonat = start.datum.slice(0, 7);
  const { liste, fehlend } = zahlungen(f, daten, start.datum, monatsende(f.endeAm));
  const nachEnde = zahlungen(f, daten, monatsende(f.endeAm), monatsende(`${plusMonate(endeMonat, 24)}-01`)).liste.length;

  // Zahlungen je Monat (jede in ihrem eigenen Monat; vor dem Startpunkt liegt keine – zahlungen() beginnt danach)
  const jeMonat = new Map();
  for (const z of liste) {
    const monat = z.datum.slice(0, 7);
    const x = jeMonat.get(monat) ?? { rate: 0, sonder: 0, letzte: '' };
    if (z.art === 'rate') x.rate += z.cent; else x.sonder += z.cent;
    if (z.datum > x.letzte) x.letzte = z.datum;
    jeMonat.set(monat, x);
  }
  const bankJeMonat = new Map(staende.slice(1).map((s) => [s.datum.slice(0, 7), s]));
  // D267: Kommt nach dem Startpunkt im selben Monat noch eine Zahlung, beginnt die Rechnung mit diesem Monat
  const ersterMonat = jeMonat.has(startMonat) ? startMonat : plusMonate(startMonat, 1);

  const dieserMonat = heute.slice(0, 7);
  const monate = [];
  let rest = start.restschuldCent;
  let abbezahltMonat = null;
  for (let monat = ersterMonat; monat <= endeMonat; monat = plusMonate(monat, 1)) {
    const zahl = jeMonat.get(monat) ?? { rate: 0, sonder: 0, letzte: '' };
    // D267: Stand laut Bank vor der letzten Zahlung des Monats → zuerst abgleichen, dann den Monat rechnen
    const bank = bankJeMonat.get(monat);
    let abgleich = null;
    if (bank && zahl.letzte > bank.datum) {
      abgleich = { restschuldCent: bank.restschuldCent, gerechnetCent: rest, abweichungCent: rest - bank.restschuldCent };
      rest = bank.restschuldCent;
    }
    const zinsCent = monatsZins(rest, f.sollzinsProzent);
    let rateCent = zahl.rate;
    let tilgungCent = rateCent - zinsCent;
    let sondertilgungCent = zahl.sonder;
    // Letzte Rate: nur so viel, wie noch offen ist
    if (tilgungCent > rest) { tilgungCent = rest; rateCent = zinsCent + rest; }
    if (sondertilgungCent > rest - tilgungCent) sondertilgungCent = Math.max(0, rest - tilgungCent);
    rest -= tilgungCent + sondertilgungCent;
    // D268: Zins und Tilgung eines Monats gelten erst am Tag der Zahlung als verrechnet
    const datum = zahl.letzte || monatsende(`${monat}-01`);
    const zeile = { monat, datum, zinsCent, rateCent, tilgungCent, sondertilgungCent, restschuldCent: rest, vergangen: datum <= heute };
    if (abgleich) zeile.bank = abgleich;
    else if (bank) {
      zeile.bank = { restschuldCent: bank.restschuldCent, gerechnetCent: rest, abweichungCent: rest - bank.restschuldCent };
      rest = bank.restschuldCent;
      zeile.restschuldCent = rest;
    }
    monate.push(zeile);
    if (rest <= 0) { abbezahltMonat = monat; break; }
  }

  const summe = (filter) => monate.filter(filter).reduce((s, m) => ({
    zinsCent: s.zinsCent + m.zinsCent, tilgungCent: s.tilgungCent + m.tilgungCent + m.sondertilgungCent,
  }), { zinsCent: 0, tilgungCent: 0 });
  // D268: tagesgenau – Restschuld nach der letzten Zahlung bis zu diesem Tag
  const restAm = (tag) => monate.filter((m) => m.datum <= tag).at(-1)?.restschuldCent ?? start.restschuldCent;

  return {
    monate,
    jahre: jahresSummen(monate),
    start,
    endeMonat,
    restschuldAmEndeCent: monate.at(-1)?.restschuldCent ?? start.restschuldCent,
    abbezahltMonat,
    dieserMonat,
    restschuldHeuteCent: restAm(heute),
    bisher: summe((m) => m.vergangen),
    nochBisEnde: summe((m) => !m.vergangen),
    naechste: monate.find((m) => !m.vergangen && m.rateCent + m.sondertilgungCent > 0) ?? null, // D268: nächste Zahlung
    diesesJahr: summe((m) => m.monat.slice(0, 4) === dieserMonat.slice(0, 4)),
    fehlend,
    nachEnde,
  };
}

/** Summen je Kalenderjahr; Restschuld = am Jahresende (bzw. im letzten Monat) */
export function jahresSummen(monate) {
  const jahre = new Map();
  for (const m of monate) {
    const jahr = Number(m.monat.slice(0, 4));
    const x = jahre.get(jahr) ?? { jahr, zinsCent: 0, rateCent: 0, tilgungCent: 0, sondertilgungCent: 0, restschuldCent: 0, monate: [] };
    x.zinsCent += m.zinsCent;
    x.rateCent += m.rateCent;
    x.tilgungCent += m.tilgungCent;
    x.sondertilgungCent += m.sondertilgungCent;
    x.restschuldCent = m.restschuldCent;
    x.monate.push(m);
    jahre.set(jahr, x);
  }
  return [...jahre.values()];
}

/** Prüft die Eingaben und baut den Datensatz (neu oder geändert) */
export function baueFinanzierung(eingabe, { finanzierungen = [], alt = null, jetzt = new Date().toISOString() } = {}) {
  const name = (eingabe.name ?? '').trim();
  if (!name) throw new Error('Bitte einen Namen eingeben, z. B. „Hauskredit“.');
  if (finanzierungen.some((x) => x.id !== alt?.id && x.name.toLowerCase() === name.toLowerCase())) throw new Error(`„${name}“ gibt es schon.`);
  const zins = eingabe.sollzinsProzent;
  if (!(typeof zins === 'number' && zins >= 0 && zins <= 20)) throw new Error('Bitte den Sollzins in Prozent eingeben, z. B. 2,15.');
  if (!ISO.test(eingabe.endeAm ?? '')) throw new Error('Bitte wählen, bis wann der Kredit läuft (Ende der Laufzeit bzw. Zinsbindung).');
  const staende = [...(eingabe.staende ?? [])].sort((a, b) => a.datum.localeCompare(b.datum));
  if (!staende.length) throw new Error('Bitte mindestens einen Stand laut Bank eintragen (Datum und Restschuld).');
  for (const s of staende) {
    if (!ISO.test(s.datum ?? '')) throw new Error('Jeder Stand laut Bank braucht ein Datum.');
    if (!(Number.isInteger(s.restschuldCent) && s.restschuldCent >= 0)) throw new Error('Jeder Stand laut Bank braucht eine Restschuld.');
  }
  if (new Set(staende.map((s) => s.datum.slice(0, 7))).size !== staende.length) throw new Error('Bitte höchstens einen Stand laut Bank je Monat eintragen.');
  if (staende[0].datum.slice(0, 7) >= eingabe.endeAm.slice(0, 7)) throw new Error('Der erste Stand muss vor dem Laufzeitende liegen.');
  const ratenIds = [...new Set(eingabe.ratenIds ?? [])];
  if (!ratenIds.length) throw new Error('Bitte die wiederkehrende Buchung mit der Rate wählen.');
  const sondertilgungIds = [...new Set(eingabe.sondertilgungIds ?? [])].filter((id) => !ratenIds.includes(id));
  return {
    id: alt?.id ?? crypto.randomUUID(),
    art: 'annuitaet',
    name,
    sollzinsProzent: zins,
    endeAm: eingabe.endeAm,
    staende,
    ratenIds,
    sondertilgungIds,
    notiz: (eingabe.notiz ?? '').trim(),
    erstelltAm: alt?.erstelltAm ?? jetzt,
    geaendertAm: jetzt,
    ...(alt?.testdaten ? { testdaten: true } : {}),
  };
}

/** Deutsche Prozentzahl lesen („2,15“, „2.15“, „2,15 %“); leer = null */
export function parseProzent(text) {
  const roh = String(text ?? '').replace(/[\s%]/g, '');
  if (!roh) return null;
  const norm = roh.replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(norm)) throw new Error('Sollzins: bitte eine Zahl eingeben, z. B. 2,15.');
  return Number(norm);
}
