import { describe, expect, it } from 'vitest';
import { getLanguagePack, getPrimaryCourse } from '../src/services/contentLoader';

describe('Content integrity and dialect separation', () => {
  it('loads 20 units for both Kurmanci and Sorani with >= 10 exercises per lesson', () => {
    for (const dialect of ['kurmanci', 'sorani'] as const) {
      const course = getPrimaryCourse(dialect);
      expect(course.units).toHaveLength(20);

      for (const unit of course.units) {
        expect(unit.lessons.length).toBeGreaterThanOrEqual(1);
        for (const lesson of unit.lessons) {
          expect(lesson.exercises.length).toBeGreaterThanOrEqual(10);
        }
      }
    }
  });

  it('keeps Kurmanci and Sorani vocab strictly separated and validates all references', () => {
    for (const dialect of ['kurmanci', 'sorani'] as const) {
      const pack = getLanguagePack(dialect);
      const course = getPrimaryCourse(dialect);

      for (const vocab of Object.values(pack.vocabulary)) {
        expect(vocab.dialect).toBe(dialect);
        expect(vocab.text.hawar.trim().length).toBeGreaterThan(0);
        if (dialect === 'sorani') {
          expect(vocab.text.arabic?.trim().length).toBeGreaterThan(0);
        }
        expect(['unverified', 'native_reviewed']).toContain(vocab.reviewStatus);
        expect(vocab.audio.ttsIsEmergencyFallback).toBe(true);
      }

      for (const unit of course.units) {
        for (const lesson of unit.lessons) {
          for (const vid of lesson.vocabIds) {
            expect(pack.vocabulary[vid]).toBeDefined();
          }
          for (const ex of lesson.exercises) {
            for (const vid of ex.vocabIds) {
              expect(pack.vocabulary[vid]).toBeDefined();
            }
          }
        }
      }
    }
  });

  it('ensures every Sorani exercise supports both Arabic-Persian (RTL) and Hawar (LTR)', () => {
    const course = getPrimaryCourse('sorani');
    for (const unit of course.units) {
      for (const lesson of unit.lessons) {
        for (const ex of lesson.exercises) {
          if (ex.type === 'multiple_choice') {
            if (ex.promptIsKurdish) {
              const p = ex.promptText as { arabic?: string; hawar: string };
              expect(p.arabic?.trim().length).toBeGreaterThan(0);
              expect(p.hawar.trim().length).toBeGreaterThan(0);
            }
            for (const c of ex.choices) {
              if (c.isKurdish) {
                const t = c.text as { arabic?: string; hawar: string };
                expect(t.arabic?.trim().length).toBeGreaterThan(0);
                expect(t.hawar.trim().length).toBeGreaterThan(0);
              }
            }
          } else if (ex.type === 'word_tiles' && ex.answerIsKurdish) {
            expect(ex.correctTokens.arabic?.length).toBeGreaterThan(0);
            expect(ex.correctTokens.hawar?.length).toBeGreaterThan(0);
          } else if (ex.type === 'free_text' && ex.answerIsKurdish) {
            expect(ex.acceptedAnswers.arabic?.length).toBeGreaterThan(0);
            expect(ex.acceptedAnswers.hawar?.length).toBeGreaterThan(0);
          } else if (ex.type === 'image_match') {
            expect(ex.promptText.arabic?.trim().length).toBeGreaterThan(0);
            expect(ex.promptText.hawar.trim().length).toBeGreaterThan(0);
          } else if (ex.type === 'pair_match') {
            for (const pair of ex.pairs) {
              expect(pair.kurdish.arabic?.trim().length).toBeGreaterThan(0);
              expect(pair.kurdish.hawar.trim().length).toBeGreaterThan(0);
            }
          } else if (ex.type === 'listening') {
            expect(ex.transcript.arabic?.trim().length).toBeGreaterThan(0);
            expect(ex.transcript.hawar.trim().length).toBeGreaterThan(0);
            for (const c of ex.choices) {
              expect(c.text.arabic?.trim().length).toBeGreaterThan(0);
              expect(c.text.hawar.trim().length).toBeGreaterThan(0);
            }
          }
        }
      }
    }
  });

  it('validates culture chapter units (16-20), culture cards, and reading passages in all languages', () => {
    const langs = ['de', 'en', 'tr', 'fa', 'fa_hawar'] as const;
    for (const dialect of ['kurmanci', 'sorani'] as const) {
      const course = getPrimaryCourse(dialect);
      const cultureUnits = course.units.filter((u) => u.order >= 16);
      expect(cultureUnits).toHaveLength(5);

      for (const unit of cultureUnits) {
        expect(unit.chapter).toBe('culture');
        expect(unit.lessons.length).toBeGreaterThanOrEqual(3);
        expect(unit.cultureCard).toBeDefined();
        for (const lang of langs) {
          expect(unit.cultureCard!.title[lang]?.trim().length).toBeGreaterThan(0);
          expect(unit.cultureCard!.body[lang]?.trim().length).toBeGreaterThan(0);
        }

        const readingLessons = unit.lessons.filter((l) => Boolean(l.readingText));
        expect(readingLessons.length).toBeGreaterThanOrEqual(1);
        for (const rLesson of readingLessons) {
          const rt = rLesson.readingText!;
          expect(rt.lines.length).toBeGreaterThanOrEqual(3);
          expect(rt.title).toBeDefined();
          for (const lang of langs) {
            expect(rt.title![lang]?.trim().length).toBeGreaterThan(0);
          }
          for (const line of rt.lines) {
            expect(line.text.hawar.trim().length).toBeGreaterThan(0);
            if (dialect === 'sorani') {
              expect(line.text.arabic?.trim().length).toBeGreaterThan(0);
            }
            for (const lang of langs) {
              expect(line.translation[lang]?.trim().length).toBeGreaterThan(0);
            }
          }
        }
      }
    }
  });
});
