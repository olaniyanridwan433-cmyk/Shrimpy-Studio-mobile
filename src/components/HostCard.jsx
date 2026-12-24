import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { HOST_BIO, HOST_NAME } from '../config';
import { fontSizes, fontWeights, spacing, useStyles } from '../theme';
import Card from './Card';

// Bundled with the app: replace assets/shrimpy.png with the real photo and rebuild.
const PHOTO = require('../../assets/shrimpy.png');

export default function HostCard({ style }) {
  const { styles } = useStyles(makeStyles);
  return (
    <Card style={[styles.row, style]}>
      <Image source={PHOTO} style={styles.photo} accessibilityLabel={`${HOST_NAME}'s photo`} />
      <View style={styles.text}>
        <Text style={styles.tag}>YOUR HOST</Text>
        <Text style={styles.name} numberOfLines={1}>{HOST_NAME}</Text>
        <Text style={styles.bio} numberOfLines={3}>{HOST_BIO}</Text>
      </View>
    </Card>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  photo: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.lavenderSoft },
  text: { flex: 1 },
  tag: { fontSize: fontSizes.xs, fontWeight: fontWeights.heavy, color: colors.pink, letterSpacing: 1 },
  name: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.text },
  bio: { fontSize: fontSizes.sm, color: colors.textMuted, marginTop: 2, lineHeight: 18 },
});
