import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Button, StackScreen } from '../../src/components';
import { SUPPORT_EMAIL } from '../../src/config';
import { fontSizes, fontWeights, radii, shadows, spacing, useStyles } from '../../src/theme';

const FAQ = [
  ['I did not get my code', 'Check your spam folder, then use "Resend code" on the code screen after the countdown.'],
  ['How do I join a challenge?', 'Open a challenge and tap Upload Artwork. The button only appears while the challenge is accepting submissions.'],
  ['Why can I not upload any more?', 'Each challenge has a limit on how many pieces one artist can submit.'],
  ['How do I share a tutorial?', 'Open the Tutorials tab and tap New tutorial. Save it as a draft, preview it, then publish when it is ready.'],
];

export default function Help() {
  const { styles } = useStyles(makeStyles);
  return (
    <StackScreen title="Help and support">
      {FAQ.map(([q, a]) => (
        <View key={q} style={styles.card}>
          <Text style={styles.q}>{q}</Text>
          <Text style={styles.a}>{a}</Text>
        </View>
      ))}
      <Button
        title="Email support"
        onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=Shrimpy%20Studio%20support`).catch(() => {})}
        style={styles.btn}
      />
      <Text style={styles.addr}>{SUPPORT_EMAIL}</Text>
    </StackScreen>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.md, ...shadows.soft },
  q: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  a: { fontSize: fontSizes.sm, color: colors.textMuted, marginTop: 4, lineHeight: 20 },
  btn: { marginTop: spacing.md },
  addr: { textAlign: 'center', color: colors.textMuted, fontSize: fontSizes.xs, marginTop: spacing.sm },
});
