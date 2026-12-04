// D263: aufgeteilte Buchungen in Listen – eine Zeile mit Gesamtbetrag, ✂ klappt die Teile auf.
// Erwartet einen Eintrag aus zusammenfassen() (buchungen.js): Hauptteil mit Summe und teile = [Datensätze].

import { h } from '../dom.js';
import { formatEuro } from '../format.js';

const istAufgeteilt = (b) => (b.teile?.length ?? 0) > 1;

/** Kategorietext: „Lebensmittel + Drogerie“ (Unterkategorien), sonst null */
export function teileKategorien(b, katName) {
  if (!istAufgeteilt(b)) return null;
  return b.teile.map((t) => katName.get(t.kategorieId)?.name ?? '?').join(' + ');
}

/** Liste der Teile (zu Beginn zugeklappt) – gehört als letztes Kind ins li der Zeile */
export function teileListe(b, katName) {
  if (!istAufgeteilt(b)) return null;
  return h('ul', { class: 'teile-auf', hidden: true }, b.teile.map((t) => {
    const unter = katName.get(t.kategorieId);
    const haupt = unter && katName.get(unter.elternId);
    return h('li', {},
      h('span', {}, [haupt?.name, unter?.name ?? 'Unbekannte Kategorie'].filter(Boolean).join(' › ')),
      h('span', { class: 'betrag' }, formatEuro(-t.betragCent)));
  }));
}

/** ✂-Marke in der Zeile: antippen klappt die Teile auf und zu (öffnet nicht den Dialog) */
export function teileMarke(b) {
  if (!istAufgeteilt(b)) return null;
  const umschalten = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const liste = e.currentTarget.closest('li')?.querySelector(':scope > .teile-auf');
    if (!liste) return;
    liste.hidden = !liste.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!liste.hidden));
  };
  return h('span', {
    class: 'teile-marke', role: 'button', tabindex: '0', 'aria-expanded': 'false',
    title: `Aufgeteilt in ${b.teile.length} Kategorien – antippen zeigt die Teile`,
    onclick: umschalten,
    onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') umschalten(e); },
  }, `✂ ${b.teile.length}`);
}
