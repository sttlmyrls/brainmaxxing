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
  },
  '2026-12-29': {
    greeting: 'Kein Vorwurf, wenn Tag 1 liegen blieb — der Streak startet heute. Dienstag bleibt Frosch-Tag, und der Lernblock von gestern kommt in der Kompakt-Version mit dazu. Drei Aufgaben, gut 35 Minuten. Abhaken, abends reflektieren, Status kopieren — mehr braucht Tag 1 nicht.',
    tasks: [
      {
        id: 'd2-frosch',
        principle: 3,
        minutes: 15,
        title: 'Friss den Frosch',
        desc: 'Die Aufgabe, die du heute am liebsten auf morgen schieben würdest: als ERSTES, 15-Minuten-Timebox. Kein Handy vorher, kein Postfach als Ausrede. Danach ein Satz: Was hat der Aufschub dich bisher gekostet?'
      },
      {
        id: 'd2-lernblock',
        principle: 1,
        minutes: 15,
        title: 'Lernblock-Kompakt',
        desc: 'Ein Thema, das dich gerade reizt: 10 Minuten lernen, dann 5 Minuten PAUSE — dann alles aus dem Kopf aufschreiben, ohne in die Notizen zu schauen. Was fehlt, ist automatisch dein Lernplan für morgen.'
      },
      {
        id: 'd2-hardmode',
        principle: 6,
        minutes: 5,
        title: 'Hard-Mode-Mikro',
        desc: 'Wähle heute 3x die unbequemere Option: Treppe statt Aufzug, stehen statt sitzen, Wasser statt Zucker — oder deine eigenen drei. Abends kurz prüfen: War es würdiger als es sich angefühlt hat?'
      }
    ],
    reflection: 'Was war heute die härteste Sache — und was genau hat sie dir gegeben?'
  },
  '2026-12-30': {
    greeting: 'Tag 3 — und heute machen wir es dir leicht: drei kurze Aufgaben, gut 20 Minuten. Mittwoch ist Autopilot-Aus-Tag: beobachten, benennen, Alternativen finden. Und wichtig: Falls gestern gelaufen ist, unten "Status kopieren" drücken und absenden — dann steht der Streak auf 1.',
    tasks: [
      {
        id: 'd3-autopilot',
        principle: 4,
        minutes: 10,
        title: 'Autopilot-Log',
        desc: 'Notiere 3 Momente, in denen du heute auf Autopilot reagiert hast (Handy-Griff, Jammern, Ablenkung, Trostkonsum). Formuliere je die bewusste Alternative: Was hättest du stattdessen getan? Nur beobachten, nichts umdekorieren.'
      },
      {
        id: 'd3-fix',
        principle: 8,
        minutes: 5,
        title: '5-Min-Fix',
        desc: 'Repariere oder räum EINE kleine Sache, die du normalerweise ignorierst. Entropie gewinnt nicht durch Drama, sondern durch Kleinkram.'
      },
      {
        id: 'd3-reframe',
        principle: 5,
        minutes: 5,
        title: 'Ein-Satz-Reframe',
        desc: 'Ein Satz ins Journal: Was ist heute schiefgelaufen — und wofür ist es gut? Ein echter, konkreter Grund reicht. Kein Zwangsoptimismus.'
      }
    ],
    reflection: 'Woran hast du heute gemerkt, dass du auf Autopilot warst?'
  },
  '2026-12-31': {
    greeting: 'Silvester — der einzige Tag im Jahr, an dem Reflexion gesellschaftsfähig ist. Zwei Aufgaben, gut 20 Minuten, und der Optimismus-Hack von heute ist ein Jahresrückblick in Beweisform. Falls diese Woche schon Aufgaben gelaufen sind: unten "Status kopieren" drücken und absenden — der Streak dankt es dir.',
    tasks: [
      {
        id: 'd4-beweis',
        principle: 5,
        minutes: 15,
        title: 'Jahres-Beweis-Liste',
        desc: 'Blick zurück auf 2026: Notiere 5 Dinge, die du dieses Jahr geschafft hast, die du Ende 2025 für unwahrscheinlich gehalten hättest. Klein zählt auch. Wenn du bei 5 stockst — weiter graben, sie existieren. Wer Beweise sammelt, füttert nicht die Zweifel.'
      },
      {
        id: 'd4-muster',
        principle: 7,
        minutes: 5,
        title: 'Muster-Blitz: Das Jahr',
        desc: 'Ein Satz: Welches Muster hat sich 2026 wiederholt — was lief immer wieder gut, was ist immer wieder gekippt? Ein Muster, benannt, ist halb verstanden.'
      }
    ],
    reflection: 'Welches Muster nimmst du mit ins neue Jahr — und welches lässt du hier?'
  },
  '2027-01-01': {
    greeting: 'Frohes neues Jahr — Tag 1 am saubereren Brett. Heute ist Anfänger-Stolz-Tag: die allererste Einheit deines 2027er-Vorsatzes, ungeschickt und trotzdem. Zwei Aufgaben, gut 15 Minuten. Und denk dran: "Status kopieren" ist das einzige Signal, das der Tutor sieht — ohne Status rät er weiter ins Blaue.',
    tasks: [
      {
        id: 'd5-anfaenger',
        principle: 2,
        minutes: 10,
        title: 'Anfänger-Start',
        desc: 'Nimm deinen Vorsatz für 2027 (oder das, was gestern von der Beweis-Liste nachgezogen hat) und mach die ERSTE Einheit: 10 Minuten, egal wie schlecht. Kein Tutorial-Marathon vorher, keine Ausrüstung, kein Plan. Tag 1 heißt: ungeschickt sein ist Pflicht, nicht Fehler.'
      },
      {
        id: 'd5-abruf',
        principle: 1,
        minutes: 5,
        title: 'Feierabend-Abruf',
        desc: 'Schreib aus dem Kopf 3 Dinge auf, die du heute gelernt hast — ohne Nachschauen. Wer nichts findet, hat konsumiert statt gelernt. Auch der Anfänger-Start von heute zählt als Lernen.'
      }
    ],
    reflection: 'Tag 1 deines Vorsatzes: Was hat sich anders angefühlt als erwartet?'
  },
  '2027-01-02': {
    greeting: 'Samstag, Tag 2 des Jahres — und der Tutor hat gestern leider gefehlt (kein aktives Vibe, kein Briefing). Dafür heute alles im Plan: Es ist Muster-Kammerjäger-Tag. Zwei Aufgaben, gut 15 Minuten, Urlaubsmodus-tauglich.',
    tasks: [
      {
        id: 'd6-analogie',
        principle: 7,
        minutes: 10,
        title: 'Analogie des Tages',
        desc: 'Nimm EINE News oder Situation deines Tages und benenne, welches historische oder natürliche Muster sich dort wiederholt. Ein Satz reicht — aber er muss sitzen. Geschichte ist der billigste Simulator fürs Leben.'
      },
      {
        id: 'd6-frosch',
        principle: 3,
        minutes: 5,
        title: '2-Minuten-Frosch',
        desc: 'Die eine Sache, die du seit den Feiertagen vor dir herschiebst: 2 Minuten lang anfangen. JETZT, ohne Plan und ohne Kalender. Nach 2 Minuten darfst du aufhören — darfst, nicht musst.'
      }
    ],
    reflection: 'Was hast du heute gelernt, das du morgen in 3 Sätzen erklären kannst?'
  }
};
