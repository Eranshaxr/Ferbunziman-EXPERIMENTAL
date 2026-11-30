import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getPrimaryCourse } from '../services/contentLoader';
import { useAppStore } from '../store/useAppStore';
import { DIALECT_THEMES, UI_COLORS, getLatinFontFamily } from '../theme/dialects';
import { Lesson } from '../types/content';

interface LearningPathScreenProps {
  onStartLesson: (lesson: Lesson) => void;
}

export const LearningPathScreen: React.FC<LearningPathScreenProps> = ({ onStartLesson }) => {
  const { t } = useTranslation();
  const {
    activeDialect,
    sourceLanguage,
    fontScale,
    hearts,
    refillHearts,
    progressByDialect,
  } = useAppStore();

  const theme = DIALECT_THEMES[activeDialect];
  const course = getPrimaryCourse(activeDialect);
  const completedIds = progressByDialect[activeDialect].completedLessonIds;
  const bestScores = progressByDialect[activeDialect].lessonBestScores;

  // Flatten lessons across units to compute sequential unlock status
  const orderedLessonIds = course.units.flatMap((u) => u.lessons.map((l) => l.id));

  const isLessonUnlocked = (lessonId: string): boolean => {
    const idx = orderedLessonIds.indexOf(lessonId);
    if (idx <= 0) return true;
    const prevLessonId = orderedLessonIds[idx - 1];
    return completedIds.includes(prevLessonId);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Course Banner */}
      <View style={[styles.courseBanner, { backgroundColor: theme.primary }]}>
        <Text style={[styles.courseKicker, { fontSize: 12 * fontScale }]}>
          {t('path.courseTitle', { level: course.level })}
        </Text>
        <Text style={[styles.courseTitle, { fontSize: 20 * fontScale }]}>
          {course.title[sourceLanguage]}
        </Text>
        <Text style={[styles.courseDesc, { fontSize: 13 * fontScale }]}>
          {course.description[sourceLanguage]}
        </Text>
      </View>

      {/* Unverified AI content notice */}
      <View style={styles.unverifiedBanner}>
        <Text style={[styles.unverifiedText, { fontSize: 12 * fontScale }]}>
          ℹ {t('app.unverifiedBadge')}
        </Text>
      </View>

      {hearts <= 0 && (
        <View style={styles.noHeartsCard}>
          <Text style={[styles.noHeartsTitle, { fontSize: 16 * fontScale }]}>
            {t('path.noHeartsTitle')}
          </Text>
          <Text style={[styles.noHeartsDesc, { fontSize: 13 * fontScale }]}>
            {t('path.noHeartsDesc')}
          </Text>
          <Pressable
            onPress={refillHearts}
            style={[styles.refillBtn, { backgroundColor: theme.primary }]}
          >
            <Text style={styles.refillBtnText}>{t('path.refillHearts')}</Text>
          </Pressable>
        </View>
      )}

      {/* Units & Lessons */}
      {course.units.map((unit) => (
        <View key={unit.id} style={styles.unitBlock}>
          <View style={[styles.unitHeader, { borderLeftColor: theme.primary }]}>
            <Text style={[styles.unitKicker, { color: theme.primary, fontSize: 12 * fontScale }]}>
              {t('path.unit', { number: unit.order })}
            </Text>
            <Text style={[styles.unitTitle, { fontSize: 18 * fontScale }]}>
              {unit.title[sourceLanguage]}
            </Text>
            <Text style={[styles.unitDesc, { fontSize: 13 * fontScale }]}>
              {unit.description[sourceLanguage]}
            </Text>
          </View>

          <View style={styles.lessonsList}>
            {unit.lessons.map((lesson, idx) => {
              const unlocked = isLessonUnlocked(lesson.id);
              const completed = completedIds.includes(lesson.id);
              const bestScore = bestScores[lesson.id];
              const canPlay = unlocked && hearts > 0;

              return (
                <Pressable
                  key={lesson.id}
                  disabled={!canPlay}
                  onPress={() => onStartLesson(lesson)}
                  style={[
                    styles.lessonNode,
                    idx % 2 === 1 && styles.lessonNodeOffset,
                    completed && { borderColor: UI_COLORS.success, backgroundColor: '#F0FDF4' },
                    !unlocked && styles.lessonNodeLocked,
                  ]}
                >
                  <View style={styles.lessonRow}>
                    <View
                      style={[
                        styles.lessonBadge,
                        {
                          backgroundColor: !unlocked
                            ? UI_COLORS.locked
                            : completed
                              ? UI_COLORS.success
                              : theme.primary,
                        },
                      ]}
                    >
                      <Text style={styles.lessonBadgeText}>
                        {!unlocked ? '🔒' : completed ? '✓' : String(lesson.order)}
                      </Text>
                    </View>

                    <View style={styles.lessonMeta}>
                      <Text style={[styles.lessonTitle, { fontSize: 16 * fontScale }]}>
                        {lesson.title[sourceLanguage]}
                      </Text>
                      <Text style={[styles.lessonSub, { fontSize: 13 * fontScale }]}>
                        {unlocked
                          ? `${lesson.subtitle[sourceLanguage]} · ${lesson.exercises.length} ★+${lesson.xpReward}`
                          : t('path.locked')}
                      </Text>
                      {bestScore !== undefined && (
                        <Text style={[styles.bestScore, { fontSize: 12 * fontScale }]}>
                          Best: {bestScore}%
                        </Text>
                      )}
                    </View>

                    {canPlay && (
                      <View
                        style={[
                          styles.playPill,
                          { backgroundColor: completed ? UI_COLORS.success : theme.primary },
                        ]}
                      >
                        <Text style={styles.playPillText}>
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
      ))}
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
    color: 'rgba(255,255,255,0.85)',
    textTransform: 'uppercase',
  },
  courseTitle: {
    fontFamily: getLatinFontFamily(true),
    color: '#FFFFFF',
  },
  courseDesc: {
    fontFamily: getLatinFontFamily(false),
    color: 'rgba(255,255,255,0.9)',
  },
  unverifiedBanner: {
    backgroundColor: UI_COLORS.warningBg,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  unverifiedText: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.warning,
  },
  noHeartsCard: {
    backgroundColor: UI_COLORS.errorBg,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  noHeartsTitle: {
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.error,
  },
  noHeartsDesc: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.text,
  },
  refillBtn: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  refillBtnText: {
    fontFamily: getLatinFontFamily(true),
    color: '#FFFFFF',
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
    color: UI_COLORS.text,
  },
  unitDesc: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.textMuted,
  },
  lessonsList: {
    gap: 12,
  },
  lessonNode: {
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: UI_COLORS.border,
    borderRadius: 18,
    padding: 14,
  },
  lessonNodeOffset: {
    marginLeft: 14,
  },
  lessonNodeLocked: {
    backgroundColor: UI_COLORS.lockedBg,
    opacity: 0.78,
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
    fontSize: 16,
    color: '#FFFFFF',
  },
  lessonMeta: {
    flex: 1,
    gap: 2,
  },
  lessonTitle: {
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.text,
  },
  lessonSub: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.textMuted,
  },
  bestScore: {
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.success,
  },
  playPill: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  playPillText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
    color: '#FFFFFF',
  },
});
