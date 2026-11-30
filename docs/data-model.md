# Datenmodell & Inhaltsstruktur – Ferbunziman

Die Lerninhalte sind vollständig vom App-Code getrennt unter `content/<dialect>/` abgelegt.

## Hierarchie

```text
Sprache (Dialect: kurmanci | sorani)
 └── Kurs (Course: A1 / A2)
      └── Einheit (Unit: z. B. unit-01-greetings.json)
           └── Lektion (Lesson: 10–15 Aufgaben, XP-Belohnung)
                └── Aufgabe (Exercise: 6 Typen)
                     └── Vokabel (VocabItem in vocab.json)
```

## Zweisprachige Schrift-Unterstützung (Sorani)

Jeder kurdische Text im Datenmodell nutzt das Objekt `KurdishText`:

```json
{
  "arabic": "سڵاو",
  "hawar": "Silaw"
}
```

- **Kurmanci:** `hawar` (Lateinische Schrift, LTR, Sonderzeichen `ç ê î ş û`).
- **Sorani:** `arabic` (Arabisch-persische Schrift, RTL, Sonderzeichen u. a. `ڕ ڵ ۆ ێ ە`) **und** `hawar` (Lateinische Schrift, LTR). Lernende können in der App jederzeit zwischen beiden Schriften wechseln.

## Qualitätssicherung & Audio-Platzhalter

- **`reviewStatus`:** Jeder KI-generierte Eintrag startet mit `"reviewStatus": "unverified"`. Erst nach Prüfung durch Muttersprachler sollte er auf `"native_reviewed"` umgestellt werden.
- **`audio`-Struktur:**
  ```json
  {
    "status": "placeholder",
    "nativeFile": null,
    "ttsFallbackText": "Silav",
    "ttsIsEmergencyFallback": true
  }
  ```
  Sobald echte Aufnahmen vorliegen, wird die Datei unter `assets/audio/<dialect>/...` abgelegt, `nativeFile` gesetzt und `status` auf `"recorded"` geändert.

## Unicode-Normalisierung (`src/engine/unicode.ts`)

- **Hawar:** NFC-Normalisierung (z. B. zerlegtes `c` + Combining Cedilla `U+0327` → `ç`), sicheres Kleinschreiben (inkl. türkischem `İ` `U+0130`), Zeichensetzungs-Toleranz.
- **Sorani (Arabisch-Persisch):** NFC-Normalisierung, Umwandlung des Tastatur-Workarounds `ه` + ZWNJ (`\u200C`) in kurdisches `ە` (`U+06D5`), Vereinheitlichung von arabischem `ك`/`ي`/`ى` auf `ک`/`ی`, Entfernen von Steuerzeichen (`RLM`/`LRM`/`ZWSP`/`BOM`/Kashida), Erhalt echter Phonem-Unterschiede (`ڕ` vs. `ر`, `ڵ` vs. `ل`).
