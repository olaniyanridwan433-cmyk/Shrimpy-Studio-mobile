import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/auth/AuthContext';
import { Avatar, StackScreen } from '../../src/components';
import { fontSizes, fontWeights, radii, shadows, spacing, useStyles } from '../../src/theme';

function Row({ icon, label, onPress, danger }) {
  const { colors, styles } = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} style={styles.row} accessibilityRole="button" accessibilityLabel={label}>
      <Ionicons name={icon} size={22} color={danger ? colors.danger : colors.primary} />
      <Text style={[styles.label, danger && { color: colors.danger }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

export default function Settings() {
  const { styles } = useStyles(makeStyles);
  const router = useRouter();
  const { user, logout } = useAuth();

  function confirmLogout() {
    Alert.alert('Log out?', 'You will need your email to sign in again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => logout() },
    ]);
  }

  return (
    <StackScreen title="Settings">
      {user ? (
        <View style={styles.me}>
          <Avatar name={user.username} uri={user.avatarUrl} size={56} />
          <View style={styles.meText}>
            <Text style={styles.name}>{user.username}</Text>
            <Text style={styles.email} numberOfLines={1}>{user.email}</Text>
          </View>
        </View>
      ) : null}
      <View style={styles.group}>
        <Row icon="person-outline" label="Edit profile" onPress={() => router.push('/settings/edit-profile')} />
        <Row icon="contrast-outline" label="Appearance" onPress={() => router.push('/settings/appearance')} />
        <Row icon="notifications-outline" label="Notifications" onPress={() => router.push('/settings/notifications')} />
        <Row icon="shield-checkmark-outline" label="Privacy and security" onPress={() => router.push('/settings/privacy')} />
        <Row icon="information-circle-outline" label="App info" onPress={() => router.push('/settings/about')} />
        <Row icon="help-circle-outline" label="Help and support" onPress={() => router.push('/settings/help')} />
      </View>
      <View style={styles.group}>
        <Row icon="log-out-outline" label="Log out" onPress={confirmLogout} danger />
      </View>
    </StackScreen>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  me: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  meText: { flex: 1 },
  name: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.text },
  email: { fontSize: fontSizes.sm, color: colors.textMuted },
  group: { backgroundColor: colors.surface, borderRadius: radii.lg, marginBottom: spacing.lg, ...shadows.soft },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, minHeight: 56 },
  label: { flex: 1, fontSize: fontSizes.md, color: colors.text, fontWeight: fontWeights.medium },
});
