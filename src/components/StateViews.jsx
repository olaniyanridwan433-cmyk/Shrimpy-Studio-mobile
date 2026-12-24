import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Button from './Button';
import { fontSizes, fontWeights, spacing, useStyles } from '../theme';

export function LoadingView({ label = 'Loading...' }) {
  const { colors, styles } = useStyles(makeStyles);
  return (
    <View style={styles.center} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function ErrorView({ message = 'Something went wrong.', onRetry }) {
  const { styles } = useStyles(makeStyles);
  return (
    <View style={styles.center}>
      <Text style={styles.heading}>Oops</Text>
      <Text style={styles.muted}>{message}</Text>
      {onRetry ? <Button title="Try again" variant="secondary" onPress={onRetry} style={styles.btn} /> : null}
    </View>
  );
}

export function EmptyView({ title = 'Nothing here yet', message }) {
  const { styles } = useStyles(makeStyles);
  return (
    <View style={styles.center}>
      <Text style={styles.heading}>{title}</Text>
      {message ? <Text style={styles.muted}>{message}</Text> : null}
    </View>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  heading: { fontSize: fontSizes.lg, fontWeight: fontWeights.bold, color: colors.text, marginBottom: spacing.xs },
  muted: { fontSize: fontSizes.sm, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm },
  btn: { marginTop: spacing.lg, alignSelf: 'stretch' },
});
