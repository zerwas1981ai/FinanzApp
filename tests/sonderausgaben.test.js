// Tests zu D295 (Sonderausgaben: Häkchen, mit/ohne/nur in den Auswertungen) – nur erfundene Testdaten
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baueBuchungen } from '../js/buchungen.js';
import { migriereDaten } from '../js/migrationen.js';
import { filtere, STANDARD_FILTER } from '../js/auswertung.js';
import { dashboardWerte } from '../js/dashboard.js';
import { zeitleiste } from '../js/prognose.js';
import { monatsRueckblick, jahresRueckblick, kategorieBuchungen } from '../js/rueckblick.js';

const heute = '2026-11-10';
const konten = [{ id: 'giro', name: 'Giro', anfangssaldoCent: 900000, stichtag: '2026-08-01', mindestsaldoCent: null }];
const kategorien = [
  { id: 'essen', name: 'Lebensmittel', elternId: null, art: 'ausgabe' }, { id: 'markt', name: 'Supermarkt', elternId: 'essen' },
  { id: 'eink', name: 'Einkommen', elternId: null, art: 'einnahme' }, { id: 'gehalt', name: 'Gehalt', elternId: 'eink' },
];
const b = (id, datum, art, betragCent, extra = {}) => ({
  id, datum, art, betragCent, kategorieId: art === 'einnahme' ? 'gehalt' : 'markt', kontoId: 'giro', status: 'gebucht', partner: id, erstelltAm: datum, ...extra,
});
const sonder = { sonderausgabe: true };
const buchungen = [
  b('a', '2026-09-02', 'ausgabe', 10000),
  b('b', '2026-10-02', 'ausgabe', 20000), b('c', '2026-10-03', 'ausgabe', 60000, sonder),
  b('d', '2026-11-01', 'einnahme', 300000), b('e', '2026-11-02', 'ausgabe', 30000), b('f', '2026-11-03', 'ausgabe', 50000, sonder),
  b('g', '2026-11-20', 'ausgabe', 7000, { ...sonder, status: 'vorgemerkt' }),
  b('h', '2026-12-05', 'ausgabe', 4000, sonder),
];
const wiederkehrende = [{
  id: 'w', art: 'ausgabe', kontoId: 'giro', kategorieId: 'markt', intervall: 'monatlich', start: '2026-11-25',
  stufen: [{ ab: '2026-11-25', betragCent: 1000 }], ausnahmen: [], erstelltAm: '2026-11-01T00:00:00Z',
}, {
  id: 'v', art: 'einnahme', kontoId: 'giro', kategorieId: 'gehalt', intervall: 'monatlich', start: '2026-11-26',
  stufen: [{ ab: '2026-11-26', betragCent: 2000 }], ausnahmen: [], erstelltAm: '2026-11-01T00:00:00Z',
}];

test('D295: Häkchen nur bei Ausgaben, bleibt beim Ändern erhalten, gilt für alle Teile', () => {
  const basis = { art: 'ausgabe', betragCent: 5000, datum: heute, kontoId: 'giro', kategorieId: 'markt' };
  const [x] = baueBuchungen({ ...basis, sonderausgabe: true }, { konten });
  assert.equal(x.sonderausgabe, true);
  assert.equal(baueBuchungen({ ...basis, betragCent: 6000 }, { konten, bestehende: [x] })[0].sonderausgabe, true);
  assert.equal(baueBuchungen({ ...basis, sonderausgabe: false }, { konten, bestehende: [x] })[0].sonderausgabe, false);
  assert.equal(baueBuchungen({ ...basis, art: 'einnahme', kategorieId: 'gehalt' }, { konten, bestehende: [x] })[0].sonderausgabe, false);
  const teile = baueBuchungen({ ...basis, sonderausgabe: true, teile: [{ kategorieId: 'markt', betragCent: 1000 }] }, { konten });
  assert.deepEqual(teile.map((t) => t.sonderausgabe), [true, true]);
  const { daten } = migriereDaten({ version: 36, buchungen: [{ id: 'alt' }, { id: 'neu', sonderausgabe: true }] });
  assert.deepEqual(daten.buchungen.map((t) => t.sonderausgabe), [false, true]);
});

test('D295: Filter für Liste und Analyse', () => {
  const ids = (wahl) => filtere(buchungen, { ...STANDARD_FILTER, sonder: wahl }, { kategorien, konten, heute }).map((e) => e.buchung.id);
  assert.deepEqual(ids('alle'), ['a', 'b', 'c', 'e', 'f']);
  assert.deepEqual(ids('ohne'), ['a', 'b', 'e']);
  assert.deepEqual(ids('nur'), ['c', 'f']);
});

test('D295: Dashboard mit, ohne und nur Sonderausgaben; Kontostand bleibt gleich', () => {
  const zl = zeitleiste({ konten, kategorien, buchungen, budgets: [], wiederkehrende, geplant: [] }, heute, '2027-11');
  const w = (wahl) => dashboardWerte({ buchungen, hauptBuchungen: buchungen, kategorien, zl, monat: '2026-11', heute, sonder: wahl });
  const [alle, ohne, nur] = ['alle', 'ohne', 'nur'].map(w);
  assert.deepEqual([alle, ohne, nur].map((x) => x.ausgaben), [80000, 30000, 50000]);
  assert.deepEqual([alle, ohne, nur].map((x) => x.vorAusgaben), [80000, 20000, 60000]);
  assert.deepEqual([alle, ohne, nur].map((x) => x.nochAusgaben), [8000, 1000, 7000]);
  assert.deepEqual([alle, ohne, nur].map((x) => x.einnahmen), [300000, 300000, 0]);
  assert.deepEqual([alle, ohne, nur].map((x) => x.nochEinnahmen), [2000, 2000, 0]);
  const dez = (x) => x.monate.find((z) => z.monat === '2026-12').ausgabenErwartet;
  assert.deepEqual([alle, ohne, nur].map(dez), [5000, 1000, 4000]);
  assert.deepEqual(ohne.stand, alle.stand);
  assert.deepEqual(nur.stand, alle.stand);
});

test('D295: Rückblick – Summen, Ø über alle erfassten Monate und Buchungen je Kategorie', () => {
  const rb = (wahl) => monatsRueckblick(buchungen, kategorien, '2026-11', heute, 6, wahl);
  assert.deepEqual(rb('ohne').perioden.slice(-3).map((p) => p.ausgaben), [10000, 20000, 30000]);
  assert.deepEqual(rb('nur').perioden.slice(-3).map((p) => p.ausgaben), [0, 60000, 50000]);
  assert.equal(rb('nur').schnitt.monate, 2, 'September zählt mit, obwohl dort keine Sonderausgabe war');
  assert.equal(rb('nur').schnitt.ausgaben, 30000);
  assert.deepEqual(rb('nur').groesste.map((x) => x.id), ['c', 'f']);
  assert.equal(jahresRueckblick(buchungen, kategorien, 2026, heute, 'ohne').perioden[1].ausgaben, 60000);
  assert.deepEqual(kategorieBuchungen(buchungen, kategorien, 'essen', [['2026-10-01', '2026-10-31']], heute, 'ohne').map((x) => x.id), ['b']);
});
