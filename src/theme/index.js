// Shrimpy Studio design tokens. Every colour, size and shadow comes from here.
import { useColorScheme } from 'react-native';

export const colors = {
  primary: '#6D28D9',
  primaryDark: '#4C1D95',
  violet: '#8B5CF6',
  lavender: '#DDD6FE',
  lavenderSoft: '#F3EFFF',
  pink: '#EC4899',
  pinkSoft: '#FCE7F3',
  orange: '#FB923C',
  background: '#F8F6FF',
  surface: '#FFFFFF',
  text: '#1E1B3A',
  textMuted: '#6B6890',
  border: '#E7E2FA',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  white: '#FFFFFF',
};

export const gradients = {
  brand: ['#5B21B6', '#8B5CF6'],
  splash: ['#2E1065', '#6D28D9', '#A78BFA'],
  soft: ['#F3EFFF', '#FCE7F3'],
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radii = { sm: 10, md: 16, lg: 22, pill: 999 };

export const fontSizes = { xs: 12, sm: 14, md: 16, lg: 20, xl: 26, xxl: 32 };

// System fonts only: no font downloads keeps startup fast on 2GB phones.
export const fontWeights = { regular: '400', medium: '600', bold: '700', heavy: '800' };

// Android uses elevation, which is cheaper than blurred iOS-style shadows.
export const shadows = {
  soft: {
    shadowColor: '#4C1D95',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  lifted: {
    shadowColor: '#4C1D95',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
};

export const challengeStatus = {
  active: { label: 'Active', fg: colors.success, bg: colors.successSoft },
  upcoming: { label: 'Upcoming', fg: colors.warning, bg: colors.warningSoft },
  past: { label: 'Ended', fg: colors.textMuted, bg: colors.lavenderSoft },
};

export const theme = { colors, gradients, spacing, radii, fontSizes, fontWeights, shadows };
export default theme;

// ---- Light / dark for Community Tutorials ------------------------------------
// The rest of the app keeps using the static `colors` above. Tutorial screens call useTheme(), which returns
// the same tokens for light mode and a matching dark palette when the phone is set to dark.
export const lightColors = { ...colors, onPrimary: '#FFFFFF' };
export const darkColors = {
  primary: '#A78BFA',
  primaryDark: '#DDD6FE',
  violet: '#8B5CF6',
  lavender: '#3B2F66',
  lavenderSoft: '#241E3D',
  pink: '#F472B6',
  pinkSoft: '#4A1D3A',
  orange: '#FB923C',
  background: '#12101F',
  surface: '#1C1830',
  text: '#F1EEFF',
  textMuted: '#A29EC4',
  border: '#332D52',
  success: '#4ADE80',
  successSoft: '#12351F',
  warning: '#FBBF24',
  warningSoft: '#3A2A0A',
  danger: '#F87171',
  dangerSoft: '#3F1717',
  white: '#FFFFFF',
  onPrimary: '#1E1B3A',
};

export function useTheme() {
  const isDark = useColorScheme() === 'dark';
  return isDark ? DARK_THEME : LIGHT_THEME;
}
const LIGHT_THEME = { isDark: false, colors: lightColors };
const DARK_THEME = { isDark: true, colors: darkColors };
