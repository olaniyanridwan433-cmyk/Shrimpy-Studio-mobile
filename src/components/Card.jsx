import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { radii, shadows, spacing, useStyles } from '../theme';

export default function Card({ children, onPress, style, padded = true }) {
  const { styles } = useStyles(makeStyles);
  const body = [styles.card, padded && styles.padded, style];
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => [...body, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={body}>{children}</View>;
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    ...shadows.soft,
  },
  padded: { padding: spacing.lg },
  pressed: { opacity: 0.94 },
});
