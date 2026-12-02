import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getLocalizedText, getSourceDirection, isSourceRtl } from '../engine/unicode';
import { getPrimaryCourse } from '../services/contentLoader';
import { useAppStore } from '../store/useAppStore';
import { getLatinFontFamily } from '../theme/dialects';
import { useAppTheme } from '../theme/useTheme';
import { Lesson } from '../types/content';

interface LearningPathScreenProps {
  onStartLesson: (lesson: Lesson) => void;
}

const CULTURE_CHAPTER_TITLE = {
  de: 'Kapitel 2: Kultur & Traditionen',
  en: 'Chapter 2: Culture & Traditions',
  tr: 'Bölüm 2: Kültür ve Gelenekler',
  fa: 'فصل دوم: فرهنگ و آیین‌ها',
  fa_hawar: 'Fasl-e dovvom: Farhang va âyîn-hâ',
};

const CULTURE_CHAPTER_SUB = {
  de: 'Feste, Kleidung, Gastfreundschaft, Musik und Bräuche (Einheiten 16–20)',
  en: 'Festivals, clothing, hospitality, music and customs (Units 16–20)',
  tr: 'Bayramlar, kıyafetler, misafirperverlik, müzik ve gelenekler (Bölüm 16–20)',
  fa: 'جشن‌ها، پوشاک، مهمان‌نوازی، موسیقی و آداب‌ورسوم (بخش‌های ۱۶ تا ۲۰)',
  fa_hawar: 'Caşn-hâ, pûşâk, mehmânnavâzî, mûsîqî va âdâb (Baxş-hâ-ye 16–20)',
};

export const LearningPathScreen: React.FC<LearningPathScreenProps> = ({ onStartLesson }) => {
  const { t } = useTranslation();
  const { tokens } = useAppTheme();
  const {
    activeDialect,
    sourceLanguage,
    persianScript,
    fontScale,
    hearts,
    refillHearts,
    progressByDialect,
  } = useAppStore();

  const course = getPrimaryCourse(activeDialect);
  const srcRtl = isSourceRtl(sourceLanguage, persianScript);
  const srcDir = getSourceDirection(sourceLanguage, persianScript);
  const completedIds = progressByDialect[activeDialect].completedLessonIds;
  const bestScores = progressByDialect[activeDialect].lessonBestScores;

  const orderedLessonIds = course.units.flatMap((u) => u.lessons.map((l) => l.id));

  const isLessonUnlocked = (lessonId: string): boolean => {
    const idx = orderedLessonIds.indexOf(lessonId);
    if (idx <= 0) return true;
    const prevLessonId = orderedLessonIds[idx - 1];
    return completedIds.includes(prevLessonId);
  };

  return (
    <ScrollView
      style={{ backgroundColor: tokens.background }}
      contentContainerStyle={styles.container}
    >
      {/* Course Banner */}
      <View
        style={[
          styles.courseBanner,
          { backgroundColor: tokens.surface, borderColor: tokens.green, borderWidth: 2 },
        ]}
      >
        <Text style={[styles.courseKicker, { color: tokens.green, fontSize: 12 * fontScale }]}>
          {t('path.courseTitle', { level: course.level })}
        </Text>
        <Text style={[styles.courseTitle, { color: tokens.textPrimary, fontSize: 20 * fontScale }]}>
          {getLocalizedText(course.title, sourceLanguage, persianScript)}
        </Text>
        <Text style={[styles.courseDesc, { color: tokens.textSecondary, fontSize: 13 * fontScale }]}>
          {getLocalizedText(course.description, sourceLanguage, persianScript)}
        </Text>
      </View>

      {/* Unverified AI content notice */}
      <View style={[styles.unverifiedBanner, { backgroundColor: tokens.goldContainer }]}>
        <Text style={[styles.unverifiedText, { color: tokens.gold, fontSize: 12 * fontScale }]}>
          ℹ {t('app.unverifiedBadge')}
        </Text>
      </View>

      {hearts <= 0 && (
        <View
          style={[
            styles.noHeartsCard,
            { backgroundColor: tokens.redContainer, borderColor: tokens.red, borderWidth: 1.5 },
          ]}
        >
          <Text style={[styles.noHeartsTitle, { color: tokens.redText, fontSize: 16 * fontScale }]}>
            ♥ {t('path.noHeartsTitle')}
          </Text>
          <Text style={[styles.noHeartsDesc, { color: tokens.textPrimary, fontSize: 13 * fontScale }]}>
            {t('path.noHeartsDesc')}
          </Text>
          <Pressable
            onPress={refillHearts}
            style={[
              styles.refillBtn,
              {
                backgroundColor: tokens.green,
                borderBottomWidth: 3,
                borderBottomColor: tokens.greenPressed,
              },
            ]}
          >
            <Text style={[styles.refillBtnText, { color: tokens.onGreen }]}>
              {t('path.refillHearts')}
            </Text>
          </Pressable>
        </View>
      )}

      {/* Units & Lessons */}
      {course.units.map((unit, uIdx) => {
        const isFirstCultureUnit =
          unit.chapter === 'culture' &&
          (uIdx === 0 || course.units[uIdx - 1]?.chapter !== 'culture');

        return (
          <View key={unit.id} style={styles.unitBlock}>
            {isFirstCultureUnit && (
              <View
                style={[
                  styles.chapterBanner,
                  {
                    backgroundColor: tokens.goldContainer,
                    borderColor: tokens.gold,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chapterTitle,
                    { color: tokens.gold, fontSize: 17 * fontScale, writingDirection: srcDir, textAlign: srcRtl ? 'right' : 'left' },
                  ]}
                >
                  ✦ {getLocalizedText(CULTURE_CHAPTER_TITLE, sourceLanguage, persianScript)}
                </Text>
                <Text
                  style={[
                    styles.chapterSub,
                    { color: tokens.textPrimary, fontSize: 13 * fontScale, writingDirection: srcDir, textAlign: srcRtl ? 'right' : 'left' },
                  ]}
                >
                  {getLocalizedText(CULTURE_CHAPTER_SUB, sourceLanguage, persianScript)}
                </Text>
              </View>
            )}
            <View style={[styles.unitHeader, { borderLeftColor: unit.chapter === 'culture' ? tokens.gold : tokens.green }]}>
            <Text style={[styles.unitKicker, { color: tokens.green, fontSize: 12 * fontScale }]}>
              {t('path.unit', { number: unit.order })}
            </Text>
            <Text style={[styles.unitTitle, { color: tokens.textPrimary, fontSize: 18 * fontScale }]}>
              {getLocalizedText(unit.title, sourceLanguage, persianScript)}
            </Text>
            <Text style={[styles.unitDesc, { color: tokens.textSecondary, fontSize: 13 * fontScale }]}>
              {getLocalizedText(unit.description, sourceLanguage, persianScript)}
            </Text>
          </View>

          {unit.grammarNote && (
            <View
              style={[
                styles.grammarCard,
                {
                  backgroundColor: tokens.surfaceElevated,
                  borderColor: tokens.border,
                  borderLeftColor: srcRtl ? tokens.border : tokens.gold,
                  borderRightColor: srcRtl ? tokens.gold : tokens.border,
                  borderLeftWidth: srcRtl ? 1.5 : 4,
                  borderRightWidth: srcRtl ? 4 : 1.5,
                },
              ]}
            >
              <Text
                style={[
                  styles.grammarTitle,
                  { color: tokens.gold, fontSize: 13 * fontScale, writingDirection: srcDir, textAlign: srcRtl ? 'right' : 'left' },
                ]}
              >
                💡 {getLocalizedText(unit.grammarNote.title, sourceLanguage, persianScript)}
              </Text>
              <Text
                style={[
                  styles.grammarSummary,
                  { color: tokens.textSecondary, fontSize: 13 * fontScale, writingDirection: srcDir, textAlign: srcRtl ? 'right' : 'left' },
                ]}
              >
                {getLocalizedText(unit.grammarNote.summary, sourceLanguage, persianScript)}
              </Text>
            </View>
          )}

          {unit.cultureCard && (
            <View
              style={[
                styles.grammarCard,
                {
                  backgroundColor: tokens.goldContainer,
                  borderColor: tokens.gold,
                  borderLeftWidth: srcRtl ? 1.5 : 4,
                  borderRightWidth: srcRtl ? 4 : 1.5,
                  borderLeftColor: tokens.gold,
                  borderRightColor: tokens.gold,
                },
              ]}
            >
              <Text
                style={[
                  styles.grammarTitle,
                  { color: tokens.gold, fontSize: 13 * fontScale, writingDirection: srcDir, textAlign: srcRtl ? 'right' : 'left' },
                ]}
              >
                ☀ {getLocalizedText(unit.cultureCard.title, sourceLanguage, persianScript)}
              </Text>
              <Text
                style={[
                  styles.grammarSummary,
                  { color: tokens.textPrimary, fontSize: 13 * fontScale, writingDirection: srcDir, textAlign: srcRtl ? 'right' : 'left' },
                ]}
              >
                {getLocalizedText(unit.cultureCard.body, sourceLanguage, persianScript)}
              </Text>
            </View>
          )}

          <View style={styles.lessonsList}>
            {unit.lessons.map((lesson, idx) => {
              const unlocked = isLessonUnlocked(lesson.id);
              const completed = completedIds.includes(lesson.id);
              const isMilestone = idx === unit.lessons.length - 1;
              const bestScore = bestScores[lesson.id];
              const canPlay = unlocked && hearts > 0;

              const nodeBg = !unlocked
                ? tokens.surfaceElevated
                : completed
                  ? isMilestone
                    ? tokens.goldContainer
                    : tokens.greenContainer
                  : tokens.surface;

              const nodeBorder = !unlocked
                ? tokens.border
                : isMilestone
                  ? tokens.gold
                  : tokens.green;

              const badgeBg = !unlocked
                ? tokens.textDisabled
                : isMilestone
                  ? tokens.gold
                  : tokens.green;

              const badgeFg = !unlocked
                ? tokens.surface
                : isMilestone
                  ? tokens.onGold
                  : tokens.onGreen;

              return (
                <Pressable
                  key={lesson.id}
                  disabled={!canPlay}
                  onPress={() => onStartLesson(lesson)}
                  style={({ pressed }) => [
                    styles.lessonNode,
                    idx % 2 === 1 && styles.lessonNodeOffset,
                    {
                      backgroundColor: nodeBg,
                      borderColor: nodeBorder,
                      opacity: pressed && canPlay ? 0.88 : 1,
                    },
                  ]}
                >
                  <View style={styles.lessonRow}>
                    <View style={[styles.lessonBadge, { backgroundColor: badgeBg }]}>
                      <Text style={[styles.lessonBadgeText, { color: badgeFg }]}>
                        {!unlocked ? '🔒' : completed ? '✓' : isMilestone ? '★' : String(lesson.order)}
                      </Text>
                    </View>

                    <View style={styles.lessonMeta}>
                      <Text
                        style={[
                          styles.lessonTitle,
                          {
                            color: unlocked ? tokens.textPrimary : tokens.textDisabled,
                            fontSize: 16 * fontScale,
                          },
                        ]}
                      >
                        {getLocalizedText(lesson.title, sourceLanguage, persianScript)}
                      </Text>
                      <Text
                        style={[
                          styles.lessonSub,
                          {
                            color: unlocked ? tokens.textSecondary : tokens.textDisabled,
                            fontSize: 13 * fontScale,
                          },
                        ]}
                      >
                        {unlocked
                          ? `${getLocalizedText(lesson.subtitle, sourceLanguage, persianScript)} · ${lesson.exercises.length} ★+${lesson.xpReward}`
                          : t('path.locked')}
                      </Text>
                      {bestScore !== undefined && (
                        <Text style={[styles.bestScore, { color: tokens.gold, fontSize: 12 * fontScale }]}>
                          ★ {bestScore}%
                        </Text>
                      )}
                    </View>

                    {canPlay && (
                      <View
                        style={[
                          styles.playPill,
                          {
                            backgroundColor: isMilestone ? tokens.gold : tokens.green,
                            borderBottomWidth: 3,
                            borderBottomColor: isMilestone ? tokens.goldPressed : tokens.greenPressed,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.playPillText,
                            { color: isMilestone ? tokens.onGold : tokens.onGreen },
                          ]}
                        >
                          {completed ? t('path.repeat') : t('path.start')}
                        </Text>
                      </View>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  courseBanner: {
    borderRadius: 18,
    padding: 18,
    gap: 4,
  },
  courseKicker: {
    fontFamily: getLatinFontFamily(true),
    textTransform: 'uppercase',
  },
  courseTitle: {
    fontFamily: getLatinFontFamily(true),
  },
  courseDesc: {
    fontFamily: getLatinFontFamily(false),
  },
  unverifiedBanner: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  unverifiedText: {
    fontFamily: getLatinFontFamily(false),
  },
  noHeartsCard: {
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  noHeartsTitle: {
    fontFamily: getLatinFontFamily(true),
  },
  noHeartsDesc: {
    fontFamily: getLatinFontFamily(false),
  },
  refillBtn: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  refillBtnText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
  },
  unitBlock: {
    gap: 12,
  },
  unitHeader: {
    borderLeftWidth: 4,
    paddingLeft: 12,
    gap: 2,
  },
  unitKicker: {
    fontFamily: getLatinFontFamily(true),
    textTransform: 'uppercase',
  },
  unitTitle: {
    fontFamily: getLatinFontFamily(true),
  },
  unitDesc: {
    fontFamily: getLatinFontFamily(false),
  },
  grammarCard: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  grammarTitle: {
    fontFamily: getLatinFontFamily(true),
  },
  grammarSummary: {
    fontFamily: getLatinFontFamily(false),
  },
  chapterBanner: {
    borderWidth: 2,
    borderRadius: 18,
    padding: 16,
    gap: 4,
    marginTop: 8,
  },
  chapterTitle: {
    fontFamily: getLatinFontFamily(true),
  },
  chapterSub: {
    fontFamily: getLatinFontFamily(false),
  },
  lessonsList: {
    gap: 12,
  },
  lessonNode: {
    borderWidth: 2,
    borderRadius: 18,
    padding: 14,
  },
  lessonNodeOffset: {
    marginLeft: 14,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  lessonBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonBadgeText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 17,
  },
  lessonMeta: {
    flex: 1,
    gap: 2,
  },
  lessonTitle: {
    fontFamily: getLatinFontFamily(true),
  },
  lessonSub: {
    fontFamily: getLatinFontFamily(false),
  },
  bestScore: {
    fontFamily: getLatinFontFamily(true),
  },
  playPill: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  playPillText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
  },
});
