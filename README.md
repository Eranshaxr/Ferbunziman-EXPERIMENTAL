# Ferbunziman

Mobile-first Sprachlern-App für **Kurmanci** (Hawar-Schrift, LTR) und **Sorani** (Arabisch-Persische Schrift RTL **und** Hawar-Schrift LTR) mit **Deutsch, Englisch, Türkisch und Farsi** (`fa` in persischer Schrift RTL + `fa_hawar` in Hawar LTR) als wählbaren Ausgangssprachen.

> **Wichtiger Inhaltshinweis:** Alle im MVP enthaltenen Vokabeln, Beispielsätze, Lesetexte, Kulturkarten und Übungen sind als `"reviewStatus": "unverified"` markiert und müssen vor einem Produktiveinsatz von Muttersprachlern und fachlich geprüft werden (`fact_check: "Quelle prüfen"`). Audio-Übungen verwenden aktuell eine Platzhalter-Struktur mit deutlich markierter TTS-Notlösung.

---

## Funktionsumfang

- **Onboarding:** Ausgangssprache (`de` / `en` / `tr` / `fa` / `fa_hawar`), Dialekt-Kurs (`Kurmancî` / `Soranî`), bevorzugte Sorani-Schrift (`Arabisch-Persisch RTL` oder `Hawar LTR`) und Tagesziel wählen.
- **Strikte Dialekttrennung:** Eigene Kurse, Vokabel-Dateien, Farbwelten und Schriftarten (`Noto Sans` + `Noto Naskh Arabic`).
- **Lernpfad (20 Einheiten je Kurs):**
  - **Kapitel 1 – Grundlagen & Alltag (Einheiten 1–15, A1→A2):** Begrüßung, Vorstellen, Zahlen, Familie, Essen, Wochentage, Uhrzeit, Einkaufen, Kleidung, Gesundheit, Wetter, Stadt, Reisen und Beruf/Hobbys.
  - **Kapitel 2 – Kultur & Traditionen (Einheiten 16–20):** Newroz & Frühlingsfest, Traditionelle Kleidung, Gastfreundschaft & Festessen, Musik/Tanz/Geschichten sowie Hochzeit, Familie & Feste – jeweils mit goldener Kulturkarte („Wusstest du?“), Kultur-Lesetext inkl. Verständnisfragen und Einheitswiederholung.
- **6 Übungstypen:**
  1. Multiple Choice
  2. Übersetzen mit Wortbausteinen (inkl. RTL-Fluss für Sorani)
  3. Freie Texteingabe (inkl. Sonderzeichen-Leiste für `ç ê î ş û` bzw. `ڕ ڵ ۆ ێ ە` & Unicode-Normalisierung)
  4. Wort-Bild-Zuordnung (eigene Offline-SVG-Illustrationen)
  5. Paare verbinden
  6. Hörverstehen (Audio-Platzhalter + markierter TTS-Fallback)
- **Gamification & Wiederholung:** XP, Tagesserie (Streak), Herzen/Leben, Tagesziel-Balken sowie **Spaced Repetition** für falsch beantwortete Wörter.
- **Profil & Sync:** Lernstatistiken, skalierbare Schriftgröße (Barrierefreiheit) sowie optionaler Account- & Cloud-Sync über Supabase (`supabase/schema.sql`).

---

## Setup & Start

### Voraussetzungen
- **Node.js (LTS)** und **npm**
- Optional für Cloud-Sync: ein Supabase-Projekt (`.env` nach Vorlage `.env.example`)

### Installation
```bash
npm install
```

### App starten
```bash
# Im Browser (Mobile-first Web-App)
npm run web

# Native Entwicklung über Expo Go / Dev Client
npm start
npm run android
npm run ios
```

### Tests, Typprüfung & Inhaltsvalidierung
```bash
npm test              # Vitest Unit-Tests (Unicode, RTL, Evaluator, SRS, Content)
npm run typecheck     # TypeScript-Prüfung (tsc --noEmit)
npm run validate-content
```

---

## Neue Einheiten oder Ausgangssprachen hinzufügen

### Neue Einheit hinzufügen
1. **Vokabeln ergänzen:** In `content/<dialect>/vocab.json` neue Einträge anlegen (bei Sorani sowohl `"arabic"` als auch `"hawar"` pflegen; Übersetzungen für `de`, `en`, `tr`, `fa` und `fa_hawar` ausfüllen; `"reviewStatus": "unverified"` setzen; Audio-ID nach Schema `ckb_uXX_lYY_wZZ.mp3` bzw. `kmr_uXX_lYY_wZZ.mp3`).
2. **Einheit / Lektion anlegen:** Neue Datei `content/<dialect>/units/unit-XX-*.json` mit 2–4 Lektionen (letzte Lektion = Wiederholung, je 10–15 Aufgaben) sowie optionaler `grammarNote` erstellen.
3. **Registrieren:** Datei in `content/<dialect>/course-a1.json` unter `unitFiles` sowie in `src/services/contentLoader.ts` importieren.
4. **Validieren & CSV exportieren:** `npm run validate-content` (aktualisiert automatisch `docs/review-vocabulary.csv`) und `npm test` ausführen.

### Neue Ausgangssprache hinzufügen
1. Sprachcode in `SourceLanguage` (`src/types/content.ts`) ergänzen.
2. UI-Übersetzungsdatei unter `src/i18n/<lang>.json` anlegen und in `src/i18n/index.ts`, `OnboardingScreen.tsx` sowie `ProfileScreen.tsx` registrieren.
3. Inhalts-Übersetzungen in `content/*/vocab.json` und `content/*/units/*.json` ergänzen (`npm run validate-content` prüft die Vollständigkeit).

### Farsi → Hawar Zuordnungstabelle (feste Umschriftregeln)
Farsi-Hawar (`fa_hawar`) wird manuell pro Eintrag gepflegt (da kurze Vokale in persischer Schrift fehlen) und folgt dieser einheitlichen Tabelle:
- **Vokale:** `a` (kurz َ), `â` (ا / آ), `e` (kurz ِ / Ezafe `-e`), `i` / `î` (ی), `o` (kurz ُ), `û` (و)
- **Konsonanten:** `ب→b`, `پ→p`, `ت/ط→t`, `ث/س/ص→s`, `ج→c`, `چ→ç`, `ح/ه→h`, `خ→x`, `د→d`, `ذ/ز/ض/ظ→z`, `ر→r`, `ژ→j`, `ش→ş`, `غ/ق→q`, `ف→f`, `ک→k`, `گ→g`, `ل→l`, `م→m`, `ن→n`, `و→v` (Konsonant), `ی→y`, `ع/ء→’`

Weitere Details zur Datenstruktur stehen in [docs/data-model.md](./docs/data-model.md) sowie der Export für das Muttersprachler-Review in [docs/review-vocabulary.csv](./docs/review-vocabulary.csv).

### Neue Kultur-Themen, Kulturkarten & Lesetexte ergänzen
1. **Kapitel zuordnen:** In `unit-XX-*.json` das Feld `"chapter": "culture"` setzen (Standardkapitel für Einheiten 1–15 ist `"foundations"`). Im `LearningPathScreen` erscheint automatisch die Kapitel-Trennleiste vor dem ersten `"culture"`-Eintrag.
2. **Kulturkarte (`cultureCard`):** Pflichtfeld bei Kultureinheiten mit `title`, `body` (in allen 5 Sprachen: `de`, `en`, `tr`, `fa`, `fa_hawar`), `"reviewStatus": "unverified"` und optionaler `factCheckNote`. Formuliere Kulturhinweise neutral, respektvoll und mit Blick auf regionale Vielfalt (z. B. Unterschiede zwischen Regionen).
3. **Kultur-Lektion (`readingText`):** Einer der Lektionen (typisch Lektion 3) wird `"readingText": { "title": ..., "lines": [...] }` mit 3–5 kurzen Sätzen (Sorani mit `arabic` + `hawar`, Kurmanci mit `hawar`) und vollständiger 5-Sprachen-Übersetzung hinzugefügt. Im `LessonPlayerScreen` wird der Text oberhalb der Verständnisaufgaben ein-/ausklappbar angezeigt.
4. **Illustrationen & Rechte:** Für `image_match`-Übungen ausschließlich eigene Vektor-Icons aus `src/components/ui/VocabIllustration.tsx` verwenden (z. B. `fire`, `drum`, `cloth`, `tea`, `family`, `house`, `sun`) – keine urheberrechtlich geschützten Liedtexte, Gedichte oder fremde Fotos.
5. **Review-CSV mit Faktenprüfung:** `npm run validate-content` exportiert neben `vocab`-Einträgen auch `reading`-Zeilen und `culture_card`-Einträge nach `docs/review-vocabulary.csv` und setzt dort automatisch die Spalte `fact_check = "Quelle prüfen"`.

---

## Offene Punkte vor Produktiv-Release

- **Muttersprachler-Review (Inhalte):** Alle Einträge in `content/kurmanci/` und `content/sorani/` tragen aktuell `"reviewStatus": "unverified"` und müssen auf korrekte Orthografie (besonders `ڕ`/`ڵ`/`ۆ`/`ێ`/`ە` bzw. Sorani-Hawar-Konventionen) sowie natürliche A1-Formulierungen geprüft werden.
- **Muttersprachler-Audio:** Echte Sprachaufnahmen fehlen noch (`status: "placeholder"`). Aktuell wird lediglich die markierte TTS-Notlösung genutzt; Aufnahmen können unter `assets/audio/<dialect>/` ergänzt und in den JSONs verknüpft werden.
- **Erweiterte Lektionen:** Beide Kurse umfassen aktuell jeweils 20 Einheiten (2–4 Lektionen pro Einheit à mindestens 10 Aufgaben) und lassen sich direkt über die Unit-JSONs ausbauen.
- **Supabase-Konfiguration:** `.env` mit `EXPO_PUBLIC_SUPABASE_URL` und `EXPO_PUBLIC_SUPABASE_ANON_KEY` hinterlegen sowie `supabase/schema.sql` im Supabase-Projekt ausführen.
- **Spätere Erweiterungen (nicht im MVP):** Ligen/Rangliste, Freunde/Wettbewerbe, vollständiger Offline-Cache für Audio, Sprechübungen, Push-Benachrichtigungen sowie weitere Dialekte (z. B. Zazaki).

## Soundeffekte & Start-Intro austauschen

Die Sound-Dateien liegen unter `assets/sounds/`:
- `intro_riser.mp3` – Start-Intro-Riser (Animationsdauer passt sich automatisch an die Dateilänge an)
- `correct.mp3` – Feedback bei richtiger Antwort
- `incorrect.mp3` – Feedback bei falscher Antwort

Zum Austauschen einfach die jeweilige MP3-Datei unter demselben Namen ersetzen.

## Darkmode & Design-Tokens (Ala-Rengin-Farbkonzept)

- **Tokens ([tokens.ts](src/theme/tokens.ts)):** Zentrale Farbdefinitionen für Light und Dark (`LIGHT_TOKENS`, `DARK_TOKENS`) mit identischen Token-Namen (`background`, `surface`, `surfaceElevated`, `border`, `textPrimary`, `textSecondary`, `textDisabled`, `green`/`greenPressed`/`onGreen`/`greenContainer`, `gold`/`goldPressed`/`onGold`/`goldContainer`, `red`/`redText`/`redPressed`/`onRed`/`redContainer`).
- **Live-Umschaltung ([useTheme.ts](src/theme/useTheme.ts)):** Über `useAppTheme()` und den Schalter im Profil (`System`, `Hell`, `Dunkel`) wechselt die gesamte App inklusive Statusleiste, Header-Logo ([FerbunzimanLogoSvg](src/components/ui/BrandLogo.tsx) mit Runtime-Umfärbung der SVG-Schrift `#17261D` ↔ `#FFFFFF` ohne zweite Logo-Datei) und Intro-Optik live und dauerhaft gespeichert.

---

## Copyright & License

**Copyright (c) 2026 Eranshaxr. All Rights Reserved.**

All contents of this repository — including the source code, the app **"Ferbunziman"**, its name, logo, design, learning content, texts, translations, and audio references — are the exclusive proprietary property of **Eranshaxr**. No license or permission is granted to copy, modify, distribute, or reuse any part of this software without prior written consent.

See the full notice in [LICENSE](./LICENSE). Contact for licensing requests: `eranshaxr@gmail.com`.
