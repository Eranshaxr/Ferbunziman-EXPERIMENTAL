import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BrandLogo } from '../components/ui/BrandLogo';
import { setAppLanguage } from '../i18n';
import { useAppStore } from '../store/useAppStore';
import { DIALECT_THEMES, UI_COLORS, getLatinFontFamily } from '../theme/dialects';
import { DialectId, ScriptType, SourceLanguage } from '../types/content';
import { DailyGoalMinutes } from '../types/progress';

const SOURCE_LANGUAGES: Array<{ id: SourceLanguage; label: string; flag: string }> = [
  { id: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { id: 'en', label: 'English', flag: '🇬🇧' },
  { id: 'tr', label: 'Türkçe', flag: '🇹🇷' },
];

const DAILY_GOALS: DailyGoalMinutes[] = [5, 10, 15, 20];

export const OnboardingScreen: React.FC = () => {
  const { t } = useTranslation();
  const {
    sourceLanguage: initialLang,
    activeDialect: initialDialect,
    soraniScript: initialScript,
    dailyGoalMinutes: initialGoal,
    completeOnboarding,
  } = useAppStore();

  const [sourceLanguage, setSourceLanguage] = useState<SourceLanguage>(initialLang);
  const [dialect, setDialect] = useState<DialectId>(initialDialect);
  const [soraniScript, setSoraniScript] = useState<ScriptType>(initialScript);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<DailyGoalMinutes>(initialGoal);

  const theme = DIALECT_THEMES[dialect];

  const handleLanguagePick = (lang: SourceLanguage) => {
    setSourceLanguage(lang);
    setAppLanguage(lang);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <BrandLogo size={64} color={theme.primary} accent={theme.accent} />
        <Text style={styles.title}>{t('onboarding.welcome')}</Text>
        <Text style={styles.subtitle}>{t('onboarding.subtitle')}</Text>
      </View>

      {/* 1. Source language */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('onboarding.chooseSourceLang')}</Text>
        <View style={styles.rowWrap}>
          {SOURCE_LANGUAGES.map((lang) => {
            const active = sourceLanguage === lang.id;
            return (
              <Pressable
                key={lang.id}
                onPress={() => handleLanguagePick(lang.id)}
                style={[
                  styles.pillCard,
                  active && { borderColor: theme.primary, backgroundColor: theme.surfaceTint },
                ]}
              >
                <Text style={styles.pillText}>
                  {lang.flag} {lang.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 2. Dialect course */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('onboarding.chooseDialect')}</Text>
        <View style={styles.colGap}>
          {(['kurmanci', 'sorani'] as DialectId[]).map((dId) => {
            const dTheme = DIALECT_THEMES[dId];
            const active = dialect === dId;
            return (
              <Pressable
                key={dId}
                onPress={() => setDialect(dId)}
                style={[
                  styles.dialectCard,
                  active && { borderColor: dTheme.primary, backgroundColor: dTheme.surfaceTint },
                ]}
              >
                <Text style={[styles.dialectTitle, { color: dTheme.primaryDark }]}>
                  {dTheme.label}
                </Text>
                <Text style={styles.dialectDesc}>
                  {dId === 'kurmanci' ? t('onboarding.kurmanciDesc') : t('onboarding.soraniDesc')}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 2b. Preferred script when Sorani is chosen */}
      {dialect === 'sorani' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('onboarding.chooseSoraniScript')}</Text>
          <View style={styles.rowWrap}>
            {(['arabic', 'hawar'] as ScriptType[]).map((scr) => {
              const active = soraniScript === scr;
              return (
                <Pressable
                  key={scr}
                  onPress={() => setSoraniScript(scr)}
                  style={[
                    styles.pillCard,
                    active && { borderColor: theme.primary, backgroundColor: theme.surfaceTint },
                  ]}
                >
                  <Text style={styles.pillText}>
                    {scr === 'arabic' ? t('onboarding.scriptArabic') : t('onboarding.scriptHawar')}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {/* 3. Daily Goal */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('onboarding.chooseDailyGoal')}</Text>
        <View style={styles.rowWrap}>
          {DAILY_GOALS.map((min) => {
            const active = dailyGoalMinutes === min;
            return (
              <Pressable
                key={min}
                onPress={() => setDailyGoalMinutes(min)}
                style={[
                  styles.pillCard,
                  active && { borderColor: theme.primary, backgroundColor: theme.surfaceTint },
                ]}
              >
                <Text style={styles.pillText}>
                  {t('onboarding.minutesPerDay', { min })}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable
        onPress={() =>
          completeOnboarding({
            sourceLanguage,
            dialect,
            soraniScript,
            dailyGoalMinutes,
          })
        }
        style={[styles.ctaButton, { backgroundColor: theme.primary }]}
      >
        <Text style={styles.ctaText}>{t('onboarding.startLearning')}</Text>
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    gap: 22,
  },
  hero: {
    alignItems: 'center',
    gap: 10,
    paddingTop: 12,
  },
  title: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 24,
    color: UI_COLORS.text,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 15,
    color: UI_COLORS.textMuted,
    textAlign: 'center',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 16,
    color: UI_COLORS.text,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colGap: {
    gap: 10,
  },
  pillCard: {
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: UI_COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  pillText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 14,
    color: UI_COLORS.text,
  },
  dialectCard: {
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: UI_COLORS.border,
    borderRadius: 16,
    padding: 16,
    gap: 4,
  },
  dialectTitle: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 18,
  },
  dialectDesc: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 13,
    color: UI_COLORS.textMuted,
  },
  ctaButton: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  ctaText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 17,
    color: '#FFFFFF',
  },
});
