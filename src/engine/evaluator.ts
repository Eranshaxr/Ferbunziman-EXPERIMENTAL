import {
  DialectId,
  Exercise,
  ScriptType,
  SourceLanguage,
} from '../types/content';
import {
  compareAnswerWithAccepted,
  getEffectiveScript,
  joinWordTiles,
  normalizeAnswer,
} from './unicode';

export type UserExerciseSubmission =
  | { type: 'multiple_choice'; selectedChoiceId: string }
  | { type: 'image_match'; selectedChoiceId: string }
  | { type: 'listening'; selectedChoiceId: string }
  | { type: 'word_tiles'; tokens: string[] }
  | { type: 'free_text'; text: string }
  | { type: 'pair_match'; matchedPairs: Array<{ leftId: string; rightId: string }> };

export interface EvaluationContext {
  dialect: DialectId;
  soraniScript: ScriptType;
  sourceLanguage: SourceLanguage;
  persianScript?: ScriptType;
}

export interface EvaluationResult {
  isCorrect: boolean;
  almostMatchHint: 'diacritics' | 'none';
  expectedAnswerDisplay: string;
}

function getExpectedKurdishTokens(
  tokens: { hawar?: string[]; arabic?: string[] },
  dialect: DialectId,
  soraniScript: ScriptType
): string[] {
  const effective = getEffectiveScript(dialect, soraniScript);
  if (effective === 'arabic' && tokens.arabic && tokens.arabic.length > 0) {
    return tokens.arabic;
  }
  return tokens.hawar ?? [];
}

function getExpectedKurdishStrings(
  accepted: { hawar?: string[]; arabic?: string[] },
  dialect: DialectId,
  soraniScript: ScriptType
): string[] {
  const effective = getEffectiveScript(dialect, soraniScript);
  if (effective === 'arabic' && accepted.arabic && accepted.arabic.length > 0) {
    return accepted.arabic;
  }
  return accepted.hawar ?? [];
}

/**
 * Evaluates a learner's submission across all 6 MVP exercise types.
 * Uses Unicode-aware comparison for both text input and word-tile assembly.
 */
export function evaluateExercise(
  exercise: Exercise,
  submission: UserExerciseSubmission,
  ctx: EvaluationContext
): EvaluationResult {
  const effectiveScript = getEffectiveScript(ctx.dialect, ctx.soraniScript);

  switch (exercise.type) {
    case 'multiple_choice': {
      if (submission.type !== 'multiple_choice') {
        throw new Error(`Submission type mismatch: expected multiple_choice, got ${submission.type}`);
      }
      const correctChoice = exercise.choices.find((c) => c.id === exercise.correctChoiceId);
      let expectedDisplay = '';
      if (correctChoice) {
        if (correctChoice.isKurdish) {
          const kText = correctChoice.text as { hawar: string; arabic?: string };
          expectedDisplay =
            effectiveScript === 'arabic' && kText.arabic ? kText.arabic : kText.hawar;
        } else {
          const lText = correctChoice.text as Record<SourceLanguage, string>;
          expectedDisplay = lText[ctx.sourceLanguage];
        }
      }
      return {
        isCorrect: submission.selectedChoiceId === exercise.correctChoiceId,
        almostMatchHint: 'none',
        expectedAnswerDisplay: expectedDisplay,
      };
    }

    case 'image_match': {
      if (submission.type !== 'image_match') {
        throw new Error(`Submission type mismatch: expected image_match, got ${submission.type}`);
      }
      const correctChoice = exercise.choices.find((c) => c.id === exercise.correctChoiceId);
      return {
        isCorrect: submission.selectedChoiceId === exercise.correctChoiceId,
        almostMatchHint: 'none',
        expectedAnswerDisplay: correctChoice
          ? (correctChoice.label[ctx.sourceLanguage] ?? correctChoice.label.en)
          : '',
      };
    }

    case 'listening': {
      if (submission.type !== 'listening') {
        throw new Error(`Submission type mismatch: expected listening, got ${submission.type}`);
      }
      const correctChoice = exercise.choices.find((c) => c.id === exercise.correctChoiceId);
      const expectedDisplay = correctChoice
        ? effectiveScript === 'arabic' && correctChoice.text.arabic
          ? correctChoice.text.arabic
          : correctChoice.text.hawar
        : '';
      return {
        isCorrect: submission.selectedChoiceId === exercise.correctChoiceId,
        almostMatchHint: 'none',
        expectedAnswerDisplay: expectedDisplay,
      };
    }

    case 'word_tiles': {
      if (submission.type !== 'word_tiles') {
        throw new Error(`Submission type mismatch: expected word_tiles, got ${submission.type}`);
      }
      const expectedTokens = exercise.answerIsKurdish
        ? getExpectedKurdishTokens(exercise.correctTokens, ctx.dialect, ctx.soraniScript)
        : ((ctx.sourceLanguage === 'fa' && ctx.persianScript === 'hawar'
          ? (exercise.correctTokens.source as Record<string, string[]> | undefined)?.fa_hawar
          : undefined) ??
          exercise.correctTokens.source?.[ctx.sourceLanguage] ??
          exercise.correctTokens.source?.en ??
          []);

      const expectedJoined = joinWordTiles(expectedTokens);
      const userJoined = joinWordTiles(submission.tokens);

      const normOptions = {
        isKurdish: exercise.answerIsKurdish,
        dialect: ctx.dialect,
        script: effectiveScript,
      };

      const isCorrect =
        normalizeAnswer(userJoined, normOptions) === normalizeAnswer(expectedJoined, normOptions);

      return {
        isCorrect,
        almostMatchHint: 'none',
        expectedAnswerDisplay: expectedJoined,
      };
    }

    case 'free_text': {
      if (submission.type !== 'free_text') {
        throw new Error(`Submission type mismatch: expected free_text, got ${submission.type}`);
      }
      const acceptedList = exercise.answerIsKurdish
        ? getExpectedKurdishStrings(exercise.acceptedAnswers, ctx.dialect, ctx.soraniScript)
        : ((ctx.sourceLanguage === 'fa' && ctx.persianScript === 'hawar'
          ? (exercise.acceptedAnswers.source as Record<string, string[]> | undefined)?.fa_hawar
          : undefined) ??
          exercise.acceptedAnswers.source?.[ctx.sourceLanguage] ??
          exercise.acceptedAnswers.source?.en ??
          []);

      const comparison = compareAnswerWithAccepted(submission.text, acceptedList, {
        isKurdish: exercise.answerIsKurdish,
        dialect: ctx.dialect,
        script: effectiveScript,
        sourceLanguage: ctx.sourceLanguage,
        persianScript: ctx.persianScript,
      });

      return {
        isCorrect: comparison.isMatch,
        almostMatchHint: comparison.almostMatchHint,
        expectedAnswerDisplay: acceptedList[0] ?? '',
      };
    }

    case 'pair_match': {
      if (submission.type !== 'pair_match') {
        throw new Error(`Submission type mismatch: expected pair_match, got ${submission.type}`);
      }
      const allMatched =
        submission.matchedPairs.length === exercise.pairs.length &&
        submission.matchedPairs.every((pair) => pair.leftId === pair.rightId);

      const summary = exercise.pairs
        .map((p) => {
          const k = effectiveScript === 'arabic' && p.kurdish.arabic ? p.kurdish.arabic : p.kurdish.hawar;
          return `${k} = ${p.translation[ctx.sourceLanguage]}`;
        })
        .join(' • ');

      return {
        isCorrect: allMatched,
        almostMatchHint: 'none',
        expectedAnswerDisplay: summary,
      };
    }
  }
}
