import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { api } from '../../src/api';
import { useAuth } from '../../src/auth/AuthContext';
import { Button, StackScreen } from '../../src/components';
import { fontSizes, fontWeights, radii, shadows, spacing, useStyles } from '../../src/theme';

export default function Privacy() {
  const { styles } = useStyles(makeStyles);
  const { logout } = useAuth();
  const [busy, setBusy] = useState(false);

  function confirmDelete() {
    Alert.alert(
      'Delete your account?',
      'This permanently removes your profile, artwork, tutorials and comments. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete forever',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await api.del('/me');
              await logout();
            } catch (err) {
              setBusy(false);
              Alert.alert('Could not delete account', err.message || 'Please try again.');
            }
          },
        },
      ]
    );
  }

  return (
    <StackScreen title="Privacy and security">
      <View style={styles.card}>
        <Text style={styles.h}>Sign-in</Text>
        <Text style={styles.p}>Shrimpy Studio has no passwords. We email you a one-time code each time you sign in. Codes expire quickly and can only be used once.</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.h}>Your session</Text>
        <Text style={styles.p}>Your login is stored in your phone's secure storage and expires automatically. Logging out removes it from this device.</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.h}>What others see</Text>
        <Text style={styles.p}>Your username, photo, bio, artwork and published tutorials are visible to the community. Your email is never shown to other users.</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.h}>Delete account</Text>
        <Text style={styles.p}>Permanently delete your account and everything you created.</Text>
        <Button title="Delete my account" variant="danger" onPress={confirmDelete} loading={busy} style={styles.btn} />
      </View>
    </StackScreen>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.md, ...shadows.soft },
  h: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text, marginBottom: spacing.xs },
  p: { fontSize: fontSizes.sm, color: colors.textMuted, lineHeight: 20 },
  btn: { marginTop: spacing.md },
});
