import { NotoNaskhArabic_400Regular, NotoNaskhArabic_700Bold } from '@expo-google-fonts/noto-naskh-arabic';
import { NotoSans_400Regular, NotoSans_700Bold, useFonts } from '@expo-google-fonts/noto-sans';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { TopStatsBar } from './src/components/ui/TopStatsBar';
import { getDueSrsCards } from './src/engine/srs';
import i18n from './src/i18n';
import { LearningPathScreen } from './src/screens/LearningPathScreen';
import { LessonPlayerScreen } from './src/screens/LessonPlayerScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ReviewScreen } from './src/screens/ReviewScreen';
import { useAppStore } from './src/store/useAppStore';
import { DIALECT_THEMES, UI_COLORS, getLatinFontFamily } from './src/theme/dialects';
import { Lesson } from './src/types/content';

type TabKey = 'learn' | 'review' | 'profile';

const MainShell: React.FC = () => {
  const { t } = useTranslation();
  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const activeDialect = useAppStore((s) => s.activeDialect);
  const srsQueue = useAppStore((s) => s.srsQueue);

  const [activeTab, setActiveTab] = useState<TabKey>('learn');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  const theme = DIALECT_THEMES[activeDialect];
  const dueCount = getDueSrsCards(srsQueue, activeDialect).length;

  if (!hasCompletedOnboarding) {
    return <OnboardingScreen />;
  }

  if (activeLesson) {
    return (
      <LessonPlayerScreen
        lesson={activeLesson}
        onExit={() => setActiveLesson(null)}
      />
    );
  }

  return (
    <View style={styles.shell}>
      <TopStatsBar onOpenSettings={() => setActiveTab('profile')} />
      <View style={styles.contentArea}>
        {activeTab === 'learn' && (
          <LearningPathScreen onStartLesson={(lesson) => setActiveLesson(lesson)} />
        )}
        {activeTab === 'review' && <ReviewScreen />}
        {activeTab === 'profile' && <ProfileScreen />}
      </View>

      {/* Bottom Tab Navigation */}
      <View style={styles.tabBar}>
        <Pressable onPress={() => setActiveTab('learn')} style={styles.tabBtn}>
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'learn' && { color: theme.primary },
            ]}
          >
            🧭 {t('nav.learn')}
          </Text>
        </Pressable>

        <Pressable onPress={() => setActiveTab('review')} style={styles.tabBtn}>
          <Text
            style={[
              styles.tabLabel,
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
              styles.tabLabel,
              activeTab === 'profile' && { color: theme.primary },
            ]}
          >
            👤 {t('nav.profile')}
          </Text>
        </Pressable>
      </View>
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
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#0F766E" />
      </View>
    );
  }

  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider>
        <SafeAreaView style={styles.root}>
          <StatusBar style="dark" />
          <View style={styles.mobileFrame}>
            <MainShell />
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </I18nextProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: UI_COLORS.bg,
  },
  root: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#E2E8F0' : UI_COLORS.bg,
    alignItems: 'center',
  },
  mobileFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    backgroundColor: UI_COLORS.bg,
    overflow: 'hidden',
  },
  shell: {
    flex: 1,
  },
  contentArea: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: UI_COLORS.card,
    borderTopWidth: 1,
    borderTopColor: UI_COLORS.border,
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
    color: UI_COLORS.textMuted,
  },
});
