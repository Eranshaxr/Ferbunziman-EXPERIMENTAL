import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getDueSrsCards } from '../engine/srs';
import {
  HAWAR_SPECIAL_CHARS,
  LATIN_BASE_CHARS,
  SORANI_ARABIC_SPECIAL_CHARS,
  compareAnswerWithAccepted,
  getEffectiveScript,
  isRtlScript,
  selectKurdishText,
} from '../engine/unicode';
import { getVocabItem } from '../services/contentLoader';
import { useAppStore } from '../store/useAppStore';
import {
  DIALECT_THEMES,
  UI_COLORS,
  getKurdishFontFamily,
  getLatinFontFamily,
} from '../theme/dialects';

export const ReviewScreen: React.FC = () => {
  const { t } = useTranslation();
  const {
    activeDialect,
    soraniScript,
    sourceLanguage,
    fontScale,
    srsQueue,
    recordSrsReviewSuccess,
    recordExerciseMistake,
  } = useAppStore();

  const theme = DIALECT_THEMES[activeDialect];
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
      setFeedback('correct');
      setHintDiacritics(false);
    } else {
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
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>âœ¨</Text>
          <Text style={[styles.emptyTitle, { fontSize: 20 * fontScale }]}>
            {t('review.emptyTitle')}
          </Text>
          <Text style={[styles.emptyDesc, { fontSize: 14 * fontScale }]}>
            {t('review.emptyDesc')}
          </Text>
        </View>
      </ScrollView>
    );
  }

  if (!sessionActive) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.overviewCard, { borderColor: theme.primaryLight }]}>
          <Text style={[styles.title, { fontSize: 20 * fontScale }]}>{t('review.title')}</Text>
          <Text style={[styles.dueBadge, { color: theme.primary, fontSize: 16 * fontScale }]}>
            {t('review.dueCount', { count: dueCards.length })}
          </Text>

          <View style={styles.previewList}>
            {dueCards.slice(0, 5).map((card) => {
              const vocab = getVocabItem(activeDialect, card.vocabId);
              if (!vocab) return null;
              return (
                <View key={card.vocabId} style={styles.previewRow}>
                  <Text
                    style={{
                      fontFamily: getKurdishFontFamily(activeDialect, soraniScript, true),
                      fontSize: 16 * fontScale,
                      writingDirection: inputIsRtl ? 'rtl' : 'ltr',
                      color: UI_COLORS.text,
                    }}
                  >
                    {selectKurdishText(vocab.text, activeDialect, soraniScript)}
                  </Text>
                  <Text style={styles.boxTag}>{t('review.boxLabel', { box: card.box })}</Text>
                </View>
              );
            })}
          </View>

          <Pressable
            onPress={() => setSessionActive(true)}
            style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.primaryBtnText}>{t('review.startReview')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  const expectedDisplay = selectKurdishText(currentVocab.text, activeDialect, soraniScript);

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.reviewHeader}>
        <Text style={[styles.title, { fontSize: 18 * fontScale }]}>{t('review.title')}</Text>
        <Text style={[styles.dueBadge, { color: theme.primary }]}>
          {t('review.dueCount', { count: dueCards.length })}
        </Text>
      </View>

      <View style={[styles.promptCard, { borderColor: theme.primaryLight, backgroundColor: theme.surfaceTint }]}>
        <Text style={[styles.promptText, { fontSize: 22 * fontScale }]}>
          {currentVocab.translations[sourceLanguage]}
        </Text>
      </View>

      <TextInput
        editable={feedback === 'none'}
        value={answerText}
        onChangeText={setAnswerText}
        placeholder={t('lesson.typePlaceholder')}
        placeholderTextColor={UI_COLORS.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        style={[
          styles.input,
          {
            fontSize: 18 * fontScale,
            fontFamily: getKurdishFontFamily(activeDialect, soraniScript, false),
            writingDirection: inputIsRtl ? 'rtl' : 'ltr',
            textAlign: inputIsRtl ? 'right' : 'left',
          },
        ]}
      />

      {showLatinBaseRow && (
        <View style={styles.specialBar}>
          <View style={styles.keyRow}>
            {(LATIN_BASE_CHARS.slice(0, 13) as readonly string[]).map((ch) => (
              <Pressable
                key={ch}
                disabled={feedback !== 'none'}
                onPress={() => setAnswerText((prev) => `${prev}${ch}`)}
                style={[styles.charBtn, styles.charBtnSmall]}
                accessibilityLabel={`Insert ${ch}`}
              >
                <Text style={{ fontSize: 14 * fontScale, color: UI_COLORS.text }}>{ch}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.keyRow}>
            {(LATIN_BASE_CHARS.slice(13) as readonly string[]).map((ch) => (
              <Pressable
                key={ch}
                disabled={feedback !== 'none'}
                onPress={() => setAnswerText((prev) => `${prev}${ch}`)}
                style={[styles.charBtn, styles.charBtnSmall]}
                accessibilityLabel={`Insert ${ch}`}
              >
                <Text style={{ fontSize: 14 * fontScale, color: UI_COLORS.text }}>{ch}</Text>
              </Pressable>
            ))}
            <Pressable
              disabled={feedback !== 'none'}
              onPress={() => setAnswerText((prev) => `${prev} `)}
              style={[styles.charBtn, styles.spaceKey]}
              accessibilityLabel="Insert space"
            >
              <Text style={{ fontSize: 12 * fontScale, color: UI_COLORS.text }}>␣</Text>
            </Pressable>
            <Pressable
              disabled={feedback !== 'none'}
              onPress={() => setAnswerText((prev) => prev.slice(0, -1))}
              style={[styles.charBtn, styles.charBtnSmall]}
              accessibilityLabel="Backspace"
            >
              <Text style={{ fontSize: 14 * fontScale, color: UI_COLORS.text }}>⌫</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={[styles.specialBar, { flexDirection: inputIsRtl ? 'row-reverse' : 'row' }]}>
        {specialChars.map((ch) => (
          <Pressable
            key={ch}
            disabled={feedback !== 'none'}
            onPress={() => setAnswerText((prev) => `${prev}${ch}`)}
            style={styles.charBtn}
          >
            <Text
              style={{
                fontFamily: getKurdishFontFamily(activeDialect, soraniScript, true),
                fontSize: 16 * fontScale,
                color: UI_COLORS.text,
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
                feedback === 'correct' ? UI_COLORS.successBg : UI_COLORS.errorBg,
            },
          ]}
        >
          <Text
            style={[
              styles.feedbackTitle,
              { color: feedback === 'correct' ? UI_COLORS.success : UI_COLORS.error },
            ]}
          >
            {feedback === 'correct' ? `âœ“ ${t('lesson.correct')}` : `âœ• ${t('lesson.incorrect')}`}
          </Text>
          {hintDiacritics && (
            <Text style={styles.hintText}>{t('lesson.almostDiacritics')}</Text>
          )}
          {feedback === 'wrong' && (
            <Text style={styles.solutionText}>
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
            { backgroundColor: answerText.trim() ? theme.primary : UI_COLORS.locked },
          ]}
        >
          <Text style={styles.primaryBtnText}>{t('lesson.check')}</Text>
        </Pressable>
      ) : (
        <Pressable
          onPress={handleNext}
          style={[
            styles.primaryBtn,
            { backgroundColor: feedback === 'correct' ? UI_COLORS.success : UI_COLORS.error },
          ]}
        >
          <Text style={styles.primaryBtnText}>{t('lesson.continue')}</Text>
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
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderColor: UI_COLORS.border,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
  },
  emptyEmoji: { fontSize: 42 },
  emptyTitle: {
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.text,
    textAlign: 'center',
  },
  emptyDesc: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.textMuted,
    textAlign: 'center',
  },
  overviewCard: {
    backgroundColor: UI_COLORS.card,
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
    color: UI_COLORS.text,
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
    backgroundColor: UI_COLORS.bg,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  boxTag: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 12,
    color: UI_COLORS.textMuted,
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
    color: UI_COLORS.text,
  },
  input: {
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderColor: UI_COLORS.borderStrong,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: UI_COLORS.text,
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
    backgroundColor: UI_COLORS.card,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: UI_COLORS.borderStrong,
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
    color: UI_COLORS.warning,
  },
  solutionText: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 14,
    color: UI_COLORS.text,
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
});

