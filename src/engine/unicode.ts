import { DialectId, KurdishText, LocalizedText, ScriptType, SourceLanguage } from '../types/content';

export type TextDirection = 'ltr' | 'rtl';

/**
 * Special character toolbars for mobile free-text inputs so learners
 * without a Kurdish keyboard can tap special letters effortlessly.
 *
 * The in-app keyboard consists of two rows for Hawar input:
 *   Row 1 – Standard Latin a–z (and space / backspace) so learners don't need
 *            the system keyboard at all.
 *   Row 2 – Hawar-specific special characters not found on a standard keyboard.
 * For Sorani Arabic script the SORANI_ARABIC_SPECIAL_CHARS bar is shown instead.
 */

/** Row 1–3: standard QWERTY layout for Hawar input (Kurmanci & Sorani Hawar). */
export const QWERTY_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
] as const;

/** Kept for backwards compatibility if referenced elsewhere. */
export const LATIN_BASE_CHARS = [
  ...QWERTY_ROWS[0],
  ...QWERTY_ROWS[1],
  ...QWERTY_ROWS[2],
] as const;

/** Row 2: Hawar diacritic letters that are NOT on standard Latin keyboards. */
export const HAWAR_SPECIAL_CHARS = ['ç', 'ê', 'î', 'ş', 'û', 'Ç', 'Ê', 'Î', 'Ş', 'Û'] as const;

export const SORANI_ARABIC_SPECIAL_CHARS = [
  'ڕ',
  'ڵ',
  'ۆ',
  'ێ',
  'ە',
  'پ',
  'چ',
  'ژ',
  'ڤ',
  'گ',
  'ک',
  'ی',
  'ئ',
] as const;

/**
 * Determines the effective script for a given dialect and user preference.
 * Kurmanci is always Hawar (Latin, LTR); Sorani supports both Arabic-Persian (RTL) and Hawar (LTR).
 */
export function getEffectiveScript(dialect: DialectId, soraniScript: ScriptType): ScriptType {
  return dialect === 'kurmanci' ? 'hawar' : soraniScript;
}

/**
 * Returns 'rtl' only when displaying Sorani in Arabic-Persian script.
 */
export function isRtlScript(dialect: DialectId, script: ScriptType): boolean {
  return dialect === 'sorani' && script === 'arabic';
}

export function getTextDirection(dialect: DialectId, script: ScriptType): TextDirection {
  return isRtlScript(dialect, script) ? 'rtl' : 'ltr';
}

const loggedMissingTranslations = new Set<string>();

/**
 * Resolves a LocalizedText for the active source language and Persian script.
 * Fallback order: target -> 'fa' (if 'fa_hawar') -> 'en' -> 'de', logging missing keys once.
 */
export function getLocalizedText(
  text: LocalizedText,
  lang: SourceLanguage,
  persianScript: ScriptType = 'arabic'
): string {
  if (lang === 'fa' && persianScript === 'hawar') {
    if (text.fa_hawar) return text.fa_hawar;
    if (typeof console !== 'undefined') {
      const k = `fa_hawar:${text.en || text.de}`;
      if (!loggedMissingTranslations.has(k)) {
        loggedMissingTranslations.add(k);
        console.warn(`[i18n] Missing fa_hawar translation for "${text.en || text.de}"`);
      }
    }
    if (text.fa) return text.fa;
  } else if (text[lang]) {
    return text[lang] as string;
  } else if (typeof console !== 'undefined') {
    const k = `${lang}:${text.en || text.de}`;
    if (!loggedMissingTranslations.has(k)) {
      loggedMissingTranslations.add(k);
      console.warn(`[i18n] Missing ${lang} translation for "${text.en || text.de}"`);
    }
  }
  return text.en || text.de || '';
}

export function isSourceRtl(lang: SourceLanguage, persianScript: ScriptType = 'arabic'): boolean {
  return lang === 'fa' && persianScript === 'arabic';
}

export function getSourceDirection(
  lang: SourceLanguage,
  persianScript: ScriptType = 'arabic'
): TextDirection {
  return isSourceRtl(lang, persianScript) ? 'rtl' : 'ltr';
}

/**
 * Picks the appropriate string from a KurdishText object based on dialect and script.
 * Falls back safely if Arabic script is requested on a Hawar-only object.
 */
export function selectKurdishText(
  text: KurdishText,
  dialect: DialectId,
  script: ScriptType
): string {
  const effective = getEffectiveScript(dialect, script);
  if (effective === 'arabic' && text.arabic) {
    return text.arabic;
  }
  return text.hawar;
}

/**
 * Strips punctuation and collapses whitespace while preserving letters across
 * Latin, Extended Latin (Hawar / Turkish / German), and Arabic-Persian blocks.
 */
function stripPunctuationAndCollapseSpaces(value: string): string {
  return value
    .replace(/[.,!?;:"'«»„“‚‘’()\[\]{}،؛؟\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes Hawar (Kurdish Latin) and source-language (DE/EN/TR) text:
 * - Applies Unicode NFC so decomposed combining marks (e.g. c + U+0327, e + U+0302)
 *   match precomposed ç, ê, î, ş, û.
 * - Normalizes Turkish dotted capital İ (U+0130) safely before lowercasing so it becomes 'i'
 *   rather than 'i\u0307'.
 * - Removes zero-width characters and trailing/internal punctuation.
 */
export function normalizeLatinText(input: string): string {
  const withoutZeroWidth = input.replace(/[\u200B-\u200F\uFEFF]/g, '');
  const nfc = withoutZeroWidth.normalize('NFC');
  // Handle Turkish capital İ (U+0130) -> 'i' so NFC + lowercase does not leave combining dot above
  const safeLower = nfc.replace(/\u0130/g, 'i').toLowerCase().normalize('NFC');
  return stripPunctuationAndCollapseSpaces(safeLower);
}

/**
 * Normalizes Sorani text written in Arabic-Persian script.
 *
 * Key Unicode pitfalls addressed:
 * 1. NFC normalization + stripping directional isolates/marks (LRM U+200E, RLM U+200F, ZWSP U+200B, BOM U+FEFF).
 * 2. Converting Persian/Arabic keyboard workaround `ه` (U+0647) + ZWNJ (`\u200C`) into Kurdish Ae `ە` (U+06D5).
 * 3. Stripping remaining ZWNJ/ZWJ (`\u200C`, `\u200D`), Tatweel/Kashida (`\u0640`), and optional Arabic harakat/tashkeel.
 * 4. Canonicalizing visually identical Arabic vs. Kurdish/Persian codepoints:
 *    - `ك` (U+0643) -> `ک` (U+06A9)
 *    - `ي` (U+064A), `ى` (U+0649), `ئ`? (Keep `ئ` hamza above yeh distinct as it marks initial vowels in Sorani!)
 *    - `ھ` (U+06BE Heh Doachashmee, commonly used for /h/ on Sorani keyboards) -> `ه` (U+0647)
 *    - `ة` (U+0629) -> `ە` (U+06D5) in case an Arabic keyboard autocorrects word-final `ە`.
 * 5. Collapsing decomposed combining forms that some keyboards emit for `ڕ` (`ر` + `\u065C`/`\u065A`), `ڵ`, `ۆ`, `ێ`.
 *
 * Note: Distinct Kurdish phonemes (`ڕ` vs `ر`, `ڵ` vs `ل`, `ۆ` vs `و`, `ێ` vs `ی`, `ە` vs `ه`)
 * are intentionally preserved so genuine spelling mistakes are still caught.
 */
export function normalizeSoraniArabic(input: string): string {
  let normalized = input.normalize('NFC');

  // Keyboard workaround: Arabic Heh + ZWNJ -> Kurdish Ae (ە U+06D5)
  normalized = normalized.replace(/\u0647\u200C/g, '\u06D5');

  // Remove zero-width characters, directional marks, and kashida/tatweel
  normalized = normalized.replace(/[\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '');

  // Canonicalize Arabic vs Persian/Kurdish codepoints for identical letters
  normalized = normalized
    .replace(/\u0643/g, '\u06A9') // ك -> ک
    .replace(/[\u064A\u0649]/g, '\u06CC') // ي, ى -> ی
    .replace(/\u06BE/g, '\u0647') // ھ -> ه
    .replace(/\u0629/g, '\u06D5'); // ة -> ە

  // Collapse decomposed Sorani combinations BEFORE stripping optional Arabic harakat,
  // because U+065A/U+065B sit within the U+064B..U+065F range.
  normalized = normalized
    .replace(/\u0631[\u065A\u065B]/g, '\u0695') // ر + small v -> ڕ
    .replace(/\u0644[\u065A\u065B]/g, '\u06B5') // ل + small v -> ڵ
    .replace(/\u0648[\u065A\u065B]/g, '\u06C6') // و + small v -> ۆ
    .replace(/\u06CC[\u065A\u065B]/g, '\u06CE'); // ی + small v -> ێ

  // Strip optional Arabic vowel diacritics (harakat/tashkeel) if entered
  normalized = normalized.replace(/[\u064B-\u065F\u0670]/g, '');

  return stripPunctuationAndCollapseSpaces(normalized);
}

/**
 * Loose diacritic-stripped comparison used ONLY to give helpful hints ("Watch special chars like ç/ş or ڕ/ڵ"),
 * never to accept a wrong phoneme as fully correct.
 */
export function stripKurdishDiacriticsForHint(input: string, script: ScriptType): string {
  if (script === 'arabic') {
    return normalizeSoraniArabic(input)
      .replace(/\u0695/g, '\u0631') // ڕ -> ر
      .replace(/\u06B5/g, '\u0644') // ڵ -> ل
      .replace(/\u06C6/g, '\u0648') // ۆ -> و
      .replace(/\u06CE/g, '\u06CC') // ێ -> ی
      .replace(/\u06D5/g, '\u0647'); // ە -> ه
  }

  return normalizeLatinText(input)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC');
}

/**
 * Normalizes Persian (Farsi) Arabic-script input so Arabic keyboard forms (ي, ى, ك)
 * match standard Persian (ی, ک) and directional marks/harakat are stripped.
 */
export function normalizePersianArabic(input: string): string {
  const cleaned = input
    .normalize('NFC')
    .replace(/[\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(/\u0643/g, '\u06A9') // ك -> ک
    .replace(/[\u064A\u0649]/g, '\u06CC') // ي, ى -> ی
    .replace(/\u0629/g, '\u0647') // ة -> ه
    .replace(/[\u064B-\u065F\u0670]/g, '');
  return stripPunctuationAndCollapseSpaces(cleaned);
}

export function normalizeAnswer(
  input: string,
  options: { isKurdish: boolean; dialect: DialectId; script: ScriptType; sourceLanguage?: SourceLanguage; persianScript?: ScriptType }
): string {
  if (options.isKurdish && options.dialect === 'sorani' && options.script === 'arabic') {
    return normalizeSoraniArabic(input);
  }
  if (!options.isKurdish && options.sourceLanguage === 'fa' && (options.persianScript ?? 'arabic') === 'arabic') {
    return normalizePersianArabic(input);
  }
  return normalizeLatinText(input);
}

export interface AnswerComparisonResult {
  isMatch: boolean;
  almostMatchHint: 'diacritics' | 'none';
  normalizedInput: string;
}

/**
 * Loose normalization for Sorani in Hawar script:
 * - Strips diacritics (ç/ê/î/ş/û -> c/e/i/s/u)
 * - Treats w/u/û interchangeably (و = w or u, while ۆ = o remains distinct)
 * - Ignores omitted or swapped short vowels i, e, a (e.g. "min" / "mn", "şew" / "şaw")
 */
export function normalizeSoraniHawarLoose(input: string): string {
  return stripKurdishDiacriticsForHint(input, 'hawar')
    .replace(/w/g, 'u')
    .replace(/[iea]/g, '');
}

export function compareAnswerWithAccepted(
  userInput: string,
  acceptedList: string[],
  options: {
    isKurdish: boolean;
    dialect: DialectId;
    script: ScriptType;
    sourceLanguage?: SourceLanguage;
    persianScript?: ScriptType;
  }
): AnswerComparisonResult {
  const normalizedInput = normalizeAnswer(userInput, options);

  if (!normalizedInput) {
    return { isMatch: false, almostMatchHint: 'none', normalizedInput };
  }

  for (const candidate of acceptedList) {
    if (normalizeAnswer(candidate, options) === normalizedInput) {
      return { isMatch: true, almostMatchHint: 'none', normalizedInput };
    }
  }

  // Check if the learner only missed Kurdish diacritics/special letters
  const hintScript: ScriptType = options.isKurdish
    ? getEffectiveScript(options.dialect, options.script)
    : 'hawar';
  const strippedInput = stripKurdishDiacriticsForHint(userInput, hintScript);
  for (const candidate of acceptedList) {
    if (stripKurdishDiacriticsForHint(candidate, hintScript) === strippedInput) {
      // For Sorani in Hawar script, diacritics (ç ê î ş û) are not strictly standardized,
      // so missing or differing diacritics are accepted as correct.
      if (options.isKurdish && options.dialect === 'sorani' && hintScript === 'hawar') {
        return { isMatch: true, almostMatchHint: 'none', normalizedInput };
      }
      return { isMatch: false, almostMatchHint: 'diacritics', normalizedInput };
    }
  }

  // For Sorani in Hawar script, also accept omitted i/e/a (e.g. min/mn) and o/u/û (e.g. to/tû)
  if (options.isKurdish && options.dialect === 'sorani' && hintScript === 'hawar') {
    const looseInput = normalizeSoraniHawarLoose(userInput);
    if (looseInput.length > 0) {
      for (const candidate of acceptedList) {
        if (normalizeSoraniHawarLoose(candidate) === looseInput) {
          return { isMatch: true, almostMatchHint: 'none', normalizedInput };
        }
      }
    }
  }

  return { isMatch: false, almostMatchHint: 'none', normalizedInput };
}

/**
 * Joins word tiles cleanly in logical reading order for comparison and display.
 * Even in RTL Sorani, tokens are stored in logical word order [firstWord, secondWord, ...],
 * while the UI renders the container with `flexDirection: 'row-reverse'` / `writingDirection: 'rtl'`.
 */
export function joinWordTiles(tokens: string[]): string {
  return tokens.join(' ').replace(/\s+/g, ' ').trim();
}
