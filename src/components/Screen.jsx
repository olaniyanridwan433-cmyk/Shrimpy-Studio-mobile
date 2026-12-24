import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fontSizes, fontWeights, spacing, useStyles } from '../theme';

// Standard page wrapper. Use scroll={false} when the page owns a FlatList,
// because nesting a FlatList inside a ScrollView breaks virtualisation.
export default function Screen({ title, subtitle, children, scroll = true, style }) {
  const { styles } = useStyles(makeStyles);
  const header = title ? (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  ) : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, style]}
          showsVerticalScrollIndicator={false}
        >
          {header}
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.flex, style]}>
          {header}
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: { marginBottom: spacing.lg },
  title: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text },
  subtitle: { fontSize: fontSizes.sm, color: colors.textMuted, marginTop: spacing.xs },
});
