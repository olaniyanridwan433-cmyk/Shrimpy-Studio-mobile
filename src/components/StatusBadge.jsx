import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getChallengeStatus, fontSizes, fontWeights, radii, useStyles } from '../theme';

// status: 'active' | 'upcoming' | 'past'
export default function StatusBadge({ status }) {
  const { colors, styles } = useStyles(makeStyles);
  const map = getChallengeStatus(colors);
  const s = map[status] || map.past;
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.text, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.pill },
  text: { fontSize: fontSizes.xs, fontWeight: fontWeights.bold },
});
