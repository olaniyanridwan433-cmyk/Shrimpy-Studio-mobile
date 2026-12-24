import React, { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { api } from '../../src/api';
import { useAuth } from '../../src/auth/AuthContext';
import { StackScreen } from '../../src/components';
import { fontSizes, fontWeights, radii, shadows, spacing, useStyles } from '../../src/theme';

const ITEMS = [
  { key: 'challenges', title: 'New challenges', sub: 'When Shrimpy publishes a challenge' },
  { key: 'comments', title: 'Comments', sub: 'When someone comments on your art' },
  { key: 'likes', title: 'Likes', sub: 'When someone likes your art' },
];

export default function Notifications() {
  const { colors, styles } = useStyles(makeStyles);
  const { user, setUser } = useAuth();
  const [error, setError] = useState('');
  const prefs = (user && user.notificationPrefs) || {};

  async function toggle(key, value) {
    setError('');
    const previous = user;
    setUser({ ...user, notificationPrefs: { ...prefs, [key]: value } }); // optimistic
    try {
      const res = await api.patch('/me', { notificationPrefs: { [key]: value } });
      setUser(res.user);
    } catch (err) {
      setUser(previous);
      setError(err.message);
    }
  }

  return (
    <StackScreen title="Notifications">
      <Text style={styles.intro}>Choose what you want to hear about. Your choices are saved to your account.</Text>
      <View style={styles.group}>
        {ITEMS.map((i) => (
          <View key={i.key} style={styles.row}>
            <View style={styles.text}>
              <Text style={styles.title}>{i.title}</Text>
              <Text style={styles.sub}>{i.sub}</Text>
            </View>
            <Switch
              value={!!prefs[i.key]}
              onValueChange={(v) => toggle(i.key, v)}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor={colors.white}
              accessibilityLabel={i.title}
            />
          </View>
        ))}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </StackScreen>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  intro: { color: colors.textMuted, fontSize: fontSizes.sm, marginBottom: spacing.lg, lineHeight: 20 },
  group: { backgroundColor: colors.surface, borderRadius: radii.lg, ...shadows.soft },
  row: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg },
  text: { flex: 1, paddingRight: spacing.md },
  title: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  sub: { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: 2 },
  error: { color: colors.danger, marginTop: spacing.md, fontSize: fontSizes.sm },
});
