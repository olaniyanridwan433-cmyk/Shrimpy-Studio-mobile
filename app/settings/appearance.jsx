import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StackScreen } from '../../src/components';
import { APPEARANCES, fontSizes, fontWeights, radii, shadows, spacing, useStyles, useTheme } from '../../src/theme';

const ICONS = { system: 'phone-portrait-outline', light: 'sunny-outline', dark: 'moon-outline' };

export default function Appearance() {
  const { colors, styles } = useStyles(makeStyles);
  const { preference, setPreference } = useTheme();
  return (
    <StackScreen title="Appearance">
      <Text style={styles.intro}>Choose how Shrimpy Studio looks. This applies to every screen and the bottom tab bar.</Text>
      <View style={styles.group}>
        {APPEARANCES.map((a) => {
          const on = preference === a.key;
          return (
            <Pressable
              key={a.key}
              onPress={() => setPreference(a.key)}
              style={styles.row}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${a.label}. ${a.hint}`}
            >
              <Ionicons name={ICONS[a.key]} size={22} color={colors.primary} />
              <View style={styles.text}>
                <Text style={styles.label}>{a.label}</Text>
                <Text style={styles.hint}>{a.hint}</Text>
              </View>
              <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? colors.primary : colors.textMuted} />
            </Pressable>
          );
        })}
      </View>
    </StackScreen>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  intro: { fontSize: fontSizes.sm, color: colors.textMuted, marginBottom: spacing.lg },
  group: { backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.soft },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, minHeight: 60 },
  text: { flex: 1 },
  label: { fontSize: fontSizes.md, color: colors.text, fontWeight: fontWeights.medium },
  hint: { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: 2 },
});
