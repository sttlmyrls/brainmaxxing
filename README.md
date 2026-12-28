# 🧠 Brainmaxxing — Dein täglicher Gehirn-Trainer

Ein Tutor-System nach den 8 Prinzipien des Brainmaxxing-Posts — übersetzt in
konkrete, abhakbare Aufgaben mit ehrlichem Fundament. Läuft komplett offline.

## Schnellstart

1. **`index.html` doppelklicken** (oder rechtsklicken → Öffnen mit → Chrome/Safari).
2. Beim ersten Start Lernfelder eintragen (z.B. Spanisch, Gitarre, Statistik).
3. Aufgaben abhaken, abends die Reflexion schreiben — erst dann zählt der Tag.
4. **"📋 Status kopieren"** drücken und den Text im Vibe-Chat pasten.
   Der Tutor liest ihn beim nächsten Briefing und passt den Plan an.

## Dein Tagesrhythmus

| Wann | Was |
|------|-----|
| 07:00 | Tutor-Briefing via Vibe (persönlicher Plan, direkt auch in der App sichtbar) |
| Tagsüber | Haupt-Challenge + 2 Mikro-Aufgaben (↻-Button tauscht die Haupt-Aufgabe, wenn sie nicht passt) |
| Abends | 2-Minuten-Reflexion in der App, dann Status kopieren |

Die App funktioniert auch ganz ohne Vibe — sie generiert dann ihren eigenen
deterministischen Tagesplan ("Standard-Plan"). Das Vibe-Briefing um 07:00 setzt
persönliche Akzente oben drüber.

## Die 8 Prinzipien

Siehe `curriculum.md` — das Lehrbuch des Tutors mit Wochenrotation und Leveln:

- **Lernblock** (Mo) · **Frosch & Kälte** (Di) · **Autopilot-Aus** (Mi) ·
  **Optimismus-Hack** (Do) · **Anfänger-Stolz** (Fr) · **Muster-Kammerjäger** (Sa) ·
  **Hard-Mode-Bilanz / Weekly Review** (So)

## Streak & Level

- Ein Tag zählt, wenn **alle Aufgaben abgehakt** und die **Reflexion geschrieben** ist.
- Streak = aufeinanderfolgende complete Tage. Ein Riss ist kein Drama — Rebuild statt Strafe.
- Level: Rookie (ab Tag 0) → Operator (7) → Beast (14) → Unchained (28). Härtere Aufgaben automatisch.

## Dateien

| Datei | Zweck |
|-------|-------|
| `index.html` | Die App — öffnen und loslegen |
| `engine.js` | Aufgaben-Engine (deterministisch, offline, keine Abhängigkeiten) |
| `app.js` | UI-Logik: Abhaken, Streak, Journal, Status, Backup |
| `motion.js` | Spring-Physics-Engine für Bewegungen (D3-Motion-Presets) |
| `plan.js` | Tagesbriefings vom Tutor (werden täglich um 07:00 aktualisiert) |
| `curriculum.md` | Lehrbuch: Prinzipien, Rotation, Level, Anpassungsregeln |
| `profil.md` | Deine Einstellungen, Lernfelder, Ziele, Verlauf — der Tutor pflegt es |
| `test-engine.js`, `test-app-smoke.js` | Test-Suiten — laufen mit `node test-engine.js` bzw. `node test-app-smoke.js` |

## Design

Hell, neutral, eine einzige Signal-Farbe — nach den D3-Motion-Prinzipien
(@heyyashd, Zero-Slop-System): neutrale Flächen (#F7F7F5 / #FFFFFF) ohne
Farbstich, ein einziger Akzent (Signal-Blau #2F5BFF), konzentrische Radien,
tabellarische Ziffern, und echte Spring-Physics (Stiffness/Damping-Presets:
`settle`, `soft`, `pop`) statt generischer CSS-Easings. Keine Gradients,
keine Glows, keine Emoji-Chrome.

## Daten & Backup

Fortschritt und Journal liegen im **localStorage deines Browsers** (nur lokal,
kein Cloud-Upload). Empfehlung: gelegentlich **💾 Backup** klicken und die
JSON-Datei aufheben — mit **📂 Backup laden** ist alles wiederherstellbar.
Beim Wechsel des Browsers erst Backup, dann Import.

## Ehrliche Fußnote

Das Original-Post ist teils Motivationssprache ("get addicted to neuroplasticity").
Was hier wirklich trainiert wird, sind belastbare Mechanismen: aktiver Abruf,
Spacing, Feynman-Methode, progressive Steigerung, strukturiertes Reframing,
Muster-Journaling, Wartungs-Systeme. Unbehagen ist ein Trainingsreiz — kein Selbstzweck.
