// D265: Hausfinanzierung (Bereich „Finanzierung“ unter Projekte) – Schritt 1: Annuitätendarlehen mit Tilgungsplan.
// D269 (Schritt 2): Bauspardarlehen (ohne festes Ende, Jahresentgelt, staatliche Zulage), Klammer „Finanzierung“ (gruppe),
// Vorschlag „Ende der Rate eintragen“.
// D270 (Schritt 3+4): Bausparvertrag mit Anspar- und Darlehensphase, Zwischenfinanzierung (Betrag = Restschuld des Kredits
// am Laufzeitende, nur Zinsen, Ende = Zuteilung), automatische Differenzzahlung bei der Ablösung (in der Prognose berechnet).
// D271: Vorzeitige Ablösung des Bauspardarlehens an einem Tag – Restschuld als berechnete Einmalzahlung in der Prognose.
// D273: Hinweis, wenn im letzten Monat der Laufzeit keine Rate mehr kommt; Vorschlag „Ende“ sucht bis Monatsende.
// D276: Zinsen der Zwischenfinanzierung berechnet die App selbst (Betrag × Sollzins ÷ 12) und trägt sie je Monat
// (am Monatsletzten, zuletzt am Zuteilungstag) als geplante Ausgaben in die Prognose ein – keine wiederkehrende Buchung mehr.
// D277: Sondertilgungen der Zwischenfinanzierung (wiederkehrende Buchungen) senken Restschuld, Zinsen und Differenz.
// D279: Reihenfolge der Bausteine per ▲/▼ (Feld reihenfolge, ab Datenversion 35); Belastung je Monat über alle Bausteine.
// D280: Pflichtfeld kuerzel (eindeutig; ab Datenversion 36); Belastung der Klammer = Belastungsliste. D281: höchstens 10 Zeichen.
// Reine Funktionen ohne Datenbank – mit `npm test` geprüft.
//
// Datensatz in der Sammlung "finanzierungen" (Datenversion 31, ab 32 mit gruppe, Entgelt und Zulage):
// { id, art: 'annuitaet'|'bauspardarlehen', name, gruppe ('' | Name der Finanzierung, z. B. „Haus“),
//   sollzinsProzent (Kommazahl, z. B. 2.15 – fester Zinssatz laut Vertrag; Ausnahme von „keine Prozente“, D265),
//   endeAm "JJJJ-MM-TT" (Ende der Laufzeit bzw. Zinsbindung – die Restschuld an diesem Tag muss abgelöst werden;
//          beim Bauspardarlehen null = läuft, bis es abbezahlt ist, längstens bis Ende 2050),
//   entgeltCent, entgeltMonat (Jahresentgelt, erhöht die Restschuld einmal im Jahr, z. B. im Januar),
//   zulageCent, zulageMonat (staatliche Zulage, geht direkt an die Bausparkasse – wirkt wie eine Sondertilgung, z. B. im Mai),
//   ab Datenversion 33 (D270):
//   art 'bausparvertrag': bausparsummeCent, bewertungszahl (nur zur Info), zuteilungAm, guthabenStaende [{ datum, guthabenCent }]
//     (erster = Startpunkt), guthabenzinsProzent (zum 31.12. und bei Zuteilung gutgeschrieben), sparIds [wiederkehrendId];
//     Darlehensphase: sollzinsProzent, ratenIds/sondertilgungIds (dürfen bis zur Zuteilung leer sein), staende = Stände des
//     Bauspardarlehens laut Bank (optional); entgelt gilt in beiden Phasen.
//     ab Datenversion 34 (D271): abloesungAm (null | Tag der vorzeitigen Ablösung, nach der Rate des Monats) mit
//     kontoId + kategorieId für die Restzahlung.
//   art 'zwischenfinanzierung': kreditId (Restschuld dieses Kredits am Laufzeitende = Betrag), bausparId (löst ab bei Zuteilung),
//     sollzinsProzent, kontoId + kategorieId (für Zinsen und Differenzzahlung, D276), sondertilgungIds (D277);
//     ratenIds = frühere wiederkehrende
//     Zinszahlung (nur noch für den Hinweis „Ausschalten“, D276).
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

export const ART_TEXT = {
  annuitaet: 'Annuitätendarlehen', bauspardarlehen: 'Bauspardarlehen',
  bausparvertrag: 'Bausparvertrag (Ansparen → Darlehen)', zwischenfinanzierung: 'Zwischenfinanzierung',
};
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
  // D271: vorzeitige Ablösung – an diesem Tag wird die dann offene Restschuld auf einmal gezahlt
  const abloesung = f.abloesungAm && f.abloesungAm > start.datum && (!f.endeAm || f.abloesungAm < f.endeAm) ? f.abloesungAm : null;
  const endeMonat = abloesung ? abloesung.slice(0, 7) : f.endeAm ? f.endeAm.slice(0, 7) : LETZTER_MONAT;
  const startMonat = start.datum.slice(0, 7);
  const { liste, fehlend } = zahlungen(f, daten, start.datum, abloesung ?? monatsende(`${endeMonat}-01`));
  const endeTag = abloesung ?? (f.endeAm ? monatsende(f.endeAm) : null);
  const nachEnde = endeTag ? zahlungen(f, daten, endeTag, monatsende(`${plusMonate(endeMonat, 24)}-01`)).liste.length : 0;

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
    // D271: Restzahlung am Tag der Ablösung (nach der Rate des Monats) – tilgt ganz wie eine Sondertilgung
    if (abloesung && monat === endeMonat && rest > 0) {
      Object.assign(zeile, { abloesungCent: rest, sondertilgungCent: zeile.sondertilgungCent + rest, restschuldCent: 0, datum: abloesung, vergangen: abloesung <= heute });
      rest = 0;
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
    abloesung: abloesung ? { datum: abloesung, cent: monate.find((m) => m.abloesungCent)?.abloesungCent ?? 0 } : null, // D271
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

/** Prüft die Eingaben und baut den Datensatz (neu oder geändert) – je Art andere Pflichtfelder (D269, D270) */
export function baueFinanzierung(eingabe, { finanzierungen = [], alt = null, jetzt = new Date().toISOString() } = {}) {
  const name = (eingabe.name ?? '').trim();
  if (!name) throw new Error('Bitte einen Namen eingeben, z. B. „Hauskredit“.');
  if (finanzierungen.some((x) => x.id !== alt?.id && x.name.toLowerCase() === name.toLowerCase())) throw new Error(`„${name}“ gibt es schon.`);
  // D280: Kürzel für die Spalten der Belastung – Pflicht, eindeutig; D281: höchstens 10 Zeichen
  const kuerzel = (eingabe.kuerzel ?? '').trim();
  if (!kuerzel) throw new Error('Bitte ein Kürzel eingeben (höchstens 10 Zeichen), z. B. „HK“.');
  if ([...kuerzel].length > 10) throw new Error('Das Kürzel darf höchstens 10 Zeichen haben.');
  if (finanzierungen.some((x) => x.id !== alt?.id && (x.kuerzel ?? '').toLowerCase() === kuerzel.toLowerCase())) throw new Error(`Das Kürzel „${kuerzel}“ gibt es schon.`);
  const art = eingabe.art ?? 'annuitaet';
  if (!ART_TEXT[art]) throw new Error('Bitte die Art wählen.');
  const prozent = (x, text) => {
    if (!(typeof x === 'number' && x >= 0 && x <= 20)) throw new Error(`Bitte den ${text} in Prozent eingeben, z. B. 2,15.`);
    return x;
  };
  const zins = prozent(eingabe.sollzinsProzent, 'Sollzins');
  const endeAm = ['annuitaet', 'bauspardarlehen'].includes(art) ? (eingabe.endeAm || null) : null;
  if (art === 'annuitaet' && !endeAm) throw new Error('Bitte wählen, bis wann der Kredit läuft (Ende der Laufzeit bzw. Zinsbindung).');
  if (endeAm && !ISO.test(endeAm)) throw new Error('Bitte ein gültiges Laufzeitende wählen.');
  // D269: Jahresentgelt und Zulage – Betrag (0 = keins) und Monat 1–12
  const jaehrlich = (cent, monat, text) => {
    const c = cent ?? 0;
    if (!(Number.isInteger(c) && c >= 0)) throw new Error(`${text}: bitte einen Betrag eingeben (0 = keins).`);
    if (c > 0 && !(Number.isInteger(monat) && monat >= 1 && monat <= 12)) throw new Error(`${text}: bitte den Monat wählen.`);
    return [c, c > 0 ? monat : null];
  };
  const mitEntgelt = ['bauspardarlehen', 'bausparvertrag'].includes(art);
  const [entgeltCent, entgeltMonat] = mitEntgelt ? jaehrlich(eingabe.entgeltCent, eingabe.entgeltMonat, 'Jahresentgelt') : [0, null];
  const [zulageCent, zulageMonat] = art === 'bauspardarlehen' ? jaehrlich(eingabe.zulageCent, eingabe.zulageMonat, 'Zulage') : [0, null];

  const pruefeStaende = (liste, feld, text) => {
    const sortiert = [...(liste ?? [])].sort((x, y) => x.datum.localeCompare(y.datum));
    for (const st of sortiert) {
      if (!ISO.test(st.datum ?? '')) throw new Error(`Jeder ${text} braucht ein Datum.`);
      if (!(Number.isInteger(st[feld]) && st[feld] >= 0)) throw new Error(`Jeder ${text} braucht einen Betrag.`);
    }
    if (new Set(sortiert.map((st) => st.datum.slice(0, 7))).size !== sortiert.length) throw new Error(`Bitte höchstens einen ${text} je Monat eintragen.`);
    return sortiert;
  };
  const staende = art === 'zwischenfinanzierung' ? [] : pruefeStaende(eingabe.staende, 'restschuldCent', 'Stand laut Bank');
  if (['annuitaet', 'bauspardarlehen'].includes(art) && !staende.length) throw new Error('Bitte mindestens einen Stand laut Bank eintragen (Datum und Restschuld).');
  if (endeAm && staende[0].datum.slice(0, 7) >= endeAm.slice(0, 7)) throw new Error('Der erste Stand muss vor dem Laufzeitende liegen.');
  const ratenIds = [...new Set(eingabe.ratenIds ?? [])];
  if (['annuitaet', 'bauspardarlehen'].includes(art) && !ratenIds.length) throw new Error('Bitte die wiederkehrende Buchung mit der Rate wählen.');
  const sondertilgungIds = [...new Set(eingabe.sondertilgungIds ?? [])].filter((id) => !ratenIds.includes(id)); // D277: auch Zwischenfinanzierung

  // D270: Bausparvertrag
  const bs = { bausparsummeCent: null, bewertungszahl: null, zuteilungAm: null, guthabenStaende: [], guthabenzinsProzent: null, sparIds: [], abloesungAm: null };
  if (art === 'bausparvertrag') {
    if (!(Number.isInteger(eingabe.bausparsummeCent) && eingabe.bausparsummeCent > 0)) throw new Error('Bitte die Bausparsumme eintragen.');
    if (!ISO.test(eingabe.zuteilungAm ?? '')) throw new Error('Bitte den erwarteten Zuteilungstermin wählen (laut Bausparkasse).');
    const guthaben = pruefeStaende(eingabe.guthabenStaende, 'guthabenCent', 'Guthaben-Stand');
    if (!guthaben.length) throw new Error('Bitte das Guthaben am Startpunkt eintragen (Datum und Betrag, z. B. vom Jahresauszug).');
    if (guthaben[0].datum >= eingabe.zuteilungAm) throw new Error('Der Startpunkt muss vor der Zuteilung liegen.');
    const bwz = eingabe.bewertungszahl;
    if (bwz != null && !(typeof bwz === 'number' && bwz >= 0)) throw new Error('Bewertungszahl: bitte eine Zahl eingeben.');
    Object.assign(bs, {
      bausparsummeCent: eingabe.bausparsummeCent, bewertungszahl: bwz ?? null, zuteilungAm: eingabe.zuteilungAm,
      guthabenStaende: guthaben, guthabenzinsProzent: prozent(eingabe.guthabenzinsProzent ?? 0, 'Guthabenzins'),
      sparIds: [...new Set(eingabe.sparIds ?? [])],
    });
    if (!bs.sparIds.length) throw new Error('Bitte die wiederkehrende Buchung mit der Sparrate wählen.');
    // D271: vorzeitige Ablösung (optional) – mit Konto und Kategorie der Restzahlung
    if (eingabe.abloesungAm) {
      if (!ISO.test(eingabe.abloesungAm)) throw new Error('Bitte ein gültiges Datum für die Ablösung wählen.');
      if (eingabe.abloesungAm <= eingabe.zuteilungAm) throw new Error('Die Ablösung muss nach der Zuteilung liegen.');
      if (!eingabe.kontoId) throw new Error('Bitte das Konto für die Restzahlung wählen.');
      if (!eingabe.kategorieId) throw new Error('Bitte die Kategorie für die Restzahlung wählen.');
      bs.abloesungAm = eingabe.abloesungAm;
    }
  }
  // D270: Zwischenfinanzierung
  const zf = { kreditId: null, bausparId: null, kontoId: null, kategorieId: null };
  if (art === 'zwischenfinanzierung') {
    if (!eingabe.kreditId) throw new Error('Bitte den Kredit wählen, dessen Restschuld abgelöst wird.');
    if (!eingabe.bausparId) throw new Error('Bitte den Bausparvertrag wählen, der die Zwischenfinanzierung ablöst.');
    if (!eingabe.kontoId) throw new Error('Bitte das Konto für Zinsen und Differenzzahlung wählen.');
    if (!eingabe.kategorieId) throw new Error('Bitte die Kategorie für Zinsen und Differenzzahlung wählen.');
    Object.assign(zf, { kreditId: eingabe.kreditId, bausparId: eingabe.bausparId, kontoId: eingabe.kontoId, kategorieId: eingabe.kategorieId });
  }
  if (bs.abloesungAm) Object.assign(zf, { kontoId: eingabe.kontoId, kategorieId: eingabe.kategorieId }); // D271
  return {
    id: alt?.id ?? crypto.randomUUID(),
    art,
    name,
    kuerzel,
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
    ...bs,
    ...zf,
    notiz: (eingabe.notiz ?? '').trim(),
    reihenfolge: alt?.reihenfolge ?? naechsteBausteinReihenfolge(finanzierungen), // D279: neue Bausteine ans Ende
    erstelltAm: alt?.erstelltAm ?? jetzt,
    geaendertAm: jetzt,
    ...(alt?.testdaten ? { testdaten: true } : {}),
  };
}

/** Deutsche Prozentzahl lesen („2,15“, „2.15“, „2,15 %“); leer = null */
export function parseProzent(text, feldname = 'Sollzins') {
  const roh = String(text ?? '').replace(/[\s%]/g, '');
  if (!roh) return null;
  const norm = roh.replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(norm)) throw new Error(`${feldname}: bitte eine Zahl eingeben, z. B. 2,15.`);
  return Number(norm);
}

/**
 * D270: Ende einer wiederkehrenden Buchung mit dem letzten Termin bis `letzterTag` vorschlagen – nur, wenn danach noch
 * Termine kämen (oder der letzte Betrag anders sein soll). Ergebnis: null | { w, termin, datum, letzteCent }
 */
export function endeBis(w, letzterTag, letzteCent = null) {
  if (!w || !wirksam(w)) return null;
  const t = termine(w, `${letzterTag.slice(0, 7)}-01`, letzterTag).at(-1)
    ?? termine(w, w.start, letzterTag).at(-1);
  if (!t) return null;
  const danach = termine(w, plusTageText(t.datum), monatsende(`${plusMonate(letzterTag.slice(0, 7), 24)}-01`)).length > 0;
  const anders = letzteCent != null && letzteCent > 0 && letzteCent !== t.betragCent ? letzteCent : null;
  if (!danach && anders == null) return null;
  return { w, termin: t.termin, datum: t.datum, letzteCent: anders };
}

/**
 * D269: Vorschlag „Ende der Rate eintragen“. Läuft die (einzige) wiederkehrende Rate über das Laufzeitende bzw. über
 * „abbezahlt“ hinaus, schlägt die App vor, ihr Ende auf den letzten Termin zu setzen – beim Abbezahlen mit dem
 * kleineren letzten Betrag (nur für diesen Termin). Geändert wird erst nach einem Klick (siehe mitEndeDerRate).
 * Ergebnis: null | { w, termin, datum, letzteCent (null = Betrag bleibt), grund: 'abbezahlt'|'laufzeit'|'abloesung' (D271) }
 */
export function endeVorschlag(f, plan, { wiederkehrend = [] }) {
  if ((f.ratenIds ?? []).length !== 1) return null;
  const w = wiederkehrend.find((x) => x.id === f.ratenIds[0]);
  // D271: bei der Ablösung endet die Rate mit der letzten Zahlung bis zum Ablösetag (Betrag bleibt)
  const grund = plan.abloesung?.cent > 0 ? 'abloesung' : plan.abbezahltMonat ? 'abbezahlt' : (f.endeAm ? 'laufzeit' : null);
  if (!grund) return null;
  const monat = plan.abbezahltMonat ?? plan.endeMonat;
  const letzte = plan.monate.find((m) => m.monat === monat);
  // D273: wie der Tilgungsplan bis Ende des letzten Monats (Rate am Monatsletzten nach einem Laufzeitende am 30.)
  const bis = grund === 'abloesung' ? plan.abloesung.datum : monatsende(`${monat}-01`);
  const v = endeBis(w, bis, grund === 'abbezahlt' ? letzte?.rateCent : null);
  return v && { ...v, grund };
}

/** Die wiederkehrende Buchung mit Ende (und ggf. kleinerer letzter Rate) – für den Klick auf einen Vorschlag */
export function mitEndeDerRate(v) {
  let neu = { ...v.w, ende: v.termin, geaendertAm: new Date().toISOString() };
  if (v.letzteCent != null) neu = mitAusnahme(neu, v.termin, 'aendern', v.datum, v.letzteCent);
  return neu;
}

/**
 * D272: Vorschlag „Sparrate endet mit der Zuteilung“ – aber nicht, wenn dieselbe wiederkehrende Buchung danach als
 * Darlehensrate weiterläuft (auch als Rate verknüpft oder mit einer Betragsstufe nach der Zuteilung).
 */
export function sparEndeVorschlag(b, { wiederkehrend = [] }) {
  if ((b.sparIds ?? []).length !== 1) return null;
  const w = wiederkehrend.find((x) => x.id === b.sparIds[0]);
  if (!w || (b.ratenIds ?? []).includes(w.id) || (w.stufen ?? []).some((x) => x.ab > b.zuteilungAm)) return null;
  return endeBis(w, b.zuteilungAm);
}

/**
 * D273: Kommt im letzten Monat der Laufzeit keine Rate, obwohl vorher Raten kamen? (z. B. Rate am Monatsletzten mit Ende
 * am 30. – der Termin am 31. fällt weg). Ergebnis: null | { monat, w (die wiederkehrende Buchung, die vorher endet, oder
 * null), rateEnde, terminWaere (Termin in diesem Monat ohne das Ende) }
 */
export function letzteRateFehlt(f, plan, { wiederkehrend = [] }) {
  if (!f.endeAm || plan.abbezahltMonat || plan.abloesung) return null;
  const letzte = plan.monate.at(-1);
  if (!letzte || letzte.monat !== plan.endeMonat || letzte.rateCent > 0 || !plan.monate.some((m) => m.rateCent > 0)) return null;
  const monatsAnfang = `${plan.endeMonat}-01`;
  const w = (f.ratenIds ?? []).map((id) => wiederkehrend.find((x) => x.id === id))
    .find((x) => x?.ende && x.ende < monatsende(monatsAnfang)) ?? null;
  const waere = w ? termine({ ...w, ende: null }, monatsAnfang, monatsende(monatsAnfang))[0] : null;
  return { monat: plan.endeMonat, w, rateEnde: w?.ende ?? null, terminWaere: waere?.datum ?? null };
}

/** D270: neue Betragsstufe ab einem Datum (spätere Stufen entfallen) – für „Betrag anpassen“ */
export function mitNeuemBetrag(w, ab, betragCent) {
  const stufen = [...(w.stufen ?? []).filter((x) => x.ab < ab), { ab, betragCent }];
  return { ...w, stufen, geaendertAm: new Date().toISOString() };
}

/* ======================= D270: Bausparvertrag (Ansparphase → Darlehensphase) ======================= */

/**
 * Ansparphase bis zur Zuteilung: Guthaben + Sparraten − Jahresentgelt; Guthabenzins = Guthaben × Zins ÷ 12 je Monat,
 * gesammelt und zum 31.12. bzw. bei der Zuteilung gutgeschrieben. Weitere Guthaben-Stände laut Bausparkasse setzen
 * die Rechnung auf den Bankwert (wie D265/D267).
 * Ergebnis: { monate: [{ monat, datum, sparCent, zinsCent, entgeltCent, guthabenCent, vergangen, bank? }], start,
 *   guthabenHeuteCent, guthabenBeiZuteilungCent, gespartCent, zinsenCent, entgelteCent, fehlend }
 */
export function sparplan(b, daten, heute) {
  const staende = [...(b.guthabenStaende ?? [])].sort((x, y) => x.datum.localeCompare(y.datum));
  const start = staende[0];
  const ende = b.zuteilungAm;
  const { liste, fehlend } = zahlungen({ ratenIds: b.sparIds }, daten, start.datum, ende);
  const jeMonat = new Map();
  for (const z of liste) {
    const x = jeMonat.get(z.datum.slice(0, 7)) ?? { cent: 0, letzte: '' };
    x.cent += z.cent;
    if (z.datum > x.letzte) x.letzte = z.datum;
    jeMonat.set(z.datum.slice(0, 7), x);
  }
  const bankJeMonat = new Map(staende.slice(1).map((st) => [st.datum.slice(0, 7), st]));
  const startMonat = start.datum.slice(0, 7);
  const ersterMonat = jeMonat.has(startMonat) ? startMonat : plusMonate(startMonat, 1);
  const zuteilungsMonat = ende.slice(0, 7);
  let guthaben = start.guthabenCent;
  let aufgelaufen = 0;
  const monate = [];
  for (let monat = ersterMonat; monat <= zuteilungsMonat; monat = plusMonate(monat, 1)) {
    const zahl = jeMonat.get(monat) ?? { cent: 0, letzte: '' };
    const bank = bankJeMonat.get(monat);
    let abgleich = null;
    if (bank && zahl.letzte > bank.datum) {
      abgleich = { guthabenCent: bank.guthabenCent, gerechnetCent: guthaben, abweichungCent: guthaben - bank.guthabenCent };
      guthaben = bank.guthabenCent;
    }
    aufgelaufen += monatsZins(guthaben, b.guthabenzinsProzent ?? 0);
    const mon = Number(monat.slice(5, 7));
    const entgeltCent = b.entgeltCent > 0 && mon === b.entgeltMonat ? b.entgeltCent : 0;
    guthaben += zahl.cent - entgeltCent;
    let zinsCent = 0;
    if (mon === 12 || monat === zuteilungsMonat) { zinsCent = aufgelaufen; guthaben += aufgelaufen; aufgelaufen = 0; }
    const datum = monat === zuteilungsMonat ? ende : (zahl.letzte || monatsende(`${monat}-01`));
    const zeile = { monat, datum, sparCent: zahl.cent, zinsCent, entgeltCent, guthabenCent: guthaben, vergangen: datum <= heute };
    if (abgleich) zeile.bank = abgleich;
    else if (bank) {
      zeile.bank = { guthabenCent: bank.guthabenCent, gerechnetCent: guthaben, abweichungCent: guthaben - bank.guthabenCent };
      guthaben = bank.guthabenCent;
      zeile.guthabenCent = guthaben;
    }
    monate.push(zeile);
  }
  const summe = (feld) => monate.reduce((x, m) => x + m[feld], 0);
  return {
    monate,
    start,
    guthabenHeuteCent: monate.filter((m) => m.datum <= heute).at(-1)?.guthabenCent ?? start.guthabenCent,
    guthabenBeiZuteilungCent: monate.at(-1)?.guthabenCent ?? start.guthabenCent,
    gespartCent: summe('sparCent'),
    zinsenCent: summe('zinsCent'),
    entgelteCent: summe('entgeltCent'),
    fehlend,
  };
}

/** Das Bauspardarlehen nach der Zuteilung als eigenes Darlehen (für tilgungsplan) */
export function darlehenAusBausparvertrag(b, guthabenBeiZuteilungCent) {
  const darlehenCent = Math.max(0, b.bausparsummeCent - guthabenBeiZuteilungCent);
  return {
    ...b,
    art: 'bauspardarlehen',
    endeAm: null,
    zulageCent: 0,
    staende: [{ datum: b.zuteilungAm, restschuldCent: darlehenCent }, ...(b.staende ?? []).filter((st) => st.datum > b.zuteilungAm)],
  };
}

/**
 * Beide Phasen eines Bausparvertrags.
 * Ergebnis: { spar, darlehenCent, auszahlungCent, darlehen (tilgungsplan | null, solange keine Rate verknüpft ist),
 *   restschuldHeuteCent, zugeteilt (heute >= Zuteilung) }
 */
export function bausparPlan(b, daten, heute) {
  const spar = sparplan(b, daten, heute);
  const fd = darlehenAusBausparvertrag(b, spar.guthabenBeiZuteilungCent);
  const darlehenCent = fd.staende[0].restschuldCent;
  const darlehen = (b.ratenIds ?? []).length ? tilgungsplan(fd, daten, heute) : null;
  const zugeteilt = heute >= b.zuteilungAm;
  return {
    spar,
    darlehenCent,
    auszahlungCent: spar.guthabenBeiZuteilungCent + darlehenCent,
    darlehen,
    darlehenF: fd,
    zugeteilt,
    restschuldHeuteCent: zugeteilt ? (darlehen?.restschuldHeuteCent ?? darlehenCent) : 0,
  };
}

/* ======================= D270: Zwischenfinanzierung ======================= */

/**
 * Betrag = Restschuld des verknüpften Kredits an seinem Laufzeitende (ändert sich automatisch mit dem Kredit);
 * nur Zinsen (Restschuld × Sollzins ÷ 12 je Monat) bis zur Zuteilung des verknüpften Bausparvertrags. Dort wird sie mit
 * der Auszahlung (Guthaben + Bauspardarlehen) abgelöst; was fehlt, ist die Differenzzahlung.
 * D276: Die Zinsen zahlt man am Monatsletzten (zuletzt am Zuteilungstag); die App trägt sie selbst in die Prognose ein.
 * D277: Sondertilgungen (verknüpfte wiederkehrende Buchungen) senken die Restschuld; der Zins eines Monats gilt für die
 *   Restschuld zu Monatsbeginn (wie beim Kredit). Monatszeilen wie im Tilgungsplan (Rate = Zins, Tilgung 0).
 * Ergebnis: { fehlt ('kredit'|'bauspar'|null), betragCent, beginn, ende, zinsCent (erster Monat), zinsHeuteCent,
 *   monate: [{ monat, datum, zinsCent, rateCent, tilgungCent, sondertilgungCent, zulageCent, entgeltCent, restschuldCent,
 *   vergangen }], jahre, dieserMonat, zinsenGesamtCent, sondertilgungenCent, restschuldBeiAbloesungCent, auszahlungCent,
 *   differenzCent (> 0 = zahlst du dazu, < 0 = Überschuss), restschuldHeuteCent, aktiv (heute zwischen Beginn und Ende), fehlend }
 */
export function zwischenPlan(z, alle, daten, heute) {
  const kredit = alle.find((x) => x.id === z.kreditId && x.endeAm);
  const bauspar = alle.find((x) => x.id === z.bausparId && x.art === 'bausparvertrag');
  if (!kredit || !bauspar) return { fehlt: !kredit ? 'kredit' : 'bauspar' };
  const betragCent = tilgungsplan(kredit, daten, heute).restschuldAmEndeCent;
  const beginn = kredit.endeAm;
  const ende = bauspar.zuteilungAm;
  const { liste, fehlend } = zahlungen({ ratenIds: [], sondertilgungIds: z.sondertilgungIds ?? [] }, daten, beginn, ende);
  const sonderJeMonat = new Map();
  for (const x of liste) sonderJeMonat.set(x.datum.slice(0, 7), (sonderJeMonat.get(x.datum.slice(0, 7)) ?? 0) + x.cent);
  const monate = [];
  let rest = betragCent;
  for (let monat = plusMonate(beginn.slice(0, 7), 1); monat <= ende.slice(0, 7); monat = plusMonate(monat, 1)) {
    const datum = monat === ende.slice(0, 7) ? ende : monatsende(`${monat}-01`);
    const zins = monatsZins(rest, z.sollzinsProzent);
    const sondertilgungCent = Math.min(sonderJeMonat.get(monat) ?? 0, rest);
    rest -= sondertilgungCent;
    monate.push({
      monat, datum, zinsCent: zins, rateCent: zins, tilgungCent: 0, sondertilgungCent, zulageCent: 0, entgeltCent: 0,
      restschuldCent: rest, vergangen: datum <= heute,
    });
  }
  const zinsCent = monate[0]?.zinsCent ?? monatsZins(betragCent, z.sollzinsProzent);
  const dieserMonat = heute.slice(0, 7);
  const restschuldBeiAbloesungCent = monate.at(-1)?.restschuldCent ?? betragCent;
  const aktiv = heute > beginn && heute < ende;
  const auszahlungCent = bausparPlan(bauspar, daten, heute).auszahlungCent;
  return {
    fehlt: null,
    kredit,
    bauspar,
    betragCent,
    beginn,
    ende,
    zinsCent,
    zinsHeuteCent: monate.find((m) => m.monat === dieserMonat)?.zinsCent ?? 0,
    monate,
    jahre: jahresSummen(monate),
    dieserMonat,
    zinsenGesamtCent: monate.reduce((x, m) => x + m.zinsCent, 0),
    sondertilgungenCent: monate.reduce((x, m) => x + m.sondertilgungCent, 0),
    restschuldBeiAbloesungCent,
    auszahlungCent,
    differenzCent: restschuldBeiAbloesungCent - auszahlungCent,
    restschuldHeuteCent: aktiv ? (monate.filter((m) => m.datum <= heute).at(-1)?.restschuldCent ?? betragCent) : 0,
    aktiv,
    fehlend,
  };
}

/**
 * D276: Frühere wiederkehrende Zinszahlung der Zwischenfinanzierung, die noch zählt – sie stünde sonst doppelt in der
 * Prognose. Die App schlägt vor, sie auszuschalten (erst nach einem Klick). Ergebnis: [wiederkehrende Buchung]
 */
export function alteZinszahlungen(z, { wiederkehrend = [] }) {
  return (z.ratenIds ?? []).map((id) => wiederkehrend.find((w) => w.id === id)).filter((w) => w && wirksam(w));
}

/**
 * D270: Automatische Differenzzahlung bei der Ablösung – als geplante Einmalbuchung, die nie gespeichert wird
 * (Zukunftswerte werden bei jedem Öffnen berechnet). Erledigt, sobald eine Buchung mit geplantId auf sie zeigt.
 * D276: dazu die Zinsen der Zwischenfinanzierung je Monat (id …#zins-JJJJ-MM).
 * Ergebnis: [geplante Einmalbuchung] für die Prognose
 */
export function abgeleiteteZahlungen(finanzierungen, daten, heute) {
  const ergebnis = [];
  // D271: Restzahlung bei vorzeitiger Ablösung eines Bauspardarlehens
  for (const b of finanzierungen ?? []) {
    if (b.art !== 'bausparvertrag' || !b.abloesungAm || !b.kontoId) continue;
    const a = bausparPlan(b, daten, heute).darlehen?.abloesung;
    if (!(a?.cent > 0)) continue;
    ergebnis.push({
      id: `${b.id}#abloesung`, abgeleitet: b.id, bezeichnung: `Ablösung ${b.name}`, art: 'ausgabe', kontoId: b.kontoId, gegenkontoId: null,
      kategorieId: b.kategorieId, datum: a.datum, betragCent: a.cent, erledigtAm: null, aktiv: true, projektId: null,
    });
  }
  for (const z of finanzierungen ?? []) {
    if (z.art !== 'zwischenfinanzierung' || !z.kontoId) continue;
    const plan = zwischenPlan(z, finanzierungen, daten, heute);
    if (plan.fehlt) continue;
    for (const m of plan.monate) {
      if (m.zinsCent <= 0) continue;
      ergebnis.push({
        id: `${z.id}#zins-${m.monat}`, abgeleitet: z.id, bezeichnung: `Zinsen ${z.name}`, art: 'ausgabe', kontoId: z.kontoId, gegenkontoId: null,
        kategorieId: z.kategorieId, datum: m.datum, betragCent: m.zinsCent, erledigtAm: null, aktiv: true, projektId: null,
      });
    }
    if (plan.differenzCent <= 0) continue;
    ergebnis.push({
      id: `${z.id}#differenz`,
      abgeleitet: z.id,
      bezeichnung: `Differenz Ablösung ${z.name}`,
      art: 'ausgabe',
      kontoId: z.kontoId,
      gegenkontoId: null,
      kategorieId: z.kategorieId,
      datum: plan.ende,
      betragCent: plan.differenzCent,
      erledigtAm: null,
      aktiv: true,
      projektId: null,
    });
  }
  return ergebnis;
}

/** D270: Plan je Art (für Liste und Gruppe) */
export function planFuer(f, alle, daten, heute) {
  if (f.art === 'bausparvertrag') return { art: f.art, ...bausparPlan(f, daten, heute) };
  if (f.art === 'zwischenfinanzierung') return { art: f.art, ...zwischenPlan(f, alle, daten, heute) };
  return { art: f.art, ...tilgungsplan(f, daten, heute) };
}

/**
 * D269: Klammer „Finanzierung“ (z. B. „Haus“): Bausteine mit gleichem Feld gruppe zusammen.
 * Ergebnis: [{ name ('' = ohne Finanzierung), bausteine: [{ f, plan }], restschuldHeuteCent, rateCent }]
 * rateCent = Belastung im laufenden Monat – D280: genau wie die Belastungsliste (alles, was diesen Monat abgeht).
 */
export function gruppiere(finanzierungen, daten, heute) {
  const gruppen = new Map();
  // D280: Belastung des laufenden Monats aus derselben Rechnung wie die Belastungsliste
  const b = belastung(finanzierungen, daten, heute);
  const jetzt = b.monate.find((m) => m.monat === heute.slice(0, 7));
  const diesenMonat = new Map(b.bausteine.map((f, i) => [f.id, jetzt?.je[i] ?? 0]));
  for (const f of finanzierungen) {
    const plan = planFuer(f, finanzierungen, daten, heute);
    const name = f.gruppe ?? '';
    const g = gruppen.get(name) ?? { name, bausteine: [], restschuldHeuteCent: 0, rateCent: 0 };
    g.bausteine.push({ f, plan });
    g.restschuldHeuteCent += Math.max(0, plan.restschuldHeuteCent ?? 0);
    g.rateCent += diesenMonat.get(f.id) ?? 0;
    gruppen.set(name, g);
  }
  // Benannte Finanzierungen zuerst (alphabetisch), Bausteine ohne Finanzierung zuletzt
  return [...gruppen.values()].sort((a, b) => (a.name === '') - (b.name === '') || a.name.localeCompare(b.name, 'de'));
}

/* ======================= D279: Reihenfolge der Bausteine ======================= */

const ENDE = Number.MAX_SAFE_INTEGER;
const nachName = (a, b) => (a.name ?? '').localeCompare(b.name ?? '', 'de', { sensitivity: 'base' });

/** Vergleich nach der vom Nutzer festgelegten Reihenfolge, bei Gleichstand nach Name */
export const nachBausteinReihenfolge = (a, b) => (a.reihenfolge ?? ENDE) - (b.reihenfolge ?? ENDE) || nachName(a, b);
export const sortiereBausteine = (liste) => [...liste].sort(nachBausteinReihenfolge);
export const naechsteBausteinReihenfolge = (liste) => Math.max(-1, ...liste.map((f) => f.reihenfolge ?? -1)) + 1;

/**
 * Einen Baustein innerhalb seiner Finanzierung (gruppe) um eine Stelle nach oben (-1) oder unten (+1) schieben.
 * Liefert nur die Bausteine, deren Reihenfolge sich ändert (zum Speichern) – leer, wenn es nicht geht.
 */
export function verschiebeBaustein(finanzierungen, id, richtung, jetzt = new Date().toISOString()) {
  const alle = sortiereBausteine(finanzierungen);
  const f = alle.find((x) => x.id === id);
  if (!f) return [];
  const gleich = alle.filter((x) => (x.gruppe ?? '') === (f.gruppe ?? ''));
  const nachbar = gleich[gleich.indexOf(f) + richtung];
  if (!nachbar) return [];
  const i = alle.indexOf(f);
  const j = alle.indexOf(nachbar);
  [alle[i], alle[j]] = [alle[j], alle[i]];
  return alle.map((x, n) => ({ x, n })).filter(({ x, n }) => x.reihenfolge !== n).map(({ x, n }) => ({ ...x, reihenfolge: n, geaendertAm: jetzt }));
}

/* ======================= D279: Belastung je Monat über alle Bausteine ======================= */

/**
 * Was je Monat für jeden Baustein abgeht (Raten, Sparraten, berechnete Zinsen, Sondertilgungen, Differenz- und
 * Restzahlungen) – vom laufenden Monat bis zur letzten Zahlung (längstens Ende 2050). Zulage und Jahresentgelt gehen
 * nicht über deine Konten und zählen nicht.
 * Ergebnis: { bausteine: [f] (in der Reihenfolge), monate: [{ monat, je: [cent je Baustein], gesamtCent }] }
 */
export function belastung(finanzierungen, daten, heute) {
  const bausteine = sortiereBausteine(finanzierungen ?? []);
  const dieserMonat = heute.slice(0, 7);
  const jeBaustein = bausteine.map((f) => {
    const m = new Map();
    const plus = (monat, cent) => { if (cent > 0 && monat >= dieserMonat) m.set(monat, (m.get(monat) ?? 0) + cent); };
    const plan = planFuer(f, bausteine, daten, heute);
    if (f.art === 'bausparvertrag') {
      for (const x of plan.spar.monate) plus(x.monat, x.sparCent);
      for (const x of plan.darlehen?.monate ?? []) plus(x.monat, x.rateCent + x.sondertilgungCent);
    } else if (f.art === 'zwischenfinanzierung') {
      if (!plan.fehlt) {
        for (const x of plan.monate) plus(x.monat, x.zinsCent + x.sondertilgungCent);
        plus(plan.ende.slice(0, 7), plan.differenzCent);
      }
    } else {
      for (const x of plan.monate) plus(x.monat, x.rateCent + x.sondertilgungCent);
    }
    return m;
  });
  const letzter = [...jeBaustein.flatMap((m) => [...m.keys()])].sort().at(-1);
  const monate = [];
  if (letzter) {
    for (let monat = dieserMonat; monat <= letzter && monat <= LETZTER_MONAT; monat = plusMonate(monat, 1)) {
      const je = jeBaustein.map((m) => m.get(monat) ?? 0);
      monate.push({ monat, je, gesamtCent: je.reduce((x, c) => x + c, 0) });
    }
  }
  return { bausteine, monate };
}
