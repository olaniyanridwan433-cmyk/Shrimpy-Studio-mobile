import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontSizes, fontWeights, spacing, useStyles } from '../theme';

export default function SectionHeader({ title, actionLabel, onAction }) {
  const { styles } = useStyles(makeStyles);
  return (
    <View style={styles.row}>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.md },
  title: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.text },
  action: { fontSize: fontSizes.sm, fontWeight: fontWeights.bold, color: colors.primary },
});
