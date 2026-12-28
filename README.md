# Brainmaxxing — Dein täglicher Gehirn-Trainer

Ein Tutor-System nach den 8 Prinzipien des Brainmaxxing-Posts — übersetzt in
konkrete, abhakbare Aufgaben mit ehrlichem Fundament. Läuft komplett offline.

**Web-App:** **https://sttlmyrls.github.io/brainmaxxing/**
**Code:** https://github.com/sttlmyrls/brainmaxxing

## Schnellstart

1. **Web-App öffnen** (Link oben) — oder lokal `index.html` doppelklicken; beides funktioniert identisch.
2. Beim ersten Start Lernfelder eintragen (z.B. Spanisch, Gitarre, Statistik).
3. Aufgaben abhaken, abends die Reflexion schreiben — erst dann zählt der Tag.
4. **"Status kopieren"** drücken und den Text im Vibe-Chat pasten.
   Der Tutor liest ihn beim nächsten Briefing und passt den Plan an.

## Als App installieren (PWA)

Die Web-App ist eine Progressive Web App — Manifest, Icons und Service Worker
sind mit dabei. Einmal installiert läuft sie wie eine native App, auch offline:

| Gerät | So geht's |
|-------|-----------|
| iPhone / iPad | In Safari: Teilen → **"Zum Home-Bildschirm"** |
| Android / Chrome | Menü → **"App installieren"** |
| Mac | Chrome/Edge: Install-Icon in der Adressleiste · Safari 17+: Ablage → **"Zum Dock hinzufügen"** |

Der Service Worker (Network-First mit Offline-Fallback) sorgt dafür, dass
tägliche Updates immer laden und die App ohne Netz weiterläuft.

## Dein Tagesrhythmus

| Wann | Was |
|------|-----|
| 07:00 | Tutor-Briefing via Vibe — der Plan wird per `git push` auf GitHub veröffentlicht und erscheint in der App |
| Tagsüber | Haupt-Challenge + Mikro-Aufgaben ("Tauschen" zieht eine Variante, wenn eine Aufgabe nicht passt) |
| Abends | 2-Minuten-Reflexion in der App, dann Status kopieren |

Die App funktioniert auch ganz ohne Vibe — sie generiert dann ihren eigenen
deterministischen Tagesplan ("Standard-Plan").

## Die 8 Prinzipien

Siehe `curriculum.md` — das Lehrbuch des Tutors mit Wochenrotation und Leveln:

- **Lernblock** (Mo) · **Frosch & Kälte** (Di) · **Autopilot-Aus** (Mi) ·
  **Optimismus-Hack** (Do) · **Anfänger-Stolz** (Fr) · **Muster-Kammerjäger** (Sa) ·
  **Hard-Mode-Bilanz / Weekly Review** (So)

## Streak & Level

- Ein Tag zählt, wenn **alle Aufgaben abgehakt** und die **Reflexion geschrieben** ist.
- Streak = aufeinanderfolgende vollständige Tage. Ein Riss ist kein Drama — Rebuild statt Strafe.
- Level: Rookie (ab Tag 0) → Operator (7) → Beast (14) → Unchained (28). Aufgaben werden automatisch härter.

## Design

Hell, neutral, eine einzige Signal-Farbe — nach den D3-Motion-Prinzipien
(@heyyashd, Zero-Slop-System): neutrale Flächen (#F7F7F5 / #FFFFFF) ohne
Farbstich, ein einziger Akzent (Signal-Blau #2F5BFF), konzentrische Radien,
tabellarische Ziffern, und echte Spring-Physics (Stiffness/Damping-Presets:
`settle`, `soft`, `pop`) statt generischer CSS-Easings. Keine Gradients,
keine Glows, keine Emoji-Chrome.

## Daten & Backup

Fortschritt und Journal liegen im **localStorage deines Browsers** — pro
Browser und Gerät. Die Web-App und die lokale Datei sind deshalb zwei getrennte
Datenbestände; bleib bei einem, oder übertrage den Stand per Backup.

Empfehlung: gelegentlich **Backup** klicken (JSON-Datei aufheben), mit
**Backup laden** ist alles wiederherstellbar — auch auf einem anderen Gerät.

## Dateien

| Datei | Zweck |
|-------|-------|
| `index.html` | Die App — öffnen und loslegen |
| `engine.js` | Aufgaben-Engine (deterministisch, offline, keine Abhängigkeiten) |
| `app.js` | UI-Logik: Abhaken, Streak, Journal, Status, Backup |
| `motion.js` | Spring-Physics-Engine für Bewegungen (D3-Motion-Presets) |
| `plan.js` | Tagesbriefings vom Tutor (werden täglich um 07:00 gepusht) |
| `manifest.webmanifest`, `sw.js`, `icons/` | PWA: Installierbarkeit + Offline-Betrieb |
| `scripts/gen-icons.js` | Icon-Generator (PNG ohne Abhängigkeiten, `node scripts/gen-icons.js`) |
| `curriculum.md` | Lehrbuch: Prinzipien, Rotation, Level, Anpassungsregeln |
| `profil.md` | Einstellungen, Lernfelder, Ziele, Verlauf — **nur lokal, per .gitignore ausgesperrt** |
| `test-engine.js`, `test-app-smoke.js` | Test-Suiten — laufen mit `node test-*.js` |

## Datenschutz

Das Repo ist öffentlich, enthält aber keine persönlichen Daten: `profil.md`
bleibt lokal, Begrüßungen im Briefing sind namensfrei. Die App speichert
alles nur lokal im Browser — keine Cloud, kein Tracking, keine externen
Schriften oder CDNs.

## Ehrliche Fußnote

Das Original-Post ist teils Motivationssprache ("get addicted to neuroplasticity").
Was hier wirklich trainiert wird, sind belastbare Mechanismen: aktiver Abruf,
Spacing, Feynman-Methode, progressive Steigerung, strukturiertes Reframing,
Muster-Journaling, Wartungs-Systeme. Unbehagen ist ein Trainingsreiz — kein Selbstzweck.
