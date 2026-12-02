import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  pushProgressToSupabase,
  signInWithEmail,
  signUpWithEmail,
} from '../services/supabaseSync';
import { useAppStore } from '../store/useAppStore';
import { getLatinFontFamily } from '../theme/dialects';
import { ThemePreference } from '../theme/tokens';
import { useAppTheme } from '../theme/useTheme';
import { DialectId, ScriptType, SourceLanguage } from '../types/content';

export const ProfileScreen: React.FC = () => {
  const { t } = useTranslation();
  const { tokens } = useAppTheme();
  const state = useAppStore();
  const {
    sourceLanguage,
    setSourceLanguage,
    setLocalAuth,
    soundEffectsEnabled,
    setSoundEffectsEnabled,
    themePreference,
    setThemePreference,
    activeDialect,
    setActiveDialect,
    soraniScript,
    setSoraniScript,
    persianScript,
    setPersianScript,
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

  const activeStats = progressByDialect[activeDialect];
  const totalLearnedWords =
    progressByDialect.kurmanci.learnedVocabIds.length +
    progressByDialect.sorani.learnedVocabIds.length;
  const totalCompletedLessons =
    progressByDialect.kurmanci.completedLessonIds.length +
    progressByDialect.sorani.completedLessonIds.length;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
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
    setLocalAuth('', '', null);
    setProfile({ id: 'local-guest', displayName: 'Guest', isGuest: true });
    setAuthMessage(null);
  };

  const chipStyle = (active: boolean) => [
    styles.chip,
    {
      backgroundColor: active ? tokens.greenContainer : tokens.surfaceElevated,
      borderColor: active ? tokens.green : tokens.border,
    },
  ];

  const themeOptions: Array<{ id: ThemePreference; label: string }> = [
    { id: 'system', label: 'System' },
    { id: 'light', label: 'Hell' },
    { id: 'dark', label: 'Dunkel' },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: tokens.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.screenTitle, { color: tokens.textPrimary, fontSize: 22 * fontScale }]}>
        {t('profile.title')}
      </Text>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: tokens.surface, borderColor: tokens.border },
          ]}
        >
          <Text style={[styles.statValue, { color: tokens.gold }]}>★ {xp}</Text>
          <Text style={[styles.statLabel, { color: tokens.textSecondary }]}>
            {t('profile.totalXp')}
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: tokens.surface, borderColor: tokens.border },
          ]}
        >
          <Text style={[styles.statValue, { color: tokens.gold }]}>🔥 {streakDays}</Text>
          <Text style={[styles.statLabel, { color: tokens.textSecondary }]}>
            {t('profile.streak')}
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: tokens.surface, borderColor: tokens.border },
          ]}
        >
          <Text style={[styles.statValue, { color: tokens.green }]}>{totalLearnedWords}</Text>
          <Text style={[styles.statLabel, { color: tokens.textSecondary }]}>
            {t('profile.learnedWords')}
          </Text>
        </View>
        <View
          style={[
            styles.statCard,
            { backgroundColor: tokens.surface, borderColor: tokens.border },
          ]}
        >
          <Text style={[styles.statValue, { color: tokens.green }]}>
            {totalCompletedLessons}
          </Text>
          <Text style={[styles.statLabel, { color: tokens.textSecondary }]}>
            {t('profile.completedLessons')}
          </Text>
        </View>
      </View>

      {/* Settings Card */}
      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        <Text style={[styles.cardTitle, { color: tokens.textPrimary, fontSize: 17 * fontScale }]}>
          {t('profile.settings')}
        </Text>

        {/* Theme Preference */}
        <Text style={[styles.fieldLabel, { color: tokens.textSecondary }]}>
          Erscheinungsbild / Theme
        </Text>
        <View style={styles.rowWrap}>
          {themeOptions.map((opt) => (
            <Pressable
              key={opt.id}
              onPress={() => setThemePreference(opt.id)}
              style={chipStyle((themePreference ?? 'system') === opt.id)}
            >
              <Text style={[styles.chipText, { color: tokens.textPrimary }]}>{opt.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Source Language */}
        <Text style={[styles.fieldLabel, { color: tokens.textSecondary }]}>
          {t('profile.sourceLanguage')}
        </Text>
        <View style={styles.rowWrap}>
          {(['de', 'en', 'tr', 'fa'] as SourceLanguage[]).map((lang) => (
            <Pressable
              key={lang}
              onPress={() => setSourceLanguage(lang)}
              style={chipStyle(sourceLanguage === lang)}
            >
              <Text style={[styles.chipText, { color: tokens.textPrimary }]}>
                {lang.toUpperCase()}
              </Text>
            </Pressable>
          ))}
        </View>

        {sourceLanguage === 'fa' && (
          <>
            <Text style={[styles.fieldLabel, { color: tokens.textSecondary }]}>
              خط فارسی / Persian Script
            </Text>
            <View style={styles.rowWrap}>
              {(['arabic', 'hawar'] as ScriptType[]).map((script) => (
                <Pressable
                  key={script}
                  onPress={() => setPersianScript(script)}
                  style={chipStyle(persianScript === script)}
                >
                  <Text style={[styles.chipText, { color: tokens.textPrimary }]}>
                    {script === 'arabic' ? 'عربی-فارسی (RTL)' : 'Latin / Hawar (LTR)'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        )}

        <Text style={[styles.fieldLabel, { color: tokens.textSecondary }]}>
          {t('profile.activeDialect')}
        </Text>
        <View style={styles.rowWrap}>
          {(['kurmanci', 'sorani'] as DialectId[]).map((d) => (
            <Pressable
              key={d}
              onPress={() => setActiveDialect(d)}
              style={chipStyle(activeDialect === d)}
            >
              <Text style={[styles.chipText, { color: tokens.textPrimary }]}>
                {d === 'kurmanci' ? 'Kurmancî' : 'Soranî / سۆرانی'} (
                {progressByDialect[d].completedLessonIds.length})
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Sorani Script */}
        <Text style={[styles.fieldLabel, { color: tokens.textSecondary }]}>
          {t('profile.soraniScript')}
        </Text>
        <View style={styles.rowWrap}>
          {(['arabic', 'hawar'] as ScriptType[]).map((scr) => (
            <Pressable
              key={scr}
              onPress={() => setSoraniScript(scr)}
              style={chipStyle(soraniScript === scr)}
            >
              <Text style={[styles.chipText, { color: tokens.textPrimary }]}>
                {scr === 'arabic' ? t('onboarding.scriptArabic') : t('onboarding.scriptHawar')}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Sound effects */}
        <Text style={[styles.fieldLabel, { color: tokens.textSecondary }]}>Soundeffekte</Text>
        <View style={styles.rowWrap}>
          {([true, false] as const).map((enabled) => (
            <Pressable
              key={String(enabled)}
              onPress={() => setSoundEffectsEnabled(enabled)}
              style={chipStyle((soundEffectsEnabled ?? true) === enabled)}
            >
              <Text style={[styles.chipText, { color: tokens.textPrimary }]}>
                {enabled ? '🔊 An' : '🔇 Aus'}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Accessibility Font Scale */}
        <Text style={[styles.fieldLabel, { color: tokens.textSecondary }]}>
          {t('profile.fontScale')}
        </Text>
        <View style={styles.rowWrap}>
          {[0.95, 1.0, 1.15, 1.3].map((scale) => (
            <Pressable
              key={scale}
              onPress={() => setFontScale(scale)}
              style={chipStyle(fontScale === scale)}
            >
              <Text style={[styles.chipText, { color: tokens.textPrimary }]}>
                {Math.round(scale * 100)}%
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Account & Sync */}
      <View style={[styles.card, { backgroundColor: tokens.surface, borderColor: tokens.border }]}>
        <Text style={[styles.cardTitle, { color: tokens.textPrimary, fontSize: 17 * fontScale }]}>
          {t('profile.accountSync')}
        </Text>
        <Text style={[styles.mutedText, { color: tokens.textSecondary }]}>
          {profile.isGuest
            ? t('profile.guestMode')
            : t('profile.signedInAs', { email: profile.email ?? profile.displayName })}
        </Text>

        {profile.isGuest ? (
          <View style={styles.authForm}>
            <TextInput
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              placeholder={t('profile.emailPlaceholder')}
              placeholderTextColor={tokens.textDisabled}
              autoCapitalize="none"
              keyboardType="email-address"
              style={[
                styles.input,
                {
                  backgroundColor: tokens.surfaceElevated,
                  borderColor: focusedField === 'email' ? tokens.green : tokens.border,
                  color: tokens.textPrimary,
                },
              ]}
            />
            <View style={{ position: 'relative', justifyContent: 'center' }}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                placeholder={t('profile.passwordPlaceholder')}
                placeholderTextColor={tokens.textDisabled}
                secureTextEntry={!showPassword}
                style={[
                  styles.input,
                  {
                    paddingRight: 44,
                    backgroundColor: tokens.surfaceElevated,
                    borderColor: focusedField === 'password' ? tokens.green : tokens.border,
                    color: tokens.textPrimary,
                  },
                ]}
              />
              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                style={{ position: 'absolute', right: 12, padding: 4 }}
                accessibilityLabel="Toggle password visibility"
              >
                <Text style={{ fontSize: 18 }}>{showPassword ? '🙈' : '👁️'}</Text>
              </Pressable>
            </View>
            <View style={styles.rowWrap}>
              <Pressable
                onPress={() => handleAuth('signin')}
                style={[
                  styles.authBtn,
                  {
                    backgroundColor: tokens.green,
                    borderBottomWidth: 3,
                    borderBottomColor: tokens.greenPressed,
                  },
                ]}
              >
                <Text style={[styles.authBtnText, { color: tokens.onGreen }]}>
                  {t('profile.signIn')}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => handleAuth('signup')}
                style={[
                  styles.authBtn,
                  {
                    backgroundColor: tokens.surfaceElevated,
                    borderWidth: 1.5,
                    borderColor: tokens.border,
                  },
                ]}
              >
                <Text style={[styles.authBtnText, { color: tokens.textPrimary }]}>
                  {t('profile.signUp')}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.rowWrap}>
            <Pressable
              onPress={handleSync}
              style={[
                styles.authBtn,
                {
                  backgroundColor: tokens.green,
                  borderBottomWidth: 3,
                  borderBottomColor: tokens.greenPressed,
                },
              ]}
            >
              <Text style={[styles.authBtnText, { color: tokens.onGreen }]}>
                {t('profile.syncNow')}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSignOut}
              style={[
                styles.authBtn,
                {
                  backgroundColor: tokens.surfaceElevated,
                  borderWidth: 1.5,
                  borderColor: tokens.border,
                },
              ]}
            >
              <Text style={[styles.authBtnText, { color: tokens.textPrimary }]}>
                {t('profile.signOut')}
              </Text>
            </Pressable>
          </View>
        )}

        {lastSyncedAt && (
          <Text style={[styles.mutedText, { color: tokens.textSecondary }]}>
            Last sync: {lastSyncedAt}
          </Text>
        )}
        {authMessage && (
          <Text style={[styles.authMsg, { color: tokens.gold }]}>{authMessage}</Text>
        )}
      </View>

      <Pressable
        onPress={resetProgress}
        style={[
          styles.resetBtn,
          {
            borderColor: tokens.red,
            backgroundColor: tokens.redContainer,
            borderBottomWidth: 3,
            borderBottomColor: tokens.redPressed,
          },
        ]}
      >
        <Text style={[styles.resetBtnText, { color: tokens.redText }]}>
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
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    borderWidth: 1.5,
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
  },
  card: {
    borderWidth: 1.5,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  cardTitle: {
    fontFamily: getLatinFontFamily(true),
  },
  fieldLabel: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
    marginTop: 4,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
  },
  mutedText: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 12,
  },
  authForm: {
    gap: 8,
    marginTop: 4,
  },
  input: {
    borderWidth: 1.5,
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
    fontSize: 13,
  },
  authMsg: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 12,
  },
  resetBtn: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  resetBtnText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 14,
  },
});
