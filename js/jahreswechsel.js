// D239: Jahreswechsel-Check. Vom 15.12. bis 31.01. steht oben in der Übersicht eine Liste wie beim
// Monatsabschluss (D206): Budgets fürs neue Jahr, Kündigungsfristen im 1. Quartal, Preisänderungen ab Januar,
// Archiv des Vorjahres (ersetzt die Archiv-Erinnerung aus D185) und eine Jahres-Sicherungsdatei.
// Was die App selbst prüfen kann, hakt sie ab; von Hand abhaken lässt sich jeder Punkt (D294, checkliste.js).
// Reine Funktionen ohne Datenbank – mit `npm test` geprüft.

import { vertragsStand } from './vertraege.js';
import { naechstesArchivJahr } from './archiv.js';
import { mitHaken } from './checkliste.js';

/** Für welches neue Jahr gilt heute der Check? 15.12.–31.12. → nächstes Jahr, 01.01.–31.01. → dieses Jahr, sonst null */
export function jahreswechselJahr(heute) {
  const jahr = Number(heute.slice(0, 4));
  const mmtt = heute.slice(5);
  if (mmtt >= '12-15') return jahr + 1;
  if (mmtt <= '01-31') return jahr;
  return null;
}

/** Gilt ein Budget im Monat 'JJJJ-MM'? (Monatsbudget: Start-/Endmonat, Jahresbudget: Start-/Endjahr) */
function deckt(b, monat) {
  if (b.aktiv === false) return false;
  if (b.typ === 'jaehrlich') {
    const j = Number(monat.slice(0, 4));
    return b.startJahr <= j && (b.endJahr == null || b.endJahr >= j);
  }
  return (!b.startMonat || b.startMonat <= monat) && (!b.endMonat || b.endMonat >= monat);
}

/**
 * Prüfpunkte für den Wechsel ins Jahr `neuesJahr`.
 * daten: { budgets, kategorien, konten, vertraege, buchungen }; haken: von Hand abgehakte Punkt-IDs.
 * Ergebnis: [{ id, titel, ok, text, vonHand? }]
 */
export function jahreswechselPruefung(daten, neuesJahr, heute, haken = []) {
  const altesJahr = neuesJahr - 1;
  const dezember = `${altesJahr}-12`;
  const januar = `${neuesJahr}-01`;
  const name = (liste, id) => (liste ?? []).find((x) => x.id === id)?.name ?? '?';

  // Budgets, die im Dezember gelten, im Januar aber nicht mehr – ohne Nachfolger für Kategorie und Konto
  const budgets = daten.budgets ?? [];
  const endend = budgets.filter((b) => deckt(b, dezember) && !deckt(b, januar)
    && !budgets.some((n) => n.id !== b.id && n.kategorieId === b.kategorieId && n.kontoId === b.kontoId && deckt(n, januar)));

  // Laufende Verträge, deren Kündigungsfrist bis Ende März des neuen Jahres abläuft
  const bisMaerz = `${neuesJahr}-03-31`;
  const fristen = (daten.vertraege ?? [])
    .map((v) => ({ v, s: vertragsStand(v, heute) }))
    .filter(({ s }) => s.status === 'laufend' && s.kuendigenBis && s.kuendigenBis >= heute && s.kuendigenBis <= bisMaerz)
    .sort((a, b) => a.s.kuendigenBis.localeCompare(b.s.kuendigenBis));
  const datum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;

  // Archiv: ein abgeschlossenes Jahr mit Buchungen, das archiviert werden kann (wie D185)
  const archiv = naechstesArchivJahr({ buchungen: daten.buchungen ?? [] }, heute);
  const archivOffen = archiv && archiv.anzahl > 0 ? archiv : null;

  return mitHaken([
    {
      id: 'budgets', titel: `Budgets für ${neuesJahr}`, ok: endend.length === 0,
      text: endend.length ? `Endet mit ${altesJahr}: ${endend.map((b) => `${name(daten.kategorien, b.kategorieId)} (${name(daten.konten, b.kontoId)})`).join(', ')}` : '',
    },
    {
      id: 'vertraege', titel: 'Kündigungsfristen bis Ende März', ok: fristen.length === 0,
      text: fristen.length ? fristen.map(({ v, s }) => `${v.name} bis ${datum(s.kuendigenBis)}`).join(', ') : '',
    },
    {
      id: 'preise', titel: `Preisänderungen ab Januar ${neuesJahr} eingetragen`, ok: false, // nur von Hand
      text: 'z. B. neue Beiträge, Abos oder Abschläge bei den wiederkehrenden Buchungen',
    },
    {
      id: 'archiv', titel: 'Abgeschlossenes Jahr archiviert', ok: !archivOffen,
      text: archivOffen ? `${archivOffen.jahr} kann archiviert werden${archivOffen.hindernis ? ` – ${archivOffen.hindernis}` : ''}` : '',
    },
    {
      id: 'sicherung', titel: 'Jahres-Sicherungsdatei heruntergeladen', ok: false, // nur von Hand
      text: '„Kompletter Datenstand (JSON)“ unter Daten & Sicherheit',
    },
  ], haken);
}
