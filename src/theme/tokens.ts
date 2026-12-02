export type ThemeMode = 'light' | 'dark';
export type ThemePreference = 'system' | 'light' | 'dark';

export interface ThemeTokens {
  mode: ThemeMode;
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textDisabled: string;
  green: string;
  greenPressed: string;
  onGreen: string;
  greenContainer: string;
  gold: string;
  goldPressed: string;
  onGold: string;
  goldContainer: string;
  red: string;
  redText: string;
  redPressed: string;
  onRed: string;
  redContainer: string;
}

export const DARK_TOKENS: ThemeTokens = {
  mode: 'dark',
  background: '#0E1512',
  surface: '#151F1A',
  surfaceElevated: '#1D2A23',
  border: '#2B3C33',
  textPrimary: '#F1F6F3',
  textSecondary: '#A6B5AD',
  textDisabled: '#6B7A72',
  green: '#3DBE6E',
  greenPressed: '#23904F',
  onGreen: '#07210F',
  greenContainer: '#123222',
  gold: '#FDBD11',
  goldPressed: '#C9920A',
  onGold: '#1C1500',
  goldContainer: '#3A2E08',
  red: '#E5252F',
  redText: '#FF6B70',
  redPressed: '#A81A22',
  onRed: '#FFFFFF',
  redContainer: '#3A1518',
};

export const LIGHT_TOKENS: ThemeTokens = {
  mode: 'light',
  background: '#F4F8F5',
  surface: '#FFFFFF',
  surfaceElevated: '#EAF2EC',
  border: '#C9D8CE',
  textPrimary: '#17261D',
  textSecondary: '#4B5E53',
  textDisabled: '#8A9B91',
  green: '#1F8A45',
  greenPressed: '#166833',
  onGreen: '#FFFFFF',
  greenContainer: '#DCFCE7',
  gold: '#B47B00',
  goldPressed: '#8F6100',
  onGold: '#FFFFFF',
  goldContainer: '#FEF3C7',
  red: '#D61F29',
  redText: '#B91C1C',
  redPressed: '#9E141C',
  onRed: '#FFFFFF',
  redContainer: '#FEE2E2',
};

export function getThemeTokens(mode: ThemeMode): ThemeTokens {
  return mode === 'dark' ? DARK_TOKENS : LIGHT_TOKENS;
}
