import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useFetch } from '../src/api';
import { Avatar, Card, Chip, EmptyView, ErrorView, Img, LoadingView, SectionHeader, StackScreen } from '../src/components';
import { colors, fontSizes, fontWeights, spacing } from '../src/theme';

const MEDALS = ['🥇', '🥈', '🥉'];

function Rank({ n }) {
  return <Text style={styles.rank}>{n <= 3 ? MEDALS[n - 1] : n}</Text>;
}

export default function Leaderboard() {
  const router = useRouter();
  const [type, setType] = useState('artists');
  const lb = useFetch('/leaderboard', { type });
  const d = lb.data;

  let body;
  if (lb.loading) body = <LoadingView />;
  else if (!d) body = <ErrorView message={lb.error ? lb.error.message : 'Could not load.'} onRetry={lb.reload} />;
  else if (type === 'artists') {
    body = (
      <>
        {d.items.length ? d.items.map((r) => (
          <Card key={r.user.id} onPress={() => router.push(`/user/${r.user.id}`)} style={styles.row}>
            <Rank n={r.rank} />
            <Avatar name={r.user.username} uri={r.user.avatarUrl} size={44} />
            <View style={styles.rowText}>
              <Text style={styles.rowName} numberOfLines={1}>@{r.user.username}</Text>
              <Text style={styles.rowSub}>{r.submissions} artwork{r.submissions === 1 ? '' : 's'} · {r.wins} win{r.wins === 1 ? '' : 's'} · {r.featured} featured</Text>
            </View>
            <Text style={styles.score}>{r.score}</Text>
          </Card>
        )) : <EmptyView title="No artists ranked yet" message="Upload artwork to a challenge to appear here." />}
        {d.winners && d.winners.length ? (
          <>
            <SectionHeader title="Challenge winners" />
            {d.winners.map((w) => (
              <Card key={w.submission.id} onPress={() => router.push(`/artwork/${w.submission.id}`)} style={styles.row}>
                <Img uri={w.submission.thumbUrl} style={styles.thumb} />
                <View style={styles.rowText}>
                  <Text style={styles.rowName} numberOfLines={1}>{w.challenge.title}</Text>
                  <Text style={styles.rowSub}>🏆 @{w.submission.user.username}</Text>
                </View>
              </Card>
            ))}
          </>
        ) : null}
      </>
    );
  } else {
    body = d.items.length ? d.items.map((r) => (
      <Card key={r.character.id} onPress={() => router.push(`/character/${r.character.id}`)} style={styles.row}>
        <Rank n={r.rank} />
        <Img uri={r.character.imageUrl} style={styles.thumb} />
        <View style={styles.rowText}>
          <Text style={styles.rowName} numberOfLines={1}>{r.character.name}</Text>
          <Text style={styles.rowSub}>@{r.character.creator.username}</Text>
        </View>
        <Text style={styles.score}>{r.score}</Text>
      </Card>
    )) : <EmptyView title="No characters ranked yet" message="Public characters appear here." />;
  }

  return (
    <StackScreen title="Featured artists" scroll={false}>
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={lb.refreshing} onRefresh={lb.refresh} colors={[colors.primary]} />}>
        <View style={styles.chips}>
          <Chip label="Artists" selected={type === 'artists'} onPress={() => setType('artists')} />
          <Chip label="Characters" selected={type === 'characters'} onPress={() => setType('characters')} />
        </View>
        {body}
      </ScrollView>
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  chips: { flexDirection: 'row', marginBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  rank: { width: 30, textAlign: 'center', fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.textMuted },
  rowText: { flex: 1 },
  rowName: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  rowSub: { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: 2 },
  score: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.primary },
  thumb: { width: 48, height: 48, borderRadius: 12 },
});
