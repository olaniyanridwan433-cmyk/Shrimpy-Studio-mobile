import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { Logo, StackScreen } from '../../src/components';
import { TAGLINE } from '../../src/config';
import { fontSizes, fontWeights, radii, spacing, useStyles } from '../../src/theme';

export default function About() {
  const { styles } = useStyles(makeStyles);
  const version = (Constants.expoConfig && Constants.expoConfig.version) || '0.1.0';
  return (
    <StackScreen title="App info">
      <View style={styles.hero}>
        <Logo size={96} />
        <Text style={styles.name}>Shrimpy Studio</Text>
        <Text style={styles.tag}>{TAGLINE}</Text>
        <Text style={styles.version}>Version {version}</Text>
      </View>
      <Text style={styles.p}>
        Shrimpy Studio is a community for artists. Join challenges from Shrimpy, share your artwork, learn from community tutorials and discover what other creators are making.
      </Text>
    </StackScreen>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  hero: { alignItems: 'center', marginVertical: spacing.xl },
  name: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text, marginTop: spacing.md },
  tag: { color: colors.textMuted, marginTop: 4 },
  version: { marginTop: spacing.md, color: colors.primary, fontWeight: fontWeights.bold, backgroundColor: colors.lavenderSoft, paddingHorizontal: 14, paddingVertical: 6, borderRadius: radii.pill, overflow: 'hidden' },
  p: { fontSize: fontSizes.md, color: colors.text, lineHeight: 23, textAlign: 'center' },
});
