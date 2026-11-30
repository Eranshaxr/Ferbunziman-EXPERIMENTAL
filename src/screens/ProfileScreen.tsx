import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  isSupabaseConfigured,
  pushProgressToSupabase,
  signInWithEmail,
  signOutFromSupabase,
  signUpWithEmail,
} from '../services/supabaseSync';
import { useAppStore } from '../store/useAppStore';
import { DIALECT_THEMES, UI_COLORS, getLatinFontFamily } from '../theme/dialects';
import { DialectId, ScriptType, SourceLanguage } from '../types/content';

export const ProfileScreen: React.FC = () => {
  const { t } = useTranslation();
  const state = useAppStore();
  const {
    sourceLanguage,
    setSourceLanguage,
    activeDialect,
    setActiveDialect,
    soraniScript,
    setSoraniScript,
    fontScale,
    setFontScale,
    xp,
    streakDays,
    progressByDialect,
    profile,
    setProfile,
    lastSyncedAt,
    setLastSyncedAt,
    resetProgress,
  } = state;

  const theme = DIALECT_THEMES[activeDialect];
  const activeStats = progressByDialect[activeDialect];
  const totalLearnedWords =
    progressByDialect.kurmanci.learnedVocabIds.length +
    progressByDialect.sorani.learnedVocabIds.length;
  const totalCompletedLessons =
    progressByDialect.kurmanci.completedLessonIds.length +
    progressByDialect.sorani.completedLessonIds.length;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const handleAuth = async (mode: 'signin' | 'signup') => {
    setAuthMessage(null);
    const res =
      mode === 'signin'
        ? await signInWithEmail(email.trim(), password)
        : await signUpWithEmail(email.trim(), password);

    if (res.ok && res.userId) {
      setProfile({
        id: res.userId,
        email: res.email,
        displayName: res.email?.split('@')[0] ?? 'Learner',
        isGuest: false,
      });
      setAuthMessage('OK');
    } else {
      setAuthMessage(res.error ?? 'Error');
    }
  };

  const handleSync = async () => {
    const res = await pushProgressToSupabase(profile.id, state);
    if (res.ok && res.syncedAt) {
      setLastSyncedAt(res.syncedAt);
      setAuthMessage(`Synced: ${res.syncedAt}`);
    } else {
      setAuthMessage(res.error ?? 'Sync failed');
    }
  };

  const handleSignOut = async () => {
    await signOutFromSupabase();
    setProfile({ id: 'local-guest', displayName: 'Guest', isGuest: true });
    setAuthMessage(null);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={[styles.screenTitle, { fontSize: 22 * fontScale }]}>{t('profile.title')}</Text>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: UI_COLORS.xp }]}>★ {xp}</Text>
          <Text style={styles.statLabel}>{t('profile.totalXp')}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: UI_COLORS.streak }]}>🔥 {streakDays}</Text>
          <Text style={styles.statLabel}>{t('profile.streak')}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: theme.primary }]}>{totalLearnedWords}</Text>
          <Text style={styles.statLabel}>{t('profile.learnedWords')}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: UI_COLORS.success }]}>
            {totalCompletedLessons}
          </Text>
          <Text style={styles.statLabel}>{t('profile.completedLessons')}</Text>
        </View>
      </View>

      {/* Settings Card */}
      <View style={styles.card}>
        <Text style={[styles.cardTitle, { fontSize: 17 * fontScale }]}>{t('profile.settings')}</Text>

        {/* Source Language */}
        <Text style={styles.fieldLabel}>{t('profile.sourceLanguage')}</Text>
        <View style={styles.rowWrap}>
          {(['de', 'en', 'tr'] as SourceLanguage[]).map((lang) => (
            <Pressable
              key={lang}
              onPress={() => setSourceLanguage(lang)}
              style={[
                styles.chip,
                sourceLanguage === lang && {
                  borderColor: theme.primary,
                  backgroundColor: theme.surfaceTint,
                },
              ]}
            >
              <Text style={styles.chipText}>{lang.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>

        {/* Active Dialect */}
        <Text style={styles.fieldLabel}>{t('profile.activeDialect')}</Text>
        <View style={styles.rowWrap}>
          {(['kurmanci', 'sorani'] as DialectId[]).map((d) => (
            <Pressable
              key={d}
              onPress={() => setActiveDialect(d)}
              style={[
                styles.chip,
                activeDialect === d && {
                  borderColor: DIALECT_THEMES[d].primary,
                  backgroundColor: DIALECT_THEMES[d].surfaceTint,
                },
              ]}
            >
              <Text style={styles.chipText}>
                {DIALECT_THEMES[d].label} ({progressByDialect[d].completedLessonIds.length})
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Sorani Script */}
        <Text style={styles.fieldLabel}>{t('profile.soraniScript')}</Text>
        <View style={styles.rowWrap}>
          {(['arabic', 'hawar'] as ScriptType[]).map((scr) => (
            <Pressable
              key={scr}
              onPress={() => setSoraniScript(scr)}
              style={[
                styles.chip,
                soraniScript === scr && {
                  borderColor: DIALECT_THEMES.sorani.primary,
                  backgroundColor: DIALECT_THEMES.sorani.surfaceTint,
                },
              ]}
            >
              <Text style={styles.chipText}>
                {scr === 'arabic' ? t('onboarding.scriptArabic') : t('onboarding.scriptHawar')}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Accessibility Font Scale */}
        <Text style={styles.fieldLabel}>{t('profile.fontScale')}</Text>
        <View style={styles.rowWrap}>
          {[0.95, 1.0, 1.15, 1.3].map((scale) => (
            <Pressable
              key={scale}
              onPress={() => setFontScale(scale)}
              style={[
                styles.chip,
                fontScale === scale && {
                  borderColor: theme.primary,
                  backgroundColor: theme.surfaceTint,
                },
              ]}
            >
              <Text style={styles.chipText}>{Math.round(scale * 100)}%</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Account & Supabase Sync */}
      <View style={styles.card}>
        <Text style={[styles.cardTitle, { fontSize: 17 * fontScale }]}>
          {t('profile.accountSync')}
        </Text>
        <Text style={styles.mutedText}>
          {profile.isGuest
            ? t('profile.guestMode')
            : t('profile.signedInAs', { email: profile.email ?? profile.displayName })}
        </Text>
        {!isSupabaseConfigured() && (
          <Text style={styles.mutedText}>{t('profile.syncLocalNote')}</Text>
        )}

        {profile.isGuest ? (
          <View style={styles.authForm}>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={t('profile.emailPlaceholder')}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={t('profile.passwordPlaceholder')}
              secureTextEntry
              style={styles.input}
            />
            <View style={styles.rowWrap}>
              <Pressable
                onPress={() => handleAuth('signin')}
                style={[styles.authBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={styles.authBtnText}>{t('profile.signIn')}</Text>
              </Pressable>
              <Pressable
                onPress={() => handleAuth('signup')}
                style={[styles.authBtn, { backgroundColor: theme.accent }]}
              >
                <Text style={styles.authBtnText}>{t('profile.signUp')}</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.rowWrap}>
            <Pressable
              onPress={handleSync}
              style={[styles.authBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.authBtnText}>{t('profile.syncNow')}</Text>
            </Pressable>
            <Pressable
              onPress={handleSignOut}
              style={[styles.authBtn, { backgroundColor: UI_COLORS.textMuted }]}
            >
              <Text style={styles.authBtnText}>{t('profile.signOut')}</Text>
            </Pressable>
          </View>
        )}

        {lastSyncedAt && <Text style={styles.mutedText}>Last sync: {lastSyncedAt}</Text>}
        {authMessage && <Text style={styles.authMsg}>{authMessage}</Text>}
      </View>

      <Pressable onPress={resetProgress} style={styles.resetBtn}>
        <Text style={styles.resetBtnText}>
          {t('profile.resetProgress')} ({activeStats.completedLessonIds.length})
        </Text>
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  screenTitle: {
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.text,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderColor: UI_COLORS.border,
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  statValue: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 20,
  },
  statLabel: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 12,
    color: UI_COLORS.textMuted,
  },
  card: {
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderColor: UI_COLORS.border,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  cardTitle: {
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.text,
  },
  fieldLabel: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
    color: UI_COLORS.textMuted,
    marginTop: 4,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 2,
    borderColor: UI_COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: UI_COLORS.bg,
  },
  chipText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
    color: UI_COLORS.text,
  },
  mutedText: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 12,
    color: UI_COLORS.textMuted,
  },
  authForm: {
    gap: 8,
    marginTop: 4,
  },
  input: {
    backgroundColor: UI_COLORS.bg,
    borderWidth: 1.5,
    borderColor: UI_COLORS.borderStrong,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: getLatinFontFamily(false),
    fontSize: 14,
  },
  authBtn: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  authBtnText: {
    fontFamily: getLatinFontFamily(true),
    color: '#FFFFFF',
    fontSize: 13,
  },
  authMsg: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 12,
    color: UI_COLORS.warning,
  },
  resetBtn: {
    borderWidth: 1.5,
    borderColor: UI_COLORS.error,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  resetBtnText: {
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.error,
    fontSize: 14,
  },
});
