# Ferbunziman

Mobile-first Sprachlern-App für **Kurmanci** (Hawar-Schrift, LTR) und **Sorani** (Arabisch-Persische Schrift RTL **und** Hawar-Schrift LTR) mit Deutsch, Englisch und Türkisch als wählbaren Ausgangssprachen.

> **Wichtiger Inhaltshinweis:** Alle im MVP enthaltenen Vokabeln, Beispielsätze und Übungen sind als `"reviewStatus": "unverified"` markiert und müssen vor einem Produktiveinsatz von Muttersprachlern geprüft werden. Audio-Übungen verwenden aktuell eine Platzhalter-Struktur mit deutlich markierter TTS-Notlösung.

---

## Funktionsumfang (MVP)

- **Onboarding:** Ausgangssprache (`de` / `en` / `tr`), Dialekt-Kurs (`Kurmancî` / `Soranî`), bevorzugte Sorani-Schrift (`Arabisch-Persisch RTL` oder `Hawar LTR`) und Tagesziel wählen.
- **Strikte Dialekttrennung:** Eigene Kurse, Vokabel-Dateien, Farbwelten und Schriftarten (`Noto Sans` + `Noto Naskh Arabic`).
- **Lernpfad:** Je 5 Einheiten (*Begrüßung, Vorstellen, Zahlen, Familie, Essen & Trinken*) mit schrittweiser Freischaltung und je 10 Aufgaben pro Lektion.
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

## Neue Lektionen ohne Programmierung hinzufügen

1. **Vokabeln ergänzen:** In `content/<dialect>/vocab.json` neue Einträge anlegen (bei Sorani immer sowohl `"arabic"` als auch `"hawar"` pflegen; `"reviewStatus": "unverified"` setzen, bis ein Review erfolgt ist).
2. **Einheit / Lektion anlegen oder erweitern:** In `content/<dialect>/units/unit-XX-*.json` eine Lektion mit Aufgaben (`multiple_choice`, `word_tiles`, `free_text`, `image_match`, `pair_match`, `listening`) ergänzen.
3. **Registrieren:** Bei einer neuen Einheits-Datei diese in `content/<dialect>/course-a1.json` unter `unitFiles` sowie in `src/services/contentLoader.ts` eintragen.
4. **Validieren:** `npm run validate-content` und `npm test` ausführen.

Weitere Details zur Datenstruktur stehen in [docs/data-model.md](./docs/data-model.md).

---

## Offene Punkte vor Produktiv-Release

- **Muttersprachler-Review (Inhalte):** Alle Einträge in `content/kurmanci/` und `content/sorani/` tragen aktuell `"reviewStatus": "unverified"` und müssen auf korrekte Orthografie (besonders `ڕ`/`ڵ`/`ۆ`/`ێ`/`ە` bzw. Sorani-Hawar-Konventionen) sowie natürliche A1-Formulierungen geprüft werden.
- **Muttersprachler-Audio:** Echte Sprachaufnahmen fehlen noch (`status: "placeholder"`). Aktuell wird lediglich die markierte TTS-Notlösung genutzt; Aufnahmen können unter `assets/audio/<dialect>/` ergänzt und in den JSONs verknüpft werden.
- **Erweiterte Lektionen:** Im MVP enthält jede der 5 Einheiten 1–2 Startlektionen à 10 Aufgaben; für 10–15 Aufgaben je Lektion und weitere A1/A2-Lektionen lassen sich die Einheiten direkt per JSON ausbauen.
- **Supabase-Konfiguration:** `.env` mit `EXPO_PUBLIC_SUPABASE_URL` und `EXPO_PUBLIC_SUPABASE_ANON_KEY` hinterlegen sowie `supabase/schema.sql` im Supabase-Projekt ausführen.
- **Spätere Erweiterungen (nicht im MVP):** Ligen/Rangliste, Freunde/Wettbewerbe, vollständiger Offline-Cache für Audio, Sprechübungen, Push-Benachrichtigungen sowie weitere Dialekte (z. B. Zazaki).
