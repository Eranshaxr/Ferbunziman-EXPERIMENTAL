import { SoundManager } from '../services/soundManager';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getDueSrsCards } from '../engine/srs';
import {
  HAWAR_SPECIAL_CHARS,
  QWERTY_ROWS,
  SORANI_ARABIC_SPECIAL_CHARS,
  compareAnswerWithAccepted,
  getEffectiveScript,
  isRtlScript,
  selectKurdishText, getLocalizedText } from '../engine/unicode';
import { getVocabItem } from '../services/contentLoader';
import { useAppStore } from '../store/useAppStore';
import { getDialectTheme, getKurdishFontFamily, getLatinFontFamily } from '../theme/dialects';
import { useAppTheme } from '../theme/useTheme';

export const ReviewScreen: React.FC = () => {
  const { t } = useTranslation();
  const {
    activeDialect,
    soraniScript,
    sourceLanguage,
    persianScript,
    fontScale,
    srsQueue,
    recordSrsReviewSuccess,
    recordExerciseMistake,
  } = useAppStore();

  const { tokens } = useAppTheme();
  const theme = getDialectTheme(activeDialect, tokens);
  const [inputFocused, setInputFocused] = useState(false);
  const effectiveScript = getEffectiveScript(activeDialect, soraniScript);
  const inputIsRtl = isRtlScript(activeDialect, effectiveScript);

  const dueCards = useMemo(
    () => getDueSrsCards(srsQueue, activeDialect),
    [srsQueue, activeDialect]
  );

  const [sessionActive, setSessionActive] = useState(false);
  const [answerText, setAnswerText] = useState('');
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [hintDiacritics, setHintDiacritics] = useState(false);

  const currentCard = dueCards[0];
  const currentVocab = currentCard ? getVocabItem(activeDialect, currentCard.vocabId) : undefined;

  const specialChars = inputIsRtl ? SORANI_ARABIC_SPECIAL_CHARS : HAWAR_SPECIAL_CHARS;
  // Show full a-z row for Hawar script (Kurmanci + Sorani Hawar)
  const showLatinBaseRow = !inputIsRtl;

  const handleCheck = () => {
    if (!currentVocab) return;
    const expected = selectKurdishText(currentVocab.text, activeDialect, soraniScript);
    const res = compareAnswerWithAccepted(answerText, [expected], {
      isKurdish: true,
      dialect: activeDialect,
      script: effectiveScript,
    });

    if (res.isMatch) {
      SoundManager.playCorrect().catch(() => {});
      setFeedback('correct');
      setHintDiacritics(false);
    } else {
      SoundManager.playIncorrect().catch(() => {});
      setFeedback('wrong');
      setHintDiacritics(res.almostMatchHint === 'diacritics');
    }
  };

  const handleNext = () => {
    if (!currentCard) return;
    if (feedback === 'correct') {
      recordSrsReviewSuccess(currentCard.vocabId, activeDialect);
    } else if (feedback === 'wrong') {
      recordExerciseMistake([currentCard.vocabId], activeDialect);
    }
    setAnswerText('');
    setFeedback('none');
    setHintDiacritics(false);
  };

  if (dueCards.length === 0 || !currentVocab) {
    return (
      <ScrollView style={{ backgroundColor: tokens.background }} contentContainerStyle={styles.container}>
        <View style={[styles.emptyCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <Text style={styles.emptyEmoji}>✨</Text>
          <Text style={[styles.emptyTitle, { color: tokens.textPrimary, fontSize: 20 * fontScale }]}>
            {t('review.emptyTitle')}
          </Text>
          <Text style={[styles.emptyDesc, { color: tokens.textSecondary, fontSize: 14 * fontScale }]}>
            {t('review.emptyDesc')}
          </Text>
        </View>
      </ScrollView>
    );
  }

  if (!sessionActive) {
    return (
      <ScrollView style={{ backgroundColor: tokens.background }} contentContainerStyle={styles.container}>
        <View style={[styles.overviewCard, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
          <Text style={[styles.title, { color: tokens.textPrimary, fontSize: 20 * fontScale }]}>{t('review.title')}</Text>
          <Text style={[styles.dueBadge, { color: theme.primary, fontSize: 16 * fontScale }]}>
            {t('review.dueCount', { count: dueCards.length })}
          </Text>

          <View style={styles.previewList}>
            {dueCards.slice(0, 5).map((card) => {
              const vocab = getVocabItem(activeDialect, card.vocabId);
              if (!vocab) return null;
              return (
                <View key={card.vocabId} style={[styles.previewRow, { backgroundColor: tokens.surfaceElevated }]}>
                  <Text
                    style={{
                      fontFamily: getKurdishFontFamily(activeDialect, soraniScript, true),
                      fontSize: 16 * fontScale,
                      writingDirection: inputIsRtl ? 'rtl' : 'ltr',
                                          }}
                  >
                    {selectKurdishText(vocab.text, activeDialect, soraniScript)}
                  </Text>
                  <Text style={[styles.boxTag, { color: tokens.textSecondary }]}>{t('review.boxLabel', { box: card.box })}</Text>
                </View>
              );
            })}
          </View>

          <Pressable
            onPress={() => setSessionActive(true)}
            style={[styles.primaryBtn, { backgroundColor: tokens.green, borderBottomWidth: 3, borderBottomColor: tokens.greenPressed }]}
          >
            <Text style={[styles.primaryBtnText, { color: tokens.onGreen }]}>{t('review.startReview')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  const expectedDisplay = selectKurdishText(currentVocab.text, activeDialect, soraniScript);

  return (
    <ScrollView style={{ backgroundColor: tokens.background }} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.reviewHeader}>
        <Text style={[styles.title, { color: tokens.textPrimary, fontSize: 18 * fontScale }]}>{t('review.title')}</Text>
        <Text style={[styles.dueBadge, { color: theme.primary }]}>
          {t('review.dueCount', { count: dueCards.length })}
        </Text>
      </View>

      <View style={[styles.promptCard, { borderColor: tokens.border, backgroundColor: tokens.surface }]}>
        <Text style={[styles.promptText, { color: tokens.textPrimary, fontSize: 22 * fontScale }]}>
          {getLocalizedText(currentVocab.translations, sourceLanguage, persianScript)}
        </Text>
      </View>

      <TextInput
        editable={feedback === 'none'}
        value={answerText}
        onChangeText={setAnswerText}
        placeholder={t('lesson.typePlaceholder')}
        placeholderTextColor={tokens.textDisabled}
        onFocus={() => setInputFocused(true)}
        onBlur={() => setInputFocused(false)}
        autoCapitalize="none"
        autoCorrect={false}
        style={[
          styles.input,
          {
            fontSize: 18 * fontScale,
            fontFamily: getKurdishFontFamily(activeDialect, soraniScript, false),
            writingDirection: inputIsRtl ? 'rtl' : 'ltr',
            textAlign: inputIsRtl ? 'right' : 'left',
            backgroundColor: tokens.surface,
            color: tokens.textPrimary,
            borderColor: inputFocused ? tokens.green : tokens.border,
          },
        ]}
      />

      {showLatinBaseRow && (
        <View style={styles.specialBar}>
          {QWERTY_ROWS.map((row, rowIdx) => (
            <View key={rowIdx} style={styles.keyRow}>
              {row.map((ch) => (
                <Pressable
                  key={ch}
                  disabled={feedback !== 'none'}
                  onPress={() => setAnswerText((prev) => `${prev}${ch}`)}
                  style={[styles.charBtn, styles.charBtnSmall, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
                  accessibilityLabel={`Insert ${ch}`}
                >
                  <Text style={{ fontSize: 14 * fontScale, color: tokens.textPrimary }}>{ch}</Text>
                </Pressable>
              ))}
              {rowIdx === 2 && (
                <>
                  <Pressable
                    disabled={feedback !== 'none'}
                    onPress={() => setAnswerText((prev) => `${prev} `)}
                    style={[styles.charBtn, styles.spaceKey, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
                    accessibilityLabel="Insert space"
                  >
                    <Text style={{ fontSize: 12 * fontScale, color: tokens.textPrimary }}>␣</Text>
                  </Pressable>
                  <Pressable
                    disabled={feedback !== 'none'}
                    onPress={() => setAnswerText((prev) => prev.slice(0, -1))}
                    style={[styles.charBtn, styles.charBtnSmall, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
                    accessibilityLabel="Backspace"
                  >
                    <Text style={{ fontSize: 14 * fontScale, color: tokens.textPrimary }}>⌫</Text>
                  </Pressable>
                </>
              )}
            </View>
          ))}
        </View>
      )}

      <View style={[styles.specialBar, { flexDirection: inputIsRtl ? 'row-reverse' : 'row' }]}>
        {specialChars.map((ch) => (
          <Pressable
            key={ch}
            disabled={feedback !== 'none'}
            onPress={() => setAnswerText((prev) => `${prev}${ch}`)}
            style={[styles.charBtn, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
          >
            <Text
              style={{
                fontFamily: getKurdishFontFamily(activeDialect, soraniScript, true),
                fontSize: 16 * fontScale,
                              }}
            >
              {ch}
            </Text>
          </Pressable>
        ))}
      </View>

      {feedback !== 'none' && (
        <View
          style={[
            styles.feedbackBox,
            {
              backgroundColor:
                feedback === 'correct' ? tokens.greenContainer : tokens.redContainer,
            },
          ]}
        >
          <Text
            style={[
              styles.feedbackTitle,
              { color: feedback === 'correct' ? tokens.green : tokens.redText },
            ]}
          >
            {feedback === 'correct' ? `✓ ${t('lesson.correct')}` : `✕ ${t('lesson.incorrect')}`}
          </Text>
          {hintDiacritics && (
            <Text style={[styles.hintText, { color: tokens.gold }]}>{t('lesson.almostDiacritics')}</Text>
          )}
          {feedback === 'wrong' && (
            <Text style={[styles.solutionText, { color: tokens.textPrimary }]}>
              {t('lesson.correctSolution')}{' '}
              <Text style={{ fontFamily: getKurdishFontFamily(activeDialect, soraniScript, true) }}>
                {expectedDisplay}
              </Text>
            </Text>
          )}
        </View>
      )}

      {feedback === 'none' ? (
        <Pressable
          disabled={answerText.trim().length === 0}
          onPress={handleCheck}
          style={[
            styles.primaryBtn,
            { backgroundColor: answerText.trim() ? tokens.green : tokens.surfaceElevated },
          ]}
        >
          <Text style={[styles.primaryBtnText, { color: tokens.onGreen }]}>{t('lesson.check')}</Text>
        </Pressable>
      ) : (
        <Pressable
          onPress={handleNext}
          style={[
            styles.primaryBtn,
            { backgroundColor: feedback === 'correct' ? tokens.green : tokens.red },
          ]}
        >
          <Text style={[styles.primaryBtnText, { color: tokens.onGreen }]}>{t('lesson.continue')}</Text>
        </Pressable>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  emptyCard: {
        borderWidth: 2,
        borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
  },
  emptyEmoji: { fontSize: 42 },
  emptyTitle: {
    fontFamily: getLatinFontFamily(true),
        textAlign: 'center',
  },
  emptyDesc: {
    fontFamily: getLatinFontFamily(false),
        textAlign: 'center',
  },
  overviewCard: {
        borderWidth: 2,
    borderRadius: 20,
    padding: 20,
    gap: 14,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: getLatinFontFamily(true),
      },
  dueBadge: {
    fontFamily: getLatinFontFamily(true),
  },
  previewList: {
    gap: 8,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
        borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  boxTag: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 12,
      },
  promptCard: {
    borderWidth: 2,
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  promptText: {
    fontFamily: getLatinFontFamily(true),
      },
  input: {
        borderWidth: 2,
        borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
      },
  specialBar: {
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  keyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    justifyContent: 'center',
    width: '100%',
  },
  charBtn: {
        borderWidth: 1.5,
    borderBottomWidth: 3,
        borderRadius: 10,
    minWidth: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  charBtnSmall: {
    minWidth: 30,
    height: 34,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  spaceKey: {
    minWidth: 52,
    height: 34,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  feedbackBox: {
    borderRadius: 14,
    padding: 14,
    gap: 4,
  },
  feedbackTitle: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 16,
  },
  hintText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
      },
  solutionText: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 14,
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
});



