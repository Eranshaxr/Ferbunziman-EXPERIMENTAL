import { describe, expect, it } from 'vitest';
import { evaluateExercise } from '../src/engine/evaluator';
import {
  FreeTextExercise,
  ImageMatchExercise,
  ListeningExercise,
  MultipleChoiceExercise,
  PairMatchExercise,
  WordTilesExercise,
} from '../src/types/content';

const deKurmanciCtx = {
  dialect: 'kurmanci' as const,
  soraniScript: 'arabic' as const,
  sourceLanguage: 'de' as const,
};

const deSoraniRtlCtx = {
  dialect: 'sorani' as const,
  soraniScript: 'arabic' as const,
  sourceLanguage: 'de' as const,
};

const deSoraniHawarCtx = {
  dialect: 'sorani' as const,
  soraniScript: 'hawar' as const,
  sourceLanguage: 'de' as const,
};

describe('evaluateExercise across all 6 exercise types', () => {
  it('evaluates multiple_choice accurately', () => {
    const ex: MultipleChoiceExercise = {
      id: 'mc-1',
      type: 'multiple_choice',
      vocabIds: ['k-silav'],
      promptText: { hawar: 'Silav' },
      promptIsKurdish: true,
      instruction: { de: 'Wähle die Übersetzung', en: 'Choose translation', tr: 'Çeviriyi seç' },
      explanation: { de: 'Silav heißt Hallo.', en: 'Silav means Hello.', tr: 'Silav Merhaba demektir.' },
      reviewStatus: 'unverified',
      choices: [
        { id: 'a', isKurdish: false, text: { de: 'Hallo', en: 'Hello', tr: 'Merhaba' } },
        { id: 'b', isKurdish: false, text: { de: 'Danke', en: 'Thanks', tr: 'Teşekkürler' } },
      ],
      correctChoiceId: 'a',
    };

    expect(
      evaluateExercise(ex, { type: 'multiple_choice', selectedChoiceId: 'a' }, deKurmanciCtx)
        .isCorrect
    ).toBe(true);
    expect(
      evaluateExercise(ex, { type: 'multiple_choice', selectedChoiceId: 'b' }, deKurmanciCtx)
        .isCorrect
    ).toBe(false);
  });

  it('evaluates word_tiles for Sorani in both Arabic RTL and Hawar LTR scripts', () => {
    const ex: WordTilesExercise = {
      id: 'wt-1',
      type: 'word_tiles',
      vocabIds: ['s-spas'],
      promptText: { de: 'Guten Morgen', en: 'Good morning', tr: 'Günaydın' },
      promptIsKurdish: false,
      answerIsKurdish: true,
      instruction: { de: 'Ordne die Wörter', en: 'Order the words', tr: 'Kelimeleri sırala' },
      explanation: { de: 'Beyanî baş / بەیانی باش', en: 'Good morning', tr: 'Günaydın' },
      reviewStatus: 'unverified',
      correctTokens: {
        arabic: ['بەیانی', 'باش'],
        hawar: ['Beyanî', 'baş'],
      },
      distractorTokens: {
        arabic: ['شەو'],
        hawar: ['şev'],
      },
    };

    expect(
      evaluateExercise(ex, { type: 'word_tiles', tokens: ['بەیانی', 'باش'] }, deSoraniRtlCtx)
        .isCorrect
    ).toBe(true);

    expect(
      evaluateExercise(ex, { type: 'word_tiles', tokens: ['Beyanî', 'baş'] }, deSoraniHawarCtx)
        .isCorrect
    ).toBe(true);
  });

  it('evaluates free_text with Sorani Unicode keyboard variants', () => {
    const ex: FreeTextExercise = {
      id: 'ft-1',
      type: 'free_text',
      vocabIds: ['s-bash'],
      promptText: { de: 'Gut', en: 'Good', tr: 'İyi' },
      promptIsKurdish: false,
      answerIsKurdish: true,
      instruction: { de: 'Schreibe auf Sorani', en: 'Write in Sorani', tr: 'Sorani yaz' },
      explanation: { de: 'باشە / Başe', en: 'Good', tr: 'İyi' },
      reviewStatus: 'unverified',
      acceptedAnswers: {
        arabic: ['باشە'],
        hawar: ['Başe'],
      },
    };

    // Arabic Heh + ZWNJ keyboard variant
    const resRtl = evaluateExercise(
      ex,
      { type: 'free_text', text: 'باش\u0647\u200C' },
      deSoraniRtlCtx
    );
    expect(resRtl.isCorrect).toBe(true);

    // Hawar decomposed S + cedilla
    const resHawar = evaluateExercise(
      ex,
      { type: 'free_text', text: 'Bas\u0327e' },
      deSoraniHawarCtx
    );
    expect(resHawar.isCorrect).toBe(true);
  });

  it('evaluates image_match, pair_match, and listening exercises', () => {
    const imgEx: ImageMatchExercise = {
      id: 'im-1',
      type: 'image_match',
      vocabIds: ['k-av'],
      promptText: { hawar: 'Av' },
      instruction: { de: 'Wähle das passende Bild', en: 'Choose image', tr: 'Resmi seç' },
      explanation: { de: 'Av bedeutet Wasser.', en: 'Av means water.', tr: 'Av su demektir.' },
      reviewStatus: 'unverified',
      choices: [
        { id: 'c1', illustrationKey: 'water', label: { de: 'Wasser', en: 'Water', tr: 'Su' } },
        { id: 'c2', illustrationKey: 'bread', label: { de: 'Brot', en: 'Bread', tr: 'Ekmek' } },
      ],
      correctChoiceId: 'c1',
    };
    expect(
      evaluateExercise(imgEx, { type: 'image_match', selectedChoiceId: 'c1' }, deKurmanciCtx)
        .isCorrect
    ).toBe(true);

    const pairEx: PairMatchExercise = {
      id: 'pm-1',
      type: 'pair_match',
      vocabIds: ['k-yek', 'k-du'],
      instruction: { de: 'Verbinde Paare', en: 'Match pairs', tr: 'Eşleştir' },
      explanation: { de: '1 = yek, 2 = du', en: '1 = yek, 2 = du', tr: '1 = yek, 2 = du' },
      reviewStatus: 'unverified',
      pairs: [
        { id: 'p1', kurdish: { hawar: 'yek' }, translation: { de: 'eins', en: 'one', tr: 'bir' } },
        { id: 'p2', kurdish: { hawar: 'du' }, translation: { de: 'zwei', en: 'two', tr: 'iki' } },
      ],
    };
    expect(
      evaluateExercise(
        pairEx,
        {
          type: 'pair_match',
          matchedPairs: [
            { leftId: 'p1', rightId: 'p1' },
            { leftId: 'p2', rightId: 'p2' },
          ],
        },
        deKurmanciCtx
      ).isCorrect
    ).toBe(true);

    const listenEx: ListeningExercise = {
      id: 'ls-1',
      type: 'listening',
      vocabIds: ['k-silav'],
      audio: {
        status: 'placeholder',
        nativeFile: null,
        ttsFallbackText: 'Silav',
        ttsIsEmergencyFallback: true,
      },
      transcript: { hawar: 'Silav' },
      instruction: { de: 'Höre zu und wähle', en: 'Listen and choose', tr: 'Dinle ve seç' },
      explanation: { de: 'Du hast Silav gehört.', en: 'You heard Silav.', tr: 'Silav duydun.' },
      reviewStatus: 'unverified',
      choices: [
        { id: 'l1', text: { hawar: 'Silav' } },
        { id: 'l2', text: { hawar: 'Spas' } },
      ],
      correctChoiceId: 'l1',
    };
    expect(
      evaluateExercise(listenEx, { type: 'listening', selectedChoiceId: 'l1' }, deKurmanciCtx)
        .isCorrect
    ).toBe(true);
  });
});
