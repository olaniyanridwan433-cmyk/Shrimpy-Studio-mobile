import React, { useCallback, useRef } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useFetch } from '../../src/api';
import { useAuth } from '../../src/auth/AuthContext';
import { ArtworkTile, Avatar, Card, ChallengeCard, EmptyView, ErrorView, HostCard, LoadingView, SectionHeader } from '../../src/components';
import { fontSizes, fontWeights, radii, shadows, spacing, useStyles } from '../../src/theme';
import { compactNumber, timeAgo, useNow } from '../../src/utils/format';

const CARD_WIDTH = 290;

function Highlight({ icon, value, label }) {
  const { colors, styles } = useStyles(makeStyles);
  return (
    <View style={styles.highlight}>
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={styles.highlightValue}>{compactNumber(value)}</Text>
      <Text style={styles.highlightLabel}>{label}</Text>
    </View>
  );
}

export default function Home() {
  const { colors, styles } = useStyles(makeStyles);
  const router = useRouter();
  const { user } = useAuth();
  const now = useNow(60000);
  const { data, loading, refreshing, error, reload, refresh, silentRefresh } = useFetch('/home');

  // Come back to fresh numbers after uploading or browsing, without a spinner.
  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      silentRefresh();
    }, [silentRefresh])
  );

  const openChallenge = useCallback((c) => router.push(`/challenge/${c.id}`), [router]);
  const upload = useCallback((c) => router.push(`/submit/${c.id}`), [router]);
  const openArtwork = useCallback((a) => router.push(`/artwork/${a.id}`), [router]);

  const renderChallenge = useCallback(
    ({ item }) => <ChallengeCard challenge={item} now={now} width={CARD_WIDTH} onPress={openChallenge} onUpload={upload} style={styles.hCard} />,
    [now, openChallenge, upload]
  );
  const renderArt = useCallback(({ item }) => <ArtworkTile item={item} size={150} onPress={openArtwork} style={styles.hCard} />, [openArtwork]);

  let body;
  if (loading) body = <LoadingView label="Loading your studio..." />;
  else if (error && !data) body = <ErrorView message={error.message} onRetry={reload} />;
  else if (data) {
    const h = data.highlights;
    body = (
      <>
        <HostCard style={styles.creator} />

        {data.announcements.length ? (
          <>
            <SectionHeader title="From Shrimpy" />
            {data.announcements.map((a) => (
              <Card key={a.id} style={styles.announce}>
                <View style={styles.announceHead}>
                  <Ionicons name="megaphone" size={18} color={colors.pink} />
                  <Text style={styles.announceTitle}>{a.title}</Text>
                </View>
                <Text style={styles.announceBody}>{a.body}</Text>
                <Text style={styles.announceTime}>{timeAgo(a.createdAt)}</Text>
              </Card>
            ))}
          </>
        ) : null}

        <SectionHeader title="Active challenges" actionLabel="See all" onAction={() => router.push('/(tabs)/challenges')} />
        {data.active.length ? (
          <FlatList
            horizontal
            data={data.active}
            keyExtractor={(c) => c.id}
            renderItem={renderChallenge}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hList}
            initialNumToRender={2}
            windowSize={3}
          />
        ) : (
          <EmptyView title="No active challenges right now" message="Shrimpy publishes new challenges whenever inspiration strikes. Check back soon!" />
        )}

        {data.upcoming.length ? (
          <>
            <SectionHeader title="Coming up" />
            <FlatList
              horizontal
              data={data.upcoming}
              keyExtractor={(c) => c.id}
              renderItem={renderChallenge}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hList}
              initialNumToRender={2}
              windowSize={3}
            />
          </>
        ) : null}

        <SectionHeader title="Featured art" actionLabel="Explore" onAction={() => router.push('/(tabs)/explore')} />
        {data.featuredArtworks.length ? (
          <FlatList
            horizontal
            data={data.featuredArtworks}
            keyExtractor={(a) => a.id}
            renderItem={renderArt}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hList}
            initialNumToRender={3}
            windowSize={3}
          />
        ) : (
          <EmptyView title="No featured art yet" message="Shrimpy picks favourites from the community gallery." />
        )}

        <SectionHeader title="Community highlights" />
        <View style={styles.highlights}>
          <Highlight icon="people" value={h.artists} label="Artists" />
          <Highlight icon="images" value={h.artworks} label="Artworks" />
          <Highlight icon="school" value={h.tutorials} label="Tutorials" />
        </View>
        {h.latestWinner ? (
          <Card onPress={() => openArtwork(h.latestWinner)} style={styles.winner}>
            <Ionicons name="trophy" size={26} color={colors.orange} />
            <View style={styles.winnerText}>
              <Text style={styles.winnerTitle}>Latest winner</Text>
              <Text style={styles.winnerSub} numberOfLines={1}>@{h.latestWinner.user.username} · {h.latestWinner.challenge.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </Card>
        ) : null}
        <Card onPress={() => router.push('/leaderboard')} style={styles.winner}>
          <Ionicons name="ribbon" size={26} color={colors.primary} />
          <View style={styles.winnerText}>
            <Text style={styles.winnerTitle}>Featured artists</Text>
            <Text style={styles.winnerSub}>See top artists and challenge winners</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Card>
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />}
      >
        <View style={styles.greeting}>
          <View style={styles.greetText}>
            <Text style={styles.hello}>Hello, {user ? user.username : 'Artist'}! 👋</Text>
            <Text style={styles.ready}>Ready to create?</Text>
          </View>
          <Pressable onPress={() => router.push('/(tabs)/profile')} accessibilityRole="button" accessibilityLabel="Open your profile">
            <Avatar name={user ? user.username : '?'} uri={user ? user.avatarUrl : ''} size={48} />
          </Pressable>
        </View>
        {body}
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  greeting: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  greetText: { flex: 1, paddingRight: spacing.md },
  hello: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text },
  ready: { fontSize: fontSizes.md, color: colors.textMuted, marginTop: 2 },
  hList: { paddingRight: spacing.lg, paddingBottom: spacing.sm },
  hCard: { marginRight: spacing.md },
  creator: { marginTop: spacing.lg },
  announce: { marginBottom: spacing.md },
  announceHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  announceTitle: { flex: 1, fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  announceBody: { fontSize: fontSizes.sm, color: colors.text, marginTop: spacing.sm, lineHeight: 20 },
  announceTime: { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: spacing.sm },
  highlights: { flexDirection: 'row', gap: spacing.md },
  highlight: { flex: 1, backgroundColor: colors.surface, borderRadius: radii.md, alignItems: 'center', paddingVertical: spacing.lg, ...shadows.soft },
  highlightValue: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.text, marginTop: 6 },
  highlightLabel: { fontSize: fontSizes.xs, color: colors.textMuted },
  winner: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  winnerText: { flex: 1 },
  winnerTitle: { fontSize: fontSizes.md, fontWeight: fontWeights.bold, color: colors.text },
  winnerSub: { fontSize: fontSizes.sm, color: colors.textMuted, marginTop: 2 },
});
