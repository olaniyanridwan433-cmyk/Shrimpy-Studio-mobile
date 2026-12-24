import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { fontSizes, fontWeights, spacing, useStyles } from '../theme';

// Header with a back button for screens that are pushed on top of the tabs.
export function ScreenHeader({ title, right, onBack }) {
  const { colors, styles } = useStyles(makeStyles);
  const router = useRouter();
  const goBack = () => {
    if (onBack) return onBack();
    if (router.canGoBack()) return router.back();
    return router.replace('/(tabs)/home');
  };
  return (
    <View style={styles.header}>
      <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back" style={styles.back}>
        <Ionicons name="chevron-back" size={26} color={colors.text} />
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      <View style={styles.right}>{right}</View>
    </View>
  );
}

// scroll=false when the page owns a FlatList (never nest a FlatList in a ScrollView).
export default function StackScreen({ title, right, children, scroll = true, onBack, contentStyle, footer }) {
  const { styles } = useStyles(makeStyles);
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScreenHeader title={title} right={right} onBack={onBack} />
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.content, contentStyle]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={styles.flex}>{children}</View>
      )}
      {footer}
    </SafeAreaView>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minHeight: 52 },
  back: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: fontSizes.lg, fontWeight: fontWeights.bold, color: colors.text, textAlign: 'center', marginHorizontal: spacing.xs },
  right: { minWidth: 40, alignItems: 'flex-end' },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
});
