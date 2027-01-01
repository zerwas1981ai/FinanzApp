// Wiederverwendbare Bausteine der Oberfläche: Dialog, Rückfrage, Meldung, Formularfelder.

import { h } from './dom.js';
import { kontoFarbe } from './farben.js';

let feldZaehler = 0;
let toastTimer = null;

/** Kurze Meldung unten am Bildschirm, verschwindet von selbst */
export function toast(text, { aktion = null, beiAktion = null } = {}) {
  const el = document.getElementById('toast');
  if (!el) return;
  // D176: optional ein Knopf in der Meldung (z. B. „Rückgängig“) – dann bleibt sie länger stehen
  const ausblenden = () => el.classList.remove('sichtbar', 'mit-aktion');
  el.replaceChildren(text, aktion ? h('button', {
    type: 'button', class: 'toast-aktion',
    onclick: async () => { ausblenden(); await beiAktion?.(); },
  }, aktion) : '');
  el.classList.add('sichtbar');
  el.classList.toggle('mit-aktion', Boolean(aktion));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(ausblenden, aktion ? 7000 : 2600);
}

/**
 * Öffnet einen Dialog mit Formular.
 * onSpeichern darf einen Fehler werfen – dessen Text erscheint dann im Dialog,
 * und der Dialog bleibt offen.
 */
/**
 * D176: Zurück-Taste am Handy. Jeder geöffnete Dialog legt einen Eintrag in den Browser-Verlauf; „Zurück“
 * schließt dann den obersten Dialog. Wird der Dialog normal geschlossen, nimmt die App den Eintrag wieder
 * heraus (und überspringt das dadurch ausgelöste „Zurück“-Ereignis).
 */
const offeneDialoge = [];
let zurueckIgnorieren = 0;
function merkeFuerZurueck(dlg) {
  offeneDialoge.push(dlg);
  try { history.pushState({ finanzDialog: true }, ''); } catch { /* z. B. eingebettete Vorschau */ }
  dlg.addEventListener('close', () => {
    const i = offeneDialoge.indexOf(dlg);
    if (i >= 0) offeneDialoge.splice(i, 1);
    if (dlg.dataset.perZurueck) return; // der Verlaufseintrag ist durch „Zurück“ schon weg
    zurueckIgnorieren++;
    history.back();
  });
}
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (zurueckIgnorieren > 0) { zurueckIgnorieren--; return; }
    const oben = offeneDialoge.at(-1);
    if (oben) { oben.dataset.perZurueck = '1'; oben.close(); }
  });
}

export function dialog({ titel, inhalt, speichernText = 'Speichern', gefahr = false, onSpeichern, abbrechenText = 'Abbrechen', zusatz = null }) {
  const fehler = h('p', { class: 'dialog-fehler', role: 'alert' });
  const speichern = h('button', { type: 'submit', class: 'knopf ' + (gefahr ? 'knopf-gefahr-voll' : 'knopf-primaer') }, speichernText);
  const abbrechen = abbrechenText && h('button', { type: 'button', class: 'knopf' }, abbrechenText);
  // Optionaler Zusatzknopf links (z. B. "In den Papierkorb"). zusatz.onclick erhält den Dialog.
  const zusatzKnopf = zusatz ? h('button', { type: 'button', class: `knopf ${zusatz.variante ?? ''} dialog-zusatz` }, zusatz.text) : null; // D190: auch bei zusatz = false
  const form = h('form', { class: 'dialog-form', novalidate: true },
    h('h2', { class: 'dialog-titel' }, titel),
    h('div', { class: 'dialog-inhalt' }, inhalt),
    fehler,
    h('div', { class: 'dialog-fuss' }, zusatzKnopf, abbrechen, speichern),
  );
  const dlg = h('dialog', { class: 'dialog', 'aria-label': titel }, form);

  abbrechen?.addEventListener('click', () => dlg.close());
  zusatzKnopf?.addEventListener('click', async () => {
    try {
      await zusatz.onclick(dlg);
    } catch (err) {
      fehler.textContent = err?.message ?? String(err);
    }
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    fehler.textContent = '';
    speichern.disabled = true;
    try {
      await onSpeichern?.();
      dlg.close();
    } catch (err) {
      fehler.textContent = err?.message ?? String(err);
    } finally {
      speichern.disabled = false;
    }
  });
  dlg.addEventListener('close', () => dlg.remove());

  document.body.append(dlg);
  dlg.showModal();
  merkeFuerZurueck(dlg); // D176: Zurück-Taste (Android) schließt den Dialog statt die App zu verlassen
  (dlg.querySelector('[autofocus]') ?? dlg.querySelector('input, select') ?? speichern).focus();
  return dlg;
}

/** Reine Information mit nur einem OK-Knopf */
export function hinweis({ titel, text }) {
  return new Promise((resolve) => {
    const dlg = dialog({
      titel,
      inhalt: (Array.isArray(text) ? text : [text]).map((t) => (t instanceof Node ? t : h('p', {}, t))),
      speichernText: 'OK',
      abbrechenText: null,
    });
    dlg.addEventListener('close', () => resolve());
  });
}

/** Datei zum Speichern anbieten (Export) */
export function herunterladen(inhalt, name, typ) {
  const url = URL.createObjectURL(inhalt instanceof Blob ? inhalt : new Blob([inhalt], { type: typ }));
  const a = h('a', { href: url, download: name, hidden: true });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

/** Meldet der App, dass sich Daten geändert haben → aktueller Tab zeichnet sich neu */
export function datenGeaendert() {
  window.dispatchEvent(new Event('daten-geaendert'));
}

/** Kleines Gedächtnis pro Gerät (z. B. zuletzt benutztes Konto). Fehler werden ignoriert. */
export const geraet = {
  lies(schluessel) {
    try { return localStorage.getItem(`finanzapp-${schluessel}`); } catch { return null; }
  },
  schreib(schluessel, wert) {
    try { localStorage.setItem(`finanzapp-${schluessel}`, wert); } catch { /* egal */ }
  },
};

/** Ja/Nein-Rückfrage. Liefert true, wenn bestätigt. */
export function frage({ titel, text, jaText = 'OK', gefahr = false }) {
  return new Promise((resolve) => {
    let bestaetigt = false;
    const dlg = dialog({
      titel,
      inhalt: (Array.isArray(text) ? text : [text]).map((t) => h('p', {}, t)),
      speichernText: jaText,
      gefahr,
      onSpeichern: () => { bestaetigt = true; },
    });
    dlg.addEventListener('close', () => resolve(bestaetigt));
  });
}

/** Textfeld mit Beschriftung und optionalem Hilfetext */
export function eingabe({ label, hilfe, ...attribute }) {
  const id = `feld-${++feldZaehler}`;
  const input = h('input', { id, type: 'text', autocomplete: 'off', ...attribute });
  const feld = h('div', { class: 'feld' },
    h('label', { for: id }, label),
    input,
    hilfe && h('small', { class: 'feld-hilfe' }, hilfe),
  );
  return { feld, input };
}

/** Auswahlliste. optionen = [{ wert, text }] */
export function auswahl({ label, optionen, wert, hilfe }) {
  const id = `feld-${++feldZaehler}`;
  const select = h('select', { id }, optionen.map((o) => h('option', { value: o.wert }, o.text)));
  if (wert !== undefined) select.value = wert;
  const feld = h('div', { class: 'feld' },
    h('label', { for: id }, label),
    select,
    hilfe && h('small', { class: 'feld-hilfe' }, hilfe),
  );
  return { feld, select };
}

/** Gruppe von Optionsknöpfen. Liefert { feld, wert() } */
export function optionsGruppe({ label, optionen, wert }) {
  const name = `gruppe-${++feldZaehler}`;
  const feld = h('fieldset', { class: 'feld' },
    h('legend', {}, label),
    h('div', { class: 'optionen' }, optionen.map((o) =>
      h('label', { class: 'option' },
        h('input', { type: 'radio', name, value: o.wert, checked: o.wert === wert }),
        o.text))),
  );
  return { feld, wert: () => feld.querySelector('input:checked')?.value ?? null };
}

/** Kleiner Knopf für Aktionen in Listen */
export function knopf(text, onclick, variante = '') {
  return h('button', { type: 'button', class: `knopf knopf-klein ${variante}`.trim(), onclick }, text);
}

/**
 * Erklärtexte hinter „ⓘ“ (D109): Absätze mit der Klasse "erklaerung" sind eingeklappt. Ein kleiner
 * ⓘ-Knopf an der zugehörigen Überschrift (die nächste davor) blendet sie ein und aus. Ein Beobachter
 * erledigt das auch für Bereiche, die sich später neu zeichnen. Was aufgeklappt ist, bleibt so,
 * solange die App offen ist.
 */
const offeneErklaerungen = new Set();

function ueberschriftVor(el, wurzel) {
  for (let x = el; x && x !== wurzel; x = x.parentElement) {
    for (let s = x.previousElementSibling; s; s = s.previousElementSibling) {
      const kopf = s.matches('h1, h2, h3') ? s : s.querySelector('h1, h2, h3');
      if (kopf) return kopf;
    }
  }
  return null;
}

function bereiteErklaerungVor(p, wurzel) {
  p.dataset.bereit = '1';
  const kopf = ueberschriftVor(p, wurzel);
  if (!kopf) return; // ohne Überschrift bleibt der Text sichtbar
  const schluessel = `${kopf.textContent.trim()}|${p.textContent.slice(0, 40)}`;
  let knopf = kopf.querySelector('.info-knopf');
  if (!knopf) {
    knopf = h('button', { type: 'button', class: 'info-knopf', 'aria-expanded': 'false', title: 'Erklärung anzeigen', 'aria-label': 'Erklärung anzeigen' }, 'ⓘ');
    knopf.erklaerungen = [];
    knopf.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const auf = knopf.getAttribute('aria-expanded') !== 'true';
      knopf.setAttribute('aria-expanded', String(auf));
      // D154: steht das ⓘ in einer eingeklappten Klappzeile, den Bereich dabei aufklappen
      const klapp = knopf.closest('summary')?.parentElement;
      if (auf && klapp?.tagName === 'DETAILS' && !klapp.open) klapp.open = true;
      for (const { absatz, key } of knopf.erklaerungen) {
        absatz.hidden = !auf;
        if (auf) offeneErklaerungen.add(key); else offeneErklaerungen.delete(key);
      }
    });
    kopf.append(' ', knopf);
  }
  knopf.erklaerungen.push({ absatz: p, key: schluessel });
  const auf = offeneErklaerungen.has(schluessel);
  p.hidden = !auf;
  if (auf) knopf.setAttribute('aria-expanded', 'true');
}

export function richteErklaerungenEin(wurzel) {
  const bearbeite = () => wurzel.querySelectorAll('p.erklaerung:not([data-bereit])').forEach((p) => bereiteErklaerungVor(p, wurzel));
  new MutationObserver(bearbeite).observe(wurzel, { childList: true, subtree: true });
  bearbeite();
}

/**
 * Einklappbarer Bereich (D112): Kopfzeile mit ▸, Titel und rechts einem Wert; Inhalt erst nach Antippen.
 * offen: Startzustand; beiWechsel(offen) merkt sich den Zustand (z. B. solange die App offen ist).
 */
/** unter (D288): zweite, kleinere Zeile unter dem Titel */
export function klappBereich({ klasse = '', titel, unter = null, zusatz = null, rechts = null, offen = false, beiWechsel = null }, ...inhalt) {
  const d = h('details', { class: `bereich klapp-bereich ${klasse}`.trim(), open: offen },
    h('summary', { class: 'klapp-kopf' },
      h('span', { class: 'klapp-titel' }, h('span', { class: 'klapp-text' }, titel, unter && h('span', { class: 'klapp-unter' }, unter)), zusatz),
      rechts && h('span', { class: 'klapp-wert' }, rechts)),
    h('div', { class: 'klapp-inhalt' }, ...inhalt));
  if (beiWechsel) d.addEventListener('toggle', () => beiWechsel(d.open));
  return d;
}

/**
 * D266: Gewählter Umschalter je Tab – nur solange man im Tab bleibt. Bei jedem neuen Einstieg in einen Tab
 * (Tab-Wechsel, App-Start) ist wieder der erste Umschalter offen; nach dem Speichern bleibt die Wahl.
 * Ein Sprung an eine bestimmte Stelle (z. B. „Zum Vertrag“) merkt sein Ziel mit `beimEinstieg` vor.
 */
const wahlen = new Map();
const vorgemerkt = new Map();
/** Beim Betreten eines Tabs aufrufen (app.js): alle Wahlen vergessen */
export function neuerEinstieg() { wahlen.clear(); }
/** Gewählter Umschalter (oder undefined = der erste) */
export function wahlVon(schluessel) {
  if (vorgemerkt.has(schluessel)) { wahlen.set(schluessel, vorgemerkt.get(schluessel)); vorgemerkt.delete(schluessel); }
  return wahlen.get(schluessel);
}
export function merkeWahl(schluessel, wert) { wahlen.set(schluessel, wert); }
/** Ziel für den nächsten Einstieg vormerken (vor dem Wechsel des Tabs aufrufen) */
export function beimEinstieg(schluessel, wert) { vorgemerkt.set(schluessel, wert); }

/**
 * D160: Umschalter-Leiste für die Bereiche eines Tabs (wie die Konto-Wahl in der Übersicht).
 * ansichten: [[schluessel, text, zahl?]]; die Wahl gilt, solange man im Tab bleibt (D266, vorher je Gerät gemerkt).
 * rechts: optionaler Knopf am rechten Rand; info: true = Platz für ein „ⓘ“ zur Seiten-Erklärung.
 * Liefert { aktuell, leiste(beiWahl) }.
 */
/**
 * D171: Seitlich scrollbare Leisten (Umschalter, Konten, Zeitraum …) behalten ihre Scrollposition, wenn der
 * Bereich nach einem Antippen neu gezeichnet wird – sie springen nicht mehr nach ganz links. Ohne gemerkte
 * Position (erstes Öffnen) wird der gewählte Eintrag sichtbar gemacht. Gilt, solange die App offen ist.
 */
const scrollPositionen = new Map();
export function merkeScroll(leiste, schluessel) {
  if (!leiste) return leiste;
  requestAnimationFrame(() => {
    if (scrollPositionen.has(schluessel)) leiste.scrollLeft = scrollPositionen.get(schluessel);
    else {
      const gewaehlt = leiste.querySelector('[aria-pressed="true"]');
      if (gewaehlt && gewaehlt.offsetLeft + gewaehlt.offsetWidth > leiste.clientWidth) {
        leiste.scrollLeft = gewaehlt.offsetLeft - leiste.offsetLeft - 16;
      }
    }
  });
  leiste.addEventListener('scroll', () => scrollPositionen.set(schluessel, leiste.scrollLeft), { passive: true });
  return leiste;
}

/** Langer Name am PC, Kurzform am Handy (für Umschalter) */
export const kurzLang = (lang, kurz) => [h('span', { class: 'nur-breit' }, lang), h('span', { class: 'nur-schmal' }, kurz)];

export function bereichsWahl(speicher, ansichten, standard = ansichten[0][0]) {
  const gemerkt = wahlVon(speicher);
  const aktuell = ansichten.some(([k]) => k === gemerkt) ? gemerkt : standard;
  return {
    aktuell,
    leiste(beiWahl, { rechts = null, info = false } = {}) {
      return h('div', { class: 'umschalter-zeile' },
        merkeScroll(h('div', { class: 'chips', role: 'group', 'aria-label': 'Bereich wählen' },
          ansichten.map(([k, text, zahl]) => h('button', {
            type: 'button',
            class: 'chip',
            'aria-pressed': String(k === aktuell),
            onclick: () => { merkeWahl(speicher, k); beiWahl(k); },
          }, text, zahl > 0 && h('span', { class: 'chip-zahl', 'aria-hidden': 'true' }, String(zahl))))), speicher), // D171
        // leere Überschrift: daran hängt richteErklaerungenEin das „ⓘ“ der Seiten-Erklärung (D109)
        info && h('h3', { class: 'umschalter-info', 'aria-label': 'Erklärung' }),
        rechts);
    },
  };
}

/** D214: dezente Marke „Auslage“ bzw. „Rückzahlung“ in Buchungslisten (sonst null) */
export function auslageMarke(b) {
  if (b.art === 'ausgabe' && b.auslage) {
    return h('span', { class: 'marke marke-vorgemerkt', title: 'Bekomme ich zurück – zählt nicht als Ausgabe' + (b.auslage.erledigtAm ? ' (abgeschlossen, Rest zählt)' : '') },
      b.auslage.erledigtAm ? 'Auslage ✓' : 'Auslage');
  }
  if (b.art === 'einnahme' && b.auslageId) return h('span', { class: 'marke marke-vorgemerkt', title: 'Rückzahlung einer Auslage – zählt nicht als Einnahme' }, 'Rückzahlung');
  return null;
}

/** D295: Kennzeichnung einer Sonderausgabe (oder null) */
export function sonderMarke(b) {
  return b.sonderausgabe ? h('span', { class: 'marke', title: 'Sonderausgabe – in den Auswertungen mit, ohne oder einzeln wählbar' }, 'Sonder') : null;
}

/** D155: kleiner Farbpunkt einer Kategorie (hex oder null = kein Punkt) */
export function katPunkt(hex, titel = null) {
  return hex ? h('span', { class: 'kat-punkt', style: `--kat-farbe:${hex}`, title: titel, 'aria-hidden': 'true' }) : null;
}

/**
 * D228: Kontoname als Etikett – mit Konto-Farbe ein abgerundeter, farbig gefüllter Rahmen, ohne Farbe nur der Text.
 * konto = Konto-Objekt (oder undefined → ersatz), text = abweichender Text (Standard: Kontoname).
 */
export function kontoEtikett(konto, { text = null, ersatz = '?' } = {}) {
  const name = text ?? konto?.name ?? ersatz;
  const f = kontoFarbe(konto);
  return f
    ? h('span', { class: 'konto-etikett', style: `--konto-farbe:${f.hex};--konto-schrift:${f.schrift}` }, name)
    : h('span', { class: 'konto-text' }, name);
}

/** D228: Teile (Texte oder Elemente) mit „ · “ verbinden; leere Teile fallen weg */
export function verbinde(teile, trenner = ' · ') {
  const ergebnis = [];
  for (const t of teile) {
    if (t === null || t === undefined || t === false || t === '' || (Array.isArray(t) && !t.length)) continue;
    if (ergebnis.length) ergebnis.push(trenner);
    ergebnis.push(t);
  }
  return ergebnis;
}

/** D228: reiner Text eines Inhalts (Text, Element oder Liste davon) – z. B. für title-Attribute */
export function alsText(inhalt) {
  return [inhalt].flat(Infinity).map((x) => (x instanceof Node ? x.textContent : x ?? '')).join('');
}

/** Ein-/Aus-Schalter (Checkbox mit Text) */
export function schalter(text, an, beiAenderung) {
  return h('label', { class: 'schalter' },
    h('input', { type: 'checkbox', checked: an, onchange: (e) => beiAenderung(e.target.checked) }),
    text);
}

/**
 * D200: Wischgeste (links/rechts) auf einem Element. beiWisch(+1) = nach links gewischt (weiter),
 * beiWisch(-1) = nach rechts (zurück). Ignoriert Gesten, die in Eingabefeldern, Dialogen oder
 * waagerecht scrollbaren Leisten beginnen, und alles, was eher senkrecht ist (normales Scrollen).
 */
export function wischGeste(el, beiWisch) {
  let start = null;
  const scrollbar = (ziel) => {
    for (let e = ziel; e && e !== el; e = e.parentElement) {
      if (e.scrollWidth > e.clientWidth + 2 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowX)) return true;
    }
    return false;
  };
  el.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    const ziel = e.target;
    start = e.touches.length === 1 && !ziel.closest('input, textarea, select, dialog, .chips, li[data-bid]') && !scrollbar(ziel)
      ? { x: t.clientX, y: t.clientY, zeit: Date.now() } : null;
  }, { passive: true });
  el.addEventListener('touchend', (e) => {
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const schnell = Date.now() - start.zeit < 700;
    start = null;
    if (schnell && Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) beiWisch(dx < 0 ? 1 : -1);
  }, { passive: true });
}
