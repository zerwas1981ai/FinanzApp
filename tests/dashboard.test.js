import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dashboardWerte, ersterMonat, kontostandVerlauf, zusammengezaehlt } from '../js/dashboard.js';
import { erwartetGesamt, zeitleiste } from '../js/prognose.js';

// Erfundene Daten
const heute = '2026-11-10';
const konten = [
  { id: 'giro', name: 'Giro', anfangssaldoCent: 200000, stichtag: '2026-10-01', mindestsaldoCent: null },
  { id: 'karte', name: 'Karte', anfangssaldoCent: 0, stichtag: '2026-10-01', mindestsaldoCent: null },
];
const kategorien = [
  { id: 'wohnen', name: 'Wohnen', elternId: null, art: 'ausgabe' }, { id: 'miete', name: 'Miete', elternId: 'wohnen' },
  { id: 'essen', name: 'Lebensmittel', elternId: null, art: 'ausgabe' }, { id: 'markt', name: 'Supermarkt', elternId: 'essen' },
  { id: 'eink', name: 'Einkommen', elternId: null, art: 'einnahme' }, { id: 'gehalt', name: 'Gehalt', elternId: 'eink' },
];
let n = 0;
const b = (datum, art, betragCent, kategorieId, extra = {}) => ({
  id: `b${++n}`, datum, art, betragCent, kategorieId, kontoId: 'giro', status: 'gebucht', partner: 'Muster', erstelltAm: datum, ...extra,
});
const buchungen = [
  b('2026-10-01', 'einnahme', 300000, 'gehalt'),
  b('2026-10-03', 'ausgabe', 100000, 'miete'),
  b('2026-10-08', 'ausgabe', 5000, 'markt'),
  b('2026-10-31', 'ausgabe', 7000, 'markt'),
  b('2026-11-03', 'ausgabe', 100000, 'miete'),
  b('2026-11-05', 'ausgabe', 20000, 'markt', { kontoId: 'karte', partner: 'Feinkost' }),
  b('2026-11-06', 'ausgabe', 9900, 'markt', { auslage: {} }), // offene Auslage zählt nicht
  b('2026-11-07', 'ausgabe', 4400, 'markt', { geloeschtAm: '2026-11-08' }),
  b('2026-11-09', 'ausgabe', 1000, 'markt', { status: 'vorgemerkt' }),
  b('2026-11-04', 'umbuchung', 50000, null, { richtung: 'ab', gegenkontoId: 'karte', umbuchungId: 'u' }),
  b('2026-11-04', 'umbuchung', 50000, null, { richtung: 'zu', kontoId: 'karte', gegenkontoId: 'giro', umbuchungId: 'u' }),
];
const budgets = [{ id: 'bu', kategorieId: 'essen', kontoId: 'giro', typ: 'wiederkehrend', startMonat: '2026-10', endMonat: null, stufen: [{ ab: '2026-10', betragCent: 10000 }] }];
const wiederkehrende = [{
  id: 'w', bezeichnung: 'Gehalt', art: 'einnahme', kontoId: 'giro', gegenkontoId: null, kategorieId: 'gehalt', intervall: 'monatlich',
  start: '2026-11-25', stufen: [{ ab: '2026-11-25', betragCent: 300000 }], ausnahmen: [], erstelltAm: '2026-11-01T00:00:00Z',
}];
const geplant = [{ id: 'g', bezeichnung: 'Dach', art: 'ausgabe', kontoId: 'giro', kategorieId: 'miete', betragCent: 500000, datum: '2027-01-15' }];
const zl = zeitleiste({ konten, kategorien, buchungen, budgets, wiederkehrende, geplant }, heute, '2027-11');
const werte = (extra = {}) => dashboardWerte({ buchungen, hauptBuchungen: buchungen, kategorien, budgets, zl, monat: '2026-11', heute, ...extra });

test('D287: Kennzahlen – ohne Umbuchung, Auslage, Papierkorb, Vorgemerktes; Vormonat bis zum gleichen Tag', () => {
  const w = werte();
  assert.equal(w.ausgaben, 120000);
  assert.equal(w.vorAusgaben, 105000); // ohne den 31.10.
  assert.equal(w.einnahmen, 0);
  assert.equal(w.nochEinnahmen, 300000);
  assert.equal(w.nochAusgaben, 1000 + 9000); // vorgemerkt + Budgetrest
  assert.equal(w.saldo, 300000 - 130000);
});

test('D287: Monatswerte und Kontostand stimmen mit der Zeitleiste überein', () => {
  const w = werte();
  for (const g of zl.gesamt.slice(0, 6)) {
    const z = w.monate.find((x) => x.monat === g.monat);
    assert.deepEqual([z.einnahmenErwartet, z.ausgabenErwartet], [g.einnahmen, g.ausgaben], g.monat);
  }
  assert.equal(w.stand[0].stand, zl.start.gesamtHeute);
  assert.equal(w.stand[1].stand, zl.start.gesamtPrognose);
  assert.equal(w.stand.at(-1).stand, zl.gesamt.at(-1).stand);
  assert.equal(w.tiefster.stand, Math.min(...w.stand.map((x) => x.stand)));
  assert.deepEqual(w.auffaellig.minusMonat, { monat: '2027-01', einnahmen: 300000, ausgaben: 510000 });
});

test('D287: Kategorien, Tempo und größte Ausgabe außer der Reihe', () => {
  const w = werte();
  assert.deepEqual(w.kategorien, [
    { id: 'wohnen', name: 'Wohnen', jetzt: 100000, vorher: 100000 },
    { id: 'essen', name: 'Lebensmittel', jetzt: 20000, vorher: 5000 },
  ]);
  assert.equal(w.tempo.jetzt.length, 10);
  assert.equal(w.tempo.jetzt.at(-1), w.ausgaben);
  assert.equal(w.tempo.vorher.length, 31);
  assert.equal(w.tempo.vorher.at(-1), 112000);
  assert.equal(w.auffaellig.groesste.partner, 'Feinkost'); // die Miete kam im Vormonat genauso vor
  assert.deepEqual(zusammengezaehlt([], 2), [0, 0]);
});

test('D287: vergangener Monat – ganzer Monat, Budget des Monats, kein Vormonat erfasst', () => {
  const w = werte({ monat: '2026-10' });
  assert.equal(w.ausgaben, 112000);
  assert.equal(w.saldo, 188000);
  assert.equal(w.vorAusgaben, null);
  assert.deepEqual(w.tempo.vorher, []);
  assert.equal(w.tempo.jetzt.length, 31);
  assert.deepEqual(w.budgets.map((x) => [x.name, x.ist, x.budget, x.zeit]), [['Lebensmittel', 12000, 10000, 1]]);
  assert.equal(w.auffaellig.minusMonat, null);
});

test('D287: Budget im laufenden Monat weist Vorgemerktes aus', () => {
  assert.deepEqual(werte().budgets.map((x) => [x.name, x.ist, x.vorgemerkt, x.offen]), [['Lebensmittel', 1000, 1000, 0]]);
});

test('D287: nur ein Konto', () => {
  const w = werte({ kontoId: 'karte' });
  assert.equal(w.ausgaben, 20000);
  assert.equal(w.stand[0].stand, 30000);
  assert.deepEqual(w.budgets, []);
  assert.equal(ersterMonat(buchungen, heute), '2026-10');
  assert.equal(ersterMonat(buchungen, heute, 'karte'), '2026-11');
  assert.equal(ersterMonat([], heute), '2026-11');
});

test('D288: „Noch erwartet“ über alle Konten – ohne Umbuchungen, mit Budgetrest', () => {
  const umbuchung = { id: 'wu', bezeichnung: 'Sparen', art: 'umbuchung', kontoId: 'giro', gegenkontoId: 'karte', kategorieId: null, intervall: 'monatlich',
    start: '2026-11-20', stufen: [{ ab: '2026-11-20', betragCent: 5000 }], ausnahmen: [], erstelltAm: '2026-11-01T00:00:00Z' };
  const start = zeitleiste({ konten, kategorien, buchungen, budgets, wiederkehrende: [...wiederkehrende, umbuchung], geplant }, heute, '2026-12').start;
  const e = erwartetGesamt(start);
  assert.deepEqual(e.termine.map((t) => t.wiederkehrend.id), ['w']);
  assert.equal(e.budgetRest, 9000);
  assert.equal(e.summe, 300000 - 9000);
});

test('D288: tiefster Stand nur aus den nächsten 12 Monaten, auch bei längerer Zeitleiste', () => {
  const lang = zeitleiste({ konten, kategorien, buchungen, budgets, wiederkehrende, geplant }, heute, '2029-12');
  assert.equal(kontostandVerlauf(lang, heute).stand.at(-1).monat, '2027-11');
});
