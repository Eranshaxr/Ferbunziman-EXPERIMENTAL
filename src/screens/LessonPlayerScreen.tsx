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
import { getTextDirection, isRtlScript } from '../engine/unicode';
import { stopKurdishAudio } from '../services/audioPlayer';
import { useAppStore } from '../store/useAppStore';
import {
  DIALECT_THEMES,
  UI_COLORS,
  getKurdishFontFamily,
  getLatinFontFamily,
} from '../theme/dialects';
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
    fontScale,
    hearts,
    loseHeart,
    recordExerciseMistake,
    completeLesson,
  } = useAppStore();

  const theme = DIALECT_THEMES[activeDialect];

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
    });

    const isFirstAttempt = !answeredIds.includes(currentExercise.id);
    if (isFirstAttempt) {
      setAnsweredIds((prev) => [...prev, currentExercise.id]);
      if (result.isCorrect) {
        setFirstPassCorrectCount((c) => c + 1);
      }
    }

    if (!result.isCorrect) {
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
      <View style={styles.summaryWrapper}>
        <View style={[styles.summaryCard, { borderColor: theme.primary }]}>
          <Text style={styles.summaryEmoji}>🎉</Text>
          <Text style={[styles.summaryTitle, { fontSize: 24 * fontScale }]}>
            {t('lesson.completedTitle')}
          </Text>
          <Text style={[styles.summarySub, { fontSize: 15 * fontScale }]}>
            {t('lesson.completedSubtitle')}
          </Text>

          <View style={styles.summaryStats}>
            <View style={[styles.statPill, { backgroundColor: UI_COLORS.warningBg }]}>
              <Text style={[styles.statPillText, { color: UI_COLORS.xp }]}>
                {t('lesson.earnedXp', { xp: lesson.xpReward })}
              </Text>
            </View>
            <View style={[styles.statPill, { backgroundColor: UI_COLORS.successBg }]}>
              <Text style={[styles.statPillText, { color: UI_COLORS.success }]}>
                {t('lesson.accuracy', { percent: accuracy })}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={onExit}
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.primaryBtnText}>{t('lesson.backToPath')}</Text>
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
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            stopKurdishAudio();
            onExit();
          }}
          style={styles.quitBtn}
        >
          <Text style={styles.quitBtnText}>✕</Text>
        </Pressable>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(progressRatio * 100)}%`, backgroundColor: theme.primary },
            ]}
          />
        </View>

        <Text style={styles.heartsText}>♥ {hearts}</Text>
      </View>

      {isRetryItem && (
        <View style={styles.retryBanner}>
          <Text style={styles.retryBannerText}>↻ {t('lesson.retryMistakesIntro')}</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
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
          evalResult?.isCorrect === true && { backgroundColor: UI_COLORS.successBg },
          evalResult?.isCorrect === false && { backgroundColor: UI_COLORS.errorBg },
        ]}
      >
        {evalResult && currentExercise && (
          <View style={styles.feedbackBlock}>
            <Text
              style={[
                styles.feedbackTitle,
                {
                  color: evalResult.isCorrect ? UI_COLORS.success : UI_COLORS.error,
                  fontSize: 17 * fontScale,
                },
              ]}
            >
              {evalResult.isCorrect ? `✓ ${t('lesson.correct')}` : `✕ ${t('lesson.incorrect')}`}
            </Text>

            {!evalResult.isCorrect && evalResult.almostMatchHint === 'diacritics' && (
              <Text style={[styles.hintNote, { fontSize: 13 * fontScale }]}>
                {t('lesson.almostDiacritics')}
              </Text>
            )}

            {!evalResult.isCorrect && evalResult.expectedAnswerDisplay !== '' && (
              <Text style={[styles.solutionText, { fontSize: 14 * fontScale }]}>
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

            <Text style={[styles.explanationText, { fontSize: 13 * fontScale }]}>
              {currentExercise.explanation[sourceLanguage]}
            </Text>
          </View>
        )}

        {!evalResult ? (
          <Pressable
            disabled={!canCheck}
            onPress={handleCheck}
            style={[
              styles.primaryBtn,
              { backgroundColor: canCheck ? theme.primary : UI_COLORS.locked },
            ]}
          >
            <Text style={styles.primaryBtnText}>{t('lesson.check')}</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleContinue}
            style={[
              styles.primaryBtn,
              {
                backgroundColor: evalResult.isCorrect ? UI_COLORS.success : UI_COLORS.error,
              },
            ]}
          >
            <Text style={styles.primaryBtnText}>{t('lesson.continue')}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: UI_COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: UI_COLORS.card,
  },
  quitBtn: {
    padding: 6,
  },
  quitBtnText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 18,
    color: UI_COLORS.textMuted,
  },
  progressTrack: {
    flex: 1,
    height: 12,
    borderRadius: 999,
    backgroundColor: UI_COLORS.lockedBg,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  heartsText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 16,
    color: UI_COLORS.heart,
  },
  retryBanner: {
    backgroundColor: UI_COLORS.warningBg,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  retryBannerText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 12,
    color: UI_COLORS.warning,
  },
  body: {
    padding: 18,
    paddingBottom: 28,
  },
  footer: {
    backgroundColor: UI_COLORS.card,
    borderTopWidth: 1,
    borderTopColor: UI_COLORS.border,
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
    color: UI_COLORS.warning,
  },
  solutionText: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.text,
  },
  explanationText: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.textMuted,
  },
  primaryBtn: {
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 16,
    color: '#FFFFFF',
  },
  summaryWrapper: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  summaryCard: {
    backgroundColor: UI_COLORS.card,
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
    color: UI_COLORS.text,
    textAlign: 'center',
  },
  summarySub: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.textMuted,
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
