// Startpunkt der App: Datenbank vorbereiten, Tabs umschalten, Hell/Dunkel.

import { initialisiere } from './db.js';
import { h } from './dom.js';
import { toast, richteErklaerungenEin, neuerEinstieg } from './ui.js';
import { zeigeAnnahmen } from './views/annahmen.js';
import { zeigeBuchungen } from './views/alle-buchungen.js';
import { zeigeProjekte } from './views/projekte.js';
import { zeigeUebersicht } from './views/uebersicht.js';
import { zeigeStammdaten } from './views/stammdaten.js';
import { oeffneBuchungsdialog } from './views/buchung-dialog.js';
import { richteSyncEin } from './views/sync-dialoge.js';
import { richteSperreEin } from './views/sperre-ui.js';
import { oeffneSuche } from './views/suche.js';

const TABS = {
  uebersicht: { titel: 'Übersicht', zeige: zeigeUebersicht },
  buchungen: { titel: 'Auswertungen', zeige: zeigeBuchungen }, // D240: vorher „Alle Buchungen“
  projekte: { titel: 'Projekte', zeige: zeigeProjekte },
  annahmen: { titel: 'Annahmen', zeige: zeigeAnnahmen },
  stammdaten: { titel: 'Stammdaten', zeige: zeigeStammdaten },
};

const inhalt = document.getElementById('inhalt');

function aktuellerTab() {
  const name = location.hash.slice(1);
  return TABS[name] ? name : 'uebersicht';
}

let letzterTab = null;
async function zeigeTab({ nachOben = true } = {}) {
  const name = aktuellerTab();
  // D266: neuer Einstieg in einen Tab → erster Umschalter (nicht beim Neuzeichnen nach dem Speichern)
  if (name !== letzterTab) neuerEinstieg();
  letzterTab = name;
  document.querySelectorAll('.kopf [data-tab]').forEach((a) => {
    if (a.dataset.tab === name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = `${TABS[name].titel} – Finanzen`;
  document.querySelector('.kopf-titel').textContent = TABS[name].titel; // D289: am Handy statt des App-Namens
  try {
    await TABS[name].zeige(inhalt);
  } catch (err) {
    zeigeFehler(err);
  }
  if (nachOben) window.scrollTo(0, 0);
}

function zeigeFehler(err) {
  console.error(err);
  inhalt.replaceChildren(
    h('div', { class: 'fehlerkarte', role: 'alert' },
      h('strong', {}, 'Es ist ein Fehler aufgetreten. '),
      err?.message ?? String(err)),
  );
}

/* ---------- Hell / Dunkel ---------- */

const themeKnopf = document.getElementById('theme-umschalter');

function setzeTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem('finanzapp-theme', theme); } catch { /* privater Modus */ }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dunkel' ? '#0e1013' : '#f5f6f8');
  beschrifteThemeKnopf();
}

function beschrifteThemeKnopf() {
  const dunkel = document.documentElement.getAttribute('data-theme') === 'dunkel';
  const text = dunkel ? 'Zum hellen Modus wechseln' : 'Zum dunklen Modus wechseln';
  themeKnopf.setAttribute('aria-label', text);
  themeKnopf.title = text;
}

themeKnopf.addEventListener('click', () => {
  const dunkel = document.documentElement.getAttribute('data-theme') === 'dunkel';
  setzeTheme(dunkel ? 'hell' : 'dunkel');
});
beschrifteThemeKnopf();

/* ---------- Start ---------- */

/** D193: Höhe der Kopfzeile als CSS-Variable – darunter bleiben Untertabs und Tabellenköpfe fixiert.
 *  D289: Am PC steht das Menü links, dann bleiben sie ganz oben stehen (0 px). */
function merkeKopfHoehe() {
  const kopf = document.querySelector('.kopf');
  if (!kopf) return;
  const seitlich = window.matchMedia('(min-width: 1024px)');
  const setze = () => document.documentElement.style.setProperty('--kopf-hoehe', seitlich.matches ? '0px' : `${Math.round(kopf.getBoundingClientRect().height)}px`);
  setze();
  seitlich.addEventListener('change', setze);
  if ('ResizeObserver' in window) new ResizeObserver(setze).observe(kopf);
}

async function start() {
  merkeKopfHoehe();
  try {
    await initialisiere();
  } catch (err) {
    zeigeFehler(err);
    return;
  }
  // App-Login (D83): erst nach dem Anmelden (beim ersten Mal: Passwort festlegen) etwas anzeigen
  await richteSperreEin();
  window.addEventListener('hashchange', () => zeigeTab());
  richteErklaerungenEin(inhalt); // lange Erklärtexte hinter „ⓘ“ (D109)
  // Nach dem Speichern irgendwo: aktuellen Tab neu zeichnen, Scrollposition behalten
  window.addEventListener('daten-geaendert', () => zeigeTab({ nachOben: false }));
  document.getElementById('neue-buchung').addEventListener('click', () => {
    oeffneBuchungsdialog().catch(zeigeFehler);
  });
  // D146: Suche über alles (Lupe oben); Strg+K bzw. „/“ öffnet sie am PC ebenfalls
  const sucheKnopf = document.getElementById('suche-knopf');
  sucheKnopf.addEventListener('click', () => oeffneSuche().catch(zeigeFehler));
  document.addEventListener('keydown', (e) => {
    const imFeld = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '') || document.querySelector('dialog[open]');
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !imFeld)) {
      if (document.querySelector('dialog[open]')) return;
      e.preventDefault();
      oeffneSuche().catch(zeigeFehler);
    }
  });
  await zeigeTab();
  // Etappe 6: Abgleich mit Google Drive (Statusanzeige oben rechts)
  richteSyncEin();
  startAktion().catch(zeigeFehler);
}

/**
 * Start über einen Kurzbefehl am App-Symbol (D105: ?neu=ausgabe|einnahme|beleg) oder über
 * "Teilen an Finanzen" (D106: ?geteilt=1). Erst nach dem Anmelden. Die Adresse wird danach
 * bereinigt, damit ein Neuladen den Dialog nicht noch einmal öffnet.
 */
async function startAktion() {
  const params = new URLSearchParams(location.search);
  const neu = params.get('neu');
  const geteilt = params.has('geteilt');
  if (!neu && !geteilt) return;
  history.replaceState(null, '', location.pathname + location.hash);
  if (geteilt) {
    const dateien = await holeGeteilteDateien();
    await oeffneBuchungsdialog(null, { art: 'ausgabe', dateien, titel: 'Neue Buchung mit Beleg' });
    if (!dateien.length) toast('Die geteilte Datei konnte nicht gelesen werden. Bitte über „+ Datei wählen“ anhängen.');
  } else if (neu === 'ausgabe' || neu === 'einnahme') {
    await oeffneBuchungsdialog(null, { art: neu });
  } else if (neu === 'beleg') {
    await oeffneBuchungsdialog(null, { art: 'ausgabe', belegZuerst: true, titel: 'Neue Buchung mit Belegfoto' });
  }
}

/** Geteilte Dateien aus dem Zwischenspeicher des Service Workers holen und dort löschen */
async function holeGeteilteDateien() {
  if (!('caches' in window)) return [];
  const speicher = await caches.open('finanzapp-geteilt');
  const dateien = [];
  for (const anfrage of await speicher.keys()) {
    const antwort = await speicher.match(anfrage);
    const blob = await antwort.blob();
    const name = decodeURIComponent(antwort.headers.get('X-Dateiname') ?? 'Beleg');
    dateien.push(new File([blob], name, { type: blob.type }));
    await speicher.delete(anfrage);
  }
  return dateien;
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('Service Worker nicht registriert:', err));
}

start();
