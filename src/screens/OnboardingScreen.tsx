import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FerbunzimanWordmark } from '../components/ui/BrandLogo';
import { setAppLanguage } from '../i18n';
import { useAppStore } from '../store/useAppStore';
import { getLatinFontFamily } from '../theme/dialects';
import { useAppTheme } from '../theme/useTheme';
import { DialectId, ScriptType, SourceLanguage } from '../types/content';
import { DailyGoalMinutes } from '../types/progress';

const SOURCE_LANGUAGES: Array<{ id: SourceLanguage; label: string; flag: string }> = [
  { id: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { id: 'en', label: 'English', flag: '🇬🇧' },
  { id: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { id: 'fa', label: 'فارسی', flag: '🇮🇷' },
];

const DAILY_GOALS: DailyGoalMinutes[] = [5, 10, 15, 20];

export const OnboardingScreen: React.FC = () => {
  const { t } = useTranslation();
  const { tokens } = useAppTheme();
  const {
    sourceLanguage: initialLang,
    activeDialect: initialDialect,
    soraniScript: initialScript,
    persianScript,
    setPersianScript,
    dailyGoalMinutes: initialGoal,
    completeOnboarding,
  } = useAppStore();

  const [sourceLanguage, setSourceLanguage] = useState<SourceLanguage>(initialLang);
  const [dialect, setDialect] = useState<DialectId>(initialDialect);
  const [soraniScript, setSoraniScript] = useState<ScriptType>(initialScript);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<DailyGoalMinutes>(initialGoal);

  const handleLanguagePick = (lang: SourceLanguage) => {
    setSourceLanguage(lang);
    setAppLanguage(lang, persianScript ?? 'arabic');
  };

  const pillStyle = (active: boolean) => [
    styles.pillCard,
    {
      backgroundColor: active ? tokens.greenContainer : tokens.surface,
      borderColor: active ? tokens.green : tokens.border,
      borderBottomColor: active ? tokens.greenPressed : tokens.border,
    },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: tokens.background }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.hero}>
        <FerbunzimanWordmark iconSize={52} fontSize={28} />
        <Text style={[styles.title, { color: tokens.textPrimary }]}>{t('onboarding.welcome')}</Text>
        <Text style={[styles.subtitle, { color: tokens.textSecondary }]}>
          {t('onboarding.subtitle')}
        </Text>
      </View>

      {/* 1. Source language */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>
          {t('onboarding.chooseSourceLang')}
        </Text>
        <View style={styles.rowWrap}>
          {SOURCE_LANGUAGES.map((lang) => (
            <Pressable
              key={lang.id}
              onPress={() => handleLanguagePick(lang.id)}
              style={pillStyle(sourceLanguage === lang.id)}
            >
              <Text style={[styles.pillText, { color: tokens.textPrimary }]}>
                {lang.flag} {lang.label}
              </Text>
            </Pressable>
          ))}
        </View>
        {sourceLanguage === 'fa' && (
          <View style={[styles.rowWrap, { marginTop: 4 }]}>
            {(['arabic', 'hawar'] as ScriptType[]).map((script) => (
              <Pressable
                key={script}
                onPress={() => {
                  setPersianScript(script);
                  setAppLanguage('fa', script);
                }}
                style={pillStyle((persianScript ?? 'arabic') === script)}
              >
                <Text style={[styles.pillText, { color: tokens.textPrimary }]}>
                  {script === 'arabic' ? 'عربی-فارسی (RTL)' : 'Latin / Hawar (LTR)'}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* 2. Dialect course */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>
          {t('onboarding.chooseDialect')}
        </Text>
        <View style={styles.colGap}>
          {(['kurmanci', 'sorani'] as DialectId[]).map((dId) => {
            const active = dialect === dId;
            return (
              <Pressable
                key={dId}
                onPress={() => setDialect(dId)}
                style={[
                  styles.dialectCard,
                  {
                    backgroundColor: active ? tokens.greenContainer : tokens.surface,
                    borderColor: active ? tokens.green : tokens.border,
                    borderBottomColor: active ? tokens.greenPressed : tokens.border,
                  },
                ]}
              >
                <Text style={[styles.dialectTitle, { color: tokens.green }]}>
                  {dId === 'kurmanci' ? 'Kurmancî' : 'Soranî / سۆرانی'}
                </Text>
                <Text style={[styles.dialectDesc, { color: tokens.textSecondary }]}>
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
          <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>
            {t('onboarding.chooseSoraniScript')}
          </Text>
          <View style={styles.rowWrap}>
            {(['arabic', 'hawar'] as ScriptType[]).map((scr) => (
              <Pressable
                key={scr}
                onPress={() => setSoraniScript(scr)}
                style={pillStyle(soraniScript === scr)}
              >
                <Text style={[styles.pillText, { color: tokens.textPrimary }]}>
                  {scr === 'arabic' ? t('onboarding.scriptArabic') : t('onboarding.scriptHawar')}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {/* 3. Daily Goal */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: tokens.textPrimary }]}>
          {t('onboarding.chooseDailyGoal')}
        </Text>
        <View style={styles.rowWrap}>
          {DAILY_GOALS.map((min) => (
            <Pressable
              key={min}
              onPress={() => setDailyGoalMinutes(min)}
              style={pillStyle(dailyGoalMinutes === min)}
            >
              <Text style={[styles.pillText, { color: tokens.textPrimary }]}>
                {t('onboarding.minutesPerDay', { min })}
              </Text>
            </Pressable>
          ))}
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
        style={[
          styles.ctaButton,
          {
            backgroundColor: tokens.green,
            borderBottomWidth: 4,
            borderBottomColor: tokens.greenPressed,
          },
        ]}
      >
        <Text style={[styles.ctaText, { color: tokens.onGreen }]}>
          {t('onboarding.startLearning')}
        </Text>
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
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 15,
    textAlign: 'center',
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 16,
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
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  pillText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 14,
  },
  dialectCard: {
    borderWidth: 2,
    borderBottomWidth: 4,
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
  },
});
