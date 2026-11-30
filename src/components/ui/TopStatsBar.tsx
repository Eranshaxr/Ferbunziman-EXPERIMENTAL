import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dailyGoalMinutesToXpTarget, useAppStore } from '../../store/useAppStore';
import { DIALECT_THEMES, UI_COLORS, getLatinFontFamily } from '../../theme/dialects';

interface TopStatsBarProps {
  onOpenSettings?: () => void;
}

export const TopStatsBar: React.FC<TopStatsBarProps> = ({ onOpenSettings }) => {
  const { t } = useTranslation();
  const {
    activeDialect,
    setActiveDialect,
    soraniScript,
    toggleSoraniScript,
    xp,
    todayXp,
    dailyGoalMinutes,
    streakDays,
    hearts,
    maxHearts,
    fontScale,
  } = useAppStore();

  const theme = DIALECT_THEMES[activeDialect];
  const targetXp = dailyGoalMinutesToXpTarget(dailyGoalMinutes);
  const progressRatio = Math.min(1, todayXp / Math.max(1, targetXp));

  return (
    <View style={[styles.wrapper, { borderBottomColor: UI_COLORS.border }]}>
      <View style={styles.topRow}>
        {/* Dialect switcher pills — strict separation of Kurmanci & Sorani */}
        <View style={styles.dialectSwitcher}>
          <Pressable
            onPress={() => setActiveDialect('kurmanci')}
            accessibilityRole="button"
            style={[
              styles.dialectChip,
              activeDialect === 'kurmanci' && {
                backgroundColor: DIALECT_THEMES.kurmanci.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.dialectChipText,
                { fontSize: 13 * fontScale },
                activeDialect === 'kurmanci' && styles.dialectChipTextActive,
              ]}
            >
              Kurmancî
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveDialect('sorani')}
            accessibilityRole="button"
            style={[
              styles.dialectChip,
              activeDialect === 'sorani' && {
                backgroundColor: DIALECT_THEMES.sorani.primary,
              },
            ]}
          >
            <Text
              style={[
                styles.dialectChipText,
                { fontSize: 13 * fontScale },
                activeDialect === 'sorani' && styles.dialectChipTextActive,
              ]}
            >
              Soranî
            </Text>
          </Pressable>
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricBadge} accessibilityLabel="Streak">
            <Text style={[styles.metricValue, { color: UI_COLORS.streak, fontSize: 14 * fontScale }]}>
              🔥 {streakDays}
            </Text>
          </View>
          <View style={styles.metricBadge} accessibilityLabel="XP">
            <Text style={[styles.metricValue, { color: UI_COLORS.xp, fontSize: 14 * fontScale }]}>
              ★ {xp}
            </Text>
          </View>
          <View style={styles.metricBadge} accessibilityLabel="Hearts">
            <Text style={[styles.metricValue, { color: UI_COLORS.heart, fontSize: 14 * fontScale }]}>
              ♥ {hearts}/{maxHearts}
            </Text>
          </View>
        </View>
      </View>

      {/* Daily Goal Progress + optional Sorani script quick switch */}
      <View style={styles.goalRow}>
        <View style={styles.goalBarContainer}>
          <View style={styles.goalTextRow}>
            <Text style={[styles.goalLabel, { fontSize: 12 * fontScale }]}>
              {t('path.dailyGoal', { current: todayXp, target: targetXp })}
            </Text>
          </View>
          <View style={styles.goalTrack}>
            <View
              style={[
                styles.goalFill,
                { width: `${Math.round(progressRatio * 100)}%`, backgroundColor: theme.primary },
              ]}
            />
          </View>
        </View>

        {activeDialect === 'sorani' && (
          <Pressable
            onPress={toggleSoraniScript}
            style={[styles.scriptPill, { borderColor: theme.primary, backgroundColor: theme.surfaceTint }]}
            accessibilityRole="button"
          >
            <Text style={[styles.scriptPillText, { color: theme.primary, fontSize: 12 * fontScale }]}>
              {soraniScript === 'arabic' ? 'ع ← Hawar' : 'Hawar → سۆرانی'}
            </Text>
          </Pressable>
        )}

        {onOpenSettings && activeDialect !== 'sorani' && (
          <Pressable onPress={onOpenSettings} style={styles.settingsHint}>
            <Text style={[styles.settingsHintText, { color: theme.primary }]}>{theme.label}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: UI_COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dialectSwitcher: {
    flexDirection: 'row',
    backgroundColor: UI_COLORS.lockedBg,
    borderRadius: 999,
    padding: 3,
    gap: 4,
  },
  dialectChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  dialectChipText: {
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.textMuted,
  },
  dialectChipTextActive: {
    color: '#FFFFFF',
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metricBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: UI_COLORS.bg,
  },
  metricValue: {
    fontFamily: getLatinFontFamily(true),
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  goalBarContainer: {
    flex: 1,
    gap: 4,
  },
  goalTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  goalLabel: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.textMuted,
  },
  goalTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: UI_COLORS.lockedBg,
    overflow: 'hidden',
  },
  goalFill: {
    height: '100%',
    borderRadius: 999,
  },
  scriptPill: {
    borderWidth: 1.5,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  scriptPillText: {
    fontFamily: getLatinFontFamily(true),
  },
  settingsHint: {
    paddingHorizontal: 6,
  },
  settingsHintText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 12,
  },
});
