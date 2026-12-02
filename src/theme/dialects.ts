import { DialectId, ScriptType } from '../types/content';
import { getEffectiveScript } from '../engine/unicode';
import { LIGHT_TOKENS, ThemeTokens } from './tokens';

export interface DialectTheme {
  id: DialectId;
  label: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  accent: string;
  surfaceTint: string;
  badgeText: string;
}

/**
 * Ala-Rengin inspired dialect theme backed by central Light/Dark tokens.
 */
export function getDialectTheme(dialect: DialectId, tokens: ThemeTokens): DialectTheme {
  return {
    id: dialect,
    label: dialect === 'kurmanci' ? 'Kurmancî' : 'Soranî / سۆرانی',
    primary: tokens.green,
    primaryDark: tokens.greenPressed,
    primaryLight: tokens.border,
    accent: tokens.gold,
    surfaceTint: tokens.greenContainer,
    badgeText: tokens.green,
  };
}

export const DIALECT_THEMES: Record<DialectId, DialectTheme> = {
  kurmanci: getDialectTheme('kurmanci', LIGHT_TOKENS),
  sorani: getDialectTheme('sorani', LIGHT_TOKENS),
};

export const UI_COLORS = {
  bg: LIGHT_TOKENS.background,
  card: LIGHT_TOKENS.surface,
  border: LIGHT_TOKENS.border,
  borderStrong: LIGHT_TOKENS.border,
  text: LIGHT_TOKENS.textPrimary,
  textMuted: LIGHT_TOKENS.textSecondary,
  success: LIGHT_TOKENS.green,
  successBg: LIGHT_TOKENS.greenContainer,
  error: LIGHT_TOKENS.redText,
  errorBg: LIGHT_TOKENS.redContainer,
  warning: LIGHT_TOKENS.gold,
  warningBg: LIGHT_TOKENS.goldContainer,
  heart: LIGHT_TOKENS.red,
  streak: LIGHT_TOKENS.gold,
  xp: LIGHT_TOKENS.gold,
  locked: LIGHT_TOKENS.textDisabled,
  lockedBg: LIGHT_TOKENS.surfaceElevated,
};

export function getKurdishFontFamily(
  dialect: DialectId,
  soraniScript: ScriptType,
  bold = false
): string {
  const effective = getEffectiveScript(dialect, soraniScript);
  if (effective === 'arabic') {
    return bold ? 'NotoNaskhArabic_700Bold' : 'NotoNaskhArabic_400Regular';
  }
  return bold ? 'NotoSans_700Bold' : 'NotoSans_400Regular';
}

export function getLatinFontFamily(bold = false): string {
  return bold ? 'NotoSans_700Bold' : 'NotoSans_400Regular';
}
