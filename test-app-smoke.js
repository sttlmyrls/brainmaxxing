/* Headless-Boot-Smoke: prüft, dass app.js ohne DOM-Crash bootet und korrekt rendert.
   Datum-unabhängig: der Tutor-Plan wird live aus plan.js gelesen (täglicher Cron-Lauf). */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let fails = 0;
function check(cond, msg) {
  if (cond) console.log('  ✓ ' + msg);
  else { console.error('  ✗ FEHLER: ' + msg); fails++; }
}

function pad(n) { return String(n).padStart(2, '0'); }
const todayStr = (() => {
  const d = new Date();
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
})();

/* Heutigen Tutor-Plan aus plan.js extrahieren (unabhängig vom Boot-Vorgang) */
function readTutorPlanToday() {
  const w = {};
  try {
    vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'plan.js'), 'utf8'), { window: w }, { filename: 'plan.js' });
    return w.TUTOR_PLAN && w.TUTOR_PLAN[todayStr];
  } catch (e) { return null; }
}

/* --- DOM-Stubs --- */
function makeEl() {
  const el = {
    _innerHTML: '',
    textContent: '',
    value: '',
    style: {},
    classList: { add() {}, remove() {} },
    setAttribute() {},
    getAttribute() { return null; },
    addEventListener() {},
    appendChild() {},
    remove() {},
    focus() {},
    click() {},
    select() {},
    querySelector() { return makeEl(); },
    querySelectorAll() { return []; },
  };
  Object.defineProperty(el, 'innerHTML', {
    get() { return el._innerHTML; },
    set(v) { el._innerHTML = String(v); renderLog.push(String(v)); },
  });
  return el;
}

const renderLog = [];

/* boot(stateSeed, { tutorPlan: false }) lädt plan.js nicht → Offline-Fallback */
function boot(stateSeed, opts) {
  renderLog.length = 0;
  const elements = {};
  const store = {};
  if (stateSeed) store['brainmax_state_v1'] = JSON.stringify(stateSeed);

  const g = { setTimeout, clearTimeout, Date, JSON, Math };
  g.document = {
    getElementById(id) { if (!elements[id]) { elements[id] = makeEl(); elements[id].id = id; } return elements[id]; },
    querySelectorAll() { return []; },
    querySelector() { return makeEl(); },
    createElement() { return makeEl(); },
    body: { appendChild() {}, removeChild() {} },
  };
  g.window = g;
  g.localStorage = {
    getItem(k) { return store[k] === undefined ? null : store[k]; },
    setItem(k, v) { store[k] = String(v); },
  };
  g.location = { reload() {} };
  g.URL = { createObjectURL() { return 'blob:x'; }, revokeObjectURL() {} };
  g.Blob = function () {};
  Object.assign(global, {
    document: g.document, window: g, localStorage: g.localStorage,
    location: g.location, URL: g.URL, Blob: g.Blob,
  });
  global.BrainmaxEngine = require('./engine.js');
  global.Motion = require('./motion.js');
  /* Ladeordnung wie im Browser: engine → plan (falls aktiv) → motion → app */
  if (!opts || opts.tutorPlan !== false) {
    vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'plan.js'), 'utf8'), { filename: 'plan.js' });
  }
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'motion.js'), 'utf8'), { filename: 'motion.js' });
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8'), { filename: 'app.js' });
  return { elements, store };
}

console.log('Boot A — frischer Zustand (Onboarding erscheint):');
const A = boot(null);
check(renderLog.some(h => h.includes('Deine Lernfelder')), 'Onboarding-Modal wird gerendert');
check(!!A.store['brainmax_state_v1'], 'Zustand wird in localStorage persistiert');

console.log('Boot B — onboarded, Tutor-Plan für heute (' + todayStr + '):');
const tp = readTutorPlanToday();
check(!!tp, 'plan.js hat einen Eintrag für heute');
const B = boot({ fields: ['Spanisch', 'Gitarre'], onboarded: true, days: {} });
const htmlB = renderLog.join('\n');
if (tp) {
  const greetSnippet = tp.greeting.split('—')[0].trim();
  check(htmlB.includes(greetSnippet), 'Tutor-Briefing (Gruß) erscheint');
  check(htmlB.includes(tp.tasks[0].title), 'Erste Aufgabe aus plan.js erscheint');
  check(htmlB.includes(tp.tasks[tp.tasks.length - 1].title), 'Letzte Aufgabe aus plan.js erscheint');
  check(htmlB.includes(tp.reflection), 'Abendreflexion aus plan.js erscheint');
}
check(htmlB.includes('Vom Tutor'), 'Badge "Vom Tutor" sichtbar');
check(htmlB.includes('class="caption"'), 'Aufgaben-Caption gerendert (Prinzip · Minuten)');
check(!htmlB.includes('{field}'), 'kein Platzhalter im gerenderten HTML');
check(!htmlB.includes('undefined'), 'kein "undefined" im gerenderten HTML');
const parsedB = JSON.parse(B.store['brainmax_state_v1']);
check(parsedB.days[todayStr] && parsedB.days[todayStr].plan.source === 'tutor', 'Tagesplan wird eingefroren (source=tutor)');
if (tp) check(parsedB.days[todayStr].plan.tasks.length === tp.tasks.length, 'alle Aufgaben im gespeicherten Plan');

console.log('Boot C — ohne Tutor-Eintrag (Offline-Fallback):');
const C = boot({ fields: [], onboarded: true, days: {} }, { tutorPlan: false });
const htmlC = renderLog.join('\n');
check(htmlC.includes('Standard-Plan'), 'Fallback auf Standard-Plan klappt');
check(htmlC.includes('Tauschen'), 'Engine-Plan bietet Tauschen-Button');
check(htmlC.includes('Min</div>'), 'Minuten in der Caption');
const parsedC = JSON.parse(C.store['brainmax_state_v1']);
check(parsedC.days[todayStr] && parsedC.days[todayStr].plan.source === 'engine', 'Fallback-Plan wird als engine gespeichert');
check(parsedC.days[todayStr].plan.tasks.length === 3, 'Fallback: Haupt + 2 Mikros');

if (fails > 0) { console.error(`\n${fails} TEST(S) FEHLGESCHLAGEN`); process.exit(1); }
console.log('\nApp-Boot-Smoke bestanden ✅');
