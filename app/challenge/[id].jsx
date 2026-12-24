import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, RefreshControl, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useFetch, usePaged } from '../../src/api';
import { ArtworkTile, Button, EmptyView, ErrorView, Img, LoadingView, SectionHeader, StackScreen, StatusBadge } from '../../src/components';
import { fontSizes, fontWeights, radii, shadows, spacing, useStyles } from '../../src/theme';
import { compactNumber, formatDateTime, startsIn, timeLeft, useNow } from '../../src/utils/format';

const GAP = spacing.md;

function InfoRow({ icon, label, value, strong }) {
  const { colors, styles } = useStyles(makeStyles);
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, strong && styles.infoStrong]}>{value}</Text>
    </View>
  );
}

export default function ChallengeDetails() {
  const { colors, styles } = useStyles(makeStyles);
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const now = useNow(30000);
  const size = Math.floor((width - spacing.lg * 2 - GAP) / 2);
  const [viewer, setViewer] = useState(null);

  const ch = useFetch(`/challenges/${id}`);
  const subs = usePaged(`/challenges/${id}/submissions`, undefined, { limit: 20 });
  const c = ch.data ? ch.data.challenge : null;

  // After uploading, coming back shows the new count and your piece.
  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      ch.silentRefresh();
      subs.refresh();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id])
  );

  const openArtwork = useCallback((a) => router.push(`/artwork/${a.id}`), [router]);
  const renderItem = useCallback(({ item }) => <ArtworkTile item={item} size={size} onPress={openArtwork} />, [size, openArtwork]);

  if (ch.loading) return <StackScreen title="Challenge" scroll={false}><LoadingView /></StackScreen>;
  if (!c) {
    return (
      <StackScreen title="Challenge" scroll={false}>
        <ErrorView message={ch.error ? ch.error.message : 'Challenge not found.'} onRetry={ch.reload} />
      </StackScreen>
    );
  }

  const accepting = c.acceptingSubmissions;
  const header = (
    <View>
      <Img uri={c.coverImageUrl} style={styles.cover} accessibilityLabel={`${c.title} cover`} />
      <View style={styles.titleRow}>
        <Text style={styles.title}>{c.title}</Text>
      </View>
      <View style={styles.badges}>
        <StatusBadge status={c.phase} />
        {c.category ? <Text style={styles.category}>{c.category}</Text> : null}
      </View>
      {c.description ? <Text style={styles.desc}>{c.description}</Text> : null}

      <View style={styles.info}>
        <InfoRow icon="play-circle-outline" label="Starts" value={formatDateTime(c.startDate)} />
        <InfoRow icon="calendar-outline" label="Deadline" value={formatDateTime(c.deadline)} />
        <InfoRow
          icon="time-outline"
          label="Remaining"
          value={c.phase === 'upcoming' ? startsIn(c.startDate, now) : timeLeft(c.deadline, now)}
          strong
        />
        <InfoRow icon="images-outline" label="Submissions" value={compactNumber(c.submissionCount)} />
        {c.reward ? <InfoRow icon="gift-outline" label="Reward" value={c.reward} /> : null}
      </View>

      {c.instructions ? (
        <>
          <SectionHeader title="Instructions" />
          <Text style={styles.instructions}>{c.instructions}</Text>
        </>
      ) : null}

      {c.referenceImages.length ? (
        <>
          <SectionHeader title="Reference images" />
          <FlatList
            horizontal
            data={c.referenceImages}
            keyExtractor={(u) => u}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <Pressable onPress={() => setViewer(item)} accessibilityRole="imagebutton" accessibilityLabel="View reference image">
                <Img uri={item} style={styles.ref} />
              </Pressable>
            )}
          />
        </>
      ) : null}

      <SectionHeader title="Community submissions" />
    </View>
  );

  let empty = null;
  if (subs.loading) empty = <LoadingView />;
  else if (subs.error) empty = <ErrorView message={subs.error.message} onRetry={subs.reload} />;
  else empty = <EmptyView title="No submissions yet" message={accepting ? 'Be the first to upload your artwork!' : 'Nobody entered this challenge.'} />;

  const footer = accepting ? (
    <View style={styles.bar}>
      <Button title="Upload Artwork" onPress={() => router.push(`/submit/${c.id}`)} />
    </View>
  ) : (
    <View style={styles.bar}>
      <View style={styles.closed}>
        <Ionicons name="lock-closed" size={16} color={colors.textMuted} />
        <Text style={styles.closedText}>
          {c.phase === 'upcoming' ? `Submissions open soon. ${startsIn(c.startDate, now)}.` : 'Submissions are closed for this challenge.'}
        </Text>
      </View>
    </View>
  );

  return (
    <StackScreen title="Challenge" scroll={false} footer={footer}>
      <FlatList
        data={subs.items}
        keyExtractor={(s) => s.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={subs.loadingMore ? <ActivityIndicator color={colors.primary} style={styles.spin} /> : <View style={styles.spin} />}
        onEndReached={subs.loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={ch.refreshing || subs.refreshing}
            onRefresh={() => {
              ch.refresh();
              subs.refresh();
            }}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={styles.content}
        initialNumToRender={6}
        windowSize={5}
        removeClippedSubviews
      />

      <Modal visible={!!viewer} transparent animationType="fade" onRequestClose={() => setViewer(null)}>
        <Pressable style={styles.viewer} onPress={() => setViewer(null)} accessibilityLabel="Close image">
          {viewer ? <Img uri={viewer} contentFit="contain" style={styles.viewerImg} /> : null}
        </Pressable>
      </Modal>
    </StackScreen>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  row: { gap: GAP, marginBottom: GAP },
  cover: { width: '100%', height: 200, borderRadius: radii.lg },
  titleRow: { marginTop: spacing.lg },
  title: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text },
  badges: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  category: { fontSize: fontSizes.xs, color: colors.primary, fontWeight: fontWeights.bold, backgroundColor: colors.lavenderSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radii.pill, overflow: 'hidden' },
  desc: { fontSize: fontSizes.md, color: colors.text, marginTop: spacing.md, lineHeight: 22 },
  info: { backgroundColor: colors.surface, borderRadius: radii.md, padding: spacing.md, marginTop: spacing.lg, ...shadows.soft, gap: spacing.md },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  infoLabel: { fontSize: fontSizes.sm, color: colors.textMuted, width: 92 },
  infoValue: { flex: 1, fontSize: fontSizes.sm, color: colors.text, fontWeight: fontWeights.medium },
  infoStrong: { color: colors.primary, fontWeight: fontWeights.heavy },
  instructions: { fontSize: fontSizes.md, color: colors.text, lineHeight: 23 },
  ref: { width: 140, height: 140, borderRadius: radii.md, marginRight: spacing.md },
  spin: { height: spacing.xl, marginTop: spacing.md },
  bar: { padding: spacing.lg, paddingTop: spacing.sm, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
  closed: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: colors.lavenderSoft, borderRadius: radii.pill, paddingVertical: 14 },
  closedText: { color: colors.textMuted, fontWeight: fontWeights.medium, fontSize: fontSizes.sm },
  viewer: { flex: 1, backgroundColor: 'rgba(15,10,40,0.92)', alignItems: 'center', justifyContent: 'center' },
  viewerImg: { width: '100%', height: '85%' },
});
