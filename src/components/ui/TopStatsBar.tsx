import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dailyGoalMinutesToXpTarget, useAppStore } from '../../store/useAppStore';
import { getDialectTheme, getLatinFontFamily } from '../../theme/dialects';
import { useAppTheme } from '../../theme/useTheme';

interface TopStatsBarProps {
  onOpenSettings?: () => void;
}

export const TopStatsBar: React.FC<TopStatsBarProps> = ({ onOpenSettings }) => {
  const { t } = useTranslation();
  const { tokens } = useAppTheme();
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

  const theme = getDialectTheme(activeDialect, tokens);
  const targetXp = dailyGoalMinutesToXpTarget(dailyGoalMinutes);
  const progressRatio = Math.min(1, todayXp / Math.max(1, targetXp));

  return (
    <View
      style={[
        styles.wrapper,
        { backgroundColor: tokens.surface, borderBottomColor: tokens.border },
      ]}
    >
      <View style={styles.topRow}>
        {/* Dialect switcher pills — strict separation of Kurmanci & Sorani */}
        <View style={[styles.dialectSwitcher, { backgroundColor: tokens.surfaceElevated }]}>
          <Pressable
            onPress={() => setActiveDialect('kurmanci')}
            accessibilityRole="button"
            style={[
              styles.dialectChip,
              activeDialect === 'kurmanci' && { backgroundColor: tokens.green },
            ]}
          >
            <Text
              style={[
                styles.dialectChipText,
                { fontSize: 13 * fontScale, color: tokens.textSecondary },
                activeDialect === 'kurmanci' && { color: tokens.onGreen },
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
              activeDialect === 'sorani' && { backgroundColor: tokens.green },
            ]}
          >
            <Text
              style={[
                styles.dialectChipText,
                { fontSize: 13 * fontScale, color: tokens.textSecondary },
                activeDialect === 'sorani' && { color: tokens.onGreen },
              ]}
            >
              Soranî
            </Text>
          </Pressable>
        </View>

        <View style={styles.metricsRow}>
          <View
            style={[styles.metricBadge, { backgroundColor: tokens.surfaceElevated }]}
            accessibilityLabel="Streak"
          >
            <Text style={[styles.metricValue, { color: tokens.gold, fontSize: 14 * fontScale }]}>
              🔥 {streakDays}
            </Text>
          </View>
          <View
            style={[styles.metricBadge, { backgroundColor: tokens.surfaceElevated }]}
            accessibilityLabel="XP"
          >
            <Text style={[styles.metricValue, { color: tokens.gold, fontSize: 14 * fontScale }]}>
              ★ {xp}
            </Text>
          </View>
          <View
            style={[styles.metricBadge, { backgroundColor: tokens.surfaceElevated }]}
            accessibilityLabel="Hearts"
          >
            <Text style={[styles.metricValue, { color: tokens.redText, fontSize: 14 * fontScale }]}>
              ♥ {hearts}/{maxHearts}
            </Text>
          </View>
        </View>
      </View>

      {/* Daily Goal Progress (Gold) + optional Sorani script quick switch */}
      <View style={styles.goalRow}>
        <View style={styles.goalBarContainer}>
          <View style={styles.goalTextRow}>
            <Text
              style={[styles.goalLabel, { fontSize: 12 * fontScale, color: tokens.textSecondary }]}
            >
              {t('path.dailyGoal', { current: todayXp, target: targetXp })}
            </Text>
          </View>
          <View style={[styles.goalTrack, { backgroundColor: tokens.surfaceElevated }]}>
            <View
              style={[
                styles.goalFill,
                { width: `${Math.round(progressRatio * 100)}%`, backgroundColor: tokens.gold },
              ]}
            />
          </View>
        </View>

        {activeDialect === 'sorani' && (
          <Pressable
            onPress={toggleSoraniScript}
            style={[
              styles.scriptPill,
              { borderColor: tokens.green, backgroundColor: tokens.greenContainer },
            ]}
            accessibilityRole="button"
          >
            <Text
              style={[
                styles.scriptPillText,
                { color: tokens.green, fontSize: 12 * fontScale },
              ]}
            >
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
  },
  goalTrack: {
    height: 8,
    borderRadius: 999,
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
