// Shrimpy Studio design tokens. Every colour, size and shadow comes from here.
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';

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

// ---- Light / dark ----------------------------------------------------------------
// `colors` above is the light palette and stays exported for module-level uses (gradients, status colours).
// Screens call useStyles(makeStyles) / useTheme() so they follow the Appearance setting (System, Light or Dark).
export const lightColors = { ...colors, onPrimary: '#FFFFFF' };
export const darkColors = {
  primary: '#8B5CF6',
  primaryDark: '#C4B5FD',
  violet: '#A78BFA',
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
  onPrimary: '#FFFFFF',
};

const PREF_KEY = 'shrimpy_appearance';
export const APPEARANCES = [
  { key: 'system', label: 'System default', hint: 'Match your phone setting' },
  { key: 'light', label: 'Light', hint: 'Always use the light theme' },
  { key: 'dark', label: 'Dark', hint: 'Always use the dark theme' },
];

const ThemeContext = createContext({ preference: 'system', setPreference: () => {} });

// Wraps the app. Loads the saved choice, then tells React Native which scheme to use so that
// useColorScheme(), the keyboard and system dialogs all agree with it.
export function ThemeProvider({ children }) {
  const [preference, setPref] = useState('system');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    SecureStore.getItemAsync(PREF_KEY)
      .then((v) => {
        if (!alive) return;
        const saved = v === 'light' || v === 'dark' ? v : 'system';
        Appearance.setColorScheme(saved === 'system' ? null : saved);
        setPref(saved);
      })
      .catch(() => {})
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const setPreference = useCallback((next) => {
    const value = next === 'light' || next === 'dark' ? next : 'system';
    Appearance.setColorScheme(value === 'system' ? null : value);
    setPref(value);
    SecureStore.setItemAsync(PREF_KEY, value).catch(() => {});
  }, []);

  const value = useMemo(() => ({ preference, setPreference }), [preference, setPreference]);
  if (!ready) return null;
  return createElement(ThemeContext.Provider, { value }, children);
}

const LIGHT = { isDark: false, colors: lightColors };
const DARK = { isDark: true, colors: darkColors };

export function useTheme() {
  const scheme = useColorScheme();
  const { preference, setPreference } = useContext(ThemeContext);
  const base = scheme === 'dark' ? DARK : LIGHT;
  return useMemo(() => ({ ...base, preference, setPreference }), [base, preference, setPreference]);
}

// const { colors, styles } = useStyles(makeStyles);  where makeStyles = (colors, isDark) => StyleSheet.create({...})
export function useStyles(make) {
  const { colors: c, isDark } = useTheme();
  const styles = useMemo(() => make(c, isDark), [make, c, isDark]);
  return { colors: c, styles, isDark };
}

// Status colours for challenges, per theme.
export function getChallengeStatus(c) {
  return {
    active: { label: 'Active', fg: c.success, bg: c.successSoft },
    upcoming: { label: 'Upcoming', fg: c.warning, bg: c.warningSoft },
    past: { label: 'Ended', fg: c.textMuted, bg: c.lavenderSoft },
  };
}
