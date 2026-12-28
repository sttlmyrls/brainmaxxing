/* Engine-Smoke-Test: node test-engine.js */
'use strict';
const E = require('./engine.js');

let fails = 0;
function check(cond, msg) {
  if (cond) console.log('  ✓ ' + msg);
  else { console.error('  ✗ FEHLER: ' + msg); fails++; }
}

function shift(iso, delta) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}

console.log('Level-Logik:');
[[0, 1], [6, 1], [7, 2], [13, 2], [14, 3], [27, 3], [28, 4], [100, 4]].forEach(([t, l]) => {
  check(E.levelFor(t).level === l, `levelFor(${t}) = ${E.levelFor(t).level} (erwartet ${l})`);
});

console.log('30 Tage generieren (ohne Lernfelder, Level steigt mit):');
const start = '2026-12-28';
const seenMainIds = new Set();
let totalMinutesMax = 0;
for (let i = 0; i < 30; i++) {
  const iso = shift(start, i);
  const done = Math.floor(i / 4);
  const plan = E.getDayPlan(iso, { totalDaysDone: done, fields: [] });
  check(!!plan.main && !!plan.main.title && !!plan.main.desc, `${iso}: Haupt-Aufgabe vollständig`);
  check(plan.main.desc.indexOf('{field}') === -1, `${iso}: kein {field}-Platzhalter übrig`);
  check(plan.micros.length === 2, `${iso}: 2 Mikro-Aufgaben`);
  const principles = [plan.main.principle, plan.micros[0].principle, plan.micros[1].principle];
  check(new Set(principles).size === 3, `${iso}: 3 verschiedene Prinzipien (${principles.join(',')})`);
  check(!!plan.reflection && !!plan.reflection.prompt, `${iso}: Reflexion vorhanden`);
  const wd = new Date(iso + 'T12:00:00').getDay();
  const expected = { 0: 8, 1: 1, 2: 3, 3: 4, 4: 5, 5: 2, 6: 7 }[wd];
  check(plan.main.principle === expected, `${iso}: Wochenrotation stimmt (Wochentag ${wd} → P${expected})`);
  if (wd === 0) check(plan.main.templateId === 'p8-review', `${iso}: Sonntag = Weekly Review`);
  seenMainIds.add(plan.main.templateId);
  const mins = plan.main.minutes + plan.micros.reduce((a, m) => a + m.minutes, 0);
  if (mins > totalMinutesMax) totalMinutesMax = mins;
  // Level-Anstieg über die Zeit prüfen: Level-4-Tag hat >= Level-1-Tag Minuten im selben Template
  if (i === 0) {
    const p1 = E.getDayPlan(iso, { totalDaysDone: 0, fields: [] });
    const p28 = E.getDayPlan(iso, { totalDaysDone: 28, fields: [] });
    check(p28.main.minutes >= p1.main.minutes, 'Steigende Schwierigkeit: Level 4 ≥ Level 1');
    check(p28.level.name === 'Unchained', 'Level-Objekt im Plan korrekt');
  }
}
console.log('  → verschiedene Haupt-Templates gesehen: ' + seenMainIds.size);
console.log('  → maximale Tageslast: ' + totalMinutesMax + ' Min');

console.log('Determinismus:');
const a = JSON.stringify(E.getDayPlan('2027-03-15', { totalDaysDone: 5, fields: ['Spanisch'] }));
const b = JSON.stringify(E.getDayPlan('2027-03-15', { totalDaysDone: 5, fields: ['Spanisch'] }));
check(a === b, 'Gleicher Tag + Level => identischer Plan');

console.log('Lernfelder fließen ein (an Lern-/Anfänger-Tagen):');
const withField = E.getDayPlan('2027-03-15', { totalDaysDone: 0, fields: ['Spanisch', 'Gitarre'] });
check(withField.main.desc.includes('Spanisch') || withField.main.desc.includes('Gitarre'),
  'Lernfeld taucht in der Haupt-Aufgabe auf (Montag = Lernblock)');

console.log('Level-4-Tageslast bleibt im Budget (<= 45 Min):');
for (const d of ['2027-03-15', '2027-03-16', '2027-03-17', '2027-03-18', '2027-03-19', '2027-03-20', '2027-03-21']) {
  const p = E.getDayPlan(d, { totalDaysDone: 28, fields: [] });
  const load = p.main.minutes + p.micros.reduce((a, m) => a + m.minutes, 0);
  check(load <= 45, `${d} (Level 4): ${load} Min Gesamtlast`);
}

console.log('Tausch-Funktion:');
const day = '2027-03-16';
const opts = { totalDaysDone: 2, fields: ['Spanisch'] };
const plan = E.getDayPlan(day, opts);
const swapped = E.swapMain(day, opts, plan.main.variant);
check(!!swapped && !!swapped.title && !!swapped.desc, 'Tausch liefert gültige Aufgabe');
check(swapped.templateId !== plan.main.templateId || swapped.variant !== plan.main.variant,
  'Tausch ergibt andere Variante');
check(swapped.desc.indexOf('{field}') === -1, 'Tausch: kein Platzhalter übrig');
let cur = swapped;
const variants = swapped.variants || plan.main.variants;
for (let k = 1; k < variants; k++) cur = E.swapMain(day, opts, cur.variant);
check(cur.variant === plan.main.variant && cur.templateId === plan.main.templateId,
  `Rundtauschen über ${variants} Varianten kommt zur Start-Variante zurück`);

console.log('Jahreswechsel & Sonntag:');
check(E.getDayPlan('2027-01-03', { totalDaysDone: 0 }).main.principle === 8, '2027-01-03 ist Sonntag → P8');

if (fails > 0) { console.error(`\n${fails} TEST(S) FEHLGESCHLAGEN`); process.exit(1); }
console.log('\nAlle Engine-Tests bestanden ✅');
