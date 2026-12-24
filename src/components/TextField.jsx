import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { fontSizes, fontWeights, radii, spacing, useStyles } from '../theme';

export default function TextField({
  label,
  error,
  hint,
  multiline = false,
  style,
  inputStyle,
  ...inputProps
}) {
  const { colors, styles } = useStyles(makeStyles);
  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        accessibilityLabel={label}
        style={[
          styles.input,
          multiline && styles.multiline,
          error && styles.inputError,
          inputStyle,
        ]}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!error && hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  input: {
    minHeight: 50,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  multiline: { minHeight: 96, paddingTop: spacing.md, textAlignVertical: 'top' },
  inputError: { borderColor: colors.danger },
  error: { color: colors.danger, fontSize: fontSizes.xs, marginTop: spacing.xs },
  hint: { color: colors.textMuted, fontSize: fontSizes.xs, marginTop: spacing.xs },
});
