import { NotoNaskhArabic_400Regular, NotoNaskhArabic_700Bold } from '@expo-google-fonts/noto-naskh-arabic';
import { NotoSans_400Regular, NotoSans_700Bold, useFonts } from '@expo-google-fonts/noto-sans';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from './src/components/ui/AppHeader';
import { TopStatsBar } from './src/components/ui/TopStatsBar';
import { getDueSrsCards } from './src/engine/srs';
import i18n from './src/i18n';
import { LearningPathScreen } from './src/screens/LearningPathScreen';
import { LessonPlayerScreen } from './src/screens/LessonPlayerScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { IntroScreen } from './src/screens/IntroScreen';
import { SoundManager } from './src/services/soundManager';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ReviewScreen } from './src/screens/ReviewScreen';
import { useAppStore } from './src/store/useAppStore';
import { getDialectTheme, getLatinFontFamily } from './src/theme/dialects';
import { DARK_TOKENS } from './src/theme/tokens';
import { useAppTheme } from './src/theme/useTheme';
import { Lesson } from './src/types/content';

type TabKey = 'learn' | 'review' | 'profile';

const MainShell: React.FC = () => {
  const { t } = useTranslation();
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const activeDialect = useAppStore((s) => s.activeDialect);
  const srsQueue = useAppStore((s) => s.srsQueue);
  const streakDays = useAppStore((s) => s.streakDays);
  const hearts = useAppStore((s) => s.hearts);
  const maxHearts = useAppStore((s) => s.maxHearts);
  const fontScale = useAppStore((s) => s.fontScale);

  const [introDone, setIntroDone] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('learn');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  const { tokens } = useAppTheme();
  const theme = getDialectTheme(activeDialect, tokens);
  const dueCount = getDueSrsCards(srsQueue, activeDialect).length;

  const handleGoHome = () => {
    setActiveLesson(null);
    setActiveTab('learn');
  };

  if (!introDone) {
    return <IntroScreen onFinish={() => setIntroDone(true)} />;
  }

  return (
    <View style={[styles.shell, { backgroundColor: tokens.background }]}>
      <AppHeader
        onLogoPress={hasCompletedOnboarding ? handleGoHome : undefined}
        leftSlot={
          hasCompletedOnboarding ? (
            <View
              style={[styles.headerBadge, { backgroundColor: tokens.surfaceElevated }]}
              accessibilityLabel="Streak"
            >
              <Text style={[styles.headerBadgeText, { color: tokens.gold, fontSize: 13 * fontScale }]}>
                🔥 {streakDays}
              </Text>
            </View>
          ) : null
        }
        rightSlot={
          hasCompletedOnboarding ? (
            <View
              style={[styles.headerBadge, { backgroundColor: tokens.surfaceElevated }]}
              accessibilityLabel="Hearts"
            >
              <Text style={[styles.headerBadgeText, { color: tokens.redText, fontSize: 13 * fontScale }]}>
                ♥ {hearts}/{maxHearts}
              </Text>
            </View>
          ) : null
        }
      />

      {!hasCompletedOnboarding ? (
        <View style={styles.contentArea}>
          <OnboardingScreen />
        </View>
      ) : activeLesson ? (
        <View style={styles.contentArea}>
          <LessonPlayerScreen
            lesson={activeLesson}
            onExit={() => setActiveLesson(null)}
          />
        </View>
      ) : (
        <>
          <TopStatsBar onOpenSettings={() => setActiveTab('profile')} />
          <View style={styles.contentArea}>
            {activeTab === 'learn' && (
              <LearningPathScreen onStartLesson={(lesson) => setActiveLesson(lesson)} />
            )}
            {activeTab === 'review' && <ReviewScreen />}
            {activeTab === 'profile' && <ProfileScreen />}
          </View>

          {/* Bottom Tab Navigation */}
          <View style={[styles.tabBar, { backgroundColor: tokens.surface, borderTopColor: tokens.border }]}>
            <Pressable onPress={() => setActiveTab('learn')} style={styles.tabBtn}>
              <Text
                style={[
                  [styles.tabLabel, { color: tokens.textSecondary }],
                  activeTab === 'learn' && { color: theme.primary },
                ]}
              >
                🧭 {t('nav.learn')}
              </Text>
            </Pressable>

            <Pressable onPress={() => setActiveTab('review')} style={styles.tabBtn}>
              <Text
                style={[
                  [styles.tabLabel, { color: tokens.textSecondary }],
                  activeTab === 'review' && { color: theme.primary },
                ]}
              >
                🔁 {t('nav.review')}
                {dueCount > 0 ? ` (${dueCount})` : ''}
              </Text>
            </Pressable>

            <Pressable onPress={() => setActiveTab('profile')} style={styles.tabBtn}>
              <Text
                style={[
                  [styles.tabLabel, { color: tokens.textSecondary }],
                  activeTab === 'profile' && { color: theme.primary },
                ]}
              >
                👤 {t('nav.profile')}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
};

const ThemedAppShell: React.FC = () => {
  const { tokens, isDark } = useAppTheme();
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: tokens.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={[styles.mobileFrame, { backgroundColor: tokens.background }]}>
        <MainShell />
      </View>
    </SafeAreaView>
  );
};

const ThemedLoading: React.FC = () => {
  const { tokens } = useAppTheme();
  return (
    <View style={[styles.loading, { backgroundColor: tokens.background }]}>
      <ActivityIndicator size="large" color={tokens.green} />
    </View>
  );
};

export default function App() {
  const [fontsLoaded] = useFonts({
    NotoSans_400Regular,
    NotoSans_700Bold,
    NotoNaskhArabic_400Regular,
    NotoNaskhArabic_700Bold,
  });

  if (!fontsLoaded) {
    return <ThemedLoading />;
  }

  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider>
        <ThemedAppShell />
      </SafeAreaProvider>
    </I18nextProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: DARK_TOKENS.background,
  },
  root: {
    flex: 1,
    backgroundColor: DARK_TOKENS.background,
    alignItems: 'center',
  },
  mobileFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    backgroundColor: DARK_TOKENS.background,
    overflow: 'hidden',
  },
  headerBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  headerBadgeText: {
    fontFamily: getLatinFontFamily(true),
  },
  shell: {
    flex: 1,
  },
  contentArea: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: DARK_TOKENS.surface,
    borderTopWidth: 1,
    borderTopColor: DARK_TOKENS.border,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  tabLabel: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
    color: DARK_TOKENS.textSecondary,
  },
});
