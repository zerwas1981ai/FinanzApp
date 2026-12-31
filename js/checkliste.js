// D294: Gemeinsames für die beiden Listen Monatsabschluss (D206) und Jahreswechsel-Check (D239):
// einzelne Punkte von Hand abhaken, ganze Liste als erledigt markieren und wieder öffnen.
// Gespeichert je Liste in `einstellungen` (id 'abschluss' bzw. 'jahreswechsel', über Drive abgeglichen):
//   { id, erledigt: [Zeitraum], haken: { Zeitraum: [Punkt-IDs] } } – Zeitraum = 'JJJJ-MM' bzw. Jahr
// Reine Funktionen ohne Datenbank – mit `npm test` geprüft.

const basisVon = (alt, id) => alt ?? { id, erledigt: [], haken: {} };

/** Gespeicherter Stand einer Liste für einen Zeitraum: { erledigt, haken } */
export function listenStand(einstellungen, id, zeitraum) {
  const e = (einstellungen ?? []).find((x) => x.id === id) ?? {};
  return { erledigt: (e.erledigt ?? []).includes(zeitraum), haken: e.haken?.[zeitraum] ?? [] };
}

/** Hand-Haken in die Prüfpunkte eintragen; vonHand = nur wegen des Hakens erledigt (lässt sich zurücknehmen) */
export const mitHaken = (punkte, haken = []) => punkte.map((p) => (!p.ok && haken.includes(p.id) ? { ...p, ok: true, vonHand: true } : p));

/** Haken eines Punkts umschalten; gibt den neuen Datensatz zurück (andere Zeiträume werden aufgeräumt) */
export function hakenUmschalten(alt, id, zeitraum, punkt, jetzt = new Date().toISOString()) {
  const basis = basisVon(alt, id);
  const bisher = basis.haken?.[zeitraum] ?? [];
  const neu = bisher.includes(punkt) ? bisher.filter((p) => p !== punkt) : [...bisher, punkt];
  return { ...basis, haken: { [zeitraum]: neu }, geaendertAm: jetzt };
}

/** Ganze Liste als erledigt markieren (die letzten 24 Zeiträume bleiben gemerkt) */
export function alsErledigt(alt, id, zeitraum, jetzt = new Date().toISOString()) {
  const basis = basisVon(alt, id);
  return { ...basis, erledigt: [...new Set([...(basis.erledigt ?? []), zeitraum])].sort().slice(-24), geaendertAm: jetzt };
}

/** D293: Liste wieder öffnen – „erledigt“ und die Hand-Haken des Zeitraums zurücknehmen, sie beginnt von vorn */
export function wiederOeffnen(alt, id, zeitraum, jetzt = new Date().toISOString()) {
  const basis = basisVon(alt, id);
  const { [zeitraum]: _weg, ...haken } = basis.haken ?? {};
  return { ...basis, erledigt: (basis.erledigt ?? []).filter((z) => z !== zeitraum), haken, geaendertAm: jetzt };
}
