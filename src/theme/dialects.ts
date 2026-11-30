import { DialectId, ScriptType } from '../types/content';
import { getEffectiveScript } from '../engine/unicode';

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
 * Distinct color worlds per dialect with >= 4.5:1 text contrast on white/tinted surfaces.
 * - Kurmanci: Emerald & Golden Amber
 * - Sorani: Deep Indigo & Terracotta Coral
 */
export const DIALECT_THEMES: Record<DialectId, DialectTheme> = {
  kurmanci: {
    id: 'kurmanci',
    label: 'Kurmancî',
    primary: '#0F766E', // Deep teal-emerald (contrast > 5.4:1 with white)
    primaryDark: '#115E59',
    primaryLight: '#CCFBF1',
    accent: '#B45309', // Warm amber
    surfaceTint: '#F0FDFA',
    badgeText: '#0F766E',
  },
  sorani: {
    id: 'sorani',
    label: 'Soranî / سۆرانی',
    primary: '#4338CA', // Deep indigo (contrast > 7.5:1 with white)
    primaryDark: '#312E81',
    primaryLight: '#E0E7FF',
    accent: '#C2410C', // Warm terracotta
    surfaceTint: '#EEF2FF',
    badgeText: '#3730A3',
  },
};

export const UI_COLORS = {
  bg: '#F8FAFC',
  card: '#FFFFFF',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  text: '#0F172A',
  textMuted: '#475569',
  success: '#15803D',
  successBg: '#DCFCE7',
  error: '#B91C1C',
  errorBg: '#FEE2E2',
  warning: '#B45309',
  warningBg: '#FEF3C7',
  heart: '#DC2626',
  streak: '#EA580C',
  xp: '#CA8A04',
  locked: '#94A3B8',
  lockedBg: '#F1F5F9',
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
