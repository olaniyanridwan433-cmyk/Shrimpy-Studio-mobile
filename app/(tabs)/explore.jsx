import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { usePaged } from '../../src/api';
import { ArtworkTile, Button, Chip, EmptyView, ErrorView, LoadingView } from '../../src/components';
import { fontSizes, fontWeights, spacing, useStyles } from '../../src/theme';

const GAP = spacing.md;
const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'featured', label: 'Featured' },
];

export default function Explore() {
  const { colors, styles } = useStyles(makeStyles);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const size = Math.floor((width - spacing.lg * 2 - GAP) / 2);
  const [filter, setFilter] = useState('all');

  const list = usePaged('/submissions', filter === 'featured' ? { featured: 'true' } : undefined, { limit: 20 });

  const openArt = useCallback((a) => router.push(`/artwork/${a.id}`), [router]);
  const renderItem = useCallback(
    ({ item }) => <ArtworkTile item={item} size={size} onPress={openArt} />,
    [size, openArt]
  );

  let empty;
  if (list.loading) empty = <LoadingView />;
  else if (list.error) empty = <ErrorView message={list.error.message} onRetry={list.reload} />;
  else empty = <EmptyView title="Nothing here yet" message="Artwork from challenges will appear here." />;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <FlatList
        key={filter}
        data={list.items}
        keyExtractor={(i) => i.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        renderItem={renderItem}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Explore</Text>
            <Button title="Share your artwork" onPress={() => router.push('/showcase/new')} style={styles.share} />
            <View style={styles.chips}>
              {FILTERS.map((f) => (
                <Chip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={empty}
        ListFooterComponent={list.loadingMore ? <ActivityIndicator color={colors.primary} style={styles.footer} /> : <View style={styles.footer} />}
        onEndReached={list.loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.refresh} colors={[colors.primary]} />}
        contentContainerStyle={styles.content}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews
      />
    </SafeAreaView>
  );
}

const makeStyles = (colors, isDark) => StyleSheet.create({
  share: { marginBottom: spacing.md },
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  row: { gap: GAP, marginBottom: GAP },
  title: { fontSize: fontSizes.xl, fontWeight: fontWeights.heavy, color: colors.text, marginBottom: spacing.md },
  chips: { flexDirection: 'row', marginBottom: spacing.lg },
  footer: { height: spacing.xl },
});
