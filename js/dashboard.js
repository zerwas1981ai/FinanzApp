// Zahlen für das Dashboard (Auswertungen → Dashboard, D287).
// Reine Funktionen ohne Datenbank – mit `npm test` geprüft. Alles in Cent, nur absolute Werte.
//
// Gezählt wird wie in der Analyse: nur gebuchte Buchungen bis heute, Umbuchungen und offene Auslagen nie (zaehltCent).
// Erwartete Werte kommen unverändert aus der Prognose (monatsprognose/zeitleiste).

import { istAktiv, zaehltCent } from './rechnen.js';
import { budgetBuchungen } from './budgets.js';
import {
  ausgabenJeKontoUndKategorie, budgetFuerMonat, budgetPaare, budgetSchluessel, monatsende, plusMonate, wirksam, zeitAnteil,
} from './prognose.js';
import { ausgabenVerlauf, ersterErfassterTag, partnerSchluessel, passtSonder, STANDARD_FILTER } from './auswertung.js';

const monatVon = (z) => `${z.jahr}-${String(z.monat).padStart(2, '0')}`;

/** Erster Monat ("JJJJ-MM") mit Buchungen (bei Kontowahl: dieses Kontos), höchstens der laufende */
export function ersterMonat(buchungen, heute, kontoId = null) {
  const erster = ersterErfassterTag(buchungen, { kontoIds: kontoId ? [kontoId] : [] })?.slice(0, 7);
  const aktuell = heute.slice(0, 7);
  return erster && erster < aktuell ? erster : aktuell;
}

/**
 * Alles für das Dashboard eines Monats.
 * buchungen: alle (auch aus Archiven), hauptBuchungen: ohne Archiv (Grundlage der Prognose), budgets: alle,
 * zl: Zeitleiste ab heute, monat: "JJJJ-MM" (höchstens der laufende), kontoId: null = alle Konten,
 * sonder: 'alle' | 'ohne' | 'nur' Sonderausgaben (D295) – Budgets und Kontostand rechnen immer mit allen Buchungen.
 */
export function dashboardWerte({ buchungen, hauptBuchungen, kategorien, budgets = [], zl, monat, heute, kontoId = null, sonder = 'alle' }) {
  const aktuellerMonat = heute.slice(0, 7);
  const aktuell = monat === aktuellerMonat;
  const vormonat = plusMonate(monat, -1);
  // Vergleich im laufenden Monat nur bis zum gleichen Tag (kürzerer Vormonat: bis zu dessen Ende)
  const bisTag = aktuell ? Number(heute.slice(8, 10)) : 31;
  const erster = ersterErfassterTag(buchungen, { kontoIds: kontoId ? [kontoId] : [] });
  const mitVormonat = Boolean(erster) && erster.slice(0, 7) <= vormonat;
  const passtKonto = (id) => !kontoId || id === kontoId;

  const gebucht = buchungen.filter((b) => istAktiv(b) && b.status === 'gebucht' && b.art !== 'umbuchung'
    && b.datum <= heute && passtKonto(b.kontoId) && zaehltCent(b) > 0 && passtSonder(b, sonder));
  const tagVon = (b) => Number(b.datum.slice(8, 10));
  const summe = (liste) => liste.reduce((s, b) => s + zaehltCent(b), 0);
  const im = (m, art, tag = 31) => gebucht.filter((b) => b.art === art && b.datum.slice(0, 7) === m && tagVon(b) <= tag);

  const jetztListe = im(monat, 'ausgabe');
  const vorListe = im(vormonat, 'ausgabe');
  const vorBisListe = vorListe.filter((b) => tagVon(b) <= bisTag);
  const ausgaben = summe(jetztListe);
  const einnahmen = summe(im(monat, 'einnahme'));

  const monate = monatsVergleich({ gebucht, hauptBuchungen, kategorien, zl, heute, kontoId, erster, sonder });
  const laufend = monate.find((z) => z.aktuell);

  return {
    monat, vormonat, aktuell, bisTag, mitVormonat, sonder,
    ausgaben,
    einnahmen,
    vorAusgaben: mitVormonat ? summe(vorBisListe) : null,
    vorEinnahmen: mitVormonat ? summe(im(vormonat, 'einnahme', bisTag)) : null,
    // Saldo: im laufenden Monat samt allem, was bis Monatsende noch erwartet wird
    saldo: aktuell ? laufend.einnahmen + laufend.einnahmenErwartet - laufend.ausgaben - laufend.ausgabenErwartet : einnahmen - ausgaben,
    nochAusgaben: aktuell ? laufend.ausgabenErwartet : 0,
    nochEinnahmen: aktuell ? laufend.einnahmenErwartet : 0,
    monate,
    tempo: {
      jetzt: zusammengezaehlt(jetztListe, aktuell ? bisTag : Number(monatsende(`${monat}-01`).slice(8, 10))),
      vorher: mitVormonat ? zusammengezaehlt(vorListe, Number(monatsende(`${vormonat}-01`).slice(8, 10))) : [],
    },
    kategorien: kategorienVergleich(jetztListe, mitVormonat ? vorBisListe : [], kategorien),
    budgets: budgetStand({ hauptBuchungen, buchungen, kategorien, budgets, zl, monat, heute, kontoId }),
    ...kontostandVerlauf(zl, heute, kontoId),
    auffaellig: {
      minusMonat: aktuell ? teuersterMonat(monate) : null,
      groesste: groessteEinmalige(jetztListe, vorListe),
    },
  };
}

/** Ausgaben Tag für Tag zusammengezählt: [Stand nach Tag 1, nach Tag 2, …] */
export function zusammengezaehlt(ausgaben, tage) {
  const reihe = [];
  let s = 0;
  for (let t = 1; t <= tage; t++) {
    for (const b of ausgaben) if (Number(b.datum.slice(8, 10)) === t) s += zaehltCent(b);
    reihe.push(s);
  }
  return reihe;
}

/** Einnahmen und Ausgaben je Monat: letzte 6, laufender und nächste 6 (Ausgaben wie im Diagramm der Analyse, D126) */
function monatsVergleich({ gebucht, hauptBuchungen, kategorien, zl, heute, kontoId, erster, sonder }) {
  const aktuell = heute.slice(0, 7);
  const kontoIds = kontoId ? [kontoId] : [];
  const verlauf = ausgabenVerlauf({
    istEintraege: gebucht.map((buchung) => ({ buchung })), zl, buchungen: hauptBuchungen, kategorien, heute, erster,
    filter: { ...STANDARD_FILTER, kontoIds, sonder },
  });
  const passt = (id) => !kontoId || id === kontoId;
  const ein = new Map();
  for (const b of gebucht) if (b.art === 'einnahme') ein.set(b.datum.slice(0, 7), (ein.get(b.datum.slice(0, 7)) ?? 0) + zaehltCent(b));

  const erwartet = new Map();
  // D295: Bei „nur Sonderausgaben“ gibt es keine Einnahmen, auch keine erwarteten
  const dazu = (m, cent) => sonder !== 'nur' && erwartet.set(m, (erwartet.get(m) ?? 0) + cent);
  for (const b of hauptBuchungen) {
    if (istAktiv(b) && b.art === 'einnahme' && b.datum.slice(0, 7) === aktuell && passt(b.kontoId)
      && (b.status === 'vorgemerkt' || b.datum > heute)) dazu(aktuell, zaehltCent(b));
  }
  for (const [id, kd] of zl.start.jeKonto) {
    if (passt(id)) for (const t of kd.termine) if (t.wiederkehrend.art === 'einnahme' && t.wirkung > 0) dazu(aktuell, t.wirkung);
  }
  for (const [id, zeilen] of zl.jeKonto) {
    if (passt(id)) for (const z of zeilen) dazu(z.monat, z.posten.reduce((s, p) => s + (p.wirkung > 0 && !p.umbuchung ? p.wirkung : 0), 0));
  }
  return verlauf.map((z) => {
    const m = monatVon(z);
    return {
      monat: m, aktuell: z.aktuell, zukunft: z.zukunft,
      einnahmen: z.zukunft ? 0 : ein.get(m) ?? 0,
      einnahmenErwartet: erwartet.get(m) ?? 0,
      ausgaben: z.ist,
      ausgabenErwartet: z.erwartet ?? 0,
    };
  });
}

/** Ausgaben je Hauptkategorie in beiden Zeiträumen, größte zuerst: [{ id, name, jetzt, vorher }] */
function kategorienVergleich(jetzt, vorher, kategorien) {
  const kat = new Map(kategorien.map((k) => [k.id, k]));
  const zeilen = new Map();
  for (const [liste, feld] of [[jetzt, 'jetzt'], [vorher, 'vorher']]) {
    for (const b of liste) {
      const haupt = kat.get(kat.get(b.kategorieId)?.elternId);
      const id = haupt?.id ?? null;
      if (!zeilen.has(id)) zeilen.set(id, { id, name: haupt?.name ?? 'Unbekannte Kategorie', jetzt: 0, vorher: 0 });
      zeilen.get(id)[feld] += zaehltCent(b);
    }
  }
  return [...zeilen.values()].sort((a, b) => b.jetzt - a.jetzt || b.vorher - a.vorher);
}

/**
 * Budgets des Monats, am stärksten verbrauchte zuerst: [{ id, kontoId, name, ist, vorgemerkt, offen, budget, zeit, zeitraum }].
 * Laufender Monat: dieselben Zeilen wie „Noch erwartet“ (samt Jahresbudgets). Vergangene Monate: Monatsbudgets.
 */
function budgetStand({ hauptBuchungen, buchungen, kategorien, budgets, zl, monat, heute, kontoId }) {
  let zeilen;
  if (monat === heute.slice(0, 7)) {
    zeilen = zl.start.kategorien.filter((z) => z.budget > 0);
  } else {
    const aktive = budgets.filter(wirksam);
    const kat = new Map(kategorien.map((k) => [k.id, k]));
    const ist = ausgabenJeKontoUndKategorie(buchungen ?? hauptBuchungen, kategorien, monat);
    const zeitraum = { von: `${monat}-01`, bis: monatsende(`${monat}-01`) };
    zeilen = budgetPaare(aktive).flatMap(({ kontoId: konto, kategorieId }) => {
      const b = budgetFuerMonat(aktive, kategorieId, monat, konto);
      if (!b.vorhanden || b.betragCent <= 0 || !kat.has(kategorieId)) return [];
      return [{
        id: kategorieId, kontoId: konto, name: kat.get(kategorieId).name, budget: b.betragCent, offen: 0,
        ist: ist.get(budgetSchluessel(konto, kategorieId)) ?? 0,
        zeit: zeitAnteil(zeitraum.von, zeitraum.bis, heute), zeitraum,
      }];
    });
  }
  // Budgets zählen Vorgemerktes mit, die Auswertungen nicht – der Anteil wird deshalb eigens ausgewiesen
  const vorgemerkt = (z) => budgetBuchungen(hauptBuchungen, kategorien, z.kontoId, z.id, z.zeitraum.von, z.zeitraum.bis)
    .filter((b) => b.status !== 'gebucht' || b.datum > heute).reduce((s, b) => s + zaehltCent(b), 0);
  return zeilen
    .filter((z) => !kontoId || z.kontoId === kontoId)
    .map((z) => ({
      id: z.id, kontoId: z.kontoId, name: z.name, ist: z.ist, vorgemerkt: vorgemerkt(z), offen: z.offen, budget: z.budget, zeit: z.zeit, zeitraum: z.zeitraum,
    }))
    .sort((a, b) => b.ist / b.budget - a.ist / a.budget);
}

/** Kontostand heute, Ende dieses Monats und am Ende der nächsten 12 Monate; dazu der tiefste Punkt (auch Übersicht, D288) */
export function kontostandVerlauf(zl, heute, kontoId = null) {
  const kd = kontoId ? zl.start.jeKonto.get(kontoId) : null;
  const zeilen = kontoId ? zl.jeKonto.get(kontoId) ?? [] : zl.gesamt;
  const stand = [
    { monat: null, stand: kontoId ? kd?.heute ?? 0 : zl.start.gesamtHeute },
    { monat: heute.slice(0, 7), stand: kontoId ? kd?.prognose ?? 0 : zl.start.gesamtPrognose },
    ...zeilen.filter((z) => z.monat <= plusMonate(heute.slice(0, 7), 12)).map((z) => ({ monat: z.monat, stand: z.stand })),
  ];
  return { stand, tiefster: stand.reduce((min, x) => (x.stand < min.stand ? x : min)) };
}

/** Der nächste-6-Monate-Monat, in dem am meisten mehr ausgegeben als eingenommen wird (oder null) */
function teuersterMonat(monate) {
  const minus = (z) => z.ausgabenErwartet - z.einnahmenErwartet;
  const treffer = monate.filter((z) => z.zukunft && minus(z) > 0).sort((a, b) => minus(b) - minus(a))[0];
  return treffer ? { monat: treffer.monat, einnahmen: treffer.einnahmenErwartet, ausgaben: treffer.ausgabenErwartet } : null;
}

/**
 * Größte Ausgabe „außer der Reihe“: stammt nicht aus einer wiederkehrenden Buchung und kam im Vormonat nicht
 * genauso vor (gleicher Empfänger, gleiche Kategorie, gleicher Betrag).
 */
function groessteEinmalige(jetzt, vorher) {
  const schluessel = (b) => `${partnerSchluessel(b.partner)}|${b.kategorieId}|${b.betragCent}`;
  const schonDa = new Set(vorher.map(schluessel));
  return jetzt.filter((b) => !b.wiederkehrendId && !schonDa.has(schluessel(b)))
    .sort((a, b) => zaehltCent(b) - zaehltCent(a) || b.datum.localeCompare(a.datum))[0] ?? null;
}
