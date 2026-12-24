import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { fontSizes, fontWeights, radii, useStyles } from '../theme';

// Filter pill used for Active / Upcoming / Past and gallery tabs.
export default function Chip({ label, selected = false, onPress }) {
  const { styles } = useStyles(makeStyles);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected && styles.selected]}
    >
      <Text style={[styles.text, selected && styles.textSelected]}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.lavenderSoft,
    marginRight: 8,
  },
  selected: { backgroundColor: colors.primary },
  text: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.primary },
  textSelected: { color: colors.white },
});
