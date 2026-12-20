import React, { useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { fontSizes, fontWeights, radii, shadows, spacing, useTheme } from '../theme';

// Light/dark versions of the shared Button, Card, Chip, TextField, StackScreen and state views.
// Same sizes, radii and weights as the originals; only the colours come from useTheme().
export function useThemedStyles(make) {
  const { colors, isDark } = useTheme();
  return useMemo(() => make(colors, isDark), [colors, isDark, make]);
}

// ---- Screen --------------------------------------------------------------------
const makeScreen = (c) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: c.background },
    flex: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minHeight: 52 },
    back: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    title: { flex: 1, fontSize: fontSizes.lg, fontWeight: fontWeights.bold, color: c.text, textAlign: 'center', marginHorizontal: spacing.xs },
    right: { minWidth: 40, alignItems: 'flex-end' },
    content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  });

// tabRoot: no back button, used by the Tutorials tab.
export function TScreen({ title, right, children, scroll = true, onBack, tabRoot = false, contentStyle, footer }) {
  const { colors, isDark } = useTheme();
  const s = useThemedStyles(makeScreen);
  const router = useRouter();
  const goBack = () => {
    if (onBack) return onBack();
    if (router.canGoBack()) return router.back();
    return router.replace('/(tabs)/home');
  };
  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {title !== undefined ? (
        <View style={s.header}>
          {tabRoot ? (
            <View style={s.back} />
          ) : (
            <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back" style={s.back}>
              <Ionicons name="chevron-back" size={26} color={colors.text} />
            </Pressable>
          )}
          <Text style={s.title} numberOfLines={1}>{title}</Text>
          <View style={s.right}>{right}</View>
        </View>
      ) : null}
      {scroll ? (
        <ScrollView contentContainerStyle={[s.content, contentStyle]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={s.flex}>{children}</View>
      )}
      {footer}
    </SafeAreaView>
  );
}

// ---- Button ----------------------------------------------------------------------
const makeButton = (c) =>
  StyleSheet.create({
    base: { minHeight: 50, paddingHorizontal: 20, borderRadius: radii.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
    label: { fontSize: fontSizes.md, fontWeight: fontWeights.bold },
    small: { minHeight: 38, paddingHorizontal: 14 },
    smallLabel: { fontSize: fontSizes.sm },
    inactive: { opacity: 0.5 },
    pressed: { transform: [{ scale: 0.98 }], opacity: 0.92 },
  });

export function TButton({ title, onPress, variant = 'primary', loading = false, disabled = false, small = false, icon, style, accessibilityLabel }) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeButton);
  const v = {
    primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
    secondary: { bg: colors.lavenderSoft, fg: colors.primary, border: colors.lavender },
    outline: { bg: colors.surface, fg: colors.primary, border: colors.border },
    danger: { bg: colors.dangerSoft, fg: colors.danger, border: colors.dangerSoft },
  }[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      onPress={inactive ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        s.base,
        small && s.small,
        { backgroundColor: v.bg, borderColor: v.border },
        variant === 'primary' && shadows.soft,
        inactive && s.inactive,
        pressed && !inactive && s.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={v.fg} /> : null}
          <Text style={[s.label, small && s.smallLabel, { color: v.fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

// ---- Card -------------------------------------------------------------------------
const makeCard = (c, isDark) =>
  StyleSheet.create({
    card: { backgroundColor: c.surface, borderRadius: radii.lg, overflow: 'hidden', ...(isDark ? { borderWidth: 1, borderColor: c.border } : shadows.soft) },
    padded: { padding: spacing.lg },
    pressed: { opacity: 0.94 },
  });

export function TCard({ children, onPress, style, padded = true, accessibilityLabel }) {
  const s = useThemedStyles(makeCard);
  const body = [s.card, padded && s.padded, style];
  if (onPress) {
    return (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={({ pressed }) => [...body, pressed && s.pressed]}>
        {children}
      </Pressable>
    );
  }
  return <View style={body}>{children}</View>;
}

// ---- Chip -------------------------------------------------------------------------
const makeChip = (c) =>
  StyleSheet.create({
    chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: radii.pill, backgroundColor: c.lavenderSoft, marginRight: 8 },
    selected: { backgroundColor: c.primary },
    text: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: c.primary },
    textSelected: { color: c.onPrimary },
  });

export const TChip = React.memo(function TChip({ label, selected = false, onPress }) {
  const s = useThemedStyles(makeChip);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }} style={[s.chip, selected && s.selected]}>
      <Text style={[s.text, selected && s.textSelected]}>{label}</Text>
    </Pressable>
  );
});

// ---- Text field ---------------------------------------------------------------------
const makeField = (c) =>
  StyleSheet.create({
    wrap: { marginBottom: spacing.lg },
    labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
    label: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: c.text },
    count: { fontSize: fontSizes.xs, color: c.textMuted },
    input: { minHeight: 50, borderRadius: radii.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, paddingHorizontal: spacing.lg, fontSize: fontSizes.md, color: c.text },
    multiline: { minHeight: 96, paddingTop: spacing.md, textAlignVertical: 'top' },
    inputError: { borderColor: c.danger },
    error: { color: c.danger, fontSize: fontSizes.xs, marginTop: spacing.xs },
    hint: { color: c.textMuted, fontSize: fontSizes.xs, marginTop: spacing.xs },
  });

export function TField({ label, error, hint, multiline = false, maxLength, value, style, inputStyle, ...rest }) {
  const { colors, isDark } = useTheme();
  const s = useThemedStyles(makeField);
  return (
    <View style={[s.wrap, style]}>
      {label ? (
        <View style={s.labelRow}>
          <Text style={s.label}>{label}</Text>
          {maxLength && multiline ? <Text style={s.count}>{(value || '').length}/{maxLength}</Text> : null}
        </View>
      ) : null}
      <TextInput
        value={value}
        maxLength={maxLength}
        placeholderTextColor={colors.textMuted}
        keyboardAppearance={isDark ? 'dark' : 'light'}
        selectionColor={colors.primary}
        multiline={multiline}
        accessibilityLabel={label}
        style={[s.input, multiline && s.multiline, error && s.inputError, inputStyle]}
        {...rest}
      />
      {error ? <Text style={s.error}>{error}</Text> : null}
      {!error && hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

// ---- Loading / error / empty ---------------------------------------------------------
const makeStates = (c) =>
  StyleSheet.create({
    center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
    heading: { fontSize: fontSizes.lg, fontWeight: fontWeights.bold, color: c.text, marginBottom: spacing.xs },
    muted: { fontSize: fontSizes.sm, color: c.textMuted, textAlign: 'center', marginTop: spacing.sm },
    btn: { marginTop: spacing.lg, alignSelf: 'stretch' },
  });

export function TLoading({ label = 'Loading...' }) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStates);
  return (
    <View style={s.center} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={s.muted}>{label}</Text>
    </View>
  );
}

export function TError({ message = 'Something went wrong.', onRetry }) {
  const s = useThemedStyles(makeStates);
  return (
    <View style={s.center}>
      <Text style={s.heading}>Oops</Text>
      <Text style={s.muted}>{message}</Text>
      {onRetry ? <TButton title="Try again" variant="secondary" onPress={onRetry} style={s.btn} /> : null}
    </View>
  );
}

export function TEmpty({ title = 'Nothing here yet', message, action }) {
  const s = useThemedStyles(makeStates);
  return (
    <View style={s.center}>
      <Text style={s.heading}>{title}</Text>
      {message ? <Text style={s.muted}>{message}</Text> : null}
      {action ? <View style={s.btn}>{action}</View> : null}
    </View>
  );
}
