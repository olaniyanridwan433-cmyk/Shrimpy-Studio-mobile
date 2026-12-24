import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Avatar from './Avatar';
import Button from './Button';
import Chip from './Chip';
import { ErrorView, EmptyView, LoadingView } from './StateViews';
import { ArtworkTile } from './Tiles';
import TutorialCard from '../tutorials/TutorialCard';
import { fontSizes, fontWeights, spacing, useStyles } from '../theme';
import { compactNumber, formatDate } from '../utils/format';

const GAP = spacing.md;

function Stat({ label, value }) {
  const { styles } = useStyles(makeStyles);
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// Shared by the Profile tab (own=true) and user/[id]. `artworks` and `tutorials` are usePaged results.
export default function ProfileView({ user, stats, own = false, artworks, tutorials, onOpenArtwork, onOpenTutorial, onEdit, onSettings, onShare }) {
  const { colors, styles } = useStyles(makeStyles);
  const { width } = useWindowDimensions();
  const size = Math.floor((width - spacing.lg * 2 - GAP) / 2);
  const [tab, setTab] = useState('art');
  const list = tab === 'art' ? artworks : tutorials;

  const refresh = useCallback(() => {
    artworks.refresh();
    tutorials.refresh();
  }, [artworks, tutorials]);

  const renderItem = useCallback(
    ({ item }) =>
      tab === 'art' ? (
        <ArtworkTile item={item} size={size} onPress={onOpenArtwork} showCreator={false} />
      ) : (
        <TutorialCard item={item} onPress={onOpenTutorial} />
      ),
    [tab, size, onOpenArtwork, onOpenTutorial]
  );

  const header = useMemo(
    () => (
      <View style={styles.header}>
        <Avatar name={user.username} uri={user.avatarUrl} size={96} />
        <Text style={styles.name}>{user.username}</Text>
        <Text style={styles.handle}>@{user.username}</Text>
        {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}
        <Text style={styles.joined}>Joined {formatDate(user.createdAt)}</Text>

        <View style={styles.stats}>
          <Stat label="Artworks" value={compactNumber(artworks.total)} />
          <Stat label="Tutorials" value={compactNumber(stats ? stats.tutorials : 0)} />
          <Stat label="Likes received" value={compactNumber(stats ? stats.likesReceived : 0)} />
        </View>

        {own ? (
          <View style={styles.actionsCol}>
            <View style={styles.actions}>
              <Button title="Edit profile" onPress={onEdit} style={styles.actionBtn} />
              <Button title="Settings" variant="secondary" onPress={onSettings} style={styles.actionBtn} />
            </View>
            <Button title="Share artwork" variant="outline" onPress={onShare} />
          </View>
        ) : null}

        <View style={styles.tabs}>
          <Chip label={own ? 'My Gallery' : 'Artwork'} selected={tab === 'art'} onPress={() => setTab('art')} />
          <Chip label={own ? 'My Tutorials' : 'Tutorials'} selected={tab === 'tut'} onPress={() => setTab('tut')} />
        </View>
      </View>
    ),
    [user, stats, own, artworks.total, tab, onEdit, onSettings, onShare]
  );

  let empty = null;
  if (list.loading) empty = <LoadingView />;
  else if (list.error) empty = <ErrorView message={list.error.message} onRetry={list.reload} />;
  else {
    empty = (
      <EmptyView
        title={tab === 'art' ? 'No artwork yet' : 'No tutorials yet'}
        message={own ? (tab === 'art' ? 'Join a challenge and upload your first piece.' : 'Open the Tutorials tab to share your first tutorial.') : undefined}
      />
    );
  }

  return (
    <FlatList
      key={tab}
      data={list.items}
      keyExtractor={(i) => i.id}
      numColumns={tab === 'art' ? 2 : 1}
      columnWrapperStyle={tab === 'art' ? styles.row : undefined}
      renderItem={renderItem}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      ListFooterComponent={list.loadingMore ? <ActivityIndicator color={colors.primary} style={styles.footer} /> : <View style={styles.footer} />}
      onEndReached={list.loadMore}
      onEndReachedThreshold={0.4}
      refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={refresh} colors={[colors.primary]} />}
      contentContainerStyle={styles.content}
      initialNumToRender={6}
      maxToRenderPerBatch={6}
      windowSize={5}
      removeClippedSubviews
    />
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  row: { gap: GAP, marginBottom: GAP },
  header: { alignItems: 'center', paddingTop: spacing.lg, paddingBottom: spacing.md },
  name: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text, marginTop: spacing.md },
  handle: { fontSize: fontSizes.sm, color: colors.textMuted },
  bio: { fontSize: fontSizes.md, color: colors.text, textAlign: 'center', marginTop: spacing.sm, paddingHorizontal: spacing.lg },
  joined: { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: spacing.xs },
  stats: { flexDirection: 'row', alignSelf: 'stretch', backgroundColor: colors.surface, borderRadius: 18, paddingVertical: spacing.md, marginTop: spacing.lg },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: fontSizes.lg, fontWeight: fontWeights.heavy, color: colors.primary },
  statLabel: { fontSize: fontSizes.xs, color: colors.textMuted, marginTop: 2 },
  actionsCol: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.sm, alignSelf: 'stretch' },
  actionBtn: { flex: 1 },
  tabs: { flexDirection: 'row', alignSelf: 'flex-start', marginTop: spacing.lg, marginBottom: spacing.sm },
  footer: { height: spacing.xl, marginTop: spacing.md },
});
