import { SoundManager } from '../services/soundManager';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FreeTextView } from '../components/exercises/FreeTextView';
import { ImageMatchView } from '../components/exercises/ImageMatchView';
import { ListeningView } from '../components/exercises/ListeningView';
import { MultipleChoiceView } from '../components/exercises/MultipleChoiceView';
import { PairMatchView } from '../components/exercises/PairMatchView';
import { WordTilesView } from '../components/exercises/WordTilesView';
import { EvaluationResult, UserExerciseSubmission, evaluateExercise } from '../engine/evaluator';
import {
  getTextDirection,
  isRtlScript,
  getLocalizedText,
  selectKurdishText,
  getSourceDirection,
  isSourceRtl,
} from '../engine/unicode';
import { stopKurdishAudio } from '../services/audioPlayer';
import { useAppStore } from '../store/useAppStore';
import { getKurdishFontFamily, getLatinFontFamily } from '../theme/dialects';
import { useAppTheme } from '../theme/useTheme';
import { Exercise, Lesson } from '../types/content';

interface LessonPlayerScreenProps {
  lesson: Lesson;
  onExit: () => void;
}

export const LessonPlayerScreen: React.FC<LessonPlayerScreenProps> = ({ lesson, onExit }) => {
  const { t } = useTranslation();
  const {
    activeDialect,
    soraniScript,
    sourceLanguage,
    persianScript,
    fontScale,
    hearts,
    loseHeart,
    recordExerciseMistake,
    completeLesson,
  } = useAppStore();

  const { tokens } = useAppTheme();

  const [queue, setQueue] = useState<Exercise[]>(() => [...lesson.exercises]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [requeuedIds, setRequeuedIds] = useState<string[]>([]);
  const [firstPassCorrectCount, setFirstPassCorrectCount] = useState(0);
  const [answeredIds, setAnsweredIds] = useState<string[]>([]);

  // Per-exercise input state
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [tileIds, setTileIds] = useState<string[]>([]);
  const [tileTokens, setTileTokens] = useState<string[]>([]);
  const [freeText, setFreeText] = useState('');
  const [matchedPairs, setMatchedPairs] = useState<Array<{ leftId: string; rightId: string }>>([]);

  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [showReadingTranslation, setShowReadingTranslation] = useState(false);

  const srcRtl = isSourceRtl(sourceLanguage, persianScript);
  const srcDir = getSourceDirection(sourceLanguage, persianScript);
  const kurdishDir = getTextDirection(activeDialect, soraniScript);

  const currentExercise = queue[currentIndex];

  const resetInputs = () => {
    stopKurdishAudio();
    setSelectedChoiceId(null);
    setTileIds([]);
    setTileTokens([]);
    setFreeText('');
    setMatchedPairs([]);
    setEvalResult(null);
  };

  const canCheck = useMemo(() => {
    if (!currentExercise || evalResult) return false;
    switch (currentExercise.type) {
      case 'multiple_choice':
      case 'image_match':
      case 'listening':
        return selectedChoiceId !== null;
      case 'word_tiles':
        return tileTokens.length > 0;
      case 'free_text':
        return freeText.trim().length > 0;
      case 'pair_match':
        return matchedPairs.length === currentExercise.pairs.length;
    }
  }, [currentExercise, evalResult, selectedChoiceId, tileTokens, freeText, matchedPairs]);

  const handleCheck = () => {
    if (!currentExercise) return;

    let submission: UserExerciseSubmission;
    if (currentExercise.type === 'multiple_choice') {
      if (!selectedChoiceId) return;
      submission = { type: 'multiple_choice', selectedChoiceId };
    } else if (currentExercise.type === 'image_match') {
      if (!selectedChoiceId) return;
      submission = { type: 'image_match', selectedChoiceId };
    } else if (currentExercise.type === 'listening') {
      if (!selectedChoiceId) return;
      submission = { type: 'listening', selectedChoiceId };
    } else if (currentExercise.type === 'word_tiles') {
      submission = { type: 'word_tiles', tokens: tileTokens };
    } else if (currentExercise.type === 'free_text') {
      submission = { type: 'free_text', text: freeText };
    } else {
      submission = { type: 'pair_match', matchedPairs };
    }

    const result = evaluateExercise(currentExercise, submission, {
      dialect: activeDialect,
      soraniScript,
      sourceLanguage,
      persianScript,
    });

    const isFirstAttempt = !answeredIds.includes(currentExercise.id);
    if (result.isCorrect) {
      SoundManager.playCorrect().catch(() => {});
    }
    if (isFirstAttempt) {
      setAnsweredIds((prev) => [...prev, currentExercise.id]);
      if (result.isCorrect) {
        setFirstPassCorrectCount((c) => c + 1);
      }
    }

    if (!result.isCorrect) {
      SoundManager.playIncorrect().catch(() => {});
      loseHeart();
      recordExerciseMistake(currentExercise.vocabIds, activeDialect);
      if (!requeuedIds.includes(currentExercise.id)) {
        setRequeuedIds((prev) => [...prev, currentExercise.id]);
        setQueue((prev) => [...prev, currentExercise]);
      }
    }

    setEvalResult(result);
  };

  const handleContinue = () => {
    if (hearts <= 0) {
      stopKurdishAudio();
      onExit();
      return;
    }

    const nextIndex = currentIndex + 1;
    if (nextIndex >= queue.length) {
      stopKurdishAudio();
      const totalInitial = Math.max(1, lesson.exercises.length);
      const accuracy = Math.round((firstPassCorrectCount / totalInitial) * 100);
      completeLesson({
        dialect: activeDialect,
        lessonId: lesson.id,
        scorePercent: accuracy,
        xpEarned: lesson.xpReward,
        vocabIds: lesson.vocabIds,
      });
      setIsFinished(true);
      return;
    }

    setCurrentIndex(nextIndex);
    resetInputs();
  };

  if (isFinished) {
    const accuracy = Math.round(
      (firstPassCorrectCount / Math.max(1, lesson.exercises.length)) * 100
    );
    return (
      <View style={[styles.summaryWrapper, { backgroundColor: tokens.background }]}>
        <View style={[styles.summaryCard, { backgroundColor: tokens.surface, borderColor: tokens.green }]}>
          <Text style={styles.summaryEmoji}>🎉</Text>
          <Text style={[styles.summaryTitle, { color: tokens.textPrimary, fontSize: 24 * fontScale }]}>
            {t('lesson.completedTitle')}
          </Text>
          <Text style={[styles.summarySub, { color: tokens.textSecondary, fontSize: 15 * fontScale }]}>
            {t('lesson.completedSubtitle')}
          </Text>

          <View style={styles.summaryStats}>
            <View style={[styles.statPill, { backgroundColor: tokens.goldContainer }]}>
              <Text style={[styles.statPillText, { color: tokens.gold }]}>
                {t('lesson.earnedXp', { xp: lesson.xpReward })}
              </Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: tokens.greenContainer }]}>
              <Text style={[styles.statPillText, { color: tokens.green }]}>
                {t('lesson.accuracy', { percent: accuracy })}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onExit}
            style={[styles.primaryBtn, { backgroundColor: tokens.green, borderBottomWidth: 3, borderBottomColor: tokens.greenPressed }]}
          >
            <Text style={[styles.primaryBtnText, { color: tokens.onGreen }]}>{t('lesson.backToPath')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const progressRatio = (currentIndex + (evalResult ? 1 : 0)) / Math.max(1, queue.length);
  const isRetryItem = currentIndex >= lesson.exercises.length;
  const solutionIsRtl =
    currentExercise &&
    (('answerIsKurdish' in currentExercise && currentExercise.answerIsKurdish) ||
      currentExercise.type === 'listening') &&
    isRtlScript(activeDialect, soraniScript);

  return (
    <View style={[styles.screen, { backgroundColor: tokens.background }]}>
      <View style={[styles.header, { backgroundColor: tokens.surface, borderBottomColor: tokens.border, borderBottomWidth: 1 }]}>
        <Pressable
          onPress={() => {
            stopKurdishAudio();
            onExit();
          }}
          style={styles.quitBtn}
        >
          <Text style={[styles.quitBtnText, { color: tokens.textSecondary }]}>✕</Text>
        </Pressable>

        <View style={[styles.progressTrack, { backgroundColor: tokens.surfaceElevated }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(progressRatio * 100)}%`, backgroundColor: tokens.green },
            ]}
          />
        </View>

        <Text style={[styles.heartsText, { color: tokens.redText }]}>♥ {hearts}</Text>
      </View>

      {isRetryItem && (
        <View style={[styles.retryBanner, { backgroundColor: tokens.goldContainer }]}>
          <Text style={[styles.retryBannerText, { color: tokens.gold }]}>↻ {t('lesson.retryMistakesIntro')}</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {lesson.readingText && (
          <View
            style={[
              styles.readingCard,
              { backgroundColor: tokens.surface, borderColor: tokens.gold },
            ]}
          >
            <View style={styles.readingHeader}>
              <Text
                style={[
                  styles.readingTitle,
                  { color: tokens.gold, fontSize: 14 * fontScale, writingDirection: srcDir },
                ]}
              >
                📖{' '}
                {lesson.readingText.title
                  ? getLocalizedText(lesson.readingText.title, sourceLanguage, persianScript)
                  : 'Kultur-Lesetext'}
              </Text>
              <Pressable
                onPress={() => setShowReadingTranslation((v) => !v)}
                style={[styles.toggleTransBtn, { backgroundColor: tokens.surfaceElevated, borderColor: tokens.border }]}
              >
                <Text style={{ color: tokens.textSecondary, fontSize: 11 * fontScale, fontFamily: getLatinFontFamily(true) }}>
                  {showReadingTranslation ? '▲' : '▼ Übersetzung'}
                </Text>
              </Pressable>
            </View>
            {lesson.readingText.lines.map((line, i) => (
              <View key={i} style={styles.readingLineBlock}>
                <Text
                  style={{
                    color: tokens.textPrimary,
                    fontSize: (kurdishDir === 'rtl' ? 19 : 16) * fontScale,
                    fontFamily: getKurdishFontFamily(activeDialect, soraniScript, false),
                    writingDirection: kurdishDir,
                    textAlign: kurdishDir === 'rtl' ? 'right' : 'left',
                  }}
                >
                  {selectKurdishText(line.text, activeDialect, soraniScript)}
                </Text>
                {showReadingTranslation && (
                  <Text
                    style={{
                      color: tokens.textSecondary,
                      fontSize: 13 * fontScale,
                      fontFamily: getLatinFontFamily(false),
                      writingDirection: srcDir,
                      textAlign: srcRtl ? 'right' : 'left',
                    }}
                  >
                    {getLocalizedText(line.translation, sourceLanguage, persianScript)}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        {currentExercise?.type === 'multiple_choice' && (
          <MultipleChoiceView
            exercise={currentExercise}
            dialect={activeDialect}
            soraniScript={soraniScript}
            sourceLanguage={sourceLanguage}
            fontScale={fontScale}
            selectedChoiceId={selectedChoiceId}
            locked={evalResult !== null}
            onSelect={setSelectedChoiceId}
          />
        )}

        {currentExercise?.type === 'word_tiles' && (
          <WordTilesView
            exercise={currentExercise}
            dialect={activeDialect}
            soraniScript={soraniScript}
            sourceLanguage={sourceLanguage}
            fontScale={fontScale}
            selectedTileIds={tileIds}
            locked={evalResult !== null}
            onChangeSelection={(ids, tokens) => {
              setTileIds(ids);
              setTileTokens(tokens);
            }}
          />
        )}

        {currentExercise?.type === 'free_text' && (
          <FreeTextView
            exercise={currentExercise}
            dialect={activeDialect}
            soraniScript={soraniScript}
            sourceLanguage={sourceLanguage}
            fontScale={fontScale}
            value={freeText}
            locked={evalResult !== null}
            onChangeText={setFreeText}
          />
        )}

        {currentExercise?.type === 'image_match' && (
          <ImageMatchView
            exercise={currentExercise}
            dialect={activeDialect}
            soraniScript={soraniScript}
            sourceLanguage={sourceLanguage}
            fontScale={fontScale}
            selectedChoiceId={selectedChoiceId}
            locked={evalResult !== null}
            onSelect={setSelectedChoiceId}
          />
        )}

        {currentExercise?.type === 'pair_match' && (
          <PairMatchView
            exercise={currentExercise}
            dialect={activeDialect}
            soraniScript={soraniScript}
            sourceLanguage={sourceLanguage}
            fontScale={fontScale}
            matchedPairs={matchedPairs}
            locked={evalResult !== null}
            onChangePairs={setMatchedPairs}
          />
        )}

        {currentExercise?.type === 'listening' && (
          <ListeningView
            exercise={currentExercise}
            dialect={activeDialect}
            soraniScript={soraniScript}
            sourceLanguage={sourceLanguage}
            fontScale={fontScale}
            selectedChoiceId={selectedChoiceId}
            locked={evalResult !== null}
            onSelect={setSelectedChoiceId}
          />
        )}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { backgroundColor: tokens.surface, borderTopColor: tokens.border },
          evalResult?.isCorrect === true && { backgroundColor: tokens.greenContainer },
          evalResult?.isCorrect === false && { backgroundColor: tokens.redContainer },
        ]}
      >
        {evalResult && currentExercise && (
          <View style={styles.feedbackBlock}>
            <Text
              style={[
                styles.feedbackTitle,
                {
                  color: evalResult.isCorrect ? tokens.green : tokens.redText,
                  fontSize: 17 * fontScale,
                },
              ]}
            >
              {evalResult.isCorrect ? `✓ ${t('lesson.correct')}` : `✕ ${t('lesson.incorrect')}`}
            </Text>

            {!evalResult.isCorrect && evalResult.almostMatchHint === 'diacritics' && (
              <Text style={[styles.hintNote, { color: tokens.gold, fontSize: 13 * fontScale }]}>
                {t('lesson.almostDiacritics')}
              </Text>
            )}

            {!evalResult.isCorrect && evalResult.expectedAnswerDisplay !== '' && (
              <Text style={[styles.solutionText, { color: tokens.textPrimary, fontSize: 14 * fontScale }]}>
                {t('lesson.correctSolution')}{' '}
                <Text
                  style={{
                    fontFamily: getKurdishFontFamily(activeDialect, soraniScript, true),
                    writingDirection: solutionIsRtl
                      ? getTextDirection(activeDialect, soraniScript)
                      : 'ltr',
                  }}
                >
                  {evalResult.expectedAnswerDisplay}
                </Text>
              </Text>
            )}

            <Text style={[styles.explanationText, { color: tokens.textSecondary, fontSize: 13 * fontScale }]}>
              {getLocalizedText(currentExercise.explanation, sourceLanguage, persianScript)}
            </Text>
          </View>
        )}

        {!evalResult ? (
          <Pressable
            disabled={!canCheck}
            onPress={handleCheck}
            style={[
              styles.primaryBtn,
              {
                backgroundColor: canCheck ? tokens.green : tokens.surfaceElevated,
                borderBottomWidth: canCheck ? 3 : 0,
                borderBottomColor: tokens.greenPressed,
              },
            ]}
          >
            <Text style={[styles.primaryBtnText, { color: canCheck ? tokens.onGreen : tokens.textDisabled }]}>{t('lesson.check')}</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleContinue}
            style={[
              styles.primaryBtn,
              {
                backgroundColor: evalResult.isCorrect ? tokens.green : tokens.red,
                borderBottomWidth: 3,
                borderBottomColor: evalResult.isCorrect ? tokens.greenPressed : tokens.redPressed,
              },
            ]}
          >
            <Text style={[styles.primaryBtnText, { color: evalResult.isCorrect ? tokens.onGreen : tokens.onRed }]}>{t('lesson.continue')}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
      },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
      },
  quitBtn: {
    padding: 6,
  },
  quitBtnText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 18,
      },
  progressTrack: {
    flex: 1,
    height: 12,
    borderRadius: 999,
        overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  heartsText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 16,
      },
  retryBanner: {
        paddingHorizontal: 16,
    paddingVertical: 8,
  },
  retryBannerText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 12,
      },
  body: {
    padding: 18,
    paddingBottom: 28,
    gap: 14,
  },
  readingCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  readingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  readingTitle: {
    fontFamily: getLatinFontFamily(true),
    flex: 1,
  },
  toggleTransBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  readingLineBlock: {
    gap: 2,
  },
  footer: {
        borderTopWidth: 1,
        padding: 16,
    gap: 12,
  },
  feedbackBlock: {
    gap: 4,
  },
  feedbackTitle: {
    fontFamily: getLatinFontFamily(true),
  },
  hintNote: {
    fontFamily: getLatinFontFamily(true),
      },
  solutionText: {
    fontFamily: getLatinFontFamily(false),
      },
  explanationText: {
    fontFamily: getLatinFontFamily(false),
      },
  primaryBtn: {
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 16,
      },
  summaryWrapper: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  summaryCard: {
        borderWidth: 2,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    gap: 14,
  },
  summaryEmoji: {
    fontSize: 48,
  },
  summaryTitle: {
    fontFamily: getLatinFontFamily(true),
        textAlign: 'center',
  },
  summarySub: {
    fontFamily: getLatinFontFamily(false),
        textAlign: 'center',
  },
  summaryStats: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 6,
  },
  statPill: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  statPillText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 15,
  },
});

