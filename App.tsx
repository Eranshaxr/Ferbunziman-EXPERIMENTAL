import { NotoNaskhArabic_400Regular, NotoNaskhArabic_700Bold } from '@expo-google-fonts/noto-naskh-arabic';
import { NotoSans_400Regular, NotoSans_700Bold, useFonts } from '@expo-google-fonts/noto-sans';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { TopStatsBar } from './src/components/ui/TopStatsBar';
import i18n from './src/i18n';
import { LearningPathScreen } from './src/screens/LearningPathScreen';
import { LessonPlayerScreen } from './src/screens/LessonPlayerScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { useAppStore } from './src/store/useAppStore';
import { UI_COLORS } from './src/theme/dialects';
import { Lesson } from './src/types/content';

export default function App() {
  const [fontsLoaded] = useFonts({
    NotoSans_400Regular,
    NotoSans_700Bold,
    NotoNaskhArabic_400Regular,
    NotoNaskhArabic_700Bold,
  });

  const hasCompletedOnboarding = useAppStore((s) => s.hasCompletedOnboarding);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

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
            {!hasCompletedOnboarding ? (
              <OnboardingScreen />
            ) : activeLesson ? (
              <LessonPlayerScreen
                lesson={activeLesson}
                onExit={() => setActiveLesson(null)}
              />
            ) : (
              <>
                <TopStatsBar />
                <LearningPathScreen onStartLesson={(lesson) => setActiveLesson(lesson)} />
              </>
            )}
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
});
