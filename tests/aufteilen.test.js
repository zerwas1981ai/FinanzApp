// D263: eine Ausgabe auf mehrere Kategorien aufteilen
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baueBuchungen, gruppeVon, zusammenfassen, eintraegeZusammenfassen, mehrereAendern } from '../js/buchungen.js';
import { migriereDaten } from '../js/migrationen.js';

const konten = [{ id: 'giro', name: 'Girokonto', stichtag: '2026-01-01' }, { id: 'pp', name: 'PayPal', stichtag: '2026-01-01' }];
const basis = { art: 'ausgabe', datum: '2026-11-20', kontoId: 'giro', kategorieId: 'lebensmittel', status: 'gebucht', partner: 'Markt Muster' };
const beleg = { id: 'b1', name: 'Bon', mime: 'image/jpeg', groesse: 1, driveId: null };

test('D263: ohne Teile bleibt es ein Datensatz ohne Aufteilung', () => {
  const [b, ...rest] = baueBuchungen({ ...basis, betragCent: 8400, teile: [] }, { konten, jetzt: 'T' });
  assert.equal(rest.length, 0);
  assert.deepEqual([b.betragCent, b.aufteilungId, b.teilNr], [8400, null, null]);
});

test('D263: Hauptteil bekommt den Rest, Belege nur am Hauptteil, sonst alles gemeinsam', () => {
  const teile = baueBuchungen({ ...basis, betragCent: 8400, belege: [beleg], notiz: 'Wocheneinkauf',
    teile: [{ kategorieId: 'drogerie', betragCent: 2400 }] }, { konten, jetzt: 'T' });
  assert.equal(teile.length, 2);
  const [haupt, zwei] = teile;
  assert.deepEqual([haupt.kategorieId, haupt.betragCent, haupt.teilNr], ['lebensmittel', 6000, 0]);
  assert.deepEqual([zwei.kategorieId, zwei.betragCent, zwei.teilNr], ['drogerie', 2400, 1]);
  assert.ok(haupt.aufteilungId && haupt.aufteilungId === zwei.aufteilungId);
  assert.notEqual(haupt.id, zwei.id);
  assert.deepEqual(haupt.belege, [beleg]);
  assert.deepEqual(zwei.belege, []);
  for (const t of teile) assert.deepEqual([t.datum, t.kontoId, t.partner, t.notiz, t.status], ['2026-11-20', 'giro', 'Markt Muster', 'Wocheneinkauf', 'gebucht']);
});

test('D263: Prüfungen – Rest muss bleiben, Teile brauchen Kategorie und Betrag', () => {
  const bau = (teile, extra = {}) => baueBuchungen({ ...basis, betragCent: 8400, teile, ...extra }, { konten });
  assert.throws(() => bau([{ kategorieId: 'd', betragCent: 8400 }]), /nichts übrig/);
  assert.throws(() => bau([{ kategorieId: '', betragCent: 100 }]), /Kategorie/);
  assert.throws(() => bau([{ kategorieId: 'd', betragCent: 0 }]), /Betrag/);
  assert.throws(() => bau([{ kategorieId: 'd', betragCent: 100 }], { auslage: true }), /Auslage/);
  assert.throws(() => bau([{ kategorieId: 'd', betragCent: 100 }], { relevant: true, notiz: 'x' }), /relevante/);
  assert.equal(bau([{ kategorieId: '', betragCent: null }]).length, 1, 'leere Zeile wird ignoriert');
});

test('D263: Einnahmen und Umbuchungen werden nie aufgeteilt', () => {
  const ein = baueBuchungen({ ...basis, art: 'einnahme', betragCent: 8400, teile: [{ kategorieId: 'd', betragCent: 100 }] }, { konten });
  assert.equal(ein.length, 1);
  assert.equal(ein[0].aufteilungId, null);
});

test('D263: Bearbeiten behält IDs, gruppeVon liefert Hauptteil zuerst, weniger Teile → einer weniger', () => {
  const alt = baueBuchungen({ ...basis, betragCent: 8400, teile: [{ kategorieId: 'd', betragCent: 2400 }, { kategorieId: 'g', betragCent: 1000 }] }, { konten });
  const gruppe = gruppeVon(alt[2], [...alt].reverse());
  assert.deepEqual(gruppe.map((b) => b.teilNr), [0, 1, 2]);
  const neu = baueBuchungen({ ...basis, betragCent: 9000, teile: [{ kategorieId: 'd', betragCent: 3000 }] }, { konten, bestehende: gruppe });
  assert.deepEqual(neu.map((b) => b.id), [alt[0].id, alt[1].id]);
  assert.deepEqual(neu.map((b) => b.betragCent), [6000, 3000]);
  assert.equal(neu[0].aufteilungId, alt[0].aufteilungId);
  const einzeln = baueBuchungen({ ...basis, betragCent: 9000 }, { konten, bestehende: gruppe });
  assert.deepEqual([einzeln.length, einzeln[0].id, einzeln[0].aufteilungId, einzeln[0].betragCent], [1, alt[0].id, null, 9000]);
});

test('D263: zusammenfassen – eine Zeile mit Summe, Teile dabei; Filter auf einen Teil bleibt einzeln', () => {
  const teile = baueBuchungen({ ...basis, betragCent: 8400, teile: [{ kategorieId: 'd', betragCent: 2400 }] }, { konten });
  const andere = baueBuchungen({ ...basis, betragCent: 500 }, { konten })[0];
  const liste = zusammenfassen([teile[1], andere, teile[0]]);
  assert.equal(liste.length, 2);
  assert.deepEqual([liste[0].id, liste[0].betragCent, liste[0].kategorieId, liste[0].teile.length], [teile[0].id, 8400, 'lebensmittel', 2]);
  assert.equal(liste[1], andere);
  const nurEiner = zusammenfassen([teile[1]]);
  assert.deepEqual([nurEiner[0].betragCent, nurEiner[0].teile.length], [2400, 1]);
  const e = eintraegeZusammenfassen([{ buchung: teile[0], wirkung: -6000 }, { buchung: teile[1], wirkung: -2400 }]);
  assert.deepEqual([e.length, e[0].wirkung, e[0].buchung.betragCent], [1, -8400, 8400]);
});

test('D263: Mehrere ändern überspringt aufgeteilte Buchungen', () => {
  const teile = baueBuchungen({ ...basis, betragCent: 8400, teile: [{ kategorieId: 'd', betragCent: 2400 }] }, { konten });
  const { anzahl, uebersprungen } = mehrereAendern([teile[0].id], { kontoId: 'pp' }, { alle: teile, konten });
  assert.equal(anzahl, 0);
  assert.match(uebersprungen[0].grund, /aufgeteilt/);
});

test('D263: Migration auf Version 30', () => {
  const { daten: d } = migriereDaten({ version: 29, konten: [], kategorien: [], buchungen: [{ id: 'x', art: 'ausgabe' }] });
  assert.equal(d.version, 35);
  assert.deepEqual([d.buchungen[0].aufteilungId, d.buchungen[0].teilNr], [null, null]);
});
