import { describe, expect, it } from 'vitest';
import {
  compareAnswerWithAccepted,
  getEffectiveScript,
  getLocalizedText,
  getSourceDirection,
  getTextDirection,
  isRtlScript,
  isSourceRtl,
  joinWordTiles,
  normalizeAnswer,
  normalizeLatinText,
  normalizePersianArabic,
  normalizeSoraniArabic,
  selectKurdishText,
} from '../src/engine/unicode';

describe('Direction and script helpers', () => {
  it('forces Hawar LTR for Kurmanci regardless of Sorani script setting', () => {
    expect(getEffectiveScript('kurmanci', 'arabic')).toBe('hawar');
    expect(isRtlScript('kurmanci', 'arabic')).toBe(false);
    expect(getTextDirection('kurmanci', 'hawar')).toBe('ltr');
  });

  it('uses RTL for Sorani Arabic-Persian and LTR for Sorani Hawar', () => {
    expect(getEffectiveScript('sorani', 'arabic')).toBe('arabic');
    expect(isRtlScript('sorani', 'arabic')).toBe(true);
    expect(getTextDirection('sorani', 'arabic')).toBe('rtl');

    expect(getEffectiveScript('sorani', 'hawar')).toBe('hawar');
    expect(isRtlScript('sorani', 'hawar')).toBe(false);
    expect(getTextDirection('sorani', 'hawar')).toBe('ltr');
  });

  it('selects the matching script text for Sorani and falls back cleanly', () => {
    const greeting = { hawer: '', hawar: 'Silav', arabic: 'سڵاو' };
    expect(selectKurdishText(greeting, 'sorani', 'arabic')).toBe('سڵاو');
    expect(selectKurdishText(greeting, 'sorani', 'hawar')).toBe('Silav');
    expect(selectKurdishText({ hawar: 'Rojbaş' }, 'kurmanci', 'arabic')).toBe('Rojbaş');
  });
});

describe('Hawar / Latin Unicode normalization', () => {
  it('matches NFD decomposed Hawar characters against NFC precomposed strings', () => {
    const decomposed = 'C\u0327awa ye\u0302 s\u0327e\u0302wi\u0302 u\u0302?';
    const precomposed = 'Çawa yê şêwî û';
    expect(normalizeLatinText(decomposed)).toBe(normalizeLatinText(precomposed));
  });

  it('handles Turkish dotted capital I (U+0130) cleanly without leaving combining dot', () => {
    expect(normalizeLatinText('İyi akşamlar!')).toBe('iyi akşamlar');
    expect(normalizeLatinText('Îro')).toBe('îro');
  });

  it('flags missing Hawar diacritics with a diacritics hint instead of false positive', () => {
    const result = compareAnswerWithAccepted('Cawa yi', ['Çawa yî'], {
      isKurdish: true,
      dialect: 'kurmanci',
      script: 'hawar',
    });
    expect(result.isMatch).toBe(false);
    expect(result.almostMatchHint).toBe('diacritics');
  });
});

describe('Sorani Arabic-Persian Unicode normalization', () => {
  it('normalizes Arabic Kaf (ك) and Yeh (ي / ى) to Kurdish/Persian Kaf (ک) and Yeh (ی)', () => {
    const arabicKeyboardInput = 'سپاس كاكە يان';
    const kurdishCanonical = 'سپاس کاکە یان';
    expect(normalizeSoraniArabic(arabicKeyboardInput)).toBe(
      normalizeSoraniArabic(kurdishCanonical)
    );
  });

  it('converts Arabic Heh + ZWNJ (ه\u200C) into Kurdish Ae (ە U+06D5)', () => {
    const keyboardWorkaround = 'باش\u0647\u200C';
    const canonical = 'باشە';
    expect(normalizeSoraniArabic(keyboardWorkaround)).toBe(normalizeSoraniArabic(canonical));
  });

  it('strips directional marks (RLM/LRM), ZWSP, BOM, kashida, and harakat', () => {
    const messy = '\uFEFF\u200Fسڵــــاو\u200E\u064E !';
    expect(normalizeSoraniArabic(messy)).toBe('سڵاو');
  });

  it('collapses decomposed combining small-v forms into Sorani precomposed letters', () => {
    const decomposed = 'ر\u065Aۆژ باش'; // ر + small v + ۆ + ژ
    expect(normalizeSoraniArabic(decomposed)).toBe('ڕۆژ باش');
  });

  it('preserves genuine Sorani phonemic distinctions (ڵ vs ل, ڕ vs ر) and gives diacritic hint', () => {
    const result = compareAnswerWithAccepted('سلاو', ['سڵاو'], {
      isKurdish: true,
      dialect: 'sorani',
      script: 'arabic',
    });
    expect(result.isMatch).toBe(false);
    expect(result.almostMatchHint).toBe('diacritics');
  });

  it('accepts Sorani Hawar script answers when script is switched to Hawar', () => {
    const result = compareAnswerWithAccepted('S\u0327ev bas\u0327!', ['Şev baş'], {
      isKurdish: true,
      dialect: 'sorani',
      script: 'hawar',
    });
    expect(result.isMatch).toBe(true);
  });

  it('joins logical word tiles cleanly for RTL and LTR comparison', () => {
    const joined = joinWordTiles(['سڵاو', 'چۆنیت؟']);
    expect(normalizeAnswer(joined, { isKurdish: true, dialect: 'sorani', script: 'arabic' })).toBe(
      'سڵاو چۆنیت'
    );
  });

  it('normalizes Persian Arabic letters (ك/ي/ى -> ک/ی) and handles RTL/Hawar direction', () => {
    expect(normalizePersianArabic('كتاب \u200c فارسی')).toBe('کتاب فارسی');
    expect(isSourceRtl('fa', 'arabic')).toBe(true);
    expect(getSourceDirection('fa', 'arabic')).toBe('rtl');
    expect(isSourceRtl('fa', 'hawar')).toBe(false);
    expect(getSourceDirection('fa', 'hawar')).toBe('ltr');
    expect(
      getLocalizedText({ de: 'Deutsch', en: 'English', tr: 'Türkçe', fa: 'فارسی' }, 'fa', 'hawar')
    ).toBe('فارسی');
  });
});
