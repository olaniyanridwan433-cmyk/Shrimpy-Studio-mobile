import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from './Button';
import Card from './Card';
import Img from './Img';
import StatusBadge from './StatusBadge';
import { fontSizes, fontWeights, spacing, useStyles } from '../theme';
import { compactNumber, startsIn, timeLeft } from '../utils/format';

function deadlineText(c, now) {
  if (c.phase === 'upcoming') return startsIn(c.startDate, now);
  if (c.phase === 'past') return 'Ended';
  return timeLeft(c.deadline, now);
}

// One card for Home, the Challenges tab and anywhere else a challenge is listed.
// The Upload button exists ONLY while the server says the challenge accepts submissions.
function ChallengeCard({ challenge, now, onPress, onUpload, width, style }) {
  const { colors, styles } = useStyles(makeStyles);
  const c = challenge;
  return (
    <Card
      onPress={() => onPress(c)}
      padded={false}
      style={[width ? { width } : null, style]}
    >
      <View>
        <Img uri={c.coverImageUrl} style={styles.cover} accessibilityLabel={`${c.title} cover`} />
        <View style={styles.badge}><StatusBadge status={c.phase} /></View>
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{c.title}</Text>
        {c.description ? <Text style={styles.desc} numberOfLines={2}>{c.description}</Text> : null}
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={15} color={colors.textMuted} />
            <Text style={styles.metaText}>{deadlineText(c, now)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="images-outline" size={15} color={colors.textMuted} />
            <Text style={styles.metaText}>{compactNumber(c.submissionCount)} submissions</Text>
          </View>
        </View>
        {c.acceptingSubmissions && onUpload ? (
          <Button title="Upload Challenge" onPress={() => onUpload(c)} style={styles.upload} />
        ) : null}
      </View>
    </Card>
  );
}

export default React.memo(ChallengeCard);

const makeStyles = (colors, isDark) => StyleSheet.create({
  cover: { width: '100%', height: 140 },
  badge: { position: 'absolute', top: spacing.sm, left: spacing.sm },
  body: { padding: spacing.md },
  title: { fontSize: fontSizes.md, fontWeight: fontWeights.heavy, color: colors.text },
  desc: { fontSize: fontSizes.sm, color: colors.textMuted, marginTop: 4 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm, columnGap: spacing.lg, rowGap: 4 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: fontSizes.xs, color: colors.textMuted, fontWeight: fontWeights.medium },
  upload: { marginTop: spacing.md, minHeight: 44 },
});
