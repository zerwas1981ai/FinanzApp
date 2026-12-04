// D265: Hausfinanzierung (Bereich „Finanzierung“ unter Projekte) – Schritt 1: Annuitätendarlehen mit Tilgungsplan.
// D269 (Schritt 2): Bauspardarlehen (ohne festes Ende, Jahresentgelt, staatliche Zulage), Klammer „Finanzierung“ (gruppe),
// Vorschlag „Ende der Rate eintragen“.
// Reine Funktionen ohne Datenbank – mit `npm test` geprüft.
//
// Datensatz in der Sammlung "finanzierungen" (Datenversion 31, ab 32 mit gruppe, Entgelt und Zulage):
// { id, art: 'annuitaet'|'bauspardarlehen', name, gruppe ('' | Name der Finanzierung, z. B. „Haus“),
//   sollzinsProzent (Kommazahl, z. B. 2.15 – fester Zinssatz laut Vertrag; Ausnahme von „keine Prozente“, D265),
//   endeAm "JJJJ-MM-TT" (Ende der Laufzeit bzw. Zinsbindung – die Restschuld an diesem Tag muss abgelöst werden;
//          beim Bauspardarlehen null = läuft, bis es abbezahlt ist, längstens bis Ende 2050),
//   entgeltCent, entgeltMonat (Jahresentgelt, erhöht die Restschuld einmal im Jahr, z. B. im Januar),
//   zulageCent, zulageMonat (staatliche Zulage, geht direkt an die Bausparkasse – wirkt wie eine Sondertilgung, z. B. im Mai),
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

import { termine, erledigteTermine, monatsende, plusMonate, wirksam, betragAm } from './termine.js';
import { istAktiv } from './rechnen.js';
import { mitAusnahme } from './annahmen.js';

export const ART_TEXT = { annuitaet: 'Annuitätendarlehen', bauspardarlehen: 'Bauspardarlehen' };
/** Ohne festes Ende rechnet die App längstens bis hierhin (wie die Prognose) */
export const LETZTER_MONAT = '2050-12';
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
  const endeMonat = f.endeAm ? f.endeAm.slice(0, 7) : LETZTER_MONAT;
  const startMonat = start.datum.slice(0, 7);
  const { liste, fehlend } = zahlungen(f, daten, start.datum, monatsende(`${endeMonat}-01`));
  const nachEnde = f.endeAm ? zahlungen(f, daten, monatsende(f.endeAm), monatsende(`${plusMonate(endeMonat, 24)}-01`)).liste.length : 0;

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
    // D269: staatliche Zulage (wie eine Sondertilgung von außen) und Jahresentgelt (erhöht die Restschuld)
    const mon = Number(monat.slice(5, 7));
    const zulageCent = f.zulageCent > 0 && mon === f.zulageMonat ? Math.min(f.zulageCent, rest) : 0;
    rest -= zulageCent;
    const entgeltCent = f.entgeltCent > 0 && mon === f.entgeltMonat && rest > 0 ? f.entgeltCent : 0;
    rest += entgeltCent;
    // D268: Zins und Tilgung eines Monats gelten erst am Tag der Zahlung als verrechnet
    const datum = zahl.letzte || monatsende(`${monat}-01`);
    const zeile = {
      monat, datum, zinsCent, rateCent, tilgungCent, sondertilgungCent, zulageCent, entgeltCent, restschuldCent: rest, vergangen: datum <= heute,
    };
    if (abgleich) zeile.bank = abgleich;
    else if (bank) {
      zeile.bank = { restschuldCent: bank.restschuldCent, gerechnetCent: rest, abweichungCent: rest - bank.restschuldCent };
      rest = bank.restschuldCent;
      zeile.restschuldCent = rest;
    }
    monate.push(zeile);
    if (rest <= 0) { abbezahltMonat = monat; break; }
  }

  // Tilgung = Rate − Zins + Sondertilgung + Zulage; Entgelte extra
  const summe = (filter) => monate.filter(filter).reduce((s, m) => ({
    zinsCent: s.zinsCent + m.zinsCent, tilgungCent: s.tilgungCent + m.tilgungCent + m.sondertilgungCent + m.zulageCent,
    entgeltCent: s.entgeltCent + m.entgeltCent,
  }), { zinsCent: 0, tilgungCent: 0, entgeltCent: 0 });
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
    const x = jahre.get(jahr) ?? { jahr, zinsCent: 0, rateCent: 0, tilgungCent: 0, sondertilgungCent: 0, zulageCent: 0, entgeltCent: 0, restschuldCent: 0, monate: [] };
    x.zinsCent += m.zinsCent;
    x.rateCent += m.rateCent;
    x.tilgungCent += m.tilgungCent;
    x.sondertilgungCent += m.sondertilgungCent;
    x.zulageCent += m.zulageCent ?? 0;
    x.entgeltCent += m.entgeltCent ?? 0;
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
  const art = eingabe.art ?? 'annuitaet';
  if (!ART_TEXT[art]) throw new Error('Bitte die Art wählen.');
  const zins = eingabe.sollzinsProzent;
  if (!(typeof zins === 'number' && zins >= 0 && zins <= 20)) throw new Error('Bitte den Sollzins in Prozent eingeben, z. B. 2,15.');
  const endeAm = eingabe.endeAm || null;
  if (art === 'annuitaet' && !endeAm) throw new Error('Bitte wählen, bis wann der Kredit läuft (Ende der Laufzeit bzw. Zinsbindung).');
  if (endeAm && !ISO.test(endeAm)) throw new Error('Bitte ein gültiges Laufzeitende wählen.');
  // D269: Jahresentgelt und Zulage – Betrag (0 = keins) und Monat 1–12
  const jaehrlich = (cent, monat, text) => {
    const c = cent ?? 0;
    if (!(Number.isInteger(c) && c >= 0)) throw new Error(`${text}: bitte einen Betrag eingeben (0 = keins).`);
    if (c > 0 && !(Number.isInteger(monat) && monat >= 1 && monat <= 12)) throw new Error(`${text}: bitte den Monat wählen.`);
    return [c, c > 0 ? monat : null];
  };
  const [entgeltCent, entgeltMonat] = jaehrlich(eingabe.entgeltCent, eingabe.entgeltMonat, 'Jahresentgelt');
  const [zulageCent, zulageMonat] = jaehrlich(eingabe.zulageCent, eingabe.zulageMonat, 'Zulage');
  const staende = [...(eingabe.staende ?? [])].sort((a, b) => a.datum.localeCompare(b.datum));
  if (!staende.length) throw new Error('Bitte mindestens einen Stand laut Bank eintragen (Datum und Restschuld).');
  for (const s of staende) {
    if (!ISO.test(s.datum ?? '')) throw new Error('Jeder Stand laut Bank braucht ein Datum.');
    if (!(Number.isInteger(s.restschuldCent) && s.restschuldCent >= 0)) throw new Error('Jeder Stand laut Bank braucht eine Restschuld.');
  }
  if (new Set(staende.map((s) => s.datum.slice(0, 7))).size !== staende.length) throw new Error('Bitte höchstens einen Stand laut Bank je Monat eintragen.');
  if (endeAm && staende[0].datum.slice(0, 7) >= endeAm.slice(0, 7)) throw new Error('Der erste Stand muss vor dem Laufzeitende liegen.');
  const ratenIds = [...new Set(eingabe.ratenIds ?? [])];
  if (!ratenIds.length) throw new Error('Bitte die wiederkehrende Buchung mit der Rate wählen.');
  const sondertilgungIds = [...new Set(eingabe.sondertilgungIds ?? [])].filter((id) => !ratenIds.includes(id));
  return {
    id: alt?.id ?? crypto.randomUUID(),
    art,
    name,
    gruppe: (eingabe.gruppe ?? '').trim(),
    sollzinsProzent: zins,
    endeAm,
    entgeltCent,
    entgeltMonat,
    zulageCent,
    zulageMonat,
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

/**
 * D269: Vorschlag „Ende der Rate eintragen“. Läuft die (einzige) wiederkehrende Rate über das Laufzeitende bzw. über
 * „abbezahlt“ hinaus, schlägt die App vor, ihr Ende auf den letzten Termin zu setzen – beim Abbezahlen mit dem
 * kleineren letzten Betrag (nur für diesen Termin). Geändert wird erst nach einem Klick (siehe mitEndeDerRate).
 * Ergebnis: null | { w, termin, datum, letzteCent (null = Betrag bleibt), grund: 'abbezahlt'|'laufzeit' }
 */
export function endeVorschlag(f, plan, { wiederkehrend = [] }) {
  if ((f.ratenIds ?? []).length !== 1) return null;
  const w = wiederkehrend.find((x) => x.id === f.ratenIds[0]);
  if (!w || !wirksam(w)) return null;
  const grund = plan.abbezahltMonat ? 'abbezahlt' : (f.endeAm ? 'laufzeit' : null);
  if (!grund) return null;
  const monat = plan.abbezahltMonat ?? plan.endeMonat;
  const bis = grund === 'laufzeit' ? f.endeAm : monatsende(`${monat}-01`);
  const t = termine(w, `${monat}-01`, bis).at(-1);
  if (!t) return null;
  // Gibt es danach noch Termine? Sonst ist das Ende schon richtig.
  const danach = termine(w, plusTageText(t.datum), monatsende(`${plusMonate(monat, 24)}-01`)).length > 0;
  const letzte = plan.monate.find((m) => m.monat === monat);
  const letzteCent = grund === 'abbezahlt' && letzte && letzte.rateCent > 0 && letzte.rateCent !== t.betragCent ? letzte.rateCent : null;
  if (!danach && letzteCent == null) return null;
  return { w, termin: t.termin, datum: t.datum, letzteCent, grund };
}

/** Die wiederkehrende Rate mit Ende (und ggf. kleinerer letzter Rate) – für den Klick auf den Vorschlag */
export function mitEndeDerRate(v) {
  let neu = { ...v.w, ende: v.termin, geaendertAm: new Date().toISOString() };
  if (v.letzteCent != null) neu = mitAusnahme(neu, v.termin, 'aendern', v.datum, v.letzteCent);
  return neu;
}

/**
 * D269: Klammer „Finanzierung“ (z. B. „Haus“): Bausteine mit gleichem Feld gruppe zusammen.
 * Ergebnis: [{ name ('' = ohne Finanzierung), bausteine: [{ f, plan }], restschuldHeuteCent, rateCent }]
 * rateCent = Summe der aktuellen Monatsraten der noch laufenden Bausteine.
 */
export function gruppiere(finanzierungen, daten, heute) {
  const gruppen = new Map();
  for (const f of finanzierungen) {
    const plan = tilgungsplan(f, daten, heute);
    const name = f.gruppe ?? '';
    const g = gruppen.get(name) ?? { name, bausteine: [], restschuldHeuteCent: 0, rateCent: 0 };
    g.bausteine.push({ f, plan });
    const vorbei = (plan.abbezahltMonat && plan.restschuldHeuteCent <= 0) || plan.endeMonat < heute.slice(0, 7);
    if (!vorbei) {
      g.restschuldHeuteCent += plan.restschuldHeuteCent;
      for (const id of f.ratenIds ?? []) {
        const w = (daten.wiederkehrend ?? []).find((x) => x.id === id);
        if (w && wirksam(w)) g.rateCent += betragAm(w.stufen, heute);
      }
    }
    gruppen.set(name, g);
  }
  // Benannte Finanzierungen zuerst (alphabetisch), Bausteine ohne Finanzierung zuletzt
  return [...gruppen.values()].sort((a, b) => (a.name === '') - (b.name === '') || a.name.localeCompare(b.name, 'de'));
}
