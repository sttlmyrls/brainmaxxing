/*
 * BrainmaxEngine — deterministische Tagesaufgaben-Engine.
 * Keine DOM-Abhängigkeiten: läuft im Browser (Script-Tag) und in Node (Tests).
 * Gleicher Tag + gleiches Level => gleicher Plan. Alles 100% offline.
 */
var BrainmaxEngine = (function () {
  'use strict';

  /* ---------- Seeded RNG ---------- */
  function hashStr(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return (h ^= h >>> 16) >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Prinzipien ---------- */
  var PRINCIPLES = {
    1: { name: 'Lernblock', origin: 'Neuroplastizität' },
    2: { name: 'Anfänger-Stolz', origin: 'Beginner-Mindset' },
    3: { name: 'Frosch & Kälte', origin: 'Harte Sachen' },
    4: { name: 'Autopilot-Aus', origin: 'Muster bewusst machen' },
    5: { name: 'Optimismus-Hack', origin: 'Reframing' },
    6: { name: 'Hard Mode', origin: 'Stress als Wachstum' },
    7: { name: 'Muster-Kammerjäger', origin: 'Pattern Recognition' },
    8: { name: 'Anti-Entropie', origin: 'Entropy & Wartung' }
  };

  var LEVELS = [
    { level: 1, name: 'Rookie', from: 0, claim: 'Reinschnuppern — klein, aber täglich.' },
    { level: 2, name: 'Operator', from: 7, claim: 'Ernsthaft. Mehr Zug, mehr Konsequenz.' },
    { level: 3, name: 'Beast', from: 14, claim: 'Unbequem ist Normalität geworden.' },
    { level: 4, name: 'Unchained', from: 28, claim: 'Negative Reps. Immer eine mehr.' }
  ];

  /* Wochenrotation: 0=So, 1=Mo, ... */
  var WEEK_PLAN = { 0: 8, 1: 1, 2: 3, 3: 4, 4: 5, 5: 2, 6: 7 };

  /* ---------- Haupt-Aufgaben (je Prinzip, je Template 4 Level) ---------- */
  var MAIN_TASKS = {
    1: [
      {
        id: 'p1-abruf',
        levels: [
          { minutes: 20, title: 'Lernblock mit aktivem Abruf', desc: 'Lerne {field} für 15 Min (Notizen erlaubt). Dann 5 Min PAUSE. Dann schreibe alles Gelernte AUS DEM KOPF auf — ohne einen Blick in die Notizen. Danach: Lücken markieren. Genau die sind dein nächster Lernpunkt.' },
          { minutes: 25, title: 'Lernblock mit aktivem Abruf', desc: '20 Min {field} lernen, 5 Min Pause, dann alles aus dem Kopf aufschreiben. Die Lücken nicht nur markieren — sofort nacharbeiten (5 Min).' },
          { minutes: 35, title: 'Lernblock mit aktivem Abruf', desc: '25 Min {field} lernen, 10 Min Abruf aus dem Kopf. Anschließend die 3 schwächsten Punkte LAUT in eigenen Worten erklären — als würdest du sie unterrichten.' },
          { minutes: 40, title: 'Lernblock mit aktivem Abruf', desc: '30 Min {field}, 10 Min harter Abruf OHNE Vorbereitung: Blatt weg, Stift raus, alles aufschreiben. Dann 3-Min-Minivortrag laut — nur aus dem Kopf.' }
        ]
      },
      {
        id: 'p1-feynman',
        levels: [
          { minutes: 10, title: 'Feynman-Mikro', desc: 'Erkläre EIN Konzept aus {field} in maximal 3 einfachen Sätzen — schriftlich. Wo du stockst oder schwafelst, ist eine Lücke. Markiere sie und lerne genau dort 5 Min nach.' },
          { minutes: 15, title: 'Feynman für einen 12-Jährigen', desc: 'Erkläre ein Konzept aus {field} so, dass es ein 12-Jähriger versteht. Verbotene Wörter: alle Fachbegriffe. Jede Stelle, an der du rumschwafelst, markieren und präzisieren.' },
          { minutes: 20, title: 'Feynman plus Missverständnisse', desc: 'Konzept aus {field} in 3 Sätzen erklären + die 2 häufigsten Missverständnisse benennen und sauber widerlegen.' },
          { minutes: 20, title: 'Feynman auf Tonband', desc: 'Erkläre ein aktuelles Thema aus {field} als 3-Min-Vortrag OHNE Vorbereitung auf Tonband. Anhören, die 2 schwächsten Stellen notieren, nochmal aufnehmen — diesmal sauber.' }
        ]
      },
      {
        id: 'p1-wissenschaft',
        levels: [
          { minutes: 20, title: 'Lernwissenschaft anwenden', desc: '10 Min: lies über EINE Lerntechnik (Spacing, Interleaving, Testing-Effekt — such dir eine aus). Dann wende sie sofort 10 Min auf {field} an. Nicht nur lesen — benutzen.' },
          { minutes: 20, title: 'Interleaving-Block', desc: 'Mixe 3 verschiedene Themen aus {field} in einem 20-Min-Block abwechselnd statt nacheinander. Wird sich falsch anfühlen. Ist trotzdem effektiver — Kontextwechsel ist der Punkt.' },
          { minutes: 25, title: 'Spacing planen UND starten', desc: 'Verteile deine {field}-Einheiten dieser Woche auf 5 Tage (Spacing) — schriftlich. Und sofort: Einheit 1 heute machen. Der Plan zählt erst, wenn Tag 1 gelaufen ist.' },
          { minutes: 30, title: 'Pretesting', desc: 'Beantworte 5 Fragen zu {field}, die du noch NICHT beantworten kannst — rate ins Blaue. Danach lerne gezielt die Lücken. Scheitern VOR dem Lernen ist der schnellste Weg rein.' }
        ]
      }
    ],
    2: [
      {
        id: 'p2-peinlichkeit',
        levels: [
          { minutes: 10, title: 'Zone der Peinlichkeit', desc: '10 Min eine Fähigkeit üben, in der du objektiv schlecht bist. Danach ein Satz ins Journal: Wie fühlt sich die Pein an — und war sie todschlimm oder nur neu?' },
          { minutes: 15, title: 'Anfängerfrage outen', desc: 'Stelle heute EINE Frage, die dich als Anfänger outet — in Kurs, Gruppe, Chat, egal wo. Zähle die Blicke, die du NICHT kriegst, weil alle zu beschäftigt mit sich selbst sind.' },
          { minutes: 20, title: 'Härteres Feedback einfordern', desc: 'Zeig jemandem, der besser ist als du, woran du gerade baust — und frag explizit: "Was ist daran schwach? Was würde DU anders machen?" Harte Kritik einsammeln, nicht einlullen.' },
          { minutes: 20, title: 'Unfertiges präsentieren', desc: 'Zeige EINE unfertige Arbeit einer Person, deren Urteil dir wichtig ist — BEVOR sie fertig ist. Ziel: den Impuls, alles noch zu polieren, aushalten. Notiere, was dabei rauskam.' }
        ]
      },
      {
        id: 'p2-output',
        levels: [
          { minutes: 20, title: 'Output vor Input', desc: '10 Min Input erlaubt (lesen/schauen). Danach sofort 10 Min OUTPUT zu {field}: bauen, schreiben, laut erklären, skizzieren. Konsum zählt erst mit Produktion dahinter.' },
          { minutes: 15, title: '24-Stunden-Regel', desc: 'Heute: kein neues Tutorial, kein Video, kein Buch zu {field}, ohne dass du mit dem LETZTEN, das du konsumiert hast, etwas gebaut hast. Einfach halten — und durchziehen.' },
          { minutes: 30, title: 'Nur Aufgaben, kein Material', desc: 'Lerne heute ausschließlich aus Aufgaben: löse 3 konkrete Probleme aus {field}. Googlen nur als letzter Ausweg, wenn du 5 Min feststeckst. Der Kampf IST das Programm.' },
          { minutes: 15, title: 'Stealth-Wissen testen', desc: 'Erkläre aus dem Stehgreif ein Thema, das du erst GESTERN gelernt hast — und schreibe auf, welche Lücken zum Vorschein kamen. Bonus-Punkte, wenn du es jemand anderem erklärst.' }
        ]
      }
    ],
    3: [
      {
        id: 'p3-frosch',
        levels: [
          { minutes: 15, title: 'Friss den Frosch', desc: 'Die Aufgabe, die du heute am liebsten auf morgen schieben würdest: als ERSTES, 15-Min-Timebox. Kein Handy vorher. Danach ein Satz: Was hat der Aufschub dich bisher gekostet?' },
          { minutes: 25, title: 'Friss den Frosch, größerer Bissen', desc: 'Die aufgeschobene Aufgabe zuerst, 25 Min am Stück. Timer läuft sichtbar. Wenn du danach weiterwillst: gut. Aber die 25 sind Pflicht.' },
          { minutes: 40, title: 'Frosch vor allem anderen', desc: '40 Min an der unangenehmsten offenen Aufgabe, BEVOR irgendetwas anderes passiert. Kein Postfach, keine Nachrichten, kein Kaffee-Vorbereitung als Ausrede. Nur der Frosch.' },
          { minutes: 40, title: 'Doppelfrosch', desc: 'Zwei aufgeschobene Aufgaben nacheinander: je 20 Min, ohne Belohnung dazwischen. Der zweite Frosch schmeckt schlechter als der erste — genau da passiert das Wachstum.' }
        ]
      },
      {
        id: 'p3-kalt',
        levels: [
          { minutes: 5, title: 'Kaltes Finish', desc: 'Dusche heute: die letzten 30 Sekunden EISKALT. Ruhig weiteratmen, nicht verkrampfen. Danach 10 Sekunden stehen bleiben und registrieren, dass nichts Schlimmes passiert ist.' },
          { minutes: 10, title: 'Kalt plus Konfrontation', desc: '60 Sekunden eiskalt duschen UND die Nachricht oder den Anruf, den du aufschiebst, heute erledigen. Zwei Frösche, ein Termin.' },
          { minutes: 15, title: 'Kalt in die Aufgabe', desc: '90 Sekunden eiskalt — und dann DIREKT in die wichtigste Aufgabe des Tages, ohne dich warmzuduschen, ohne Scrollen. Der Kälteschock ist der Startschuss.' },
          { minutes: 10, title: 'Hard-Mode-Dusche', desc: 'Letzte 2 Minuten komplett kalt. Bonus: notiere, bei wie vielen Sekunden dein Verstand das erste Mal "aussteigen" rief — und dass du trotzdem dringeblieben bist.' }
        ]
      },
      {
        id: 'p3-grenzen',
        levels: [
          { minutes: 15, title: 'Eine Wiederholung mehr', desc: 'Beim Training heute: eine Runde, ein Satz oder 5 Min MEHR als geplant — genau dann, wenn der Kopf "reicht" sagt. Sauber bleiben, aber die Grenze einen Schritt weiter setzen.' },
          { minutes: 20, title: 'Drei Wiederholungen drüber', desc: 'Letzter Satz: 3 Wiederholungen über das geplante Ende hinaus, mit sauberer Technik. Zähl laut mit. Der Kopf wird protestieren — das ist der Widerstand, den wir suchen.' },
          { minutes: 20, title: 'Negative Wiederholungen', desc: '2 Sätze nur exzentrisch: langsam absenken (5 Sekunden), kontrolliert. Das ist der "negative Rep"-Moment aus dem Post — sauber, nicht sn Selbstzerstörung. Danach 2 Min bewusst lockernd atmen.' },
          { minutes: 25, title: 'Training unter Bedingungen', desc: 'Trainiere heute zu einer unbequemen Zeit oder unter bewusst mieseren Bedingungen (kalt, nass, früh). Punkt: Begeisterung darf nicht von Umständen abhängen. Journal: was war überraschend okay?' }
        ]
      }
    ],
    4: [
      {
        id: 'p4-autopilot',
        levels: [
          { minutes: 10, title: 'Autopilot-Log', desc: 'Notiere 3 Momente, in denen du heute auf Autopilot reagiert hast (Handy-Griff, Jammern, Ablenkung, Trostkonsum). Formuliere je die bewusste Alternative: Was hättest du stattdessen getan?' },
          { minutes: 15, title: 'Log plus Ausführung', desc: '3 Autopilot-Momente notieren. DANN eine davon heute noch real durchbrechen: Wenn das Muster wieder auftaucht, handle die bewusste Alternative WIRKLICH aus.' },
          { minutes: 10, title: 'Muster laut benennen', desc: 'Benenne dein Muster LAUT, BEVOR du es heute wiederholst (z.B. "Ich greife jetzt zum Handy, weil ich Unbehagen vermeiden will"). Mindestens 2x heute. Laut benennt = halb entzaubert.' },
          { minutes: 10, title: '10-Sekunden-Anker', desc: 'Heute bei JEDER ersten Reaktion auf Nachrichten, Störungen oder Konflikte: 10 Sekunden Pause, ein bewusster Atemzug, dann reagieren. Abends Bilanz: Wo hat der Anker gerettet?' }
        ]
      },
      {
        id: 'p4-inquiry',
        levels: [
          { minutes: 10, title: 'Erste-Reaktion-Inquiry', desc: 'Nimm EINE heutige Situation, in der du stark reagiert hast. Frage dich schriftlich: Warum genau habe ich SO reagiert? Welche Annahme steckt dahinter? Nur benennen, nichts umdekorieren.' },
          { minutes: 15, title: 'Gegenprobe', desc: 'Schreibe 3 Annahmen von heute auf ("Der denkt...", "Das klappt nie", ...). Mache je eine Gegenprobe: Stimmt sie wirklich? Welcher Beweis fehlt?' },
          { minutes: 15, title: 'Reaktion sektieren', desc: 'Deine heftigste emotionale Reaktion von heute auseinandernehmen: Auslöser → Interpretation → Gefühl → Verhalten. Dann das alternative Narrativ schreiben: Wie sähe die Geschichte aus, wenn du gutwillig interpretierst?' },
          { minutes: 15, title: 'Wenn-dann entzaubern', desc: 'Nimm EIN Muster, das du seit Jahren wiederholst, und formuliere es als Wenn-Dann-Regel ("Wenn X passiert, dann tue ich Y"). Dann brich es heute 1x bewusst: Wenn X kommt, handle Z.' }
        ]
      }
    ],
    5: [
      {
        id: 'p5-reframe',
        levels: [
          { minutes: 10, title: 'Reframe-Übung', desc: 'Nimm das ärgerlichste Ereignis des Tages und schreibe 3 KONKRETE Gründe auf, warum es dir nützt. Kein Zwangsoptimismus — es reicht ein echter, konkreter Vorteil pro Punkt.' },
          { minutes: 15, title: 'Reframe plus Maßnahme', desc: '3 konkrete Reframes zum ärgerlichsten Ereignis + leite EINE Maßnahme ab, die du heute noch umsetzt. Reframing ohne Handeln ist Deko.' },
          { minutes: 20, title: 'Dreifach-Reframe', desc: '3 ärgerliche oder blasse Ereignisse des Tages, je 2 Reframes. Beim wichtigsten: eine Maßnahme, die du morgen sofort umsetzt.' },
          { minutes: 20, title: 'Risiko auf den Kopf stellen', desc: 'Nimm dein aktuelles größtes Risiko und schreibe die Best-Case-Version MIT DERSELben Detailtiefe wie deine Worst-Case-Fantasie. Der Pessimismus hat Adjektive — der Optimismus kriegt heute welche.' }
        ]
      },
      {
        id: 'p5-beweis',
        levels: [
          { minutes: 10, title: 'Beweis-Liste', desc: 'Schreibe 5 Dinge auf, die du mal für unmöglich gehalten hast — und trotzdem geschafft hast. Wenn du bei 5 ins Stocken kommst: Das ist genau der Punkt. Weiter suchen, sie existieren.' },
          { minutes: 15, title: 'Beweis plus Wiederverwendung', desc: 'Beweis-Liste (5 Punkte) + wähle einen Beweis und notiere, welche Fähigkeit daraus du HEUTE wiederverwenden kannst. Konkret benennen: Was genau hast du damals getan?' },
          { minutes: 25, title: 'Brief an den Skeptiker', desc: 'Nimm das Ziel, über das andere (oder dein innerer Kritiker) lachen würden, und liste in 10 Punkten auf, warum es für DICH realistisch ist. Fakten, keine Vibes.' },
          { minutes: 15, title: 'Act-as-if', desc: 'Wähle eine Situation heute und handle in ihr als die Version von dir, die das Ziel schon erreicht hat: Haltung, Tempo, Formulierungen. Abends notieren: Was hat sich konkret unterschieden?' }
        ]
      }
    ],
    7: [
      {
        id: 'p7-analogie',
        levels: [
          { minutes: 10, title: 'Analogie des Tages', desc: 'Nimm EINE News oder Situation des Tages und benenne, welches historische oder natürliche Muster sich dort wiederholt. Ein Satz reicht — aber er muss sitzen.' },
          { minutes: 15, title: 'Analogie plus Frühindikator', desc: 'News/Situation → historisches Muster + erkläre in 3 Sätzen, woran man solche Muster FRÜH erkennt. Was war das Vorspiel, das alle überhört haben?' },
          { minutes: 15, title: 'Drei scheinbar zufällige Dinge', desc: 'Nimm drei unverbundene Dinge deines Tages (Gespräch, Fehler, News) und benenne das gemeinsame Muster. Es gibt eins. Wenn du keins findest, suchst du zu oberflächlich.' },
          { minutes: 20, title: 'Verstecktes Muster suchen', desc: 'Nimm dein aktuelles Problem und finde 3 Parallelen aus Geschichte, Biologie oder Technik, in denen dasselbe Problem gelöst wurde. Klauen ist erlaubt — notiere, was du übernimmst.' }
        ]
      },
      {
        id: 'p7-historie',
        levels: [
          { minutes: 10, title: 'Geschichte mit Zweck lesen', desc: '10 Min Geschichte lesen (beliebige Epoche). Notiere 1 Muster, das sich gerade in DEINEM Leben oder Umfeld zeigt. Geschichte ist der billigste Simulator fürs Leben.' },
          { minutes: 15, title: 'Muster prüfen', desc: '15 Min Geschichte + Muster notieren. Dann prüfen: Hat dich das Muster heute schon beim Entscheiden beeinflusst? Wenn nein — woran lag es?' },
          { minutes: 20, title: 'Untergang studieren', desc: '20 Min über einen Untergang, eine Blase oder ein Scheitern lesen. Liste 2 Frühwarnsignale, die du bei dir oder deinen Projekten beobachten solltest — und sage, wie du darauf reagierst.' },
          { minutes: 25, title: 'Historiker-Blick', desc: 'Schreibe eine halbe Seite: Was würde ein Historiker in 100 Jahren über deine heutige Situation schreiben? Welche Kräfte, welche Muster, welche Entscheidung? Dann: Was müsstest du ändern, damit das Urteil besser ausfällt?' }
        ]
      }
    ],
    8: [
      {
        id: 'p8-review',
        levels: [
          { minutes: 10, title: 'Weekly Review', desc: 'Wochenrückblick in 3 Zeilen: Was lief? Was lief nicht? Was änderst du nächste Woche konsequent? Dann: eines nicht gelaufenen Punktes ENTROPIE-Check — ist er kaputtgegangen, weil nichts gewartet wurde?' },
          { minutes: 15, title: 'Weekly Review mit Score', desc: 'Rückblick + gib jedem der 8 Prinzipien einen Score 1–10 für die Woche. Die 2 schwächsten bekommen nächste Woche je eine Verstärkung — notiere sie gleich.' },
          { minutes: 20, title: 'Review plus Kipp-Punkte', desc: 'Rückblick + Score (siehe Operator) + Kipp-Analyse: Wo könnte nächste Woche der Streak kippen (Reise, Termine, Energie)? Eine Frühmaßnahme festlegen, heute.' },
          { minutes: 25, title: 'Board-Meeting mit dir selbst', desc: 'Ergebnisse, Ursachen, 3 Entscheidungen für nächste Woche — schriftlich, als Protokoll. Plus Entropie-Check: Was hast du diese Woche leise auseinanderfallen lassen, ohne es zu warten?' }
        ]
      },
      {
        id: 'p8-entropie',
        levels: [
          { minutes: 10, title: 'Entropie-Kill', desc: '10 Min: Repariere, räumst oder ersetze EINE Sache, die kaputt, unsortiert oder bequem ignoriert ist. Entropie gewinnt nicht durch Drama, sondern durch Kleinkram.' },
          { minutes: 15, title: 'Zwei Systeme warten', desc: '15 Min: Warte ZWEIE Dinge, die leise kaputtgehen — Backups, Finanzen, Ablagen, Vorräte, Beziehungen (eine Nachricht zählt als Wartung).' },
          { minutes: 20, title: 'Vom Kopf ins System', desc: 'Nimm EINE Sache, die nur in deinem Kopf existiert (Termin, Idee, Sorge) und bringe sie in ein System: Liste, Kalender, Ablage. Dann terminiere die nächste Wartung gleich mit.' },
          { minutes: 25, title: '30-Tage-Ausfall-Analyse', desc: 'Liste die 3 wahrscheinlichsten Ausfälle der nächsten 30 Tage (Gerät, Verpflichtung, Beziehung, Gesundheit) und lege je EINE Vorsorge fest. Der Chaos-Drill aus dem Post — mit Plan statt Panik.' }
        ]
      }
    ]
  };

  /* ---------- Mikro-Aufgaben (5 Min, über den Tag verteilt) ---------- */
  var MICRO_TASKS = [
    { id: 'm-p1-feierabend', principle: 1, minutes: 5, title: 'Feierabend-Abruf', desc: 'Schreibe aus dem Kopf 3 Dinge auf, die du heute gelernt hast — ohne Nachschauen. Wer nichts findet, hat konsumiert statt gelernt.' },
    { id: 'm-p1-60s', principle: 1, minutes: 5, title: '60-Sekunden-Feynman', desc: 'Erkläre LAUT in 60 Sekunden, was du gestern gelernt hast. Zimmereinander oder Wand — Hauptsache aus dem Kopf.' },
    { id: 'm-p2-anfängerfrage', principle: 2, minutes: 5, title: 'Anfängerfrage', desc: 'Stelle heute EINE Frage, die dich als Anfänger outet. Es gibt keine dummen Fragen — nur ungestellte, die teuer werden.' },
    { id: 'm-p2-peinlich', principle: 2, minutes: 5, title: '10 Min Peinlichkeit', desc: 'Übe 10 Minuten eine Fähigkeit, in der du schlecht bist. Peinlichkeit ist Teil des Programms — sie markiert genau die Stelle, wo Wachstum wohnt.' },
    { id: 'm-p3-kalt', principle: 3, minutes: 5, title: 'Kaltes Mikro', desc: '30 Sekunden eiskalt duschen — oder die letzte Strecke heute sprinten, statt zu laufen.' },
    { id: 'm-p3-zweimin', principle: 3, minutes: 5, title: '2-Minuten-Frosch', desc: 'Die eine 2-Minuten-Sache, die du seit Tagen vor dir herschiebst: JETZT. Nicht einplanen. Machen.' },
    { id: 'm-p4-laut', principle: 4, minutes: 5, title: 'Muster laut benennen', desc: 'Benenne EIN Muster laut, BEVOR du es heute wiederholst: Handy-Griff, Jammern, Aufschieben. Laut benennt ist halb entzaubert.' },
    { id: 'm-p4-atem', principle: 4, minutes: 5, title: 'Atem-Anker', desc: '10 bewusste Atemzüge, BEVOR du heute jedes Mal das Handy entsperrst. Jedes Mal. Zähl mit.' },
    { id: 'm-p5-satz', principle: 5, minutes: 5, title: 'Ein-Satz-Reframe', desc: 'Ein Satz ins Journal: Was ist heute schiefgelaufen — und wofür ist es gut? Ein echter Grund reicht.' },
    { id: 'm-p5-beweis', principle: 5, minutes: 5, title: 'Beweis-Mikro', desc: 'Notiere EIN Ding, das du für unmöglich hieltest und trotzdem geschafft hast. Beweise sammeln, keine Zweifel füttern.' },
    { id: 'm-p6-hardmode', principle: 6, minutes: 5, title: 'Hard-Mode-Mikro', desc: 'Wähle heute 3x die unbequemere Option: Treppe statt Aufzug, stehen statt sitzen, Wasser statt Zucker.' },
    { id: 'm-p6-xp', principle: 6, minutes: 5, title: 'XP-Konto', desc: 'Vergib dir heute für jede unangenehme erledigte Sache 10 XP. Abendsumme notieren. Gamification ist erlaubt, wenn sie funktioniert.' },
    { id: 'm-p7-wiederholung', principle: 7, minutes: 5, title: 'Muster-Blitz', desc: 'Benenne EINE Wiederholung in deinem Tag: zwei Situationen, gleiche Dynamik. Welcher Auslöser steckt dahinter?' },
    { id: 'm-p7-news', principle: 7, minutes: 5, title: 'News-Analogie', desc: 'Nimm EINE News deines Tages und finde eine Parallele zu etwas, das dir privat passiert ist. Ein Satz.' },
    { id: 'm-p8-fix', principle: 8, minutes: 5, title: '5-Min-Fix', desc: 'Repariere oder räum EINE kleine Sache, die du normalerweise ignorierst. Entropie stoppen, bevor sie Publikum bekommt.' },
    { id: 'm-p8-wartung', principle: 8, minutes: 5, title: 'Wartung terminieren', desc: 'Terminiere EINE aufgeschobene Wartung: Backup, Zahnarzt, Finanzen, Ölwechsel. Termin im Kalender, sonst zählt es nicht.' }
  ];

  /* ---------- Abendreflexionen ---------- */
  var REFLECTIONS = [
    { id: 'r1', prompt: 'Welches Muster hast du heute bei dir bemerkt — und wie hätte die bewusste Reaktion ausgesehen?' },
    { id: 'r2', prompt: 'Was war heute die härteste Sache? Was genau hat sie dir gegeben?' },
    { id: 'r3', prompt: 'Woran hast du heute gemerkt, dass du auf Autopilot warst?' },
    { id: 'r4', prompt: 'Drei Dinge, die heute nicht liefen — und je ein Grund, warum sie dir helfen.' },
    { id: 'r5', prompt: 'Was hast du heute gelernt, das du morgen in 3 Sätzen erklären kannst?' },
    { id: 'r6', prompt: 'Wo warst du heute zu vorsichtig? Was wäre die 10x-Version gewesen?' },
    { id: 'r7', prompt: 'Was fällt bei dir gerade auseinander — und hast du es kommen sehen?' },
    { id: 'r8', prompt: 'Ein Satz: Warum machst du das hier eigentlich?' }
  ];

  /* ---------- Helpers ---------- */
  function levelFor(totalDaysDone) {
    var out = LEVELS[0];
    for (var i = 0; i < LEVELS.length; i++) {
      if (totalDaysDone >= LEVELS[i].from) out = LEVELS[i];
    }
    return out;
  }

  function fill(text, field) {
    return String(text).replace(/\{field\}/g, field);
  }

  function pickField(rng, fields) {
    if (fields && fields.length) {
      return fields[Math.floor(rng() * fields.length)];
    }
    return 'ein Thema, das dich gerade reizt';
  }

  function weekday(dateStr) {
    var d = new Date(dateStr + 'T12:00:00');
    if (isNaN(d.getTime())) throw new Error('Ungültiges Datum: ' + dateStr);
    return d.getDay();
  }

  /* ---------- Tagesplan ---------- */
  function getDayPlan(dateStr, opts) {
    opts = opts || {};
    var levelObj = levelFor(opts.totalDaysDone || 0);
    var level = levelObj.level;
    var rng = mulberry32(hashStr('brainmax|' + dateStr + '|v1'));
    var wd = weekday(dateStr);

    /* Haupt-Challenge aus der Wochenrotation; Sonntag = Weekly Review */
    var mainPrinciple = WEEK_PLAN[wd];
    var pool = MAIN_TASKS[mainPrinciple];
    var tplIdx = wd === 0 ? 0 : Math.floor(rng() * pool.length);
    var tpl = pool[tplIdx];
    var lvIdx = Math.min(level, tpl.levels.length) - 1;
    var lv = tpl.levels[lvIdx];
    var field = pickField(rng, opts.fields);
    var main = {
      id: tpl.id + '-L' + (lvIdx + 1),
      templateId: tpl.id,
      principle: mainPrinciple,
      minutes: lv.minutes,
      title: fill(lv.title, field),
      desc: fill(lv.desc, field),
      variant: tplIdx,
      variants: pool.length
    };

    /* 2 Mikros aus anderen Prinzipien, deterministisch, ohne Duplikat.
       Bei langen Haupt-Aufgaben (>= 35 Min) nur 1 Mikro, damit das Budget (30–45 Min) hält. */
    var micros = [];
    var usedPrinciples = {};
    usedPrinciples[mainPrinciple] = true;
    var microTarget = main.minutes >= 35 ? 1 : 2;
    var guard = 0;
    while (micros.length < microTarget && guard < 200) {
      guard++;
      var mi = Math.floor(rng() * MICRO_TASKS.length);
      var m = MICRO_TASKS[mi];
      if (usedPrinciples[m.principle]) continue;
      usedPrinciples[m.principle] = true;
      micros.push({
        id: m.id,
        principle: m.principle,
        minutes: m.minutes,
        title: m.title,
        desc: fill(m.desc, field),
        variant: mi,
        variants: MICRO_TASKS.length
      });
    }

    /* Reflexion */
    var refl = REFLECTIONS[Math.floor(rng() * REFLECTIONS.length)];

    return {
      date: dateStr,
      level: levelObj,
      main: main,
      micros: micros,
      reflection: refl,
      principleNames: PRINCIPLES
    };
  }

  /* Ersatzaufgabe für den Tausch-Button: nächste Variante im selben Pool */
  function swapMain(dateStr, opts, currentVariant) {
    opts = opts || {};
    var wd = weekday(dateStr);
    var mainPrinciple = WEEK_PLAN[wd];
    var pool = MAIN_TASKS[mainPrinciple];
    var nextVariant = wd === 0 ? 0 : ((currentVariant + 1) % pool.length);
    var tpl = pool[nextVariant];
    var level = levelFor(opts.totalDaysDone || 0).level;
    var lvIdx = Math.min(level, tpl.levels.length) - 1;
    var lv = tpl.levels[lvIdx];
    var rng = mulberry32(hashStr('brainmax|' + dateStr + '|v1'));
    rng(); /* Haupt-Pick nachstellen, damit Field-Passung bleibt */
    var field = pickField(rng, opts.fields);
    return {
      id: tpl.id + '-L' + (lvIdx + 1),
      templateId: tpl.id,
      principle: mainPrinciple,
      minutes: lv.minutes,
      title: fill(lv.title, field),
      desc: fill(lv.desc, field),
      variant: nextVariant,
      variants: pool.length
    };
  }

  return {
    getDayPlan: getDayPlan,
    swapMain: swapMain,
    levelFor: levelFor,
    levelList: function () { return LEVELS.slice(); },
    principles: PRINCIPLES,
    weekPlan: WEEK_PLAN,
    VERSION: '1.0.0'
  };
})();

/* Node-Kompatibilität für Tests */
if (typeof module !== 'undefined' && module.exports) { module.exports = BrainmaxEngine; }
