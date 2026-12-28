/*
 * Brainmaxxing — Tagesbriefings vom Tutor.
 * Format (bitte exakt beibehalten):
 *   window.TUTOR_PLAN['YYYY-MM-DD'] = {
 *     greeting: 'kurzer Gruß / Stand / Motivation',
 *     tasks: [{ id: '…', principle: 1-8, minutes: n, title: '…', desc: '…' }],
 *     reflection: 'Reflexionsfrage als String'
 *   };
 * Prinzip-Nummern: 1 Lernblock · 2 Anfänger-Stolz · 3 Frosch & Kälte · 4 Autopilot-Aus
 *                  5 Optimismus-Hack · 6 Hard Mode · 7 Muster-Kammerjäger · 8 Anti-Entropie
 * Beim täglichen Update: Eintrag für heute setzen, die letzten 14 Tage behalten, ältere löschen.
 */
window.TUTOR_PLAN = {
  '2026-12-28': {
    greeting: 'Tag 1 — willkommen im Programm. Ab morgen kriegst du dein Briefing um 07:00; heute Abend starten wir direkt: eine Haupt-Aufgabe, zwei Mikros, eine Reflexion. Gut 30 Minuten. Wenn du fertig bist: "Status kopieren" drücken und mir im Chat pasten, dann kriegst du Feedback.',
    tasks: [
      {
        id: 't1-lernblock',
        principle: 1,
        minutes: 20,
        title: 'Lernblock mit aktivem Abruf — Tag 1',
        desc: 'Wähl EIN Thema, das dich gerade reizt (am besten: trag es unter ⚙️ als Lernfeld ein). Lerne 15 Minuten, dann 5 Minuten Pause — dann ALLES aus dem Kopf aufschreiben, ohne in die Notizen zu schauen. Was fehlt, ist automatisch dein Lernplan für morgen.'
      },
      {
        id: 't1-entropie',
        principle: 8,
        minutes: 5,
        title: '5-Min-Fix: Startplatz räumen',
        desc: 'Repariere oder räum EINE kleine Sache, die du normalerweise ignorierst. Bonus: mach den Fix genau dort, wo du gleich lernen wirst — aufgeräumter Platz, aufgeräumter Kopf.'
      },
      {
        id: 't1-frosch',
        principle: 3,
        minutes: 5,
        title: '2-Minuten-Frosch',
        desc: 'Die eine Sache, die du seit Tagen vor dir herschiebst: 2 Minuten lang anfangen. JETZT, ohne Plan und ohne Kalender. Nach 2 Minuten darfst du aufhören — darfst, nicht musst.'
      }
    ],
    reflection: 'Ein Satz: Warum machst du das hier eigentlich?'
  }
};
