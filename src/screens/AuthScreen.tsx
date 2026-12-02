import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { FerbunzimanWordmark } from '../components/ui/BrandLogo';
import { loginLocalUser, registerLocalUser } from '../services/localAuthSync';
import { useAppStore } from '../store/useAppStore';
import { getLatinFontFamily } from '../theme/dialects';
import { useAppTheme } from '../theme/useTheme';
import { SourceLanguage } from '../types/content';

const LANGUAGES: Array<{ id: SourceLanguage; label: string; flag: string }> = [
  { id: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { id: 'en', label: 'English', flag: '🇬🇧' },
  { id: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { id: 'fa', label: 'فارسی', flag: '🇮🇷' },
];

export const AuthScreen: React.FC = () => {
  const { t } = useTranslation();
  const { tokens } = useAppTheme();
  const {
    sourceLanguage,
    setSourceLanguage,
    persianScript,
    setPersianScript,
    setLocalAuth,
    skipLocalAuth,
  } = useAppStore();
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      const res =
        mode === 'register'
          ? await registerLocalUser(email, password)
          : await loginLocalUser(email, password);
      setLocalAuth(res.token, res.email, res.progress);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Server error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: tokens.background }}
      contentContainerStyle={[styles.container, { backgroundColor: tokens.background }]}
    >
      <View
        style={[
          styles.card,
          { backgroundColor: tokens.surface, borderColor: tokens.border },
        ]}
      >
        <FerbunzimanWordmark iconSize={40} fontSize={26} />

        {/* Step 1: Choose language */}
        <Text style={[styles.stepLabel, { color: tokens.textSecondary }]}>
          {t('auth.chooseLang')}
        </Text>
        <View style={styles.langRow}>
          {LANGUAGES.map((lang) => {
            const active = sourceLanguage === lang.id;
            return (
              <Pressable
                key={lang.id}
                onPress={() => setSourceLanguage(lang.id)}
                style={[
                  styles.langBtn,
                  {
                    backgroundColor: active ? tokens.greenContainer : tokens.surfaceElevated,
                    borderColor: active ? tokens.green : tokens.border,
                  },
                ]}
              >
                <Text style={[styles.langBtnText, { color: tokens.textPrimary }]}>
                  {lang.flag} {lang.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {sourceLanguage === 'fa' && (
          <View style={styles.langRow}>
            {(['arabic', 'hawar'] as const).map((script) => {
              const active = persianScript === script;
              return (
                <Pressable
                  key={script}
                  onPress={() => setPersianScript(script)}
                  style={[
                    styles.langBtn,
                    {
                      backgroundColor: active ? tokens.greenContainer : tokens.surfaceElevated,
                      borderColor: active ? tokens.green : tokens.border,
                    },
                  ]}
                >
                  <Text style={[styles.langBtnText, { color: tokens.textPrimary }]}>
                    {script === 'arabic' ? 'عربی-فارسی (RTL)' : 'Latin / Hawar (LTR)'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <Text style={[styles.subtitle, { color: tokens.textSecondary }]}>
          {mode === 'register' ? t('auth.registerSubtitle') : t('auth.loginSubtitle')}
        </Text>

        {/* Step 2: Register / Login */}
        <View style={styles.tabRow}>
          <Pressable
            onPress={() => {
              setMode('register');
              setError(null);
            }}
            style={[
              styles.tabBtn,
              {
                backgroundColor: mode === 'register' ? tokens.greenContainer : tokens.surfaceElevated,
                borderColor: mode === 'register' ? tokens.green : tokens.border,
              },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: mode === 'register' ? tokens.green : tokens.textSecondary },
              ]}
            >
              {t('auth.registerTab')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMode('login');
              setError(null);
            }}
            style={[
              styles.tabBtn,
              {
                backgroundColor: mode === 'login' ? tokens.greenContainer : tokens.surfaceElevated,
                borderColor: mode === 'login' ? tokens.green : tokens.border,
              },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: mode === 'login' ? tokens.green : tokens.textSecondary },
              ]}
            >
              {t('auth.loginTab')}
            </Text>
          </Pressable>
        </View>

        <TextInput
          value={email}
          onChangeText={setEmail}
          onFocus={() => setFocusedField('email')}
          onBlur={() => setFocusedField(null)}
          placeholder={t('auth.emailPlaceholder')}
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
            placeholder={t('auth.passwordPlaceholder')}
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

        {error && <Text style={[styles.errorText, { color: tokens.redText }]}>{error}</Text>}

        <Pressable
          disabled={loading || !email.trim() || password.length < 4}
          onPress={handleSubmit}
          style={[
            styles.primaryBtn,
            {
              backgroundColor: tokens.green,
              borderBottomWidth: 3,
              borderBottomColor: tokens.greenPressed,
              opacity: !email.trim() || password.length < 4 || loading ? 0.5 : 1,
            },
          ]}
        >
          <Text style={[styles.primaryBtnText, { color: tokens.onGreen }]}>
            {loading
              ? t('auth.loading')
              : mode === 'register'
              ? t('auth.registerBtn')
              : t('auth.loginBtn')}
          </Text>
        </Pressable>

        <Pressable onPress={skipLocalAuth} style={styles.guestBtn}>
          <Text style={[styles.guestBtnText, { color: tokens.textSecondary }]}>
            {t('auth.skipGuest')}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 24,
    padding: 24,
    borderWidth: 1.5,
    gap: 12,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
  },
  stepLabel: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
    textAlign: 'center',
  },
  langRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  langBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  langBtnText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
  },
  subtitle: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 14,
    textAlign: 'center',
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  tabText: {
    fontFamily: getLatinFontFamily(true),
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  errorText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 13,
    textAlign: 'center',
  },
  primaryBtn: {
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: getLatinFontFamily(true),
    fontSize: 16,
  },
  guestBtn: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  guestBtnText: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 13,
  },
});
