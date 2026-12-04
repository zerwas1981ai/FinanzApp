// Tests zu D265 (Hausfinanzierung, Schritt 1: Annuitätendarlehen) – nur erfundene Testdaten
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  monatsZins, zahlungen, tilgungsplan, baueFinanzierung, parseProzent, endeVorschlag, mitEndeDerRate, gruppiere,
  sparplan, bausparPlan, zwischenPlan, alteZinszahlungen, abgeleiteteZahlungen, endeBis, mitNeuemBetrag, sparEndeVorschlag, letzteRateFehlt,
  sortiereBausteine, verschiebeBaustein, belastung,
} from '../js/finanzierung.js';
import { termine } from '../js/termine.js';
import { migriereDaten, DATENMODELL_VERSION } from '../js/migrationen.js';

const rate = { id: 'w-rate', art: 'ausgabe', kontoId: 'k1', start: '2026-01-01', intervall: 'monatlich', tagRegel: 'datum', stufen: [{ ab: '2026-01-01', betragCent: 100000 }] };
const sonder = { id: 'w-sonder', art: 'ausgabe', kontoId: 'k1', start: '2026-12-15', intervall: 'jaehrlich', tagRegel: 'datum', stufen: [{ ab: '2026-12-15', betragCent: 500000 }] };
const kredit = {
  id: 'f1', art: 'annuitaet', name: 'Testkredit', kuerzel: 'TK', sollzinsProzent: 3, endeAm: '2029-06-30',
  staende: [{ datum: '2025-12-31', restschuldCent: 10000000 }], ratenIds: ['w-rate'], sondertilgungIds: [],
};

test('Monatszins nach 30/360, auf Cent gerundet', () => {
  assert.equal(monatsZins(10000000, 3), 25000); // 100.000 € × 3 % ÷ 12 = 250 €
  assert.equal(monatsZins(9925000, 3), 24813); // 248,125 € → 248,13 €
  assert.equal(monatsZins(0, 3), 0);
});

test('Tilgungsplan: Zins zuerst, Rest der Rate ist Tilgung', () => {
  const p = tilgungsplan(kredit, { wiederkehrend: [rate], buchungen: [] }, '2026-03-10');
  assert.equal(p.monate[0].monat, '2026-01');
  assert.deepEqual([p.monate[0].zinsCent, p.monate[0].tilgungCent, p.monate[0].restschuldCent], [25000, 75000, 9925000]);
  assert.deepEqual([p.monate[1].zinsCent, p.monate[1].tilgungCent], [24813, 75187]);
  assert.equal(p.endeMonat, '2029-06');
  assert.equal(p.monate.at(-1).monat, '2029-06');
  assert.equal(p.monate.length, 42);
  // Zins sinkt, Tilgung steigt
  assert.ok(p.monate.at(-1).zinsCent < p.monate[0].zinsCent);
  assert.ok(p.monate.at(-1).tilgungCent > p.monate[0].tilgungCent);
  // Summe: Rate = Zins + Tilgung
  const z = p.monate.reduce((s, m) => s + m.zinsCent, 0);
  const t = p.monate.reduce((s, m) => s + m.tilgungCent, 0);
  assert.equal(z + t, 42 * 100000);
  assert.equal(p.restschuldAmEndeCent, 10000000 - t);
  assert.equal(p.bisher.zinsCent, p.monate[0].zinsCent + p.monate[1].zinsCent + p.monate[2].zinsCent); // D268: März-Rate am 01.03. schon gezahlt
  assert.equal(p.restschuldHeuteCent, p.monate[2].restschuldCent); // März-Rate am 01.03. schon gezahlt
  assert.deepEqual(p.jahre.map((j) => j.jahr), [2026, 2027, 2028, 2029]);
  assert.equal(p.jahre[0].monate.length, 12);
  assert.equal(p.jahre[0].restschuldCent, p.monate[11].restschuldCent);
});

test('D268: Restschuld tagesgenau – Rate erst Ende des Monats ist heute noch nicht verrechnet', () => {
  const w = { ...rate, start: '2026-01-28' };
  const p = tilgungsplan(kredit, { wiederkehrend: [w], buchungen: [] }, '2026-03-10');
  const [jan, feb, mrz] = p.monate;
  assert.deepEqual([jan.datum, mrz.datum], ['2026-01-28', '2026-03-28']);
  assert.equal(p.restschuldHeuteCent, feb.restschuldCent, 'am 10.03. gilt noch der Stand nach der Februar-Rate');
  assert.equal(mrz.vergangen, false);
  assert.equal(p.naechste.monat, '2026-03');
  assert.equal(p.bisher.zinsCent, jan.zinsCent + feb.zinsCent);
  assert.equal(tilgungsplan(kredit, { wiederkehrend: [w], buchungen: [] }, '2026-03-28').restschuldHeuteCent, mrz.restschuldCent);
  assert.equal(tilgungsplan(kredit, { wiederkehrend: [w], buchungen: [] }, '2026-01-10').restschuldHeuteCent, 10000000, 'vor der ersten Rate: Startpunkt');
});

test('Echte Buchungen ersetzen den Termin, auch mit anderem Betrag; Papierkorb zählt nicht', () => {
  const buchungen = [
    { id: 'b1', art: 'ausgabe', betragCent: 100000, datum: '2026-01-01', wiederkehrendId: 'w-rate', faelligAm: '2026-01-01' },
    { id: 'b2', art: 'ausgabe', betragCent: 90000, datum: '2026-02-03', wiederkehrendId: 'w-rate', faelligAm: '2026-02-01' },
    { id: 'b3', art: 'ausgabe', betragCent: 100000, datum: '2026-03-01', wiederkehrendId: 'w-rate', faelligAm: '2026-03-01', geloeschtAm: '2026-03-02' },
  ];
  const z = zahlungen(kredit, { wiederkehrend: [rate], buchungen }, '2025-12-31', '2026-03-31');
  assert.deepEqual(z.liste.map((x) => [x.datum, x.cent, x.gebucht]), [
    ['2026-01-01', 100000, true], ['2026-02-03', 90000, true], ['2026-03-01', 100000, false],
  ]);
});

test('Aufgeteilte Buchung (D263): alle Teile zusammen sind die Rate', () => {
  const buchungen = [
    { id: 'b1', art: 'ausgabe', betragCent: 25000, datum: '2026-01-01', wiederkehrendId: 'w-rate', faelligAm: '2026-01-01', aufteilungId: 'a', teilNr: 0 },
    { id: 'b2', art: 'ausgabe', betragCent: 75000, datum: '2026-01-01', wiederkehrendId: 'w-rate', faelligAm: '2026-01-01', aufteilungId: 'a', teilNr: 1 },
  ];
  const p = tilgungsplan(kredit, { wiederkehrend: [rate], buchungen }, '2026-03-10');
  assert.equal(p.monate[0].rateCent, 100000);
  assert.equal(p.monate[0].restschuldCent, 9925000);
});

test('Sondertilgung tilgt ganz und senkt den Zins danach', () => {
  const mit = tilgungsplan({ ...kredit, sondertilgungIds: ['w-sonder'] }, { wiederkehrend: [rate, sonder], buchungen: [] }, '2026-03-10');
  const ohne = tilgungsplan(kredit, { wiederkehrend: [rate], buchungen: [] }, '2026-03-10');
  const dez = mit.monate.find((m) => m.monat === '2026-12');
  assert.equal(dez.sondertilgungCent, 500000);
  assert.equal(dez.restschuldCent, ohne.monate.find((m) => m.monat === '2026-12').restschuldCent - 500000);
  assert.ok(mit.monate.find((m) => m.monat === '2027-01').zinsCent < ohne.monate.find((m) => m.monat === '2027-01').zinsCent);
  assert.equal(mit.monate.filter((m) => m.sondertilgungCent > 0).length, 3); // 2026, 2027, 2028
});

test('Stand laut Bank: Abweichung zeigen und mit dem Bankwert weiterrechnen', () => {
  const f = { ...kredit, staende: [...kredit.staende, { datum: '2026-12-31', restschuldCent: 9100000 }] };
  const ohne = tilgungsplan(kredit, { wiederkehrend: [rate], buchungen: [] }, '2026-03-10');
  const p = tilgungsplan(f, { wiederkehrend: [rate], buchungen: [] }, '2026-03-10');
  const dez = p.monate.find((m) => m.monat === '2026-12');
  const gerechnet = ohne.monate.find((m) => m.monat === '2026-12').restschuldCent;
  assert.deepEqual(dez.bank, { restschuldCent: 9100000, gerechnetCent: gerechnet, abweichungCent: gerechnet - 9100000 });
  assert.equal(dez.restschuldCent, 9100000);
  assert.equal(p.monate.find((m) => m.monat === '2027-01').zinsCent, monatsZins(9100000, 3));
});

test('Stand vor der Rate im selben Monat: diese Rate zählt in ihrem Monat mit Zins, nicht doppelt im Folgemonat', () => {
  const f = { ...kredit, staende: [{ datum: '2025-12-01', restschuldCent: 10000000 }] };
  const w = { ...rate, start: '2025-12-30' };
  const p = tilgungsplan(f, { wiederkehrend: [w], buchungen: [] }, '2026-03-10');
  assert.equal(p.monate[0].monat, '2025-12');
  assert.deepEqual([p.monate[0].rateCent, p.monate[0].zinsCent, p.monate[0].tilgungCent], [100000, 25000, 75000]);
  assert.equal(p.monate[1].monat, '2026-01');
  assert.equal(p.monate[1].rateCent, 100000); // nur eine Rate im Januar
  assert.ok(p.monate.every((m) => m.rateCent === 100000), 'jeden Monat genau eine Rate');
  // Stand nach der Rate (31.12.): gerechnet wird ab Januar
  const nach = tilgungsplan({ ...kredit }, { wiederkehrend: [w], buchungen: [] }, '2026-03-10');
  assert.equal(nach.monate[0].monat, '2026-01');
  assert.equal(nach.monate[0].rateCent, 100000);
});

test('Späterer Stand laut Bank vor der Rate des Monats: erst abgleichen, dann die Rate verrechnen', () => {
  const f = { ...kredit, staende: [...kredit.staende, { datum: '2026-03-01', restschuldCent: 9800000 }] };
  const w = { ...rate, start: '2026-01-15' };
  const ohne = tilgungsplan(kredit, { wiederkehrend: [w], buchungen: [] }, '2026-03-10');
  const p = tilgungsplan(f, { wiederkehrend: [w], buchungen: [] }, '2026-03-10');
  const mrz = p.monate.find((m) => m.monat === '2026-03');
  assert.equal(mrz.bank.gerechnetCent, ohne.monate.find((m) => m.monat === '2026-02').restschuldCent);
  assert.equal(mrz.bank.abweichungCent, mrz.bank.gerechnetCent - 9800000);
  assert.equal(mrz.zinsCent, monatsZins(9800000, 3));
  assert.equal(mrz.restschuldCent, 9800000 - (100000 - monatsZins(9800000, 3)));
});

test('Abbezahlt vor Laufzeitende: letzte Rate nur noch der Rest', () => {
  const f = { ...kredit, staende: [{ datum: '2025-12-31', restschuldCent: 250000 }] };
  const p = tilgungsplan(f, { wiederkehrend: [rate], buchungen: [] }, '2026-03-10');
  assert.equal(p.abbezahltMonat, '2026-03');
  assert.equal(p.restschuldAmEndeCent, 0);
  const letzte = p.monate.at(-1);
  assert.equal(letzte.rateCent, letzte.zinsCent + letzte.tilgungCent);
  assert.ok(letzte.rateCent < 100000);
});

test('Ausgeschaltete oder fehlende wiederkehrende Buchung; Zahlungen nach Laufzeitende', () => {
  const aus = tilgungsplan(kredit, { wiederkehrend: [{ ...rate, aktiv: false }], buchungen: [] }, '2026-03-10');
  assert.equal(aus.monate[0].rateCent, 0);
  assert.equal(aus.monate[0].restschuldCent, 10025000); // ohne Rate wächst die Schuld um den Zins
  const weg = tilgungsplan(kredit, { wiederkehrend: [], buchungen: [] }, '2026-03-10');
  assert.deepEqual(weg.fehlend, ['w-rate']);
  const p = tilgungsplan(kredit, { wiederkehrend: [rate], buchungen: [] }, '2026-03-10');
  assert.equal(p.nachEnde, 24); // die Rate hat kein Ende – 24 Monate danach geprüft
  assert.equal(tilgungsplan(kredit, { wiederkehrend: [{ ...rate, ende: '2029-06-30' }], buchungen: [] }, '2026-03-10').nachEnde, 0);
});

test('Eingaben prüfen und Datensatz bauen', () => {
  const ok = { name: ' Hauskredit ', kuerzel: 'HK', sollzinsProzent: 2.15, endeAm: '2029-06-30', staende: [{ datum: '2025-12-31', restschuldCent: 1 }], ratenIds: ['a', 'a'], sondertilgungIds: ['a', 'b'] };
  const f = baueFinanzierung(ok, { jetzt: '2026-12-04T10:00:00.000Z' });
  assert.equal(f.name, 'Hauskredit');
  assert.equal(f.art, 'annuitaet');
  assert.deepEqual(f.ratenIds, ['a']);
  assert.deepEqual(f.sondertilgungIds, ['b']);
  assert.throws(() => baueFinanzierung({ ...ok, name: '' }), /Namen/);
  assert.throws(() => baueFinanzierung(ok, { finanzierungen: [{ id: 'x', name: 'hauskredit' }] }), /gibt es schon/);
  assert.throws(() => baueFinanzierung({ ...ok, sollzinsProzent: null }), /Sollzins/);
  assert.throws(() => baueFinanzierung({ ...ok, endeAm: '' }), /bis wann/);
  assert.throws(() => baueFinanzierung({ ...ok, staende: [] }), /mindestens einen Stand/);
  assert.throws(() => baueFinanzierung({ ...ok, staende: [{ datum: '2029-07-01', restschuldCent: 1 }] }), /vor dem Laufzeitende/);
  assert.throws(() => baueFinanzierung({ ...ok, staende: [{ datum: '2025-12-01', restschuldCent: 1 }, { datum: '2025-12-31', restschuldCent: 1 }] }), /je Monat/);
  assert.throws(() => baueFinanzierung({ ...ok, ratenIds: [] }), /Rate/);
  assert.equal(parseProzent('2,15 %'), 2.15);
  assert.equal(parseProzent(''), null);
  assert.throws(() => parseProzent('zwei'), /Zahl/);
});

test('Migration auf Version 31 legt die Sammlung „finanzierungen“ an; 32 ergänzt gruppe, Entgelt und Zulage', () => {
  assert.equal(DATENMODELL_VERSION, 36);
  const { daten } = migriereDaten({ version: 30, buchungen: [] });
  assert.deepEqual(daten.finanzierungen, []);
  const { daten: d32 } = migriereDaten({ version: 31, finanzierungen: [{ id: 'f', art: 'annuitaet', name: 'K' }] });
  assert.deepEqual(d32.finanzierungen[0], {
    id: 'f', art: 'annuitaet', name: 'K', gruppe: '', entgeltCent: 0, entgeltMonat: null, zulageCent: 0, zulageMonat: null,
    bausparsummeCent: null, bewertungszahl: null, zuteilungAm: null, guthabenStaende: [], guthabenzinsProzent: null, sparIds: [],
    kreditId: null, bausparId: null, kontoId: null, kategorieId: null, abloesungAm: null, reihenfolge: 0, kuerzel: 'K',
  });
});

/* ---------- D269: Schritt 2 – Bauspardarlehen ---------- */

const bsRate = { id: 'w-bs', art: 'ausgabe', kontoId: 'k1', start: '2026-01-15', intervall: 'monatlich', tagRegel: 'datum', stufen: [{ ab: '2026-01-15', betragCent: 50000 }] };
const bauspar = {
  id: 'f2', art: 'bauspardarlehen', name: 'Bauspar Test', kuerzel: 'BS', gruppe: 'Haus', sollzinsProzent: 2.5, endeAm: null,
  staende: [{ datum: '2025-12-31', restschuldCent: 2000000 }], ratenIds: ['w-bs'], sondertilgungIds: [],
  entgeltCent: 2400, entgeltMonat: 1, zulageCent: 7000, zulageMonat: 5,
};

test('D269: Bauspardarlehen ohne Ende läuft bis abbezahlt; Entgelt erhöht, Zulage senkt die Restschuld', () => {
  const p = tilgungsplan(bauspar, { wiederkehrend: [bsRate], buchungen: [] }, '2026-03-10');
  const jan = p.monate[0];
  assert.equal(jan.zinsCent, monatsZins(2000000, 2.5));
  assert.equal(jan.entgeltCent, 2400);
  assert.equal(jan.restschuldCent, 2000000 - (50000 - jan.zinsCent) + 2400);
  const mai = p.monate.find((m) => m.monat === '2026-05');
  const apr = p.monate.find((m) => m.monat === '2026-04');
  assert.equal(mai.zulageCent, 7000);
  assert.equal(mai.restschuldCent, apr.restschuldCent - mai.tilgungCent - 7000);
  assert.ok(p.abbezahltMonat && p.abbezahltMonat < '2030-12', `abbezahlt ${p.abbezahltMonat}`);
  assert.equal(p.restschuldAmEndeCent, 0);
  assert.equal(p.nachEnde, 0);
  const letzte = p.monate.at(-1);
  assert.ok(letzte.rateCent < 50000 && letzte.rateCent > 0, 'letzte Rate kleiner');
  // Summen: Tilgung enthält die Zulagen, Entgelte extra
  const z = p.monate.reduce((s, m) => s + m.tilgungCent + m.sondertilgungCent + m.zulageCent, 0);
  const e = p.monate.reduce((s, m) => s + m.entgeltCent, 0);
  assert.equal(z - e, 2000000);
  assert.equal(p.bisher.entgeltCent + p.nochBisEnde.entgeltCent, e);
});

test('D269: Vorschlag „Ende der Rate“ – letzter Termin, kleinere letzte Rate nur für diesen Termin', () => {
  const daten = { wiederkehrend: [bsRate], buchungen: [] };
  const p = tilgungsplan(bauspar, daten, '2026-03-10');
  const v = endeVorschlag(bauspar, p, daten);
  assert.equal(v.grund, 'abbezahlt');
  assert.equal(v.termin.slice(0, 7), p.abbezahltMonat);
  assert.equal(v.letzteCent, p.monate.at(-1).rateCent);
  const neu = mitEndeDerRate(v);
  assert.equal(neu.ende, v.termin);
  const t = termine(neu, '2026-01-01', '2040-12-31');
  assert.equal(t.at(-1).termin, v.termin);
  assert.equal(t.at(-1).betragCent, v.letzteCent);
  // Danach: kein Vorschlag mehr
  const p2 = tilgungsplan(bauspar, { wiederkehrend: [neu], buchungen: [] }, '2026-03-10');
  assert.equal(p2.abbezahltMonat, p.abbezahltMonat);
  assert.equal(endeVorschlag(bauspar, p2, { wiederkehrend: [neu] }), null);
  // Kredit mit Laufzeitende: Rate endet mit dem letzten Termin bis zum Laufzeitende, Betrag bleibt
  const k = endeVorschlag(kredit, tilgungsplan(kredit, { wiederkehrend: [rate], buchungen: [] }, '2026-03-10'), { wiederkehrend: [rate] });
  assert.deepEqual([k.grund, k.termin, k.letzteCent], ['laufzeit', '2029-06-01', null]);
  assert.equal(endeVorschlag(kredit, tilgungsplan(kredit, { wiederkehrend: [mitEndeDerRate(k)], buchungen: [] }, '2026-03-10'), { wiederkehrend: [mitEndeDerRate(k)] }), null);
});

test('D269: Klammer „Haus“ – Restschuld heute und Monatsrate zusammen', () => {
  const daten = { wiederkehrend: [rate, bsRate], buchungen: [] };
  const g = gruppiere([{ ...kredit, gruppe: 'Haus' }, bauspar, { ...kredit, id: 'f3', name: 'Auto' }], daten, '2026-03-10');
  assert.deepEqual(g.map((x) => [x.name, x.bausteine.length]), [['Haus', 2], ['', 1]]);
  const haus = g[0];
  assert.equal(haus.restschuldHeuteCent, haus.bausteine.reduce((s, b) => s + b.plan.restschuldHeuteCent, 0));
  assert.equal(haus.rateCent, 150000);
});

test('D269: Bauspardarlehen prüfen – Ende optional, Entgelt/Zulage brauchen einen Monat', () => {
  const ok = { art: 'bauspardarlehen', name: 'BSV 1', kuerzel: 'BSV1', sollzinsProzent: 2.5, endeAm: '', staende: [{ datum: '2025-12-31', restschuldCent: 1 }], ratenIds: ['a'], zulageCent: 7000, zulageMonat: 5, gruppe: ' Haus ' };
  const f = baueFinanzierung(ok);
  assert.deepEqual([f.art, f.endeAm, f.zulageCent, f.zulageMonat, f.entgeltCent, f.entgeltMonat, f.gruppe], ['bauspardarlehen', null, 7000, 5, 0, null, 'Haus']);
  assert.throws(() => baueFinanzierung({ ...ok, entgeltCent: 2400 }), /Jahresentgelt: bitte den Monat/);
  assert.throws(() => baueFinanzierung({ ...ok, art: 'annuitaet' }), /bis wann/);
});

/* ---------- D270: Schritt 3+4 – Bausparvertrag, Zwischenfinanzierung, Differenzzahlung ---------- */

const spar3 = { id: 'w-spar3', art: 'ausgabe', kontoId: 'k1', start: '2026-01-10', intervall: 'monatlich', tagRegel: 'datum',
  stufen: [{ ab: '2026-01-10', betragCent: 30000 }, { ab: '2029-07-10', betragCent: 90000 }] };
const rate3 = { id: 'w-rate3', art: 'ausgabe', kontoId: 'k1', start: '2032-12-15', intervall: 'monatlich', tagRegel: 'datum', stufen: [{ ab: '2032-12-15', betragCent: 45000 }] };
const zinsW = { id: 'w-zins', art: 'ausgabe', kontoId: 'k1', start: '2029-07-30', intervall: 'monatlich', tagRegel: 'datum', stufen: [{ ab: '2029-07-30', betragCent: 10000 }] };
const bsv3 = {
  id: 'f-bsv3', art: 'bausparvertrag', name: 'BSV 3', kuerzel: 'BSV3', gruppe: 'Haus', bausparsummeCent: 8100000, bewertungszahl: 34.861, zuteilungAm: '2032-11-30',
  guthabenStaende: [{ datum: '2025-12-31', guthabenCent: 2000000 }], guthabenzinsProzent: 0.5, entgeltCent: 1200, entgeltMonat: 1,
  sparIds: ['w-spar3'], sollzinsProzent: 2, ratenIds: ['w-rate3'], sondertilgungIds: [], staende: [],
};
const grossKredit = { ...kredit, id: 'f-kredit', staende: [{ datum: '2025-12-31', restschuldCent: 15000000 }] };
const zwischen = { id: 'f-zf', art: 'zwischenfinanzierung', name: 'Zwischen', kuerzel: 'ZF', gruppe: 'Haus', sollzinsProzent: 3.6, kreditId: 'f-kredit', bausparId: 'f-bsv3',
  ratenIds: ['w-zins'], kontoId: 'k-tg', kategorieId: 'kat-rate' };
const alleF = [grossKredit, bsv3, zwischen];
const daten3 = { wiederkehrend: [rate, spar3, rate3, zinsW], buchungen: [] };

test('D270: Ansparphase – Sparraten, Jahresentgelt im Januar, Guthabenzins zum 31.12. und bei Zuteilung', () => {
  const p = sparplan(bsv3, daten3, '2026-03-10');
  const [jan] = p.monate;
  assert.deepEqual([jan.monat, jan.sparCent, jan.entgeltCent, jan.zinsCent], ['2026-01', 30000, 1200, 0]);
  const dez = p.monate.find((m) => m.monat === '2026-12');
  assert.ok(dez.zinsCent > 0, 'Zins zum 31.12. gutgeschrieben');
  const letzte = p.monate.at(-1);
  assert.equal(letzte.monat, '2032-11');
  assert.equal(letzte.datum, '2032-11-30');
  assert.ok(letzte.zinsCent > 0, 'Zins bei Zuteilung gutgeschrieben');
  assert.equal(p.guthabenBeiZuteilungCent, 2000000 + p.gespartCent + p.zinsenCent - p.entgelteCent);
  assert.equal(p.monate.find((m) => m.monat === '2029-08').sparCent, 90000, 'höhere Sparrate ab Kreditende');
  assert.equal(p.guthabenHeuteCent, p.monate[2].guthabenCent); // März-Sparrate am 10.03. schon gezahlt
});

test('D270: Darlehensphase – Darlehen = Bausparsumme − Guthaben, Tilgungsplan ab Zuteilung', () => {
  const p = bausparPlan(bsv3, daten3, '2026-03-10');
  assert.equal(p.darlehenCent, 8100000 - p.spar.guthabenBeiZuteilungCent);
  assert.equal(p.auszahlungCent, 8100000);
  assert.equal(p.darlehen.monate[0].monat, '2032-12');
  assert.equal(p.darlehen.monate[0].zinsCent, monatsZins(p.darlehenCent, 2));
  assert.ok(p.darlehen.abbezahltMonat);
  assert.equal(p.restschuldHeuteCent, 0, 'vor der Zuteilung keine Restschuld');
  assert.equal(bausparPlan({ ...bsv3, ratenIds: [] }, daten3, '2026-03-10').darlehen, null, 'ohne Rate noch kein Tilgungsplan');
  // Sparrate endet mit der Zuteilung (Vorschlag)
  const v = endeBis(spar3, bsv3.zuteilungAm);
  assert.equal(v.termin, '2032-11-10');
});

test('D270: Zwischenfinanzierung – Betrag folgt der Restschuld des Kredits, nur Zinsen bis zur Zuteilung', () => {
  const p = zwischenPlan(zwischen, alleF, daten3, '2026-03-10');
  const kreditEnde = tilgungsplan(grossKredit, daten3, '2026-03-10').restschuldAmEndeCent;
  assert.equal(p.betragCent, kreditEnde);
  assert.equal(p.zinsCent, monatsZins(kreditEnde, 3.6));
  assert.deepEqual([p.monate[0].monat, p.monate.at(-1).monat], ['2029-07', '2032-11']);
  assert.ok(p.monate.every((m) => m.restschuldCent === kreditEnde), 'keine Tilgung');
  assert.equal(p.differenzCent, kreditEnde - 8100000);
  // Sondertilgung beim Kredit → Betrag der Zwischenfinanzierung sinkt automatisch
  const sonderW = { ...sonder, start: '2026-12-15' };
  const mitSonder = [{ ...grossKredit, sondertilgungIds: ['w-sonder'] }, bsv3, zwischen];
  const p2 = zwischenPlan(zwischen, mitSonder, { ...daten3, wiederkehrend: [...daten3.wiederkehrend, sonderW] }, '2026-03-10');
  assert.ok(p2.betragCent < p.betragCent);
  assert.equal(zwischenPlan({ ...zwischen, kreditId: 'weg' }, alleF, daten3, '2026-03-10').fehlt, 'kredit');
});

test('D276: Zinsen der Zwischenfinanzierung – berechnet am Monatsletzten, zuletzt am Zuteilungstag', () => {
  const p = zwischenPlan(zwischen, alleF, daten3, '2026-03-10');
  assert.deepEqual([p.monate[0].datum, p.monate[1].datum, p.monate.at(-1).datum], ['2029-07-31', '2029-08-31', '2032-11-30']);
  const zinsen = abgeleiteteZahlungen(alleF, daten3, '2026-03-10').filter((g) => g.id.startsWith('f-zf#zins-'));
  assert.equal(zinsen.length, p.monate.length);
  assert.deepEqual([zinsen[0].id, zinsen[0].datum, zinsen[0].betragCent, zinsen[0].kontoId, zinsen[0].kategorieId, zinsen[0].art],
    ['f-zf#zins-2029-07', '2029-07-31', p.zinsCent, 'k-tg', 'kat-rate', 'ausgabe']);
  assert.equal(zinsen.reduce((x, g) => x + g.betragCent, 0), p.zinsenGesamtCent);
  // Frühere wiederkehrende Zinszahlung: Hinweis „Ausschalten“, solange sie zählt
  assert.deepEqual(alteZinszahlungen(zwischen, daten3).map((w) => w.id), ['w-zins']);
  assert.deepEqual(alteZinszahlungen(zwischen, { wiederkehrend: [{ ...zinsW, aktiv: false }] }), []);
  // Monatsrate der Gruppe: Zinsen aus der Rechnung, während die Zwischenfinanzierung läuft
  const mitEnde = { ...daten3, wiederkehrend: [{ ...rate, ende: '2029-06-01' }, spar3, rate3, zinsW] };
  const [haus] = gruppiere([{ ...grossKredit, gruppe: 'Haus' }, bsv3, zwischen], mitEnde, '2030-03-10');
  assert.equal(haus.rateCent, 90000 + p.zinsCent, 'Sparrate (Stufe ab Kreditende) + berechnete Zinsen');
});

test('D270: Differenzzahlung erscheint automatisch als geplante Einmalbuchung (nie gespeichert)', () => {
  const g = abgeleiteteZahlungen(alleF, daten3, '2026-03-10').find((x) => x.id.endsWith('#differenz'));
  const p = zwischenPlan(zwischen, alleF, daten3, '2026-03-10');
  assert.equal(g.id, 'f-zf#differenz');
  assert.deepEqual([g.art, g.kontoId, g.kategorieId, g.datum, g.betragCent], ['ausgabe', 'k-tg', 'kat-rate', '2032-11-30', p.differenzCent]);
  // Bausparsumme reicht → keine Differenzzahlung
  assert.equal(abgeleiteteZahlungen([grossKredit, { ...bsv3, bausparsummeCent: 99999999 }, zwischen], daten3, '2026-03-10').some((x) => x.id.endsWith('#differenz')), false);
});

test('D270: Klammer „Haus“ mit Bausparvertrag und Zwischenfinanzierung', () => {
  const [haus] = gruppiere([{ ...grossKredit, gruppe: 'Haus' }, bsv3, zwischen], daten3, '2026-03-10');
  assert.equal(haus.bausteine.length, 3);
  assert.equal(haus.rateCent, 100000 + 30000, 'Kreditrate + Sparrate; Zins der Zwischenfinanzierung läuft noch nicht');
  assert.equal(haus.restschuldHeuteCent, tilgungsplan(grossKredit, daten3, '2026-03-10').restschuldHeuteCent);
});

test('D270: Bausparvertrag und Zwischenfinanzierung prüfen', () => {
  const b = baueFinanzierung({ ...bsv3, name: 'B' });
  assert.deepEqual([b.art, b.zuteilungAm, b.sparIds, b.ratenIds, b.endeAm], ['bausparvertrag', '2032-11-30', ['w-spar3'], ['w-rate3'], null]);
  assert.ok(baueFinanzierung({ ...bsv3, name: 'B', ratenIds: [] }), 'Rate darf bis zur Zuteilung fehlen');
  assert.throws(() => baueFinanzierung({ ...bsv3, name: 'B', bausparsummeCent: 0 }), /Bausparsumme/);
  assert.throws(() => baueFinanzierung({ ...bsv3, name: 'B', guthabenStaende: [] }), /Guthaben/);
  assert.throws(() => baueFinanzierung({ ...bsv3, name: 'B', sparIds: [] }), /Sparrate/);
  const z = baueFinanzierung({ ...zwischen, name: 'Z' });
  assert.deepEqual([z.kreditId, z.bausparId, z.kontoId, z.kategorieId, z.staende], ['f-kredit', 'f-bsv3', 'k-tg', 'kat-rate', []]);
  assert.throws(() => baueFinanzierung({ ...zwischen, name: 'Z', kontoId: '' }), /Konto/);
  assert.ok(baueFinanzierung({ ...zwischen, name: 'Z', ratenIds: [] }), 'D276: keine wiederkehrende Zinszahlung nötig');
});

/* ---------- D271: vorzeitige Ablösung des Bauspardarlehens ---------- */

const mitAbloesung = { ...bsv3, abloesungAm: '2034-10-31', kontoId: 'k-tg', kategorieId: 'kat-rate' };

test('D271: Ablösung – nach der Rate des Monats wird die Restschuld auf einmal gezahlt', () => {
  const ohne = bausparPlan(bsv3, daten3, '2026-03-10').darlehen;
  const p = bausparPlan(mitAbloesung, daten3, '2026-03-10').darlehen;
  const okt = p.monate.at(-1);
  assert.equal(okt.monat, '2034-10');
  assert.equal(okt.rateCent, 45000, 'die Oktober-Rate läuft normal');
  const restNachRate = ohne.monate.find((m) => m.monat === '2034-10').restschuldCent;
  assert.deepEqual([okt.abloesungCent, okt.restschuldCent, okt.datum], [restNachRate, 0, '2034-10-31']);
  assert.deepEqual(p.abloesung, { datum: '2034-10-31', cent: restNachRate });
  assert.equal(p.abbezahltMonat, '2034-10');
  // Tilgung gesamt = Darlehen (inkl. Restzahlung), Entgelte extra
  const tilgung = p.monate.reduce((s, m) => s + m.tilgungCent + m.sondertilgungCent, 0);
  const entgelte = p.monate.reduce((s, m) => s + m.entgeltCent, 0);
  assert.equal(tilgung - entgelte, p.start.restschuldCent);
});

test('D271: Restzahlung erscheint automatisch in der Prognose; Rate endet per Vorschlag', () => {
  const alle = [grossKredit, mitAbloesung, zwischen];
  const a = abgeleiteteZahlungen(alle, daten3, '2026-03-10').find((x) => x.id === 'f-bsv3#abloesung');
  const p = bausparPlan(mitAbloesung, daten3, '2026-03-10');
  assert.deepEqual([a.art, a.kontoId, a.kategorieId, a.datum, a.betragCent, a.abgeleitet], ['ausgabe', 'k-tg', 'kat-rate', '2034-10-31', p.darlehen.abloesung.cent, 'f-bsv3']);
  const v = endeVorschlag(p.darlehenF, p.darlehen, daten3);
  assert.deepEqual([v.grund, v.termin, v.letzteCent], ['abloesung', '2034-10-15', null]);
  // Ohne Ablösung oder ohne verknüpfte Rate: keine Restzahlung
  assert.equal(abgeleiteteZahlungen([grossKredit, bsv3, zwischen], daten3, '2026-03-10').some((x) => x.id.endsWith('#abloesung')), false);
  assert.equal(abgeleiteteZahlungen([{ ...mitAbloesung, ratenIds: [] }], daten3, '2026-03-10').length, 0);
});

test('D271: Ablösung prüfen – nach der Zuteilung, mit Konto und Kategorie', () => {
  const b = baueFinanzierung({ ...mitAbloesung, name: 'B' });
  assert.deepEqual([b.abloesungAm, b.kontoId, b.kategorieId], ['2034-10-31', 'k-tg', 'kat-rate']);
  assert.deepEqual([baueFinanzierung({ ...bsv3, name: 'B' }).abloesungAm, baueFinanzierung({ ...bsv3, name: 'B', kontoId: 'x' }).kontoId], [null, null]);
  assert.throws(() => baueFinanzierung({ ...mitAbloesung, name: 'B', abloesungAm: '2032-10-31' }), /nach der Zuteilung/);
  assert.throws(() => baueFinanzierung({ ...mitAbloesung, name: 'B', kontoId: '' }), /Konto/);
  assert.throws(() => baueFinanzierung({ ...mitAbloesung, name: 'B', kategorieId: null }), /Kategorie/);
});

/* ---------- D272: eine wiederkehrende Buchung für Sparrate und Darlehensrate ---------- */

test('D272: Kein Vorschlag „Sparrate endet“, wenn dieselbe Buchung danach als Darlehensrate weiterläuft', () => {
  assert.equal(sparEndeVorschlag(bsv3, daten3).termin, '2032-11-10', 'getrennte Sparrate: Vorschlag wie bisher');
  // Eine Buchung mit Stufe ab Zuteilung (Sparrate → Darlehensrate), nur als Sparrate verknüpft
  const beides = { ...spar3, stufen: [...spar3.stufen, { ab: '2032-12-10', betragCent: 45000 }] };
  const daten = { wiederkehrend: [rate, beides], buchungen: [] };
  assert.equal(sparEndeVorschlag(bsv3, daten), null);
  // … oder zusätzlich als Darlehensrate verknüpft
  const b = { ...bsv3, ratenIds: ['w-spar3'] };
  assert.equal(sparEndeVorschlag(b, { wiederkehrend: [rate, spar3], buchungen: [] }), null);
  const p = bausparPlan(b, daten, '2026-03-10');
  assert.equal(p.darlehen.monate[0].rateCent, 45000, 'ab Zuteilung zählt sie als Darlehensrate');
  // Monatsrate der Gruppe zählt sie nur einmal
  const [haus] = gruppiere([b], daten, '2026-03-10');
  assert.equal(haus.rateCent, 30000);
});

/* ---------- D273: letzte Rate fehlt (Rate am Monatsletzten, Ende am 30.) ---------- */

test('D273: Hinweis, wenn im letzten Monat keine Rate mehr kommt; Vorschlag sucht bis Monatsende', () => {
  const k = { ...kredit, endeAm: '2029-07-30' };
  const letzter = { ...rate, start: '2026-01-31', tagRegel: 'letzter', stufen: [{ ab: '2026-01-31', betragCent: 100000 }] };
  // Ohne Ende: Vorschlag nimmt den Termin am 31.07. (wie der Tilgungsplan), nicht den 30.06.
  const p0 = tilgungsplan(k, { wiederkehrend: [letzter], buchungen: [] }, '2026-03-10');
  assert.equal(p0.monate.at(-1).rateCent, 100000);
  assert.equal(endeVorschlag(k, p0, { wiederkehrend: [letzter] }).termin, '2029-07-31');
  assert.equal(letzteRateFehlt(k, p0, { wiederkehrend: [letzter] }), null);
  // Ende am 30.07. → der Juli-Termin (31.07.) fällt weg
  const mitEnde = { ...letzter, ende: '2029-07-30' };
  const p = tilgungsplan(k, { wiederkehrend: [mitEnde], buchungen: [] }, '2026-03-10');
  assert.equal(p.monate.at(-1).rateCent, 0);
  assert.deepEqual(letzteRateFehlt(k, p, { wiederkehrend: [mitEnde] }),
    { monat: '2029-07', w: mitEnde, rateEnde: '2029-07-30', terminWaere: '2029-07-31' });
  // Fester Tag 30.: passt
  const tag30 = { ...rate, start: '2026-01-30', ende: '2029-07-30', stufen: [{ ab: '2026-01-30', betragCent: 100000 }] };
  assert.equal(letzteRateFehlt(k, tilgungsplan(k, { wiederkehrend: [tag30], buchungen: [] }, '2026-03-10'), { wiederkehrend: [tag30] }), null);
});

/* ---------- D277: Sondertilgungen der Zwischenfinanzierung ---------- */

test('D277: Sondertilgung senkt Restschuld, Zinsen danach und die Differenz', () => {
  const ohne = zwischenPlan(zwischen, alleF, daten3, '2026-03-10');
  const sonderZ = { id: 'w-zsonder', art: 'ausgabe', kontoId: 'k1', start: '2030-06-15', intervall: 'jaehrlich', tagRegel: 'datum', stufen: [{ ab: '2030-06-15', betragCent: 1000000 }] };
  const z = { ...zwischen, sondertilgungIds: ['w-zsonder'] };
  const daten = { ...daten3, wiederkehrend: [...daten3.wiederkehrend, sonderZ] };
  const p = zwischenPlan(z, [grossKredit, bsv3, z], daten, '2026-03-10');
  const jun = p.monate.find((m) => m.monat === '2030-06');
  const jul = p.monate.find((m) => m.monat === '2030-07');
  assert.equal(jun.zinsCent, ohne.zinsCent, 'Zins im Monat der Sondertilgung noch auf die alte Restschuld');
  assert.equal(jun.sondertilgungCent, 1000000);
  assert.equal(jun.restschuldCent, ohne.betragCent - 1000000);
  assert.equal(jul.zinsCent, monatsZins(ohne.betragCent - 1000000, 3.6));
  assert.equal(p.sondertilgungenCent, 3000000, 'Juni 2030, 2031, 2032');
  assert.equal(p.restschuldBeiAbloesungCent, ohne.betragCent - 3000000);
  assert.equal(p.differenzCent, ohne.differenzCent - 3000000);
  assert.ok(p.zinsenGesamtCent < ohne.zinsenGesamtCent);
  // Monatszeilen wie im Tilgungsplan; Jahressummen für die Tabelle
  assert.deepEqual([jul.rateCent, jul.tilgungCent], [jul.zinsCent, 0]);
  assert.equal(p.jahre.find((j) => j.jahr === 2030).sondertilgungCent, 1000000);
  // Zinsen in der Prognose folgen der Restschuld
  const zinsJul = abgeleiteteZahlungen([grossKredit, bsv3, z], daten, '2026-03-10').find((g) => g.id === 'f-zf#zins-2030-07');
  assert.equal(zinsJul.betragCent, jul.zinsCent);
  // Restschuld heute während der Laufzeit
  assert.equal(zwischenPlan(z, [grossKredit, bsv3, z], daten, '2030-07-10').restschuldHeuteCent, ohne.betragCent - 1000000);
  // Speichern: Sondertilgungen bleiben erhalten
  assert.deepEqual(baueFinanzierung({ ...z, name: 'Z' }).sondertilgungIds, ['w-zsonder']);
});

/* ---------- D279: Reihenfolge und Belastung ---------- */

test('D279: Reihenfolge – neue Bausteine ans Ende, Verschieben nur innerhalb der Finanzierung', () => {
  const a = { id: 'a', name: 'A', gruppe: 'Haus', reihenfolge: 0 };
  const b = { id: 'b', name: 'B', gruppe: 'Auto', reihenfolge: 1 };
  const c = { id: 'c', name: 'C', gruppe: 'Haus', reihenfolge: 2 };
  const alle = [c, b, a];
  assert.deepEqual(sortiereBausteine(alle).map((x) => x.id), ['a', 'b', 'c']);
  // C nach oben: tauscht mit A (gleiche Finanzierung), B bleibt dazwischen
  const neu = verschiebeBaustein(alle, 'c', -1, 'T');
  const nachher = sortiereBausteine(alle.map((x) => neu.find((n) => n.id === x.id) ?? x));
  assert.deepEqual(nachher.map((x) => x.id), ['c', 'b', 'a']);
  assert.ok(neu.every((x) => x.geaendertAm === 'T'));
  assert.deepEqual(verschiebeBaustein(alle, 'a', -1), [], 'erster der Finanzierung');
  assert.deepEqual(verschiebeBaustein(alle, 'b', 1), [], 'einziger in „Auto“');
  const f = baueFinanzierung({ ...kredit, id: undefined, name: 'Neu' }, { finanzierungen: alle });
  assert.equal(f.reihenfolge, 3);
  assert.equal(baueFinanzierung({ ...kredit, name: 'K' }, { alt: { ...kredit, reihenfolge: 7 } }).reihenfolge, 7);
  // Migration: bisher alphabetisch
  const { daten } = migriereDaten({ version: 34, finanzierungen: [{ id: '2', name: 'Zwischen' }, { id: '1', name: 'Bauspar' }] });
  assert.deepEqual(daten.finanzierungen.map((x) => [x.name, x.reihenfolge]), [['Zwischen', 1], ['Bauspar', 0]]);
});

test('D279: Belastung je Monat – alle Zahlungen je Baustein, ab dem laufenden Monat bis zur letzten', () => {
  const alle = [{ ...grossKredit, reihenfolge: 0 }, { ...bsv3, reihenfolge: 1 }, { ...zwischen, reihenfolge: 2 }];
  const b = belastung(alle, daten3, '2026-03-10');
  assert.deepEqual(b.bausteine.map((f) => f.id), ['f-kredit', 'f-bsv3', 'f-zf']);
  assert.equal(b.monate[0].monat, '2026-03');
  const mrz = b.monate[0];
  assert.deepEqual(mrz.je, [100000, 30000, 0]);
  assert.equal(mrz.gesamtCent, 130000);
  // Zwischenfinanzierung: berechnete Zinsen; im Zuteilungsmonat Zinsen + Differenz, dazu letzte Sparrate
  const zp = zwischenPlan(zwischen, alle, daten3, '2026-03-10');
  const aug29 = b.monate.find((m) => m.monat === '2029-08');
  assert.equal(aug29.je[2], zp.zinsCent);
  const nov32 = b.monate.find((m) => m.monat === '2032-11');
  assert.equal(nov32.je[2], zp.monate.at(-1).zinsCent + Math.max(0, zp.differenzCent));
  assert.equal(nov32.je[1], 90000);
  // Danach nur noch das Bauspardarlehen; Ende = letzte Zahlung
  const dez32 = b.monate.find((m) => m.monat === '2032-12');
  assert.deepEqual([dez32.je[0], dez32.je[2]], [0, 0]);
  assert.equal(dez32.je[1], 45000);
  const bp = bausparPlan(bsv3, daten3, '2026-03-10');
  assert.equal(b.monate.at(-1).monat, bp.darlehen.abbezahltMonat);
  assert.ok(b.monate.every((m) => m.gesamtCent === m.je.reduce((x, c) => x + c, 0)));
});

/* ---------- D280: Kürzel, Belastung der Klammer ---------- */

test('D280/D281: Kürzel ist Pflicht, höchstens 10 Zeichen und eindeutig; Migration belegt es vor', () => {
  assert.equal(baueFinanzierung({ ...kredit, kuerzel: ' HK ' }).kuerzel, 'HK');
  assert.throws(() => baueFinanzierung({ ...kredit, kuerzel: '' }), /Kürzel/);
  assert.equal(baueFinanzierung({ ...kredit, kuerzel: 'ABCDEFGHIJ' }).kuerzel, 'ABCDEFGHIJ');
  assert.throws(() => baueFinanzierung({ ...kredit, kuerzel: 'ABCDEFGHIJK' }), /höchstens 10/);
  assert.throws(() => baueFinanzierung({ ...kredit, id: 'neu', name: 'Anders', kuerzel: 'tk' }, { finanzierungen: [kredit] }), /gibt es schon/);
  assert.ok(baueFinanzierung({ ...kredit }, { finanzierungen: [kredit], alt: kredit }), 'eigenes Kürzel beim Bearbeiten');
  const { daten } = migriereDaten({ version: 35, finanzierungen: [
    { id: '1', name: 'Bauspardarlehen 1' }, { id: '2', name: 'Bauspardarlehen 2' }, { id: '3', name: 'HK', kuerzel: 'Bauspa' }] });
  assert.deepEqual(daten.finanzierungen.map((f) => f.kuerzel), ['Bausp2', 'Bausp3', 'Bauspa']);
});

test('D280: Belastung der Klammer = Zeile des laufenden Monats in der Belastungsliste', () => {
  // Kredit vorbei, Rate läuft ohne Ende weiter: zählt nicht mehr (vorher schon)
  const alle = [{ ...grossKredit, gruppe: 'Haus' }, bsv3, zwischen];
  for (const heute of ['2026-03-10', '2029-12-10', '2032-11-10', '2033-05-10']) {
    const [haus] = gruppiere(alle, daten3, heute);
    const zeile = belastung(alle, daten3, heute).monate.find((m) => m.monat === heute.slice(0, 7));
    assert.equal(haus.rateCent, zeile?.gesamtCent ?? 0, heute);
  }
});
