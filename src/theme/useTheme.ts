import { useColorScheme } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { ThemeMode, ThemeTokens, getThemeTokens } from './tokens';

export function useAppTheme(): {
  mode: ThemeMode;
  isDark: boolean;
  tokens: ThemeTokens;
} {
  const systemScheme = useColorScheme();
  const themePreference = useAppStore((s) => s.themePreference ?? 'system');

  const mode: ThemeMode =
    themePreference === 'system'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : themePreference;

  return {
    mode,
    isDark: mode === 'dark',
    tokens: getThemeTokens(mode),
  };
}
