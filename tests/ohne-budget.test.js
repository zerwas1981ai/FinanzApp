// Tests zu D262 (Schalter „Zählt gegen Budget“ bei wiederkehrenden Ausgaben) – nur erfundene Testdaten
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nurWirksam, monatsprognose, zeitleiste, budgetBuchungen, budgetVorschlag, budgetHinweise, gekoppelteUmbuchungen } from '../js/prognose.js';
import { baueWiederkehrend } from '../js/annahmen.js';
import { baueBuchungen, ausgleichAnpassen, ohneBudgetUebertragen, mehrereAendern } from '../js/buchungen.js';
import { migriereDaten } from '../js/migrationen.js';

const konten = [
  { id: 'giro', name: 'Giro (Test)', anfangssaldoCent: 100000, stichtag: '2026-01-01' },
  { id: 'pp', name: 'Bezahldienst (Test)', anfangssaldoCent: 0, stichtag: '2026-01-01' },
];
const kategorien = [
  { id: 'auto', name: 'Auto', elternId: null, art: 'ausgabe' },
  { id: 'vers', name: 'Versicherung', elternId: 'auto' },
  { id: 'tank', name: 'Tanken', elternId: 'auto' },
];
const w = (extra = {}) => ({
  id: 'w1', art: 'ausgabe', kontoId: 'giro', gegenkontoId: null, kategorieId: 'vers', partner: 'Versicherung Muster', notiz: '',
  intervall: 'monatlich', start: '2026-11-20', tagRegel: 'datum', stufen: [{ ab: '2026-11-20', betragCent: 8000 }], ausnahmen: [],
  erstelltAm: '2026-11-01T00:00:00Z', ...extra,
});
const monatlich = { id: 'b1', typ: 'wiederkehrend', kategorieId: 'auto', kontoId: 'giro', startMonat: '2026-01', endMonat: null, stufen: [{ ab: '2026-01', betragCent: 20000 }] };
const jaehrlich = { id: 'b2', typ: 'jaehrlich', kategorieId: 'auto', kontoId: 'giro', startJahr: 2026, endJahr: null, verteilung: 'zeitpunkt', zeitpunktMonat: 12, betragCent: 20000 };
const daten = (wk, buchungen = [], budgets = [monatlich]) => nurWirksam({ konten, kategorien, buchungen, budgets, wiederkehrend: [wk], geplant: [] });
const buche = (extra = {}) => baueBuchungen({
  art: 'ausgabe', betragCent: 8000, datum: '2026-11-20', kontoId: 'giro', kategorieId: 'vers', wiederkehrendId: 'w1', faelligAm: '2026-11-20', ...extra,
}, { konten, jetzt: 'T' })[0];

test('D262: offener Termin lässt das Budget frei, Belastung steigt', () => {
  const an = monatsprognose(daten(w()), '2026-11-10').jeKonto.get('giro');
  assert.deepEqual([an.rest, an.prognose], [12000, 80000]);
  const aus = monatsprognose(daten(w({ ohneBudget: true })), '2026-11-10').jeKonto.get('giro');
  assert.deepEqual([aus.rest, aus.prognose], [20000, 72000]);
});

test('D262: gebucht bleibt es gleich, auch wenn die wiederkehrende pausiert ist', () => {
  for (const wk of [w({ ohneBudget: true }), w({ ohneBudget: true, aktiv: false })]) {
    const k = monatsprognose(daten(wk, [buche({ ohneBudget: true })]), '2026-11-25').jeKonto.get('giro');
    assert.deepEqual([k.rest, k.prognose], [20000, 72000]);
  }
  // Andere Ausgaben derselben Kategorie verbrauchen weiter
  const tanken = buche({ kategorieId: 'tank', betragCent: 5000, wiederkehrendId: null });
  const k = monatsprognose(daten(w({ ohneBudget: true }), [buche({ ohneBudget: true }), tanken]), '2026-11-25').jeKonto.get('giro');
  assert.equal(k.rest, 15000);
});

test('D262: Zukunft – Monats- und Jahresbudget', () => {
  const zeilen = (wk, budgets, buchungen) => zeitleiste(daten(wk, buchungen, budgets), '2026-11-10', '2027-12').jeKonto.get('giro');
  assert.equal(zeilen(w())[1].ausgaben, 20000);
  assert.equal(zeilen(w({ ohneBudget: true }))[1].ausgaben, 28000);
  // Jahresbudget zum Dezember 2027: volle 200 € statt durch Termine aufgebraucht
  assert.equal(zeilen(w(), [jaehrlich]).at(-1).ausgaben, 8000);
  assert.equal(zeilen(w({ ohneBudget: true }), [jaehrlich]).at(-1).ausgaben, 28000);
  // vorab gebuchter künftiger Termin
  const vorab = buche({ datum: '2027-01-20', faelligAm: '2027-01-20', ohneBudget: true });
  const z = zeilen(w({ ohneBudget: true, ende: '2026-12-31' }), [monatlich], [vorab])[1];
  assert.equal(z.ausgaben, 28000);
});

test('D262: gekoppelte Umbuchung und Ausgleich ohne Budget-Zuordnung', () => {
  const wk = w({ kontoId: 'pp', umbuchungVonKontoId: 'giro' });
  assert.equal(gekoppelteUmbuchungen([wk], kategorien)[0].budgetKategorieId, 'auto');
  assert.equal(gekoppelteUmbuchungen([{ ...wk, ohneBudget: true }], kategorien)[0].budgetKategorieId, null);
  assert.equal(monatsprognose(daten({ ...wk, ohneBudget: true }), '2026-11-10').jeKonto.get('giro').rest, 20000);
  const einstellung = { id: 'gekoppelt', aktiv: true, kontoId: 'pp', vonKontoId: 'giro' };
  const zuordnung = (b) => ausgleichAnpassen(b, einstellung, [b], { konten, kategorien })[0].budgetKategorieId;
  assert.equal(zuordnung(buche({ kontoId: 'pp' })), 'auto');
  assert.equal(zuordnung(buche({ kontoId: 'pp', ohneBudget: true })), null);
});

test('D262: Umlegen des Schalters gilt für gebuchte Termine samt Umbuchung – und zurück', () => {
  const b = buche({ kontoId: 'pp' });
  const fremd = buche({ wiederkehrendId: 'w2' });
  const u = ausgleichAnpassen(b, { id: 'gekoppelt', aktiv: true, kontoId: 'pp', vonKontoId: 'giro' }, [b], { konten, kategorien });
  const alle = [b, fremd, ...u];
  const hin = ohneBudgetUebertragen(w({ ohneBudget: true }), alle, kategorien, 'T2');
  assert.equal(hin.anzahl, 1);
  assert.deepEqual(hin.geaendert.map((x) => [x.ohneBudget, x.budgetKategorieId]), [[true, null], [false, null], [false, null]]);
  const neu = alle.map((x) => hin.geaendert.find((g) => g.id === x.id) ?? x);
  const zurueck = ohneBudgetUebertragen(w(), neu, kategorien, 'T3');
  assert.deepEqual(zurueck.geaendert.map((x) => [x.ohneBudget, x.budgetKategorieId]), [[false, null], [false, 'auto'], [false, 'auto']]);
  assert.equal(ohneBudgetUebertragen(w(), alle, kategorien).geaendert.length, 0, 'nichts zu tun');
});

test('D262: Budgetliste, Vorschlag und Hinweise ohne diese Ausgaben', () => {
  const b = buche({ ohneBudget: true });
  assert.equal(budgetBuchungen([b], kategorien, 'giro', 'auto', '2026-11-01', '2026-11-30').length, 0);
  assert.equal(budgetVorschlag([b], kategorien, 'giro', 'auto', '2026-12-10'), null);
  const monate = ['2026-08', '2026-09', '2026-10'].map((m) => buche({ datum: `${m}-20`, faelligAm: `${m}-20`, betragCent: 30000, ohneBudget: true }));
  const richtung = (liste) => budgetHinweise({ kategorien, konten, budgets: [monatlich], buchungen: liste }, '2026-11-10')[0].richtung;
  assert.equal(richtung(monate), 'unter');
  assert.equal(richtung(monate.map((x) => ({ ...x, ohneBudget: false }))), 'ueber');
});

test('D262: Felder bauen, beim Bearbeiten behalten, nur bei Ausgaben; Migration', () => {
  const eingabe = { art: 'ausgabe', kontoId: 'giro', kategorieId: 'vers', intervall: 'monatlich', start: '2026-11-20', stufen: [{ ab: '', betragCent: 8000 }] };
  const baue = (e, alt) => baueWiederkehrend({ ...eingabe, ...e }, { konten, kategorien, alt }).ohneBudget;
  assert.deepEqual([baue({}), baue({ ohneBudget: true }), baue({}, { ohneBudget: true }), baue({ ohneBudget: false }, { ohneBudget: true })], [false, true, true, false]);
  assert.equal(baue({ art: 'umbuchung', gegenkontoId: 'pp', ohneBudget: true }), false);
  const b = buche({ ohneBudget: true });
  const { geaendert } = mehrereAendern([b.id], { kategorieId: 'tank' }, { alle: [b], konten, kategorien });
  assert.equal(geaendert[0].ohneBudget, true);
  const { daten: d } = migriereDaten({ version: 28, konten: [], kategorien: [], wiederkehrend: [{ id: 'a' }] });
  assert.equal(d.wiederkehrend[0].ohneBudget, false);
});
