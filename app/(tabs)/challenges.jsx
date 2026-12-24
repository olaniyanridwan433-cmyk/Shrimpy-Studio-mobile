import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { usePaged } from '../../src/api';
import { ChallengeCard, Chip, EmptyView, ErrorView, LoadingView } from '../../src/components';
import { fontSizes, fontWeights, spacing, useStyles } from '../../src/theme';
import { useNow } from '../../src/utils/format';

// The server never lists drafts or archived challenges, so everything shown here is real and published.
const FILTERS = [
  { key: 'active', label: 'Active', empty: 'No active challenges right now.' },
  { key: 'upcoming', label: 'Upcoming', empty: 'Nothing scheduled yet. New challenges can drop at any time!' },
  { key: 'past', label: 'Past', empty: 'No finished challenges yet.' },
  { key: '', label: 'All', empty: 'No challenges have been published yet.' },
];

export default function Challenges() {
  const { colors, styles } = useStyles(makeStyles);
  const router = useRouter();
  const now = useNow(60000);
  const [filter, setFilter] = useState('active');
  const list = usePaged('/challenges', { phase: filter }, { limit: 10 });

  const open = useCallback((c) => router.push(`/challenge/${c.id}`), [router]);
  const upload = useCallback((c) => router.push(`/submit/${c.id}`), [router]);
  const renderItem = useCallback(
    ({ item }) => <ChallengeCard challenge={item} now={now} onPress={open} onUpload={upload} style={styles.card} />,
    [now, open, upload]
  );

  const current = FILTERS.find((f) => f.key === filter);
  let empty = null;
  if (list.loading) empty = <LoadingView />;
  else if (list.error) empty = <ErrorView message={list.error.message} onRetry={list.reload} />;
  else empty = <EmptyView title="Nothing here" message={current.empty} />;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <FlatList
        data={list.items}
        keyExtractor={(c) => c.id}
        renderItem={renderItem}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Challenges</Text>
            <View style={styles.chips}>
              {FILTERS.map((f) => (
                <Chip key={f.label} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={empty}
        ListFooterComponent={list.loadingMore ? <ActivityIndicator color={colors.primary} style={styles.footer} /> : <View style={styles.footer} />}
        onEndReached={list.loadMore}
        onEndReachedThreshold={0.5}
        refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.refresh} colors={[colors.primary]} />}
        contentContainerStyle={styles.content}
        initialNumToRender={3}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text, marginBottom: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sm, marginBottom: spacing.lg },
  card: { marginBottom: spacing.lg },
  footer: { height: spacing.xl },
});
