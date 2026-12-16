import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { challengeStatus, fontSizes, fontWeights, radii } from '../theme';

// status: 'active' | 'upcoming' | 'past'
export default function StatusBadge({ status }) {
  const s = challengeStatus[status] || challengeStatus.past;
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.text, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.pill },
  text: { fontSize: fontSizes.xs, fontWeight: fontWeights.bold },
});
